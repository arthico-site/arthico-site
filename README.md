# Arthico Climatização – site

Vitrine dos equipamentos à venda, com botão de WhatsApp.

- `index.html`: o site (HTML/CSS/JS, sem build).
- `netlify/functions/estoque.mjs`: `/api/estoque`, lê o ArkhonERP (variáveis `ARKHON_API_URL` e `ARKHON_API_KEY` no Netlify). Sem elas, usa `estoque.json`.
- `precos.json`: preços do site para itens sem preço no ERP (mercado de usados −15%).
- `netlify/functions/foto.mjs`: `/api/foto/:id`, fotos vindas do ERP.

Publicado no Netlify a cada push na main.
