# Arthico Climatização – site

Vitrine dos equipamentos à venda, com botão de WhatsApp.

- `index.html`: o site (HTML/CSS/JS, sem build).
- `netlify/functions/estoque.mjs`: `/api/estoque`, lê o ArkhonERP (variáveis `ARKHON_API_URL` e `ARKHON_API_KEY` no Netlify). Sem elas, usa `estoque.json`.
- `precos.json`: preços do site para itens sem preço no ERP (mercado de usados −15%).
- `netlify/functions/kits.mjs`: `/api/kits`, os kits "aparelho novo + instalação padrão". Calcula no servidor: custo × (1 + margem) + instalação, arredondado. O site só recebe o preço final.
- `kits/modelos.json`: aparelhos e custo (hoje com dados de EXEMPLO; virá da tabela da Denteck). `kits/regras.json`: margem (padrão, por tipo ou por marca) e preço da instalação padrão por tipo e faixa de BTU. A pasta `/kits` não é servida pelo site.
- `netlify/functions/foto.mjs`: `/api/foto/:id`, fotos vindas do ERP.

Publicado no Netlify a cada push na main.
