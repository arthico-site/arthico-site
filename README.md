# Arthico Climatização – site e painel

Vitrine dos equipamentos à venda, com botão de WhatsApp, e o **Painel Arthico** em `/admin` para estoque, clientes, orçamentos e vendas.

## Site
- `index.html`: o site (HTML/CSS/JS, sem build).
- `seminovos/index.html` (página /seminovos/): gerada por `scripts/seminovos.mjs` a partir do `index.html` (mesmo topo, rodapé e código; o conteúdo fica no `<template id="pg-seminovos">`). O build roda o script sozinho; não edite o arquivo gerado.
- `netlify/functions/estoque.mjs`: `/api/estoque`. Ordem: 1) Painel (Supabase, view `vitrine`), 2) ArkhonERP (`ARKHON_API_URL`/`ARKHON_API_KEY`), 3) `estoque.json` + `precos.json`.
- `netlify/functions/kits.mjs`: `/api/kits`, os kits "aparelho novo + instalação padrão". Calcula no servidor: custo × (1 + margem) + instalação, arredondado. O site só recebe o preço final.
- `kits/modelos.json`: aparelhos e custo (hoje com dados de EXEMPLO; virá da tabela da Denteck). `kits/regras.json`: margem (padrão, por tipo ou por marca) e preço da instalação padrão por tipo e faixa de BTU. A pasta `/kits` não é servida pelo site.
- `netlify/functions/foto.mjs`: `/api/foto/:id`, fotos vindas do ERP.

## Busca e "Informe seu CEP"
- `busca.js` (em todas as páginas, no topo): busca kits (`/api/kits`), seminovos (`/api/estoque`) e páginas do site; e o campo de CEP, sem cadastro.
- O CEP é consultado no ViaCEP e comparado com as regras de `atendimento.json` (regiões atendidas, taxa de deslocamento, textos). Edite esse arquivo para mudar as regiões.
- O CEP fica só no navegador do cliente (localStorage) e entra sozinho nas mensagens de WhatsApp do site.
- Páginas novas: basta `<script src="/busca.js" defer></script>`; sem `<div id="bc">`, a busca entra no `<header>` antes do botão do WhatsApp.

## Empresas (`/empresas/`)
- Página para clientes corporativos, gerada por `scripts/paginas.py` (`HERO_EMPRESAS`, `CORPO['empresas']`, `CSS_EMPRESAS`). O pedido de proposta monta a mensagem e abre o WhatsApp; nada é guardado no servidor.
- A escolha "Para sua casa | Para sua empresa" (`.publico`) fica no topo de todas as páginas. Ao mudar, mude em `index.html`, `scripts/paginas.py`, `orcamento-instalacao/index.html` e `scripts/kits-paginas.mjs`.

## Nossos trabalhos (`/nossos-trabalhos/`)
- Gerada por `scripts/paginas.py` (`CORPO['trabalhos']`, `CSS_TRABALHOS`). Fotos em `fotos/trabalhos/`. Parte delas também aparece na home (`#trabalhos` no `index.html`) e em `/empresas/`.
- Antes de publicar uma foto, corte endereço, placa e rosto sem autorização. A legenda diz só o que a foto mostra.

## Orçamento de instalação (`/orcamento-instalacao/`)
- Para quem já tem o aparelho. O cliente informa distâncias, ponto elétrico e dreno, anexa fotos e vídeos e envia; a equipe confirma no painel, em Instalações.
- Preços em `orcamento-instalacao/precos.json`. Enquanto `exemplo` for `true`, os valores só aparecem em teste (localhost e prévia de PR). A conta fica em `calculo.js`, usada pela página e pelo painel.
- Rode `supabase/04-pedidos-instalacao.sql` uma vez (e de novo sempre que rodar o `01`). Sem ele, o pedido segue pelo WhatsApp e o cliente anexa as fotos na conversa.
- Fotos e vídeos ficam no espaço privado `instalacoes` do Supabase: só a equipe logada abre, com link que vale 1 hora. O envio para com 700 MB guardados; apague pedidos antigos no painel para liberar espaço.

## Campanha dos kits
- `campanha.js` (carregado sem defer em todas as páginas): faixa no topo, "no Pix" e parcelas no cartão em cada kit, simulador de parcelas e botão da campanha. Tudo se muda no bloco `CONFIG`: data final, taxas da maquininha, repassar ou não a taxa, ligar/desligar. Depois da data final a campanha some sozinha.
- Taxas de exemplo (`taxasDeExemplo: true`) só aparecem em teste (localhost e prévia de PR). No site publicado, o kit convida a simular pelo WhatsApp até as taxas reais serem preenchidas.
- Seminovos não entram na campanha.
- Topo animado da home (`#verao` no `index.html`): só aparece com a campanha em vigor (classe `camp-on` posta por `campanha.js`); depois da data final volta o topo normal. Imagens em `fotos/campanha/`.

## Pagamento online (Asaas)
- `functions/api/pagar.js` cria um Asaas Checkout por compra; CPF e cartão são digitados só no Asaas. `pagamento.js` mostra o botão "Pagar online" e a escolha de Pix ou 1x a 6x.
- Liga com o segredo `ASAAS_API_KEY` no Worker `arthico-site` (Settings → Variables and Secrets, tipo **Secret**). Sem ele, o botão não aparece. Nunca coloque a chave no repositório. Chave `$aact_hmlg_…` usa o sandbox do Asaas.
- Só kits de preço fechado e CEP sem taxa em `atendimento.json` (capital). O total no cartão usa `kits/pagamento.json`, com as mesmas taxas de `campanha.js`; o build para se forem diferentes.
- No Asaas, o site em Configurações da conta → Informações precisa ser `arthico.com.br`, para o cliente voltar à página `/pagamento/`. Essa página não confirma pagamento: confira no Asaas antes de comprar o aparelho. O CEP, o kit e a forma vão na referência externa da cobrança.
- O Asaas desativa a chave depois de 3 meses sem uso.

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

## Hospedagem
Cloudflare Pages, a cada push na main (o Netlify fica como reserva até o DNS mudar).
- Configuração do projeto na Cloudflare: build command `npm run build:cloudflare`, output directory `dist`, raiz do repositório.
- `scripts/build-cloudflare.mjs` copia só os arquivos públicos para `dist/` (sem `kits/`, `supabase/`, `scripts/`, código das funções) e junta `cloudflare/_headers` e `cloudflare/404.html`.
- Funções em `functions/` (`/api/estoque`, `/api/kits`, `/api/foto/:id`). Variáveis opcionais em Settings → Variables: `SUPABASE_URL`, `SUPABASE_KEY`, `ARKHON_API_URL`, `ARKHON_API_KEY`.
- `functions/_middleware.js` manda www.arthico.com.br para https://arthico.com.br.
- Alternativa sem Pages (painel novo da Cloudflare só oferece Workers): `wrangler.jsonc` + `worker.js` publicam o mesmo site como Worker com static assets. Build command `npm run build:cloudflare`, deploy command `npx wrangler deploy`.
- Testar local: `npm run build:cloudflare && npx wrangler pages dev dist`.

As funções em `netlify/` continuam iguais enquanto o Netlify estiver no ar.

## Google Shopping (Merchant Center) e Bing
- No build, `scripts/kits-paginas.mjs` gera em `dist/`: uma página por kit (`/kit/<nome>-<sku>/`, com dados estruturados Product/Offer), o feed `/feed-google.xml` e acrescenta os kits ao `sitemap.xml`. Tudo sai de `kits/modelos.json`, o mesmo preço do `/api/kits`.
- O feed tem só kits novos com instalação e preço fechado. Seminovos/usados ficam fora (vendidos no estado, sem troca). Duto e Splitão ("a partir de") ficam fora do feed, mas têm página.
- IndexNow (Bing): chave no arquivo `6bfa2e91233016e47f39b3442f6905bb.txt` na raiz; `scripts/indexnow.mjs` avisa o Bing das URLs do sitemap a cada build de produção (branch main).
