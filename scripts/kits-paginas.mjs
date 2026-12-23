// Gera, dentro de dist/, uma página por kit (/kit/<nome>-<sku>/), o feed do Google Merchant Center (/feed-google.xml)
// e acrescenta as páginas dos kits ao dist/sitemap.xml. Roda sozinho no build (npm run build:cloudflare), depois da cópia para dist/.
// Fonte única dos preços: a mesma função de /api/kits (kits/modelos.json), então página, feed e site mostram sempre o mesmo preço.
// SÓ kits novos com instalação. Seminovos/usados NÃO entram no feed (são vendidos no estado, sem troca, e o Merchant Center usa a
// política de devolução dos kits). Duto e Splitão ("a partir de") ganham página, mas ficam fora do feed: o Google exige preço fechado.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { montar } from '../netlify/functions/kits.mjs'

const SITE = 'https://arthico.com.br'
const WA = '551156144306'
const { kits } = montar()

const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const brl = (n) => 'R$ ' + Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 0 })
const milhar = (n) => Number(n).toLocaleString('pt-BR')
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const nomeKit = (k) => `${['splitao', 'multi-split'].includes(k.tipo) ? '' : k.tipo_nome + ' '}${k.marca} ${k.linha} ${k.config ? k.config + (k.tipo === 'splitao' ? '' : ' BTUs') : milhar(k.btu) + ' BTUs'}`
export const urlKit = (k) => `/kit/${slug(`${nomeKit(k)} ${k.sku}`)}/`
const ciclo = (k) => k.ciclo === 'quente e frio' ? 'Quente e frio' : 'Só frio'
const tituloFeed = (k) => `Ar-condicionado ${nomeKit(k)}${k.inverter ? ' Inverter' : ''} ${ciclo(k).replace('Só frio', 'Frio')} ${k.tensao.replace(' ', '')} com Instalação`.replace(/\s+/g, ' ').replace('Inverter Inverter', 'Inverter')
const descricao = (k) => `Kit instalado: ${nomeKit(k)} novo, com nota fiscal e garantia de fábrica, mais a instalação padrão em São Paulo pela equipe da Arthico (até 3 m de tubulação de cobre com isolamento, suporte da condensadora, dreno, mão de obra, vácuo e teste). ${ciclo(k)}, ${k.tensao}${k.inverter ? ', inverter' : ''}${k.wifi ? ', Wi-Fi' : ''}${k.evaporadoras ? `, ${k.evaporadoras} ambientes` : ''}. Metro extra de tubulação, altura e parte elétrica são orçados antes, na visita técnica. Desistência em até 7 dias com reembolso integral e 90 dias de garantia na instalação.`
const fixo = (k) => !k.a_partir_de

// Casca da página: topo, estilo e rodapé de uma página gerada por scripts/paginas.py
const base = readFileSync('dist/quanto-custa-instalar-ar-condicionado/index.html', 'utf8')
const [cabeca] = base.split('</head>')
const estilo = cabeca.slice(cabeca.indexOf('<style>'))
const rodape = base.slice(base.indexOf('<footer>'))
const vejaTambem = base.match(/<section><div class="wrap"><h2>Veja também<\/h2>[\s\S]*?<\/section>/)[0]
const CSS_KIT = `.kit{display:grid;grid-template-columns:1fr 1fr;gap:36px;align-items:start}.kit .foto{border:1px solid var(--line);border-radius:18px;background:#fff;padding:18px}.kit .foto img{width:100%;height:auto;aspect-ratio:4/3;object-fit:contain}.kit-bc a{color:var(--brand)}
.kit .preco{background:var(--bg);border-radius:16px;padding:18px 20px;margin:14px 0}.kit .preco b{display:block;font-size:34px;letter-spacing:-.02em}.kit .preco small{color:var(--muted)}
.kit dl{display:grid;grid-template-columns:auto 1fr;gap:6px 18px;margin:16px 0}.kit dt{color:var(--muted)}.kit dd{margin:0;font-weight:600}.kit .cod{font-size:13px;color:var(--muted)}
.kit .ok{color:var(--ok);font-weight:600}.inc{display:grid;grid-template-columns:1fr 1fr;gap:16px}.inc>div{border:1px solid var(--line);border-radius:16px;padding:16px 20px}.inc h3{margin:0 0 6px}
@media(max-width:820px){.kit,.inc{grid-template-columns:1fr}}</style>`

function pagina(k) {
  const nome = nomeKit(k), url = SITE + urlKit(k), foto = k.foto ? SITE + k.foto : SITE + '/og-image.png'
  const titulo = `Kit instalado ${nome} | Arthico`
  const desc = `${nome} novo com instalação padrão em São Paulo por ${k.a_partir_de ? 'a partir de ' : ''}${brl(k.preco_kit)}. Aparelho, frete e instalação num preço só. Compre pelo WhatsApp (11) 5614-4306.`
  const msg = `Olá! Quero o kit instalado ${k.sku} – ${nome} (${k.a_partir_de ? 'a partir de ' : ''}${brl(k.preco_kit)}). Meu bairro/CEP: `
  const wa = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`
  const validade = new Date(); validade.setMonth(validade.getMonth() + 1)
  const migalha = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Início', item: SITE + '/' },
    { '@type': 'ListItem', position: 2, name: k.tipo_nome, item: `${SITE}/#kits/${k.tipo}` },
    { '@type': 'ListItem', position: 3, name: nome, item: url }] }
  // Product/Offer só para preço fechado (Duto e Splitão são "a partir de" e não podem virar preço exato no Google)
  const produto = fixo(k) && { '@context': 'https://schema.org', '@type': 'Product', '@id': url + '#produto', name: `Kit instalado ${nome}`, sku: k.sku,
    image: [foto], description: descricao(k), brand: { '@type': 'Brand', name: k.marca }, category: 'Ar-condicionado > ' + k.tipo_nome, itemCondition: 'https://schema.org/NewCondition',
    offers: { '@type': 'Offer', url, price: k.preco_kit, priceCurrency: 'BRL', priceValidUntil: validade.toISOString().slice(0, 10), availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition', seller: { '@type': 'Organization', '@id': SITE + '/#empresa', name: 'Arthico Climatização' },
      shippingDetails: { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'BRL' },
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BR', addressRegion: 'SP' },
        deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 3, unitCode: 'DAY' }, transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 5, unitCode: 'DAY' } } },
      hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'BR', returnPolicyCountry: 'BR', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 7, returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/FreeReturn', refundType: 'https://schema.org/FullRefund', merchantReturnLink: SITE + '/politica-de-troca-e-devolucao/' } } }
  const ficha = [['Código', k.sku], ['Tipo', k.tipo_nome], ['Marca', k.marca], ['Linha', k.linha], ['Capacidade', k.config ? `${k.config}${k.tipo === 'splitao' ? '' : ' BTUs'} (${milhar(k.btu)} BTU/h)` : `${milhar(k.btu)} BTU/h`],
    ['Ciclo', ciclo(k)], ['Tensão', k.tensao], ['Tecnologia', k.inverter ? 'Inverter' : 'Convencional'], k.wifi && ['Wi-Fi', 'Sim'], k.evaporadoras && ['Ambientes', `${k.evaporadoras} evaporadoras`], ['Condição', 'Novo, de fábrica']].filter(Boolean)
  const head = cabeca.slice(0, cabeca.indexOf('<style>'))
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(titulo)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`)
    .replace(/<meta property="og:type" content="[^"]*">/, '<meta property="og:type" content="product">')
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(titulo)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(desc)}">`)
    .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${foto}">`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(migalha)}</script>${produto ? `\n<script type="application/ld+json">${JSON.stringify(produto)}</script>` : ''}`)
  return `${head}${estilo.replace('</style>', CSS_KIT)}
</head>
<body>
<!-- Página gerada no build por scripts/kits-paginas.mjs a partir de kits/modelos.json. -->
<div class="topbar"><div class="wrap"><nav class="publico" aria-label="Para quem é"><a href="/" class="on" aria-current="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></svg>Para sua casa</a><a href="/empresas/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17M15 9h4a1 1 0 0 1 1 1v11M2 21h20M8 7h3M8 11h3M8 15h3"/></svg>Para sua empresa</a></nav><a class="orcl" href="/orcamento-instalacao/">Orçamento de instalação</a><span>Seg a sex, 8h30 às 17h · São Paulo, SP</span></div></div>
<header><div class="wrap"><a href="/"><img src="/logo.png" alt="Arthico Climatização" width="486" height="132"></a><a class="btn wa" target="_blank" rel="noopener" href="${esc(wa)}">WhatsApp (11) 5614-4306</a></div></header>
<section><div class="wrap">
<nav class="kit-bc" style="color:var(--muted);margin-bottom:18px;font-size:14px"><a href="/">Início</a> › <a href="/#kits/${k.tipo}">${esc(k.tipo_nome)}</a> › ${esc(nome)}</nav>
<div class="kit">
  <div class="foto"><img src="${esc(k.foto || '/og-image.png')}" alt="${esc(nome)}" width="800" height="600"></div>
  <div>
    <span class="cod">${esc(k.sku)} · Kit instalado · Novo</span>
    <h1 style="font-size:clamp(26px,3.6vw,38px);line-height:1.15;margin:6px 0 4px">Kit instalado ${esc(nome)}</h1>
    <div class="preco" data-camp-kit="${esc(JSON.stringify({ sku: k.sku, nome, preco: k.preco_kit, apd: !fixo(k) }))}"><small>${k.a_partir_de ? 'Aparelho + instalação, a partir de' : 'Aparelho + instalação padrão'}</small><b>${brl(k.preco_kit)}<small data-camp-pix style="font-size:16px"></small></b><small>Aparelho novo, frete e instalação padrão em São Paulo num preço só.</small><span data-camp-cartao></span></div>
    <p data-camp-condicoes hidden></p>
    <p class="ok">${fixo(k) ? 'Disponível · entrega e instalação agendadas pelo WhatsApp' : 'Sob projeto · valor final confirmado na visita técnica'}</p>
    <a class="btn wa" style="width:100%;justify-content:center;white-space:normal" data-camp-botao target="_blank" rel="noopener" href="${esc(wa)}">Quero este kit · WhatsApp</a>
    ${fixo(k) ? `<button type="button" class="btn" data-pagar="${esc(k.sku)}" data-nome="${esc(nome)}" style="display:none">Pagar online</button>` : ''}
    <dl>${ficha.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
  </div>
</div>
</div></section>
<section style="background:var(--bg)"><div class="wrap">
<h2>O que está incluso</h2>
<div class="inc">
  <div style="background:#fff"><h3>Vem no kit</h3><ul><li>Aparelho novo, com nota fiscal e garantia de fábrica</li><li>Instalação padrão pela equipe técnica da Arthico</li><li>Até 3 m de tubulação de cobre com isolamento</li><li>Suporte da condensadora e dreno</li><li>Mão de obra, vácuo e teste de funcionamento</li></ul></div>
  <div style="background:#fff"><h3>Cobrado à parte, só se precisar</h3><ul><li>Metro extra de tubulação</li><li>Instalação em altura ou andar alto</li><li>Rede elétrica, disjuntor e tomada</li><li>Furos em concreto e acabamentos</li></ul><p class="nota">Adicionais são orçados na visita técnica, antes de qualquer serviço.${k.a_partir_de ? ' Split Duto e Splitão: preço "a partir de", porque a rede de dutos, grelhas e o projeto são confirmados na visita.' : ''}</p></div>
</div>
<p style="margin-top:18px">Atendemos São Paulo e Grande São Paulo. Desistência em até 7 dias com reembolso integral, retirada por nossa conta e 90 dias de garantia na instalação: veja a <a href="/politica-de-troca-e-devolucao/">política de troca, devolução e garantia</a>. Na dúvida sobre a capacidade, use a <a href="/calculadora-btu/">calculadora de BTU</a>.</p>
</div></section>
${vejaTambem.replace('<div class="links">', `<div class="links"><a href="/#kits/${k.tipo}">Outros kits ${esc(k.tipo_nome)}</a>`)}
${rodape}`
}

// 1) Páginas dos kits
for (const k of kits) {
  const dir = 'dist' + urlKit(k)
  mkdirSync(dir, { recursive: true })
  writeFileSync(dir + 'index.html', pagina(k))
}

// Volta do Asaas (/pagamento/?r=ok|cancelado|expirado&kit=SKU). Não confirma pagamento: quem confirma é o Asaas.
mkdirSync('dist/pagamento', { recursive: true })
writeFileSync('dist/pagamento/index.html', `${cabeca.slice(0, cabeca.indexOf('<style>'))
  .replace(/<title>[^<]*<\/title>/, '<title>Pagamento do kit | Arthico</title>\n<meta name="robots" content="noindex">')
  .replace(/<link rel="canonical"[^>]*>\n?/, '').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')}${estilo}
</head>
<body>
<!-- Página gerada no build por scripts/kits-paginas.mjs. -->
<div class="topbar"><div class="wrap"><nav class="publico" aria-label="Para quem é"><a href="/" class="on" aria-current="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></svg>Para sua casa</a><a href="/empresas/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17M15 9h4a1 1 0 0 1 1 1v11M2 21h20M8 7h3M8 11h3M8 15h3"/></svg>Para sua empresa</a></nav><a class="orcl" href="/orcamento-instalacao/">Orçamento de instalação</a><span>Seg a sex, 8h30 às 17h · São Paulo, SP</span></div></div>
<header><div class="wrap"><a href="/"><img src="/logo.png" alt="Arthico Climatização" width="486" height="132"></a></div></header>
<section><div class="wrap" style="max-width:720px">
<h1 id="t" style="font-size:clamp(26px,3.6vw,38px);line-height:1.15">Pagamento do kit</h1>
<p id="x" style="font-size:18px">Fale com a gente pelo WhatsApp para saber do seu pedido.</p>
<p><a id="w" class="btn wa" style="white-space:normal" target="_blank" rel="noopener" href="https://wa.me/${WA}">Falar pelo WhatsApp</a></p>
<p><a href="/#kits">Ver os kits</a></p>
</div></section>
<script>
(() => {
  const q = new URLSearchParams(location.search), kit = /^KIT-[A-Z]+-\\d+$/.test(q.get('kit')) ? q.get('kit') : ''
  const T = {
    ok: ['Recebemos o seu pedido', 'Assim que o Asaas confirmar o pagamento, combinamos a entrega e a instalação. Mande agora o endereço completo e o melhor dia pelo WhatsApp.', 'Agendar a instalação', 'Olá! Fiz o pagamento online do kit ' + kit + '. Quero agendar a instalação. Nome e endereço completo: '],
    cancelado: ['Pagamento não concluído', 'Você saiu antes de pagar e nada foi cobrado. Se ficou alguma dúvida, fale com a gente.', 'Falar pelo WhatsApp', 'Olá! Comecei a comprar o kit ' + kit + ' pelo site e fiquei com uma dúvida: '],
    expirado: ['O prazo para pagar acabou', 'Volte ao kit e abra o pagamento de novo, ou fale com a gente.', 'Falar pelo WhatsApp', 'Olá! O prazo para pagar o kit ' + kit + ' no site acabou. Podem me ajudar? '],
  }[q.get('r')]
  if (!T) return
  t.textContent = T[0]; x.textContent = T[1]; w.textContent = T[2]
  w.href = 'https://wa.me/${WA}?text=' + encodeURIComponent(T[3])
})()
</script>
${rodape}`)

// O simulador do site (campanha.js) e a cobrança online (kits/pagamento.json) têm de mostrar o mesmo total
const { taxas } = JSON.parse(readFileSync('kits/pagamento.json', 'utf8'))
const doSimulador = Object.fromEntries([...readFileSync('campanha.js', 'utf8').match(/^\s*taxas: \{([^}]*)\}/m)[1].matchAll(/(\d+): ([\d.]+)/g)].map(([, v, t]) => [v, Number(t)]))
if (JSON.stringify(taxas) !== JSON.stringify(doSimulador)) throw new Error('taxas diferentes em kits/pagamento.json e campanha.js')

// 2) Feed do Google Merchant Center (RSS 2.0). Só kits novos com preço fechado.
const item = (k) => {
  const campos = [
    ['g:id', k.sku], ['g:title', tituloFeed(k).slice(0, 150)], ['g:description', descricao(k)], ['g:link', SITE + urlKit(k)],
    ['g:image_link', SITE + (k.foto || '/og-image.png')], ['g:availability', 'in_stock'], ['g:price', `${Number(k.preco_kit).toFixed(2)} BRL`],
    ['g:condition', 'new'], ['g:brand', k.marca], ['g:identifier_exists', 'no'], ['g:is_bundle', 'yes'],
    ['g:google_product_category', '605'], ['g:product_type', `Ar-condicionado > Kits com instalação > ${k.tipo_nome}`],
    ['g:custom_label_0', k.tipo], ['g:custom_label_1', k.btu <= 12000 ? 'ate-12k' : k.btu <= 24000 ? '18k-24k' : 'acima-24k'],
  ]
  return `  <item>\n${campos.map(([c, v]) => `    <${c}>${esc(v)}</${c}>`).join('\n')}\n  </item>`
}
const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
  <title>Arthico Climatização · Kits de ar-condicionado com instalação</title>
  <link>${SITE}/</link>
  <description>Ar-condicionado novo com instalação padrão em São Paulo, num preço só.</description>
${kits.filter(fixo).map(item).join('\n')}
</channel>
</rss>
`
writeFileSync('dist/feed-google.xml', feed)

// 3) Sitemap: acrescenta as páginas dos kits
const hoje = new Date().toISOString().slice(0, 10)
const sm = readFileSync('dist/sitemap.xml', 'utf8')
writeFileSync('dist/sitemap.xml', sm.replace('</urlset>', kits.map((k) => `<url><loc>${SITE}${urlKit(k)}</loc><lastmod>${hoje}</lastmod></url>`).join('\n') + '\n</urlset>'))

console.log(`kits: ${kits.length} páginas, ${kits.filter(fixo).length} no feed-google.xml`)
