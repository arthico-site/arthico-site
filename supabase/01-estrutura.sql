-- Painel Arthico — estrutura do banco (fase 1: estoque, clientes, orçamentos, vendas e garantias)
-- Como usar: no Supabase, abra SQL Editor → New query, cole este arquivo inteiro e clique em Run.
-- Pode rodar de novo sem problema: só cria o que ainda não existe.

-- ───────────────────────── Usuários e papéis ─────────────────────────
-- dono: tudo · vendedor: estoque, clientes, orçamentos e vendas · tecnico: consulta estoque e clientes, sem valores
-- pendente: acabou de ser criado e ainda não tem acesso (o dono libera na tela Equipe)
create table if not exists perfis (
  id uuid primary key references auth.users on delete cascade,
  nome text,
  email text,
  papel text not null default 'pendente' check (papel in ('dono', 'vendedor', 'tecnico', 'pendente')),
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

-- O primeiro usuário criado vira dono; os seguintes entram como pendentes.
create or replace function novo_usuario() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into perfis (id, email, nome, papel)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'nome', split_part(new.email, '@', 1)),
          case when exists (select 1 from perfis where papel = 'dono') then 'pendente' else 'dono' end)
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario after insert on auth.users for each row execute function novo_usuario();

create or replace function meu_papel() returns text language sql stable security definer set search_path = public as $$
  select papel from perfis where id = auth.uid() and ativo
$$;
create or replace function e_equipe() returns boolean language sql stable as $$ select coalesce(meu_papel() in ('dono', 'vendedor', 'tecnico'), false) $$;
create or replace function ve_valores() returns boolean language sql stable as $$ select coalesce(meu_papel() in ('dono', 'vendedor'), false) $$;
create or replace function e_dono() returns boolean language sql stable as $$ select coalesce(meu_papel() = 'dono', false) $$;

-- ───────────────────────── Configurações (editáveis no painel) ─────────────────────────
create table if not exists configuracoes (
  id int primary key default 1 check (id = 1),
  empresa jsonb not null default '{"nome":"Arthico Climatização","whatsapp":"551156144306","telefone":"(11) 5614-4306","endereco":"Rua Plácido Nunes Vieira, 102 · Jardim Consórcio · São Paulo SP · CEP 04436-040","site":"arthico.com.br"}',
  -- prazos de garantia em dias, por tipo de item
  garantia_dias jsonb not null default '{"usado_no_estado":90,"usado_revisado":90,"novo":365,"instalacao":90}',
  validade_orcamento_dias int not null default 7,
  condicoes_orcamento text not null default 'Equipamentos usados são vendidos no estado em que se encontram, salvo quando indicados como revisados. Instalação com garantia de mão de obra. Valores válidos até a data indicada.',
  formas_pagamento text[] not null default '{Pix,Dinheiro,"Cartão de débito","Cartão de crédito","Boleto","Transferência"}'
);
insert into configuracoes (id) values (1) on conflict do nothing;

-- ───────────────────────── Clientes ─────────────────────────
create table if not exists clientes (
  id uuid primary key default gen_random_uuid(),
  tipo text not null default 'pf' check (tipo in ('pf', 'pj')),
  nome text not null,
  documento text,            -- CPF ou CNPJ
  telefone text,
  email text,
  cep text, endereco text, numero text, complemento text, bairro text, cidade text default 'São Paulo', uf text default 'SP',
  origem text,               -- site, whatsapp, instagram, indicação, loja...
  observacoes text,
  criado_por uuid default auth.uid() references perfis on delete set null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists clientes_nome on clientes (lower(nome));

-- ───────────────────────── Estoque ─────────────────────────
create sequence if not exists equipamentos_codigo start 1;
create table if not exists equipamentos (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique default 'EQ-' || lpad(nextval('equipamentos_codigo')::text, 4, '0'),
  tipo text not null default 'split_hiwall',
  titulo text not null,
  marca text, modelo text,
  capacidade_btu int,
  fluido text, alimentacao text, peso_kg numeric,
  condicao text not null default 'usado' check (condicao in ('usado', 'novo')),
  estado text not null default 'nao_testado' check (estado in ('funcionando', 'revisado', 'nao_testado', 'defeito', 'pecas')),
  situacao text not null default 'estoque' check (situacao in ('estoque', 'reservado', 'vendido', 'inativo')),
  preco numeric(12, 2),           -- preço de venda (aparece no site)
  preco_mercado numeric(12, 2),   -- referência de mercado (OLX, Mercado Livre)
  publicado boolean not null default false,  -- aparece no site
  origem text not null default 'arthico' check (origem in ('arthico', 'globe')),
  origem_ref text,                -- código do item na origem (ex.: ArkhonERP)
  fotos text[] not null default '{}',
  ficha text,
  observacoes text,
  reservado_para uuid references clientes on delete set null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- Custo e fornecedor ficam numa tabela à parte: o técnico não enxerga.
create table if not exists equipamentos_custos (
  equipamento_id uuid primary key references equipamentos on delete cascade,
  custo numeric(12, 2),
  fornecedor text
);

-- ───────────────────────── Tabela de serviços e materiais ─────────────────────────
create table if not exists servicos (
  id uuid primary key default gen_random_uuid(),
  tipo text not null default 'servico' check (tipo in ('servico', 'material')),
  nome text not null,
  unidade text not null default 'un',   -- un, m, vb
  preco numeric(12, 2) not null default 0,
  btu_min int, btu_max int,             -- faixa de capacidade a que o preço se aplica (vazio = qualquer)
  ativo boolean not null default true,
  ordem int not null default 0
);

-- ───────────────────────── Orçamentos ─────────────────────────
create sequence if not exists orcamentos_numero start 1001;
create table if not exists orcamentos (
  id uuid primary key default gen_random_uuid(),
  numero int not null unique default nextval('orcamentos_numero'),
  cliente_id uuid not null references clientes on delete restrict,
  status text not null default 'rascunho' check (status in ('rascunho', 'enviado', 'aprovado', 'recusado', 'cancelado')),
  validade date not null default (current_date + 7),
  desconto numeric(12, 2) not null default 0,
  subtotal numeric(12, 2) not null default 0,
  total numeric(12, 2) not null default 0,
  condicoes_pagamento text,
  observacoes text,
  local_instalacao text,
  criado_por uuid default auth.uid() references perfis on delete set null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  enviado_em timestamptz,
  decidido_em timestamptz
);

create table if not exists orcamento_itens (
  id uuid primary key default gen_random_uuid(),
  orcamento_id uuid not null references orcamentos on delete cascade,
  tipo text not null check (tipo in ('equipamento', 'servico', 'material', 'outro')),
  equipamento_id uuid references equipamentos on delete restrict,
  servico_id uuid references servicos on delete set null,
  descricao text not null,
  quantidade numeric(12, 2) not null default 1 check (quantidade > 0),
  unidade text not null default 'un',
  preco_unit numeric(12, 2) not null default 0,
  ordem int not null default 0
);
create index if not exists orcamento_itens_orc on orcamento_itens (orcamento_id);

-- Recalcula subtotal e total sempre que itens ou desconto mudam
create or replace function recalcular_orcamento(p_id uuid) returns void language sql as $$
  update orcamentos o set
    subtotal = coalesce((select sum(quantidade * preco_unit) from orcamento_itens where orcamento_id = p_id), 0),
    total = greatest(coalesce((select sum(quantidade * preco_unit) from orcamento_itens where orcamento_id = p_id), 0) - o.desconto, 0)
  where o.id = p_id
$$;
create or replace function trg_itens_recalcular() returns trigger language plpgsql as $$
begin
  perform recalcular_orcamento(coalesce(new.orcamento_id, old.orcamento_id));
  if tg_op = 'UPDATE' and new.orcamento_id <> old.orcamento_id then perform recalcular_orcamento(old.orcamento_id); end if;
  return null;
end $$;
drop trigger if exists itens_recalcular on orcamento_itens;
create trigger itens_recalcular after insert or update or delete on orcamento_itens for each row execute function trg_itens_recalcular();

create or replace function trg_orcamento_total() returns trigger language plpgsql as $$
begin new.total := greatest(new.subtotal - new.desconto, 0); return new; end $$;
drop trigger if exists orcamento_total on orcamentos;
create trigger orcamento_total before insert or update of desconto, subtotal on orcamentos for each row execute function trg_orcamento_total();

-- Orçamento aprovado/recusado não pode mais ter itens alterados
create or replace function trg_itens_travados() returns trigger language plpgsql as $$
declare s text;
begin
  select status into s from orcamentos where id = coalesce(new.orcamento_id, old.orcamento_id);
  if s in ('aprovado', 'cancelado') then raise exception 'Este orçamento já foi % e não pode ser alterado.', s; end if;
  return coalesce(new, old);
end $$;
drop trigger if exists itens_travados on orcamento_itens;
create trigger itens_travados before insert or update or delete on orcamento_itens for each row execute function trg_itens_travados();

-- ───────────────────────── Vendas, pagamentos e garantias ─────────────────────────
create sequence if not exists vendas_numero start 1001;
create table if not exists vendas (
  id uuid primary key default gen_random_uuid(),
  numero int not null unique default nextval('vendas_numero'),
  orcamento_id uuid unique references orcamentos on delete restrict,
  cliente_id uuid not null references clientes on delete restrict,
  total numeric(12, 2) not null,
  forma_pagamento text,
  status text not null default 'aberta' check (status in ('aberta', 'paga', 'cancelada')),
  data date not null default current_date,
  nota_fiscal text,
  observacoes text,
  criado_por uuid default auth.uid() references perfis on delete set null,
  criado_em timestamptz not null default now()
);

create table if not exists pagamentos (
  id uuid primary key default gen_random_uuid(),
  venda_id uuid not null references vendas on delete cascade,
  valor numeric(12, 2) not null check (valor > 0),
  forma text,
  data date not null default current_date,
  observacoes text,
  criado_em timestamptz not null default now()
);

create table if not exists garantias (
  id uuid primary key default gen_random_uuid(),
  venda_id uuid not null references vendas on delete cascade,
  cliente_id uuid not null references clientes on delete restrict,
  equipamento_id uuid references equipamentos on delete set null,
  descricao text not null,
  inicio date not null default current_date,
  fim date not null
);

-- Venda fica "paga" quando os pagamentos cobrem o total
create or replace function trg_pagamentos_status() returns trigger language plpgsql as $$
declare v uuid := coalesce(new.venda_id, old.venda_id);
begin
  update vendas set status = case when coalesce((select sum(valor) from pagamentos where venda_id = v), 0) >= total then 'paga' else 'aberta' end
  where id = v and status <> 'cancelada';
  return null;
end $$;
drop trigger if exists pagamentos_status on pagamentos;
create trigger pagamentos_status after insert or update or delete on pagamentos for each row execute function trg_pagamentos_status();

-- Aprova o orçamento: cria a venda, baixa o estoque e registra as garantias, tudo de uma vez.
create or replace function aprovar_orcamento(p_orcamento uuid, p_forma text default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  o orcamentos; v_id uuid; cfg configuracoes; it record; dias int; tem_servico boolean;
begin
  if not ve_valores() then raise exception 'Sem permissão para aprovar orçamentos.'; end if;
  select * into o from orcamentos where id = p_orcamento for update;
  if not found then raise exception 'Orçamento não encontrado.'; end if;
  if o.status not in ('rascunho', 'enviado') then raise exception 'Orçamento já está %.', o.status; end if;
  if not exists (select 1 from orcamento_itens where orcamento_id = o.id) then raise exception 'O orçamento não tem itens.'; end if;
  if exists (select 1 from orcamento_itens i join equipamentos e on e.id = i.equipamento_id
             where i.orcamento_id = o.id and (e.situacao in ('vendido', 'inativo')
               or (e.situacao = 'reservado' and e.reservado_para is distinct from o.cliente_id))) then
    raise exception 'Um dos equipamentos deste orçamento já foi vendido ou está reservado para outro cliente.';
  end if;
  select * into cfg from configuracoes where id = 1;

  insert into vendas (orcamento_id, cliente_id, total, forma_pagamento)
  values (o.id, o.cliente_id, o.total, coalesce(p_forma, o.condicoes_pagamento)) returning id into v_id;

  for it in select i.*, e.condicao, e.estado, e.codigo from orcamento_itens i join equipamentos e on e.id = i.equipamento_id
            where i.orcamento_id = o.id and i.tipo = 'equipamento' loop
    dias := (cfg.garantia_dias ->> case when it.condicao = 'novo' then 'novo'
                                        when it.estado in ('revisado', 'funcionando') then 'usado_revisado'
                                        else 'usado_no_estado' end)::int;
    if coalesce(dias, 0) > 0 then
      insert into garantias (venda_id, cliente_id, equipamento_id, descricao, fim)
      values (v_id, o.cliente_id, it.equipamento_id, it.codigo || ' · ' || it.descricao, current_date + dias);
    end if;
  end loop;

  update equipamentos set situacao = 'vendido', publicado = false, reservado_para = o.cliente_id, atualizado_em = now()
  where id in (select equipamento_id from orcamento_itens where orcamento_id = o.id and equipamento_id is not null);

  select exists (select 1 from orcamento_itens where orcamento_id = o.id and tipo = 'servico') into tem_servico;
  dias := (cfg.garantia_dias ->> 'instalacao')::int;
  if tem_servico and coalesce(dias, 0) > 0 then
    insert into garantias (venda_id, cliente_id, descricao, fim)
    values (v_id, o.cliente_id, 'Serviços de instalação (mão de obra)', current_date + dias);
  end if;

  update orcamentos set status = 'aprovado', decidido_em = now(), atualizado_em = now() where id = o.id;
  return v_id;
end $$;

-- Cancela a venda e devolve os equipamentos ao estoque (sem publicar de novo no site)
create or replace function cancelar_venda(p_venda uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v vendas;
begin
  if not e_dono() then raise exception 'Só o dono pode cancelar vendas.'; end if;
  select * into v from vendas where id = p_venda for update;
  if not found or v.status = 'cancelada' then raise exception 'Venda não encontrada ou já cancelada.'; end if;
  update vendas set status = 'cancelada' where id = v.id;
  update equipamentos set situacao = 'estoque', reservado_para = null, atualizado_em = now()
  where id in (select equipamento_id from orcamento_itens where orcamento_id = v.orcamento_id and equipamento_id is not null);
  update orcamentos set status = 'cancelado', atualizado_em = now() where id = v.orcamento_id;
  delete from garantias where venda_id = v.id;
end $$;

-- ───────────────────────── Histórico (quem mudou o quê) ─────────────────────────
create table if not exists historico (
  id bigint generated always as identity primary key,
  tabela text not null,
  registro text,
  acao text not null,
  dados jsonb,
  usuario uuid default auth.uid(),
  em timestamptz not null default now()
);
create or replace function trg_historico() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into historico (tabela, registro, acao, dados)
  values (tg_table_name, coalesce(to_jsonb(new) ->> 'id', to_jsonb(old) ->> 'id', to_jsonb(new) ->> 'equipamento_id', to_jsonb(old) ->> 'equipamento_id'),
          lower(tg_op), case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end);
  return null;
end $$;
do $$ declare t text; begin
  foreach t in array array['equipamentos', 'equipamentos_custos', 'clientes', 'orcamentos', 'vendas', 'pagamentos', 'servicos', 'configuracoes', 'perfis'] loop
    execute format('drop trigger if exists historico on %I', t);
    execute format('create trigger historico after insert or update or delete on %I for each row execute function trg_historico()', t);
  end loop;
end $$;

create or replace function trg_atualizado_em() returns trigger language plpgsql as $$ begin new.atualizado_em := now(); return new; end $$;
do $$ declare t text; begin
  foreach t in array array['equipamentos', 'clientes', 'orcamentos'] loop
    execute format('drop trigger if exists atualizado_em on %I', t);
    execute format('create trigger atualizado_em before update on %I for each row execute function trg_atualizado_em()', t);
  end loop;
end $$;

-- ───────────────────────── Vitrine pública (o que o site pode ler) ─────────────────────────
-- Só itens publicados, sem custo, sem cliente. É a única coisa que o site enxerga sem login.
create or replace view vitrine as
  select codigo, tipo, titulo, marca, modelo, capacidade_btu, fluido, alimentacao, peso_kg, condicao, estado, situacao, preco, fotos, ficha, atualizado_em
  from equipamentos
  where publicado and situacao in ('estoque', 'reservado');
revoke all on vitrine from anon, authenticated;
grant select on vitrine to anon, authenticated;

-- ───────────────────────── Permissões (RLS) ─────────────────────────
alter table perfis enable row level security;
alter table configuracoes enable row level security;
alter table clientes enable row level security;
alter table equipamentos enable row level security;
alter table equipamentos_custos enable row level security;
alter table servicos enable row level security;
alter table orcamentos enable row level security;
alter table orcamento_itens enable row level security;
alter table vendas enable row level security;
alter table pagamentos enable row level security;
alter table garantias enable row level security;
alter table historico enable row level security;

do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public' loop
    execute format('drop policy %I on %I', r.policyname, r.tablename);
  end loop;
end $$;

create policy ler on perfis for select to authenticated using (id = auth.uid() or e_dono());
create policy dono on perfis for update to authenticated using (e_dono()) with check (e_dono());

create policy ler on configuracoes for select to authenticated using (e_equipe());
create policy dono on configuracoes for update to authenticated using (e_dono()) with check (e_dono());

create policy ler on clientes for select to authenticated using (e_equipe());
create policy criar on clientes for insert to authenticated with check (ve_valores());
create policy editar on clientes for update to authenticated using (ve_valores()) with check (ve_valores());
create policy apagar on clientes for delete to authenticated using (e_dono());

create policy ler on equipamentos for select to authenticated using (e_equipe());
create policy criar on equipamentos for insert to authenticated with check (ve_valores());
create policy editar on equipamentos for update to authenticated using (ve_valores()) with check (ve_valores());
create policy apagar on equipamentos for delete to authenticated using (e_dono());

create policy valores on equipamentos_custos for all to authenticated using (ve_valores()) with check (ve_valores());

create policy ler on servicos for select to authenticated using (e_equipe());
create policy dono on servicos for all to authenticated using (e_dono()) with check (e_dono());

create policy valores on orcamentos for all to authenticated using (ve_valores()) with check (ve_valores());
create policy valores on orcamento_itens for all to authenticated using (ve_valores()) with check (ve_valores());
create policy ler on vendas for select to authenticated using (ve_valores());
create policy editar on vendas for update to authenticated using (ve_valores()) with check (ve_valores());
create policy valores on pagamentos for all to authenticated using (ve_valores()) with check (ve_valores());
create policy ler on garantias for select to authenticated using (e_equipe());
create policy dono on garantias for all to authenticated using (e_dono()) with check (e_dono());
create policy ler on historico for select to authenticated using (e_dono());

-- Funções que mexem em dinheiro: só usuários logados podem chamar (as próprias funções conferem o papel)
revoke execute on function aprovar_orcamento(uuid, text) from public, anon;
revoke execute on function cancelar_venda(uuid) from public, anon;
grant execute on function aprovar_orcamento(uuid, text), cancelar_venda(uuid) to authenticated;

-- ───────────────────────── Fotos (Storage) ─────────────────────────
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true) on conflict (id) do nothing;
drop policy if exists "fotos: equipe envia" on storage.objects;
drop policy if exists "fotos: equipe altera" on storage.objects;
drop policy if exists "fotos: equipe apaga" on storage.objects;
create policy "fotos: equipe envia" on storage.objects for insert to authenticated with check (bucket_id = 'fotos' and ve_valores());
create policy "fotos: equipe altera" on storage.objects for update to authenticated using (bucket_id = 'fotos' and ve_valores());
create policy "fotos: equipe apaga" on storage.objects for delete to authenticated using (bucket_id = 'fotos' and ve_valores());
