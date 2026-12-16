import json, os, sys, html
root = sys.argv[1]
BASE = 'https://arthico.com.br'
MAPS = 'https://www.google.com/maps/search/?api=1&amp;query=Rua+Pl%C3%A1cido+Nunes+Vieira+102+S%C3%A3o+Paulo+04436-040'
P = [
 dict(slug='calculadora-btu', tipo=None, extra='CALC', titulo='Calculadora de BTU: quantos BTUs preciso para cada cômodo? | Arthico',
  desc='Calcule grátis quantos BTUs de ar-condicionado você precisa para quarto, sala, escritório ou loja. Veja o aparelho recomendado e o kit instalado em São Paulo.',
  h1='Calculadora de BTU: qual ar-condicionado comprar para cada cômodo', curto='Calculadora de BTU',
  intro='Coloque as medidas de cada cômodo, quantas pessoas ficam nele e se bate sol da tarde. A calculadora mostra quantos BTUs você precisa, o tamanho de aparelho certo e o kit com instalação que atende.',
  faq=[('Quantos BTUs para um quarto de 12 m²?','Em geral, 9.000 BTU/h atendem um quarto de até 12 m² com 1 ou 2 pessoas e sem sol da tarde. Com sol da tarde ou mais aparelhos ligados, o ideal é 12.000 BTU/h.'),
       ('Quantos metros quadrados 12.000 BTUs refrigeram?','Cerca de 15 a 20 m² em condições normais. Com sol da tarde, muitas pessoas ou cozinha, a área atendida diminui.'),
       ('Comprar mais BTUs do que preciso é ruim?','Um aparelho muito grande liga e desliga demais e controla pior a umidade. Muito pequeno, fica ligado no máximo o tempo todo e não gela. Escolha o tamanho mais próximo acima do cálculo.'),
       ('Inverter vale a pena?','Sim, para quem usa o ar várias horas por dia. O inverter ajusta a velocidade do compressor e gasta menos energia do que o convencional.')]),
 dict(slug='ar-condicionado-usado-sao-paulo', tipo='', titulo='Ar-condicionado usado em São Paulo com preço abaixo do mercado',
  desc='Ar-condicionado usado em São Paulo: splits, piso-teto, condensadoras e self contained com preço abaixo do mercado. Retirada no Jardim Consórcio, zona sul. WhatsApp (11) 5614-4306.',
  h1='Ar-condicionado usado em São Paulo', curto='Ar-condicionado usado',
  intro='A Arthico vende ar-condicionado usado com preço abaixo do mercado em São Paulo. São equipamentos de marcas como Carrier, Trane, Midea, Elgin, Hitachi e Fujitsu, com fotos reais, código e ficha técnica de cada um. A retirada é na nossa loja no Jardim Consórcio, zona sul, e podemos cuidar da instalação.',
  faq=[('O ar-condicionado usado tem garantia?','Cada anúncio informa o estado do equipamento (funcionando, não testado, com defeito ou para peças). Usados são vendidos no estado em que se encontram. Antes de comprar, pergunte pelo WhatsApp tudo o que precisar sobre o aparelho.'),
       ('Onde retiro o equipamento?','Na Rua Plácido Nunes Vieira, 102, Jardim Consórcio, São Paulo (zona sul), de segunda a sexta, das 8h30 às 17h. A retirada é combinada pelo WhatsApp.'),
       ('Vocês instalam?','Sim. Fazemos a instalação e a manutenção em São Paulo. Peça o orçamento da instalação junto com o equipamento.'),
       ('Como compro?','Clique em "Quero este" no equipamento. O WhatsApp abre com o código do aparelho e respondemos rápido.')]),
 dict(slug='condensadora-usada', tipo='Unidade condensadora', titulo='Condensadora usada em São Paulo | Arthico',
  desc='Unidade condensadora usada com preço abaixo do mercado em São Paulo. Carrier, Trane, Midea e outras, com fotos e ficha técnica. WhatsApp (11) 5614-4306.',
  h1='Condensadora usada em São Paulo', curto='Condensadoras usadas',
  intro='Precisa trocar a unidade externa do seu ar-condicionado ou montar um sistema com custo menor? Veja as condensadoras usadas à pronta entrega na Arthico, com capacidade, gás refrigerante, alimentação elétrica e estado de cada uma.',
  faq=[('Como sei se a condensadora serve no meu sistema?','Compare a capacidade (BTU/h), o gás refrigerante (R-22, R-410A, R-407C) e a alimentação elétrica com a sua evaporadora. Se tiver dúvida, mande a etiqueta do seu aparelho pelo WhatsApp que a gente confere.'),
       ('Vocês fazem a instalação da condensadora?','Sim, instalamos e fazemos a carga de gás em São Paulo. Peça o orçamento pelo WhatsApp.')]),
 dict(slug='split-hi-wall-usado', tipo='Split hi-wall', titulo='Ar-condicionado split hi-wall usado em São Paulo | Arthico',
  desc='Split hi-wall usado com preço abaixo do mercado em São Paulo, de 9.000 a 30.000 BTU/h. Fotos reais e ficha técnica. Compre pelo WhatsApp (11) 5614-4306.',
  h1='Split hi-wall usado em São Paulo', curto='Splits hi-wall usados',
  intro='O split hi-wall é o ar-condicionado de parede mais comum em casas, apartamentos e escritórios. Na Arthico você encontra splits usados com preço abaixo do mercado, com capacidade, voltagem e estado informados em cada anúncio.',
  faq=[('Qual capacidade de split eu preciso?','Uma referência rápida é cerca de 600 a 800 BTU/h por metro quadrado, mais se o ambiente tiver muito sol, muitas pessoas ou equipamentos. Mande a medida do ambiente pelo WhatsApp que indicamos o ideal.'),
       ('Vocês instalam o split?','Sim, fazemos a instalação em São Paulo. Peça o orçamento junto com o aparelho.')]),
 dict(slug='piso-teto-usado', tipo='Split piso-teto', titulo='Ar-condicionado piso-teto usado em São Paulo | Arthico',
  desc='Ar-condicionado piso-teto usado com preço abaixo do mercado em São Paulo, para lojas, escritórios e salões. Fotos e ficha técnica. WhatsApp (11) 5614-4306.',
  h1='Piso-teto usado em São Paulo', curto='Piso-teto usados',
  intro='O piso-teto é indicado para ambientes maiores, como lojas, escritórios, restaurantes e salões. Veja os modelos usados à pronta entrega na Arthico, com preço abaixo do mercado e todas as informações de cada equipamento.',
  faq=[('Piso-teto ou split hi-wall?','O piso-teto tem mais capacidade e espalha melhor o ar em ambientes amplos. Para quartos e salas pequenas, o hi-wall costuma bastar. Fale com a gente pelo WhatsApp para escolher.')]),
 dict(slug='self-contained-usado', tipo='Self contained', titulo='Self contained usado em São Paulo | Arthico',
  desc='Ar-condicionado self contained (splitão) usado com preço abaixo do mercado em São Paulo. Carrier, Trane e outras. Fotos e ficha técnica. WhatsApp (11) 5614-4306.',
  h1='Self contained usado em São Paulo', curto='Self contained usados',
  intro='Self contained e splitão atendem grandes áreas comerciais e industriais. A Arthico tem equipamentos usados com preço abaixo do mercado e oferece orientação técnica para dimensionamento e instalação.',
  faq=[('Vocês fazem projeto e instalação de self contained?','Sim. Fazemos avaliação técnica, instalação e plano de manutenção (PMOC) para empresas em São Paulo.')]),
 dict(slug='ar-condicionado-novo-sao-paulo', tipo=None, titulo='Ar-condicionado novo em São Paulo com instalação | Arthico',
  desc='Orçamento de ar-condicionado novo em São Paulo: split inverter, piso-teto, cassete e VRF das principais marcas, com instalação. Peça pelo WhatsApp (11) 5614-4306.',
  h1='Ar-condicionado novo em São Paulo, com instalação', curto='Ar-condicionado novo',
  intro='Trabalhamos com aparelhos novos das principais marcas, como Carrier, Midea, Springer, Trane, LG, Samsung, Daikin e outras, sob encomenda e com garantia de fábrica. Diga o ambiente ou a capacidade e enviamos o orçamento do aparelho já com a instalação.',
  faq=[('Quanto tempo demora a entrega?','Depende do modelo e da marca. Informamos o prazo junto com o orçamento.'),
       ('Vocês atendem empresas?','Sim. Fazemos projetos para escritórios, lojas, indústrias e condomínios, incluindo VRF, splitão, cassete e PMOC.')]),
 dict(slug='instalacao-ar-condicionado-zona-sul-sp', tipo=None, titulo='Instalação e manutenção de ar-condicionado na zona sul de SP | Arthico',
  desc='Instalação, manutenção e limpeza de ar-condicionado na zona sul de São Paulo: Jardim Consórcio, Santo Amaro, Interlagos, Campo Grande, Jabaquara e região. WhatsApp (11) 5614-4306.',
  h1='Instalação e manutenção de ar-condicionado na zona sul de São Paulo', curto='Instalação na zona sul',
  intro='A Arthico fica no Jardim Consórcio e atende a zona sul de São Paulo e região: Santo Amaro, Interlagos, Campo Grande, Cidade Ademar, Jabaquara, Pedreira, Cidade Dutra, Socorro e bairros vizinhos. Fazemos instalação, manutenção, limpeza e PMOC para casas e empresas.',
  faq=[('Vocês atendem fora da zona sul?','Sim, atendemos toda a capital e a Grande São Paulo. Consulte pelo WhatsApp.'),
       ('Instalam aparelho comprado em outro lugar?','Sim. Mande o modelo e a foto do local que enviamos o orçamento.')]),
]
CSS = """:root{--ink:#0a1f3d;--navy:#0a2342;--brand:#0b3d82;--ice:#5ab4f0;--muted:#5d6b7c;--line:#e2e8ef;--bg:#f4f7fb;--ok:#1fa855}
*{box-sizing:border-box}body{margin:0;font:16px/1.6 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:#fff}
a{color:var(--brand)}img{display:block;max-width:100%}.wrap{max-width:1120px;margin:0 auto;padding:0 20px}
header{border-bottom:1px solid var(--line);background:#fff}header .wrap{display:flex;align-items:center;justify-content:space-between;height:68px;gap:12px}header img{height:40px;width:auto}
.btn{display:inline-flex;align-items:center;gap:8px;border-radius:999px;padding:12px 20px;font-weight:600;text-decoration:none;white-space:nowrap}.wa{background:#25d366;color:#fff}.line{border:1px solid var(--line);color:var(--ink);background:#fff}
.hero{background:linear-gradient(160deg,#071a33,#0a2342 45%,#0d3a72);color:#fff;padding:56px 0}.hero h1{font-size:clamp(28px,4.5vw,46px);line-height:1.1;margin:0 0 16px;letter-spacing:-.02em}.hero p{color:#c4d6ee;max-width:720px;font-size:18px;margin:0 0 24px}
nav.bc{font-size:14px;color:#9fb6d3;margin-bottom:14px}nav.bc a{color:#cfe2f7}
section{padding:48px 0}h2{font-size:28px;margin:0 0 18px;letter-spacing:-.01em}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:18px}.card{border:1px solid var(--line);border-radius:16px;overflow:hidden;display:flex;flex-direction:column}
.card img{aspect-ratio:4/3;object-fit:cover;background:var(--bg)}.card div{padding:14px 16px;display:flex;flex-direction:column;gap:6px;flex:1}.card small{color:var(--muted)}.card h3{font-size:16px;margin:0}.card b{font-size:20px}.card .btn{margin-top:auto;justify-content:center}
.faq details{border:1px solid var(--line);border-radius:12px;padding:14px 18px;margin-bottom:10px}.faq summary{font-weight:600;cursor:pointer}
.links{display:flex;flex-wrap:wrap;gap:10px}.links a{border:1px solid var(--line);border-radius:999px;padding:8px 14px;text-decoration:none;color:var(--ink)}
footer{background:var(--bg);border-top:1px solid var(--line);padding:28px 0;font-size:14px;color:var(--muted)}footer .wrap{display:flex;flex-wrap:wrap;gap:12px 28px;justify-content:space-between}footer a{color:inherit}
"""

CALC = """<section><div class="wrap calc">
<div id="comodos"></div>
<p><button class="btn line" type="button" id="add">+ Adicionar outro cômodo</button></p>
<div id="res"></div>
<p class="nota">Estimativa para ambientes com pé-direito de até 3 m: 600 BTU/h por m² (800 com sol da tarde), mais 600 por pessoa além da primeira e 600 por aparelho que esquenta (TV, computador, geladeira). Cozinhas ganham 20%. Para lojas, escritórios grandes ou pé-direito alto, peça uma avaliação técnica gratuita.</p>
</div></section>
<script>
const W = '551156144306', TAM = [9000, 12000, 18000, 24000, 30000, 36000, 48000, 55000, 60000]
const NOMES = { 'hi-wall': 'Split Hi-Wall', 'piso-teto': 'Split Piso Teto', cassete: 'Split Cassete', 'multi-split': 'Multi Split', splitao: 'Splitão', duto: 'Split Duto' }
const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const fmt = (v) => v.toLocaleString('pt-BR')
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
let kits = []
fetch('/api/kits').then((r) => r.ok ? r.json() : { kits: [] }).then((d) => { kits = d.kits || []; calcular() }).catch(() => {})
let n = 0
function comodo(nome) {
  const i = ++n, el = document.createElement('fieldset'); el.className = 'com'; el.dataset.i = i
  el.innerHTML = `<legend><input class="nome" value="${esc(nome || 'Cômodo ' + i)}" aria-label="Nome do cômodo"></legend>
  <label>Tipo<select class="tipo"><option value="quarto">Quarto</option><option value="sala">Sala</option><option value="escritorio">Escritório</option><option value="cozinha">Cozinha</option><option value="loja">Loja / comércio</option></select></label>
  <label>Largura (m)<input class="lar" type="number" min="1" step="0.1" inputmode="decimal" value="3"></label>
  <label>Comprimento (m)<input class="com_" type="number" min="1" step="0.1" inputmode="decimal" value="4"></label>
  <label>Pessoas<input class="pes" type="number" min="1" step="1" value="2"></label>
  <label>Aparelhos que esquentam<input class="ele" type="number" min="0" step="1" value="1"></label>
  <label>Sol<select class="sol"><option value="manha">Sem sol / sol da manhã</option><option value="tarde">Sol da tarde</option></select></label>
  ${i > 1 ? '<button type="button" class="rm" aria-label="Remover cômodo">Remover</button>' : ''}`
  document.getElementById('comodos').appendChild(el); calcular()
}
function btuDe(f) {
  const v = (c) => Math.max(0, parseFloat(f.querySelector(c).value.replace(',', '.')) || 0)
  const area = v('.lar') * v('.com_'), tipo = f.querySelector('.tipo').value
  let b = area * (f.querySelector('.sol').value === 'tarde' ? 800 : 600) + Math.max(0, v('.pes') - 1) * 600 + v('.ele') * 600
  if (tipo === 'cozinha') b *= 1.2
  return { nome: f.querySelector('.nome').value, area, tipo, btu: Math.round(b), tam: TAM.find((t) => t >= b) || null }
}
function sugestao(c) {
  if (!c.tam) return { tipo: 'splitao', txt: 'Acima de 60.000 BTU/h: o ideal é splitão ou mais de um aparelho. Fazemos a avaliação técnica sem custo.' }
  if (c.tam <= 30000) return { tipo: 'hi-wall', txt: `Um Split Hi-Wall de ${fmt(c.tam)} BTU/h atende bem este cômodo.` }
  return { tipo: c.tipo === 'loja' ? 'cassete' : 'piso-teto', txt: `Para ${fmt(c.tam)} BTU/h, o mais indicado é ${c.tipo === 'loja' ? 'cassete ou piso-teto' : 'piso-teto ou cassete'}.` }
}
function kitsPara(tipo, btu) {
  const l = kits.filter((k) => k.tipo === tipo && (!btu || k.btu >= btu)).sort((a, b) => a.btu - b.btu || a.preco_kit - b.preco_kit)
  return l.filter((k) => k.btu === (l[0] && l[0].btu)).slice(0, 2)
}
function calcular() {
  const cs = [...document.querySelectorAll('.com')].map(btuDe)
  const html = cs.map((c) => {
    const s = sugestao(c), ks = kitsPara(s.tipo, c.tam)
    const msg = `Olá! Usei a calculadora do site. ${c.nome}: ${c.area.toFixed(1).replace('.', ',')} m², deu ${fmt(c.btu)} BTU/h. Quero um orçamento.`
    return `<div class="r"><h3>${esc(c.nome)}</h3><p class="big">${c.area ? fmt(c.btu) + ' BTU/h' : '–'}<small>${c.area.toFixed(1).replace('.', ',')} m² · aparelho recomendado: <b>${c.tam ? fmt(c.tam) + ' BTU/h' : 'acima de 60.000 BTU/h'}</b></small></p><p>${s.txt}</p>
    ${ks.map((k) => `<div class="kit">${k.foto ? `<img src="${esc(k.foto)}" alt="" loading="lazy">` : ''}<div><b>Kit instalado ${esc(NOMES[k.tipo] || k.tipo)} ${esc(k.marca)} ${fmt(k.btu)} BTU/h</b><small>${esc(k.linha || '')}${k.inverter ? ' · Inverter' : ''} · aparelho novo + instalação padrão</small><span>${k.a_partir_de ? 'a partir de ' : ''}${brl(k.preco_kit)}</span></div></div>`).join('')}
    <p class="acoes"><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${W}?text=${encodeURIComponent(msg)}">Pedir orçamento no WhatsApp</a><a class="btn line" href="/#kits/${s.tipo}">Ver todos os kits ${esc(NOMES[s.tipo])}</a></p></div>`
  }).join('')
  const multi = cs.length >= 2 && cs.length <= 4 && cs.every((c) => c.tam && c.tam <= 18000)
    ? `<div class="r dica"><b>Dica:</b> com ${cs.length} cômodos pequenos, um <b>Multi Split</b> usa uma só condensadora para todos. <a href="/#kits/multi-split">Ver kits Multi Split</a></div>` : ''
  document.getElementById('res').innerHTML = html + multi
}
document.getElementById('comodos').addEventListener('input', calcular)
document.getElementById('comodos').addEventListener('click', (e) => { if (e.target.classList.contains('rm')) { e.target.closest('.com').remove(); calcular() } })
document.getElementById('add').onclick = () => comodo()
comodo('Quarto')
</script>"""
CSS_CALC = """.calc .com{border:1px solid var(--line);border-radius:16px;padding:16px 18px;margin:0 0 14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px;position:relative}
.calc legend{padding:0 6px}.calc legend input{font:600 17px inherit;border:0;border-bottom:1px dashed var(--line);padding:2px 0;width:200px;color:var(--ink)}
.calc label{display:flex;flex-direction:column;gap:4px;font-size:14px;color:var(--muted)}.calc select,.calc input[type=number]{font:inherit;font-size:15px;padding:9px 10px;border:1px solid var(--line);border-radius:10px;color:var(--ink);background:#fff}
.calc .rm{position:absolute;top:-12px;right:14px;border:1px solid var(--line);background:#fff;border-radius:999px;padding:4px 12px;cursor:pointer;color:var(--muted)}
.calc .r{background:var(--bg);border-radius:16px;padding:18px 20px;margin:14px 0}.calc .r h3{margin:0 0 4px}.calc .big{font-size:30px;font-weight:700;margin:0 0 8px;color:var(--brand)}.calc .big small{display:block;font-size:14px;font-weight:400;color:var(--muted)}
.calc .kit{display:flex;gap:14px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px;margin:8px 0}.calc .kit img{width:84px;height:64px;object-fit:contain}.calc .kit small{display:block;color:var(--muted)}.calc .kit span{font-weight:700;font-size:18px}
.calc .acoes{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0 0}.calc .nota{font-size:13.5px;color:var(--muted)}.calc .dica{background:#e8f4ff}
"""

WA = '551156144306'
def pagina(p):
    url = f'{BASE}/{p["slug"]}/'
    outros = ''.join(f'<a href="/{o["slug"]}/">{html.escape(o["curto"])}</a>' for o in P if o is not p)
    faq = ''.join(f'<details><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>' for q, a in p['faq'])
    bc = json.dumps({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":1,"name":"Início","item":BASE+"/"},{"@type":"ListItem","position":2,"name":p['curto'],"item":url}]}, ensure_ascii=False)
    msg = f'Olá! Vim pela página "{p["curto"]}" do site da Arthico.'
    estoque = (CALC if p.get('extra') == 'CALC' else '') if p['tipo'] is None else f'''<section><div class="wrap"><h2>{html.escape(p["curto"])} à pronta entrega</h2><p id="status">Carregando o estoque…</p><div class="grid" id="lista"></div>
<p style="margin-top:22px"><a class="btn line" href="/#usados">Ver todo o estoque com filtros</a></p></div></section>
<script>
const TIPO = {json.dumps(p["tipo"], ensure_ascii=False)}, W = '{WA}'
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}}[c]))
const brl = (v) => v.toLocaleString('pt-BR', {{ style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }})
;(async () => {{
  let d
  try {{ d = await fetch('/api/estoque').then((r) => {{ if (!r.ok) throw 0; return r.json() }}) }}
  catch {{ const [s, pr] = await Promise.all([fetch('/estoque.json').then((r) => r.json()), fetch('/precos.json').then((r) => r.json()).catch(() => ({{}}))]); d = {{ itens: s.itens.map((e) => ({{ ...e, preco: e.preco || pr[e.codigo]?.preco || null }})) }} }}
  const l = (d.itens || []).filter((e) => e.condicao !== 'novo' && (!TIPO || e.tipo_nome === TIPO))
  document.getElementById('status').textContent = l.length ? `${{l.length}} equipamento(s) disponível(is) agora.` : 'No momento não há unidades deste tipo. Chame no WhatsApp que avisamos quando chegar.'
  document.getElementById('lista').innerHTML = l.map((e) => `<article class="card">${{e.fotos?.[0] ? `<img loading="lazy" src="${{esc(e.fotos[0])}}" alt="${{esc(e.titulo)}}">` : ''}}<div><small>${{esc(e.codigo)}} · ${{esc(e.marca || '')}}</small><h3>${{esc(e.titulo)}}</h3><b>${{e.preco ? brl(e.preco) : 'Consulte'}}</b><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${{W}}?text=${{encodeURIComponent(`Olá! Tenho interesse no equipamento ${{e.codigo}} – ${{e.titulo}}. Ainda está disponível?`)}}">Quero este · WhatsApp</a></div></article>`).join('')
}})()
</script>'''
    return f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(p["titulo"])}</title>
<meta name="description" content="{html.escape(p["desc"])}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="Arthico Climatização">
<meta property="og:url" content="{url}"><meta property="og:title" content="{html.escape(p["titulo"])}"><meta property="og:description" content="{html.escape(p["desc"])}">
<meta property="og:image" content="{BASE}/og-image.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<script type="application/ld+json">{bc}</script>
<style>{CSS}{CSS_CALC if p.get('extra') == 'CALC' else ''}</style>
</head>
<body>
<!-- Página gerada por scripts/paginas.py: edite o script, não este arquivo. -->
<header><div class="wrap"><a href="/"><img src="/logo.png" alt="Arthico Climatização" width="486" height="132"></a><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/{WA}?text={html.escape(msg).replace(' ', '%20')}">WhatsApp (11) 5614-4306</a></div></header>
<div class="hero"><div class="wrap"><nav class="bc"><a href="/">Início</a> › {html.escape(p["curto"])}</nav><h1>{html.escape(p["h1"])}</h1><p>{html.escape(p["intro"])}</p>
<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/{WA}?text={html.escape(msg).replace(' ', '%20')}">Falar no WhatsApp</a></div></div>
{estoque}
<section style="background:var(--bg)"><div class="wrap faq"><h2>Perguntas frequentes</h2>{faq}</div></section>
<section><div class="wrap"><h2>Veja também</h2><div class="links"><a href="/">Página inicial</a>{outros}</div></div></section>
<footer><div class="wrap"><span>© Arthico Climatização</span><a href="{MAPS}" target="_blank" rel="noopener">Rua Plácido Nunes Vieira, 102 · Jardim Consórcio · São Paulo, SP · CEP 04436-040</a><span>Seg a sex, 8h30 às 17h · WhatsApp (11) 5614-4306</span></div></footer>
</body>
</html>
'''
for p in P:
    os.makedirs(os.path.join(root, p['slug']), exist_ok=True)
    open(os.path.join(root, p['slug'], 'index.html'), 'w').write(pagina(p))
urls = [('', '1.0', 'daily')] + [(p['slug'] + '/', '0.8', 'daily' if p['tipo'] is not None else 'monthly') for p in P]
urls = [(u, '0.9' if u == 'calculadora-btu/' else pr, f) for u, pr, f in urls]
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
    f'  <url>\n    <loc>{BASE}/{u}</loc>\n    <lastmod>2026-12-16</lastmod>\n    <changefreq>{f}</changefreq>\n    <priority>{pr}</priority>\n  </url>\n' for u, pr, f in urls) + '</urlset>\n'
open(os.path.join(root, 'sitemap.xml'), 'w').write(sm)
links = ' · '.join(f'<a href="/{p["slug"]}/">{html.escape(p["curto"])}</a>' for p in P)
print(links)
