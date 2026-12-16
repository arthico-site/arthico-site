# Arthico Climatização – site e painel

Vitrine dos equipamentos à venda, com botão de WhatsApp, e o **Painel Arthico** em `/admin` para estoque, clientes, orçamentos e vendas.

## Site
- `index.html`: o site (HTML/CSS/JS, sem build).
- `netlify/functions/estoque.mjs`: `/api/estoque`. Ordem: 1) Painel (Supabase, view `vitrine`), 2) ArkhonERP (`ARKHON_API_URL`/`ARKHON_API_KEY`), 3) `estoque.json` + `precos.json`.
- `netlify/functions/kits.mjs`: `/api/kits`, os kits "aparelho novo + instalação padrão". Calcula no servidor: custo × (1 + margem) + instalação, arredondado. O site só recebe o preço final.
- `kits/modelos.json`: aparelhos e custo (hoje com dados de EXEMPLO; virá da tabela da Denteck). `kits/regras.json`: margem (padrão, por tipo ou por marca) e preço da instalação padrão por tipo e faixa de BTU. A pasta `/kits` não é servida pelo site.
- `netlify/functions/foto.mjs`: `/api/foto/:id`, fotos vindas do ERP.

## Painel (`/admin`)
- Preact + htm sem etapa de build (`admin/js/vendor.js` já vem empacotado: preact 10.29.8, htm 3.1.1, @supabase/supabase-js 2.120.1).
- Banco, login e fotos no Supabase. Endereço e chave pública em `admin/config.js` (ou variáveis `SUPABASE_URL`/`SUPABASE_KEY` no Netlify para a função do site).
- Papéis: dono, vendedor, técnico (sem valores), pendente (sem acesso). O primeiro usuário criado vira dono.

### Ligar o painel pela primeira vez
1. Crie o projeto no Supabase (região São Paulo).
2. SQL Editor → rode, em ordem: `supabase/01-estrutura.sql`, `supabase/02-tabela-servicos.sql`, `supabase/03-importar-estoque.sql`.
3. Authentication → URL Configuration: Site URL `https://arthico.com.br/admin/`.
4. Preencha `admin/config.js` com o Project URL e a chave anon/publishable.
5. Abra `https://arthico.com.br/admin`, toque em “Criar acesso”: o primeiro acesso vira dono.

Publicado no Netlify a cada push na main.
