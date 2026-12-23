-- Painel Arthico: pedidos de instalação feitos pelo cliente em /orcamento-instalacao/, com fotos e vídeos.
-- Como usar: no Supabase, abra SQL Editor → New query, cole este arquivo inteiro e clique em Run.
-- Pode rodar de novo sem problema. Se rodar o 01-estrutura.sql outra vez, rode este depois (o 01 apaga as regras de acesso).

create sequence if not exists pedidos_instalacao_numero start 101;
create table if not exists pedidos_instalacao (
  id uuid primary key default gen_random_uuid(),
  numero int not null unique default nextval('pedidos_instalacao_numero'),
  nome text not null,
  telefone text not null,
  cep text not null,
  bairro text,
  cidade text,
  observacoes text,
  aparelhos jsonb not null,             -- o que o cliente informou (não muda)
  medidas jsonb,                        -- o que a equipe confirmou
  total_visto numeric(12, 2),           -- total que o cliente viu no site
  status text not null default 'novo' check (status in ('novo', 'visita', 'confirmado', 'perdido')),
  visita_em timestamptz,
  visita_paga numeric(12, 2),           -- valor pago pela visita, descontado do orçamento
  notas text,                           -- anotações da equipe
  confirmado_por text,
  confirmado_em timestamptz,
  orcamento_id uuid references orcamentos on delete set null,
  criado_em timestamptz not null default now()
);
create index if not exists pedidos_instalacao_criado on pedidos_instalacao (criado_em desc);

-- Quem confirmou as medidas é gravado pelo banco, não pela tela
create or replace function trg_pedido_confirmado() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'confirmado' and old.status is distinct from 'confirmado' then
    new.confirmado_em := now();
    new.confirmado_por := (select nome from perfis where id = auth.uid());
  elsif new.status in ('novo', 'visita') then
    new.confirmado_em := null; new.confirmado_por := null;
  else
    new.confirmado_em := old.confirmado_em; new.confirmado_por := old.confirmado_por;
  end if;
  return new;
end $$;
drop trigger if exists pedido_confirmado on pedidos_instalacao;
create trigger pedido_confirmado before update on pedidos_instalacao for each row execute function trg_pedido_confirmado();

-- Única porta de entrada do site: cria o pedido e devolve o número. O cliente não consegue ler nenhum pedido.
create or replace function pedir_instalacao(p jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
declare r pedidos_instalacao; fone text := regexp_replace(coalesce(p ->> 'telefone', ''), '\D', '', 'g'); v_cep text := regexp_replace(coalesce(p ->> 'cep', ''), '\D', '', 'g');
begin
  if length(p::text) > 8000 or length(trim(coalesce(p ->> 'nome', ''))) not between 1 and 120 or length(fone) not in (10, 11) or length(v_cep) <> 8
     or jsonb_typeof(p -> 'aparelhos') is distinct from 'array' then raise exception 'Pedido incompleto.'; end if;
  if jsonb_array_length(p -> 'aparelhos') not between 1 and 6 then raise exception 'Pedido incompleto.'; end if;
  -- Freio contra robôs: por telefone e no total
  if (select count(*) from pedidos_instalacao where telefone = fone and criado_em > now() - interval '1 day') >= 5
     or (select count(*) from pedidos_instalacao where criado_em > now() - interval '1 hour') >= 40 then raise exception 'Muitos pedidos agora. Fale pelo WhatsApp.'; end if;
  insert into pedidos_instalacao (nome, telefone, cep, bairro, cidade, observacoes, aparelhos, total_visto)
  values (trim(p ->> 'nome'), fone, v_cep, left(p ->> 'bairro', 120), left(p ->> 'cidade', 120), left(p ->> 'observacoes', 800), p -> 'aparelhos', (p ->> 'total_visto')::numeric)
  returning * into r;
  return jsonb_build_object('id', r.id, 'numero', r.numero);
end $$;
revoke execute on function pedir_instalacao(jsonb) from public;
grant execute on function pedir_instalacao(jsonb) to anon, authenticated;

alter table pedidos_instalacao enable row level security;
revoke all on pedidos_instalacao from anon;
grant select, update, delete on pedidos_instalacao to authenticated;
drop policy if exists ler on pedidos_instalacao;
drop policy if exists editar on pedidos_instalacao;
drop policy if exists apagar on pedidos_instalacao;
create policy ler on pedidos_instalacao for select to authenticated using (e_equipe());
create policy editar on pedidos_instalacao for update to authenticated using (e_equipe()) with check (e_equipe());
create policy apagar on pedidos_instalacao for delete to authenticated using (e_dono());

-- ───────────────────────── Fotos e vídeos (Storage privado) ─────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('instalacoes', 'instalacoes', false, 47185920, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'video/mp4', 'video/quicktime', 'video/webm', 'video/3gpp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- O cliente só envia para a pasta do próprio pedido, na primeira hora, até 10 arquivos.
-- Com 700 MB guardados o envio para (o plano grátis tem 1 GB, dividido com as fotos do estoque) e o site pede as fotos pelo WhatsApp.
create or replace function pode_enviar_instalacao(caminho text) returns boolean language sql stable security definer set search_path = public as $$
  select caminho ~ '^[0-9a-f-]{36}/(evaporadora|condensadora)-[0-9]{1,2}\.[a-z0-9]{3,4}$'
    and exists (select 1 from pedidos_instalacao where id::text = split_part(caminho, '/', 1) and criado_em > now() - interval '1 hour')
    and (select count(*) from storage.objects where bucket_id = 'instalacoes' and name like split_part(caminho, '/', 1) || '/%') < 10
    and (select coalesce(sum((metadata ->> 'size')::bigint), 0) from storage.objects where bucket_id = 'instalacoes') < 734003200
$$;
grant execute on function pode_enviar_instalacao(text) to anon, authenticated;
drop policy if exists "instalacoes: cliente envia" on storage.objects;
drop policy if exists "instalacoes: equipe ve" on storage.objects;
drop policy if exists "instalacoes: dono apaga" on storage.objects;
create policy "instalacoes: cliente envia" on storage.objects for insert to anon, authenticated with check (bucket_id = 'instalacoes' and pode_enviar_instalacao(name));
create policy "instalacoes: equipe ve" on storage.objects for select to authenticated using (bucket_id = 'instalacoes' and e_equipe());
create policy "instalacoes: dono apaga" on storage.objects for delete to authenticated using (bucket_id = 'instalacoes' and e_dono());
