-- Tabela inicial de serviços e materiais (RASCUNHO com valores de referência para São Paulo).
-- Ajuste os preços na tela Configurações → Serviços do painel. Só insere se a tabela estiver vazia.
insert into servicos (tipo, nome, unidade, preco, btu_min, btu_max, ordem)
select * from (values
  ('servico', 'Instalação de split até 12.000 BTU', 'un', 550, null, 12000, 10),
  ('servico', 'Instalação de split 18.000 a 24.000 BTU', 'un', 750, 12001, 24000, 20),
  ('servico', 'Instalação de split 30.000 BTU', 'un', 950, 24001, 30000, 30),
  ('servico', 'Instalação de piso-teto ou cassete 36.000 a 60.000 BTU', 'un', 1500, 30001, 60000, 40),
  ('servico', 'Instalação de equipamento acima de 60.000 BTU (self contained, splitão)', 'un', 2500, 60001, null, 50),
  ('servico', 'Desinstalação de aparelho existente', 'un', 200, null, null, 60),
  ('servico', 'Carga de gás complementar', 'un', 250, null, null, 70),
  ('servico', 'Visita técnica / avaliação do local', 'un', 120, null, null, 80),
  ('servico', 'Limpeza e higienização de split', 'un', 220, null, 30000, 90),
  ('material', 'Tubulação de cobre com isolamento (par) até 12.000 BTU', 'm', 90, null, 12000, 110),
  ('material', 'Tubulação de cobre com isolamento (par) 18.000 a 24.000 BTU', 'm', 120, 12001, 24000, 120),
  ('material', 'Tubulação de cobre com isolamento (par) 30.000 a 60.000 BTU', 'm', 170, 24001, 60000, 130),
  ('material', 'Suporte para condensadora (par)', 'un', 120, null, null, 140),
  ('material', 'Dreno (mangueira)', 'm', 10, null, null, 150),
  ('material', 'Cabo PP 4 x 2,5 mm²', 'm', 18, null, null, 160),
  ('material', 'Disjuntor e material elétrico', 'vb', 90, null, null, 170)
) as v(tipo, nome, unidade, preco, btu_min, btu_max, ordem)
where not exists (select 1 from servicos);
