/*
 * Busca do site e "Informe seu CEP" (Arthico Climatização).
 *
 * Funciona em todas as páginas: se a página tiver <div id="bc"></div> no topo, a busca e o CEP entram ali;
 * se não tiver (páginas geradas por scripts/paginas.py e scripts/kits-paginas.mjs), entram no <header>, antes do botão do WhatsApp.
 *
 * Busca: procura nos kits com instalação (/api/kits), nos seminovos (/api/estoque) e nas páginas do site.
 *   Entende "split 12000", "12.000", "12k", "midea", "piso teto", "hiwall", "EQ-0005"…
 * CEP: consulta o endereço no ViaCEP, diz se a região é atendida e se tem taxa (regras em /atendimento.json),
 *   guarda o CEP no navegador e acrescenta o CEP e o bairro nas mensagens de WhatsApp do site.
 *   Não pede cadastro nem guarda nada no servidor.
 */
(function () {
  if (window.__arthicoBusca) return
  window.__arthicoBusca = true

  // ---------- utilidades ----------
  const brl = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const CHAVE_CEP = 'arthico_cep'

  // ---------- estilo ----------
  const css = `
.bc{display:flex;align-items:center;gap:10px;flex:1;min-width:0;max-width:620px;margin:0 8px}
.bc-busca{position:relative;flex:1;min-width:0}
.bc-busca form{display:flex;align-items:center;height:44px;border:1.5px solid #d5deea;border-radius:999px;background:#fff;padding:0 6px 0 16px;transition:border-color .15s,box-shadow .15s}
.bc-busca form:focus-within{border-color:#0d47a1;box-shadow:0 0 0 4px rgba(13,71,161,.1)}
.bc-busca input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:500 15px/1 inherit;color:#0a1f3d;padding:0}
.bc-busca input::placeholder{color:#7a8aa0}
.bc-busca input::-webkit-search-cancel-button{display:none}
.bc-busca button{flex:none;width:34px;height:34px;border:0;border-radius:50%;background:#0d47a1;color:#fff;display:grid;place-items:center;cursor:pointer}
.bc-busca button svg{width:17px;height:17px}
.bc-res{position:absolute;left:0;right:0;top:calc(100% + 8px);background:#fff;border:1px solid #e3e9f1;border-radius:16px;box-shadow:0 22px 50px rgba(10,31,61,.18);max-height:min(70vh,560px);overflow:auto;z-index:60;padding:6px}
.bc-res[hidden]{display:none}
.bc-res h6{margin:10px 12px 4px;font-size:11.5px;letter-spacing:.12em;text-transform:uppercase;color:#7a8aa0;font-weight:700}
.bc-res a{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:10px;text-decoration:none;color:#0a1f3d}
.bc-res a:hover,.bc-res a.on{background:#f1f5fa}
.bc-res img,.bc-res .ic{flex:none;width:46px;height:46px;border-radius:8px;object-fit:contain;background:#f5f8fc;display:grid;place-items:center;font-size:20px}
.bc-res span{min-width:0;flex:1}
.bc-res b{display:block;font-weight:600;font-size:14.5px;line-height:1.3;overflow:hidden;text-overflow:ellipsis}
.bc-res small{display:block;font-size:12.5px;color:#5b6b82;margin-top:2px}
.bc-res em{flex:none;font-style:normal;font-weight:700;color:#0d47a1;white-space:nowrap;font-size:14.5px}
.bc-res .vz{padding:14px 12px;color:#5b6b82;font-size:14px}
.bc-res .wa{margin:6px 4px 4px;justify-content:center;background:#e9fbf0;color:#128c4b;font-weight:600;font-size:14px}
.bc-res .wa:hover,.bc-res .wa.on{background:#d6f7e3}
.bc-cep{position:relative;flex:none}
.bc-cep>button{display:flex;align-items:center;gap:8px;height:44px;padding:0 12px;border:0;border-radius:12px;background:transparent;color:#0a1f3d;font:500 14px/1.15 inherit;cursor:pointer;text-align:left}
.bc-cep>button:hover{background:#f1f5fa}
.bc-cep>button svg{width:24px;height:24px;flex:none;color:#0d47a1}
.bc-cep>button small{display:block;font-size:11.5px;color:#5b6b82;font-weight:500}
.bc-cep>button b{display:block;font-weight:600;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bc-pop{position:absolute;right:0;top:calc(100% + 10px);width:330px;background:#fff;border:1px solid #e3e9f1;border-radius:16px;box-shadow:0 22px 50px rgba(10,31,61,.18);padding:18px;z-index:60;color:#0a1f3d;font-size:14px;line-height:1.45}
.bc-pop[hidden]{display:none}
.bc-pop .x{position:absolute;top:10px;right:10px;width:30px;height:30px;border:0;background:transparent;font-size:18px;color:#5b6b82;cursor:pointer;border-radius:8px}
.bc-pop .x:hover{background:#f1f5fa}
.bc-pop h5{margin:0 26px 4px 0;font-size:16px;color:#0d47a1}
.bc-pop p{margin:0 0 12px;color:#5b6b82}
.bc-pop form{display:flex;gap:8px}
.bc-pop input{flex:1;min-width:0;height:42px;border:1.5px solid #d5deea;border-radius:10px;padding:0 12px;font:600 16px/1 inherit;letter-spacing:.04em;color:#0a1f3d}
.bc-pop input:focus{outline:0;border-color:#0d47a1}
.bc-pop form button{height:42px;border:0;border-radius:10px;background:#0d47a1;color:#fff;font:600 14px/1 inherit;padding:0 16px;cursor:pointer}
.bc-pop form button:disabled{opacity:.6;cursor:wait}
.bc-pop .nao{display:inline-block;margin-top:8px;font-size:12.5px;color:#0d47a1}
.bc-r{margin-top:14px;padding:12px 14px;border-radius:12px;background:#f1f5fa}
.bc-r.ok{background:#e9fbf0}.bc-r.ok b{color:#128c4b}
.bc-r.cons{background:#fff6e5}.bc-r.cons b{color:#9a5b00}
.bc-r.erro{background:#fdecec}.bc-r.erro b{color:#b42318}
.bc-r b{display:block;font-size:14.5px;margin-bottom:2px}
.bc-r span{display:block;color:#33425a}
.bc-r .end{font-size:12.5px;color:#5b6b82;margin-top:6px}
.bc-r .tx{margin-top:6px;font-weight:600;color:#0a1f3d}
.bc-r a.waz{display:flex;justify-content:center;margin-top:10px;padding:10px;border-radius:10px;background:#25d366;color:#fff;font-weight:600;text-decoration:none}
.bc-host{flex-wrap:wrap}
@media (max-width:980px){.bc{max-width:none}}
@media (max-width:720px){
  .bc-host{height:auto!important;min-height:60px;padding-top:8px;padding-bottom:10px;row-gap:8px}
  .bc{order:5;flex:1 1 100%;max-width:none;margin:0;position:relative}
  .bc-busca{position:static}.bc-res{top:calc(100% + 6px)}
  .bc-res em{font-size:13.5px}
  .bc-cep>button{padding:0 6px;gap:6px}.bc-cep>button small{display:none}.bc-cep>button b{max-width:112px;font-size:13.5px}
  .bc-host>a>img{height:34px}
  .bc-host>.btn.wa{padding:10px 12px;font-size:13px}
  .bc-pop{position:fixed;left:12px;right:12px;top:auto;bottom:12px;width:auto}
}
`
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st)

  // ---------- onde entra ----------
  let alvo = document.getElementById('bc')
  if (!alvo) {
    const wrap = document.querySelector('header .wrap'); if (!wrap) return
    alvo = document.createElement('div')
    const wa = wrap.querySelector('.btn.wa'); wa ? wrap.insertBefore(alvo, wa) : wrap.appendChild(alvo)
  }
  alvo.className = 'bc'
  alvo.parentElement.classList.add('bc-host')
  alvo.innerHTML = `
<div class="bc-busca" role="search">
  <form autocomplete="off"><input type="search" id="bc-q" placeholder="Buscar: split 12000, Midea…" aria-label="Buscar no site" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="bc-res" enterkeyhint="search">
  <button type="submit" aria-label="Buscar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button></form>
  <div class="bc-res" id="bc-res" role="listbox" hidden></div>
</div>
<div class="bc-cep">
  <button type="button" id="bc-cep-b" aria-haspopup="dialog" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg><span id="bc-cep-t"><small>Instalação na sua região?</small><b>Informe seu CEP</b></span></button>
  <div class="bc-pop" id="bc-pop" role="dialog" aria-label="Informe seu CEP" hidden>
    <button type="button" class="x" aria-label="Fechar">✕</button>
    <h5>Atendemos a sua região?</h5>
    <p>Informe o CEP do local da instalação para saber se atendemos e se há taxa de deslocamento.</p>
    <form><input id="bc-cep-i" inputmode="numeric" autocomplete="postal-code" placeholder="00000-000" maxlength="9" aria-label="CEP"><button type="submit">Consultar</button></form>
    <a class="nao" href="https://buscacepinter.correios.com.br/app/endereco/index.php" target="_blank" rel="noopener">Não sei meu CEP</a>
    <div id="bc-cep-r"></div>
  </div>
</div>`

  // ================= BUSCA =================
  const q = document.getElementById('bc-q'), res = document.getElementById('bc-res')
  // Páginas e categorias do site (palavras extras ajudam a achar: "quanto custa", "manutenção"…)
  const PAGINAS = [
    ['cat', 'Split Hi-Wall', 'Kits com instalação', '/#kits/hi-wall', 'split hi wall hiwall parede quarto sala'],
    ['cat', 'Split Piso Teto', 'Kits com instalação', '/#kits/piso-teto', 'split piso teto loja salao'],
    ['cat', 'Split Cassete', 'Kits com instalação', '/#kits/cassete', 'split cassete k7 forro embutido'],
    ['cat', 'Split Duto', 'Kits com instalação', '/#kits/duto', 'split duto dutado built in forro'],
    ['cat', 'Multi Split', 'Kits com instalação', '/#kits/multi-split', 'multi split bi split tri split varios ambientes'],
    ['cat', 'Splitão', 'Kits com instalação', '/#kits/splitao', 'splitao self contained galpao industria tr'],
    ['cat', 'Todos os kits com instalação', 'Aparelho novo + instalação num preço só', '/#kits', 'kit kits novo instalado instalacao todos'],
    ['cat', 'Seminovos e usados', 'Pronta entrega, vendidos no estado', '/seminovos/', 'seminovo seminovos usado usados pronta entrega oportunidade condensadora self contained'],
    ['pg', 'Calculadora de BTU', 'Quantos BTUs para cada cômodo', '/calculadora-btu/', 'calculadora btu quantos btus capacidade comodo tamanho'],
    ['pg', 'Qual ar-condicionado escolher', 'Split, piso-teto, cassete, duto…', '/qual-ar-condicionado-escolher/', 'qual tipo escolher diferenca comparar'],
    ['pg', 'Inverter ou convencional', 'Simule a conta de luz', '/inverter-ou-convencional/', 'inverter convencional economia energia conta luz'],
    ['pg', 'Orçamento de instalação', 'Já tem o aparelho? Monte o orçamento', '/orcamento-instalacao/', 'orcamento instalacao instalar montar valor preco visita tecnica ponto eletrico dreno'],
    ['pg', 'Quanto custa instalar ar-condicionado', 'O que muda o preço da instalação', '/quanto-custa-instalar-ar-condicionado/', 'quanto custa preco valor instalar instalacao'],
    ['pg', 'Limpeza e manutenção', 'De quanto em quanto tempo', '/limpeza-manutencao-ar-condicionado/', 'limpeza manutencao higienizacao preventiva pmoc'],
    ['pg', 'Facilities e manutenção predial', 'Redes de lojas, comércios e condomínios', '/facilities-manutencao-predial-sao-paulo/', 'facilities manutencao predial condominio loja rede eletrica hidraulica civil pmoc empresa contrato'],
    ['pg', 'Climatização para empresas', 'Projeto, VRF, splitão e PMOC', '/empresas/', 'empresa empresas proposta escritorio loja banco agencia orgao publico prefeitura industria manutencao contrato vrf projeto pmoc comercial corporativo'],
    ['pg', 'Nossos trabalhos', 'Fotos de serviços da nossa equipe', '/nossos-trabalhos/', 'trabalhos fotos obras servicos portfolio instalacoes feitas galeria'],
    ['pg', 'Instalação na zona sul de SP', 'Instalação e manutenção', '/instalacao-ar-condicionado-zona-sul-sp/', 'zona sul instalacao santo amaro jabaquara saude'],
    ['pg', 'Ar-condicionado novo em São Paulo', 'Kits com instalação', '/ar-condicionado-novo-sao-paulo/', 'novo novos comprar'],
    ['pg', 'Troca, devolução e garantia', 'Política da Arthico', '/politica-de-troca-e-devolucao/', 'troca devolucao garantia arrependimento reembolso politica'],
    ['pg', 'Fale conosco', 'WhatsApp (11) 5614-4306 · Seg a sex, 8h30 às 17h', '/#contato', 'contato fale conosco telefone whatsapp endereco horario visita'],
  ].map(([g, titulo, sub, url, extra]) => ({ g, titulo, sub, url, ic: g === 'cat' ? '❄' : '📄', txt: norm(`${titulo} ${sub} ${extra}`) }))

  // Mesmo nome e endereço das páginas de kit geradas por scripts/kits-paginas.mjs
  const kNome = (k) => `${['splitao', 'multi-split'].includes(k.tipo) ? '' : k.tipo_nome + ' '}${k.marca} ${k.linha} ${k.config ? k.config + (k.tipo === 'splitao' ? '' : ' BTUs') : Number(k.btu).toLocaleString('pt-BR') + ' BTUs'}`
  const kUrl = (k) => `/kit/${slug(`${kNome(k)} ${k.sku}`)}/`
  // Capacidade nas formas que o cliente digita: 12000, 12.000, 12k, 12 mil
  const formasBtu = (v) => { v = Number(v); if (!v) return ''; const k = Math.round(v / 1000); return `${v} ${k}k ${k}mil btu btus` }
  const json = (u) => fetch(u).then((r) => { if (!r.ok) throw 0; return r.json() })

  let indice = null, carregando = null
  function carregarIndice() {
    if (indice) return Promise.resolve(indice)
    if (carregando) return carregando
    const kits = json('/api/kits').then((d) => (d.kits || []).map((k) => ({
      g: 'kit', titulo: kNome(k), url: kUrl(k), img: k.foto,
      sub: `Kit novo com instalação · ${k.sku}`, preco: k.preco_kit ? (k.a_partir_de ? 'a partir de ' : '') + brl(k.preco_kit) : '',
      txt: norm(`${kNome(k)} ${k.tipo_nome} ${k.tipo} ${k.marca} ${k.linha} ${k.sku} ${formasBtu(k.btu)} ${k.config || ''} ${k.ciclo || ''} ${k.inverter ? 'inverter' : ''} ${k.wifi ? 'wifi wi-fi' : ''} ${k.tensao || ''} novo kit instalacao split`),
    }))).catch(() => [])
    const semi = json('/api/estoque').catch(() => json('/estoque.json')).then((d) => (d.itens || []).map((e) => ({
      g: 'semi', titulo: e.titulo, url: `/seminovos/#${encodeURIComponent(e.codigo)}`, img: e.fotos?.[0],
      sub: `${e.codigo} · ${e.condicao === 'novo' ? 'Novo' : 'Usado'}${e.situacao === 'reservado' ? ' · Reservado' : ''}`, preco: Number(e.preco) > 0 ? brl(e.preco) : 'Consulte',
      txt: norm(`${e.titulo} ${e.codigo} ${e.marca || ''} ${e.modelo || ''} ${e.tipo_nome || ''} ${formasBtu(e.capacidade_btu)} ${e.fluido || ''} ${e.alimentacao || ''} usado usados seminovo seminovos`),
    }))).catch(() => [])
    carregando = Promise.all([kits, semi]).then(([k, s]) => (indice = { kit: k, semi: s }))
    return carregando
  }

  // Palavras que não ajudam a achar (ex.: "ar condicionado de 12000 btus")
  const VAZIAS = new Set(['ar', 'condicionado', 'aparelho', 'de', 'do', 'da', 'dos', 'das', 'para', 'pra', 'com', 'e', 'o', 'a', 'um', 'uma', 'btu', 'btus', 'btu/h', 'quero', 'preco', 'kit'])
  function termos(texto) {
    let t = norm(texto).replace(/(\d)\.(\d{3})/g, '$1$2').replace(/(\d+)\s*mil\b/g, '$1k').replace(/(\d)\s*btus?(\/h)?\b/g, '$1 ').replace(/[^a-z0-9k/\- ]+/g, ' ')
    return t.split(/[\s\-/]+/).filter((w) => w && !VAZIAS.has(w))
  }
  // Números valem inteiros (12000 não acha 120000); palavras valem pelo começo ou pelo meio ("hiwall" acha "hi-wall")
  const bate = (item, ts) => ts.every((w) => /^\d{4,}$|^\d+k$/.test(w) ? new RegExp(`(^|[^0-9])${w}([^0-9]|$)`).test(item.txt)
    : /^\d+$/.test(w) ? new RegExp(`(^|[^0-9])${w}`).test(item.txt) : item.txt.includes(w) || item.txt.replace(/[\s\-]/g, '').includes(w))

  let lista = [], sel = -1
  function mostrar() {
    const texto = q.value.trim()
    if (!texto) { fechar(); return }
    const ts = termos(texto)
    const achar = (arr, n) => ts.length ? arr.filter((i) => bate(i, ts)).slice(0, n) : []
    const cats = achar(PAGINAS, 4)
    const grupos = indice ? [['Kits com instalação', achar(indice.kit, 6)], ['Seminovos à pronta entrega', achar(indice.semi, 5)], ['Categorias e páginas', cats]] : [['Categorias e páginas', cats]]
    lista = []
    let h = ''
    for (const [nome, itens] of grupos) {
      if (!itens.length) continue
      h += `<h6>${nome}</h6>`
      for (const i of itens) {
        lista.push(i.url)
        h += `<a href="${esc(i.url)}" role="option" data-i="${lista.length - 1}">${i.img ? `<img src="${esc(i.img)}" alt="" loading="lazy">` : `<i class="ic">${i.ic || '❄'}</i>`}<span><b>${esc(i.titulo)}</b><small>${esc(i.sub)}</small></span>${i.preco ? `<em>${esc(i.preco)}</em>` : ''}</a>`
      }
    }
    if (!lista.length) h = indice ? `<div class="vz">Nada encontrado para “${esc(texto)}”. Tente outra palavra, como a marca (Midea, LG) ou a capacidade (12000).</div>` : '<div class="vz">Buscando…</div>'
    const waUrl = `https://wa.me/551156144306?text=${encodeURIComponent(`Olá! Procurei no site por "${texto}". Vocês têm?`)}`
    lista.push(waUrl)
    h += `<a class="wa" href="${esc(waUrl)}" target="_blank" rel="noopener" data-i="${lista.length - 1}">Não achou? Pergunte no WhatsApp</a>`
    res.innerHTML = h; res.hidden = false; q.setAttribute('aria-expanded', 'true'); sel = -1
  }
  function fechar() { res.hidden = true; q.setAttribute('aria-expanded', 'false'); sel = -1 }
  function marcar(n) {
    const as = res.querySelectorAll('a[data-i]'); if (!as.length) return
    sel = (n + as.length) % as.length
    as.forEach((a, i) => a.classList.toggle('on', i === sel)); as[sel].scrollIntoView({ block: 'nearest' })
  }
  function ir(url) {
    fechar()
    if (url.startsWith('https://')) { window.open(url, '_blank', 'noopener'); return }
    const u = new URL(url, location.href)
    if (u.pathname === location.pathname && u.hash) { if (location.hash === u.hash) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = u.hash; q.blur() }
    else location.href = u.href
  }

  let tempo
  q.addEventListener('input', () => { clearTimeout(tempo); tempo = setTimeout(mostrar, 120) })
  q.addEventListener('focus', () => { carregarIndice().then(() => { if (document.activeElement === q && q.value.trim()) mostrar() }); if (q.value.trim()) mostrar() })
  carregarIndice().then(() => { if (!res.hidden) mostrar() })
  q.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown') { ev.preventDefault(); if (res.hidden) mostrar(); marcar(sel + 1) }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); marcar(sel - 1) }
    else if (ev.key === 'Escape') { fechar() }
  })
  q.form.addEventListener('submit', (ev) => {
    ev.preventDefault()
    if (!q.value.trim()) { q.focus(); return }
    carregarIndice().then(() => { mostrar(); ir(lista[sel >= 0 ? sel : 0]) })
  })
  res.addEventListener('click', (ev) => {
    const a = ev.target.closest('a[data-i]'); if (!a || a.target === '_blank') { fechar(); return }
    ev.preventDefault(); ir(a.getAttribute('href'))
  })
  document.addEventListener('click', (ev) => { if (!ev.target.closest('.bc-busca')) fechar() })

  // ================= CEP =================
  const bCep = document.getElementById('bc-cep-b'), pop = document.getElementById('bc-pop'), iCep = document.getElementById('bc-cep-i'), rCep = document.getElementById('bc-cep-r'), tCep = document.getElementById('bc-cep-t')
  const fmtCep = (c) => c.replace(/\D/g, '').slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2')
  let salvo = null
  try { salvo = JSON.parse(localStorage.getItem(CHAVE_CEP) || 'null') } catch {}

  let regras = null
  const carregarRegras = () => regras ? Promise.resolve(regras) : json('/atendimento.json').then((r) => (regras = r)).catch(() => (regras = { regioes: [], fora: { atende: false, titulo: 'Consulte', texto: 'Fale com a gente no WhatsApp para confirmar o atendimento.' } }))

  // Qual regra de /atendimento.json vale para o endereço: primeiro pela cidade, depois pelas faixas de CEP
  function regiao(end, r) {
    const cid = norm(end.cidade).replace(/-/g, ' '), uf = (end.uf || '').toUpperCase(), n = Number(end.cep)
    for (const g of r.regioes || []) {
      if (cid && (!g.uf || g.uf === uf) && (g.cidades || []).some((c) => norm(c).replace(/-/g, ' ') === cid)) return g
    }
    if (!cid) for (const g of r.regioes || []) if ((g.faixas_cep || []).some(([a, b]) => n >= Number(a) && n <= Number(b))) return g
    return r.fora || { atende: false }
  }

  async function consultar(cep) {
    let end = { cep }
    try {
      const d = await json(`https://viacep.com.br/ws/${cep}/json/`)
      if (d.erro) return { erro: 'CEP não encontrado. Confira os números.' }
      end = { cep, bairro: d.bairro, cidade: d.localidade, uf: d.uf, rua: d.logradouro }
    } catch { /* sem internet ou ViaCEP fora do ar: decide só pela faixa do CEP */ }
    const r = await carregarRegras()
    const g = regiao(end, r)
    return { ...end, atende: !!g.atende, regiao: g.nome || '', titulo: g.titulo || (g.atende ? 'Atendemos a sua região' : 'Consulte'), texto: g.texto || '', taxa: g.taxa }
  }

  function local(s) { return [s.bairro, s.cidade && `${s.cidade}${s.uf ? '/' + s.uf : ''}`].filter(Boolean).join(', ') }
  function rotulo() {
    tCep.innerHTML = salvo ? `<small>${salvo.atende ? 'Atendemos em' : 'Seu CEP'}</small><b>${esc(salvo.bairro || salvo.cidade || fmtCep(salvo.cep))}</b>` : '<small>Instalação na sua região?</small><b>Informe seu CEP</b>'
    bCep.title = salvo ? `CEP ${fmtCep(salvo.cep)}${local(salvo) ? ' · ' + local(salvo) : ''}` : ''
  }
  function resultado(s) {
    if (s.erro) { rCep.innerHTML = `<div class="bc-r erro"><b>${esc(s.erro)}</b></div>`; return }
    const tx = typeof s.taxa === 'number' ? (s.taxa > 0 ? `Taxa de deslocamento: ${brl(s.taxa)}` : 'Sem taxa de deslocamento') : ''
    const msg = `Olá! Meu CEP é ${fmtCep(s.cep)}${local(s) ? ` (${local(s)})` : ''}. Vocês atendem aqui?`
    rCep.innerHTML = `<div class="bc-r ${s.atende ? 'ok' : 'cons'}"><b>${esc(s.titulo)}</b>${s.texto ? `<span>${esc(s.texto)}</span>` : ''}${tx ? `<span class="tx">${esc(tx)}</span>` : ''}
      <span class="end">CEP ${fmtCep(s.cep)}${s.rua ? ' · ' + esc(s.rua) : ''}${local(s) ? ' · ' + esc(local(s)) : ''}</span>
      ${s.atende ? '' : `<a class="waz" href="https://wa.me/551156144306?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Perguntar no WhatsApp</a>`}</div>`
  }
  function abrirPop() { pop.hidden = false; bCep.setAttribute('aria-expanded', 'true'); if (salvo) { iCep.value = fmtCep(salvo.cep); resultado(salvo) } setTimeout(() => iCep.focus(), 0) }
  function fecharPop() { pop.hidden = true; bCep.setAttribute('aria-expanded', 'false') }

  bCep.addEventListener('click', () => pop.hidden ? abrirPop() : fecharPop())
  pop.querySelector('.x').addEventListener('click', fecharPop)
  document.addEventListener('click', (ev) => { if (!pop.hidden && !ev.target.closest('.bc-cep')) fecharPop() })
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !pop.hidden) { fecharPop(); bCep.focus() } })
  iCep.addEventListener('input', () => { iCep.value = fmtCep(iCep.value) })
  pop.querySelector('form').addEventListener('submit', async (ev) => {
    ev.preventDefault()
    const cep = iCep.value.replace(/\D/g, '')
    if (cep.length !== 8) { resultado({ erro: 'Digite os 8 números do CEP.' }); iCep.focus(); return }
    const b = pop.querySelector('form button'); b.disabled = true; b.textContent = '…'
    const s = await consultar(cep)
    b.disabled = false; b.textContent = 'Consultar'
    resultado(s)
    if (!s.erro) {
      salvo = s; rotulo()
      try { localStorage.setItem(CHAVE_CEP, JSON.stringify(s)) } catch {}
      document.dispatchEvent(new CustomEvent('arthico:cep', { detail: s }))
    }
  })
  rotulo()

  // ---------- CEP nas mensagens de WhatsApp ----------
  // Na hora do clique, acrescenta o CEP e o bairro ao texto de qualquer link wa.me do site (inclusive botões criados depois).
  function comCep(a) {
    if (!salvo) return
    let u; try { u = new URL(a.href) } catch { return }
    if (!/(^|\.)wa\.me$|api\.whatsapp\.com$/.test(u.hostname)) return
    const t = u.searchParams.get('text') || ''
    if (/\b\d{5}-?\d{3}\b/.test(t)) return // já tem CEP
    const info = `${fmtCep(salvo.cep)}${local(salvo) ? ` (${local(salvo)})` : ''}`
    u.searchParams.set('text', /bairro\/CEP:\s*$/i.test(t) ? t.replace(/\s*$/, ' ') + info : `${t}${t ? '\n\n' : ''}Meu CEP: ${info}`)
    u.search = [...u.searchParams].map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&') // espaço como %20, não "+"
    a.href = u.toString()
  }
  const aoClicar = (ev) => { const a = ev.target.closest && ev.target.closest('a[href]'); if (a) comCep(a) }
  document.addEventListener('click', aoClicar, true)
  document.addEventListener('auxclick', aoClicar, true)
})()
