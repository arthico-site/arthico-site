// Página /orcamento-instalacao/: o cliente monta o orçamento, anexa fotos e vídeos e envia para a equipe confirmar.
// Pedido e arquivos vão para o Supabase (supabase/04-pedidos-instalacao.sql). Os arquivos ficam num espaço privado: só a equipe logada abre.
// Se o banco não responder, o pedido segue completo pelo WhatsApp.
import { SUPABASE_URL, SUPABASE_KEY } from '/admin/config.js'
import { calcular, nomeAparelho } from './calculo.js'

const WA = '551156144306', MAX_ARQ = 10, MAX_MB = 45, MAX_APARELHOS = 6
const $ = (id) => document.getElementById(id)
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const digitos = (s) => String(s || '').replace(/\D/g, '')

const tabela = await fetch('./precos.json', { cache: 'no-cache' }).then((r) => r.json())
// Valor de exemplo só aparece em teste, nunca no site publicado (mesma regra de campanha.js)
const teste = /^(localhost|127\.0\.0\.1|deploy-preview-\d+--arthico-site\.netlify\.app)$/.test(location.hostname)
const mostra = !tabela.exemplo || teste
document.body.classList.toggle('sem-valores', !mostra)
$('exemplo').hidden = !(tabela.exemplo && teste)
document.querySelectorAll('[data-metros]').forEach((e) => { e.textContent = tabela.metros_inclusos })
document.querySelectorAll('[data-visita]').forEach((e) => { e.textContent = mostra ? brl(tabela.visita) : 'um valor combinado antes' })

const novo = () => ({ tipo: 'hi-wall', btu: 12000, linha: tabela.metros_inclusos, eletrica: 'tem', eletrica_m: tabela.ponto_eletrico.metros_inclusos, dreno: 'tem', dreno_m: tabela.dreno.metros_inclusos })
let aparelhos = [novo()], local = null
const arquivos = { evaporadora: [], condensadora: [] }

// ---------- aparelhos ----------
const passo = (i, k, v, rotulo) => `<div class="dist"><span id="r-${i}-${k}">${rotulo}</span><div class="passo${v == null ? ' off' : ''}">
  <button type="button" data-i="${i}" data-soma="${k}" data-d="-1" aria-label="Diminuir" ${v == null || v <= 1 ? 'disabled' : ''}>−</button><output aria-labelledby="r-${i}-${k}">${v == null ? '?' : v + ' m'}</output>
  <button type="button" data-i="${i}" data-soma="${k}" data-d="1" aria-label="Aumentar" ${v == null || v >= tabela.metros_max ? 'disabled' : ''}>+</button></div>
  <label class="ns"><input type="checkbox" id="ns-${i}-${k}" data-i="${i}" data-ns="${k}" ${v == null ? 'checked' : ''}> Não sei a distância</label></div>`
const escolha = (i, k, v, titulo, dica) => `<fieldset class="op"><legend>${titulo}</legend><small>${dica}</small><div>${[['tem', 'Já tem'], ['fazer', 'Precisa fazer'], ['nao_sei', 'Não sei']].map(([o, t]) => `<label><input type="radio" id="${k}-${i}-${o}" name="${k}-${i}" value="${o}" data-i="${i}" data-op="${k}" ${v === o ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`

function desenhar() {
  const foco = document.activeElement, id = foco?.id, bt = foco?.dataset?.soma && `[data-i="${foco.dataset.i}"][data-soma="${foco.dataset.soma}"][data-d="${foco.dataset.d}"]`
  $('aparelhos').innerHTML = aparelhos.map((a, i) => {
    const t = tabela.tipos[a.tipo]
    return `<div class="ap"><div class="ap-t"><b>Aparelho ${i + 1}</b>${aparelhos.length > 1 ? `<button type="button" data-tirar="${i}">Remover</button>` : ''}</div>
    <div class="dois"><label>Tipo<select id="tipo-${i}" data-i="${i}" data-k="tipo">${Object.entries(tabela.tipos).map(([k, x]) => `<option value="${k}" ${k === a.tipo ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select></label>
    ${t.btus.length ? `<label>Capacidade<select id="btu-${i}" data-i="${i}" data-k="btu">${t.btus.map((b) => `<option value="${b}" ${b === a.btu ? 'selected' : ''}>${b.toLocaleString('pt-BR')} BTUs</option>`).join('')}</select></label>` : '<p class="nota">Conte com fotos: a equipe avalia e manda o valor.</p>'}</div>
    ${passo(i, 'linha', a.linha, 'Distância entre a unidade de dentro e a de fora')}
    ${escolha(i, 'eletrica', a.eletrica, 'Ponto elétrico', 'Fio e disjuntor próprios para o aparelho, no local.')}
    ${a.eletrica === 'fazer' ? passo(i, 'eletrica_m', a.eletrica_m, 'Distância do quadro de luz até o aparelho') : ''}
    ${escolha(i, 'dreno', a.dreno, 'Ponto de dreno', 'Cano por onde sai a água do aparelho.')}
    ${a.dreno === 'fazer' ? passo(i, 'dreno_m', a.dreno_m, 'Distância até um ralo ou saída de água') : ''}</div>`
  }).join('')
  $('mais').hidden = aparelhos.length >= MAX_APARELHOS
  if (id) $(id)?.focus({ preventScroll: true }); else if (bt) (document.querySelector(bt + ':not(:disabled)'))?.focus({ preventScroll: true })
  resumir()
}

function resumir() {
  const r = calcular(aparelhos, tabela)
  const total = !mostra || (r.semPreco && !r.total) ? 'A confirmar' : (r.semPreco ? 'a partir de ' : '') + brl(r.total)
  $('itens').innerHTML = r.partes.map((p, i) => `<li class="n">${aparelhos.length > 1 ? `${i + 1}. ` : ''}${esc(p.nome)}</li>` + p.itens.map((x) => `<li><span>${x.unidade === 'm' ? `${esc(x.descricao)} (${x.quantidade} m${mostra ? ` × ${brl(x.preco)}` : ''})` : esc(x.descricao)}</span>${mostra ? `<b>${brl(x.preco * x.quantidade)}</b>` : ''}</li>`).join('') + p.avisos.map((t) => `<li class="av">${esc(t)}</li>`).join('')).join('')
  $('total').textContent = total; $('total-m').textContent = total
}

$('aparelhos').addEventListener('change', (e) => {
  const d = e.target.dataset, a = aparelhos[d.i]; if (!a) return
  if (d.k === 'btu') a.btu = Number(e.target.value)
  if (d.k === 'tipo') { a.tipo = e.target.value; const l = tabela.tipos[a.tipo].btus; if (!l.includes(a.btu)) a.btu = l[0] ?? null }
  if (d.op) a[d.op] = e.target.value
  if (d.ns) a[d.ns] = e.target.checked ? null : d.ns === 'dreno_m' ? tabela.dreno.metros_inclusos : tabela.metros_inclusos
  desenhar()
})
$('aparelhos').addEventListener('click', (e) => {
  const d = e.target.closest('button')?.dataset; if (!d) return
  if (d.tirar) aparelhos.splice(d.tirar, 1)
  if (d.soma) aparelhos[d.i][d.soma] = Math.min(tabela.metros_max, Math.max(1, aparelhos[d.i][d.soma] + Number(d.d)))
  desenhar()
})
$('mais').onclick = () => { aparelhos.push({ ...aparelhos.at(-1) }); desenhar() }

// ---------- fotos e vídeos ----------
const TIPOS_ARQ = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'image/heif': 'heif', 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm', 'video/3gpp': '3gp' }
const todos = () => Object.values(arquivos).flat()
function verArquivos() {
  for (const g in arquivos) $('l-' + g).innerHTML = arquivos[g].map((x, i) => `<figure>${x.video ? `<video src="${x.url}" muted playsinline preload="metadata"></video><i>vídeo</i>` : `<img src="${x.url}" alt="Foto ${i + 1}">`}<button type="button" data-g="${g}" data-n="${i}" aria-label="Remover arquivo">✕</button></figure>`).join('')
}
for (const g in arquivos) {
  $('f-' + g).addEventListener('change', (e) => {
    const recusados = []
    for (const f of e.target.files) {
      if (!TIPOS_ARQ[f.type]) recusados.push(`${f.name}: formato não aceito`)
      else if (f.type.startsWith('video/') && f.size > MAX_MB * 1048576) recusados.push(`${f.name}: vídeo acima de ${MAX_MB} MB. Grave um mais curto ou mande pelo WhatsApp`)
      else if (todos().length >= MAX_ARQ) recusados.push(`${f.name}: o limite é de ${MAX_ARQ} arquivos`)
      else arquivos[g].push({ f, video: f.type.startsWith('video/'), url: URL.createObjectURL(f) })
    }
    $('erro-arq').textContent = recusados.join('. '); e.target.value = ''; verArquivos()
  })
  $('l-' + g).addEventListener('click', (e) => { const d = e.target.closest('button')?.dataset; if (d) { URL.revokeObjectURL(arquivos[d.g].splice(d.n, 1)[0].url); verArquivos() } })
}
// Reduz a foto no aparelho do cliente. Isso também tira a localização gravada na foto.
async function preparar(x) {
  if (x.video) return x.f
  const img = await createImageBitmap(x.f).catch(() => null); if (!img) return x.f
  const s = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas')
  c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return new Promise((r) => c.toBlob((b) => r(b || x.f), 'image/jpeg', 0.82))
}

// ---------- CEP ----------
const atendimento = fetch('/atendimento.json').then((r) => r.json()).catch(() => null)
async function verCep() {
  const cep = digitos($('cep').value); local = null; $('cep-r').textContent = ''
  if (cep.length !== 8) return
  $('cep').value = cep.replace(/(\d{5})(\d{3})/, '$1-$2')
  const d = await fetch(`https://viacep.com.br/ws/${cep}/json/`).then((r) => r.json()).catch(() => null)
  if (digitos($('cep').value) !== cep) return
  if (!d) return
  if (d.erro) { $('cep-r').textContent = 'Não achamos esse CEP. Confira os números.'; return }
  local = { bairro: d.bairro || '', cidade: d.localidade || '' }
  const reg = (await atendimento)?.regioes.find((r) => r.uf === d.uf && r.cidades.includes(d.localidade))
  $('cep-r').textContent = `${[d.bairro, d.localidade].filter(Boolean).join(', ')}. ${!reg ? 'Ainda não atendemos essa região de forma regular: a equipe responde se consegue ir.' : reg.taxa === 0 ? 'Atendemos sem taxa de deslocamento.' : 'Atendemos. Pode haver taxa de deslocamento, informada antes de fechar.'}`
}
$('cep').addEventListener('input', verCep)
try { const s = JSON.parse(localStorage.getItem('arthico_cep') || 'null'); if (s?.cep) { $('cep').value = s.cep; verCep() } } catch {}

// ---------- envio ----------
const cab = { apikey: SUPABASE_KEY, authorization: `Bearer ${SUPABASE_KEY}` }
function mensagem(numero, dados, enviados) {
  const r = calcular(aparelhos, tabela), m = (v) => (v == null ? 'a medir' : `${v} m`), op = { tem: 'já tem', fazer: 'precisa fazer', nao_sei: 'não sei' }
  const l = [`Olá! Montei o orçamento de instalação${numero ? ` nº ${numero}` : ''} no site.`, '']
  aparelhos.forEach((a, i) => l.push(`${i + 1}) ${nomeAparelho(a, tabela)}`, `Distância entre as unidades: ${m(a.linha)}`, `Ponto elétrico: ${op[a.eletrica]}${a.eletrica === 'fazer' ? `, ${m(a.eletrica_m)}` : ''}`, `Dreno: ${op[a.dreno]}${a.dreno === 'fazer' ? `, ${m(a.dreno_m)}` : ''}`, ''))
  if (mostra && r.total) l.push(`Estimativa do site: ${r.semPreco ? 'a partir de ' : ''}${brl(r.total)}, a confirmar${tabela.exemplo ? ' (valores de exemplo)' : ''}`)
  l.push(`Nome: ${dados.nome}`, `CEP: ${dados.cep}${local ? ` (${[local.bairro, local.cidade].filter(Boolean).join(', ')})` : ''}`)
  if (dados.obs) l.push(`Observação: ${dados.obs}`)
  const n = todos().length
  if (n) l.push(enviados === n ? `Enviei ${n} foto(s)/vídeo(s) pelo site.` : `Vou mandar ${n - enviados} foto(s)/vídeo(s) por aqui.`)
  return l.join('\n')
}

async function registrar(dados) {
  const r = calcular(aparelhos, tabela)
  const resp = await fetch(`${SUPABASE_URL}/rest/v1/rpc/pedir_instalacao`, { method: 'POST', headers: { ...cab, 'content-type': 'application/json' }, signal: AbortSignal.timeout(15000),
    body: JSON.stringify({ p: { nome: dados.nome, telefone: dados.telefone, cep: dados.cep, bairro: local?.bairro || null, cidade: local?.cidade || null, observacoes: dados.obs || null, aparelhos, total_visto: mostra ? r.total : null } }) })
  if (!resp.ok) throw new Error(await resp.text())
  return resp.json()
}
async function subir(id) {
  const lista = Object.entries(arquivos).flatMap(([g, l]) => l.map((x, i) => ({ ...x, nome: `${g}-${i + 1}` })))
  let ok = 0
  for (const [i, x] of lista.entries()) {
    $('enviar').textContent = `Enviando arquivo ${i + 1} de ${lista.length}…`
    try {
      const corpo = await preparar(x)
      const r = await fetch(`${SUPABASE_URL}/storage/v1/object/instalacoes/${id}/${x.nome}.${TIPOS_ARQ[corpo.type]}`, { method: 'POST', headers: { ...cab, 'content-type': corpo.type }, body: corpo })
      if (r.ok) ok++; else console.error('arquivo', await r.text())
    } catch (e) { console.error(e) }
  }
  return ok
}

$('form').addEventListener('submit', async (e) => {
  e.preventDefault()
  const dados = { nome: $('nome').value.trim(), telefone: digitos($('fone').value), cep: $('cep').value.trim(), obs: $('obs').value.trim() }
  const falta = !dados.nome ? ['nome', 'Preencha o seu nome.'] : ![10, 11].includes(dados.telefone.length) ? ['fone', 'Confira o WhatsApp, com DDD.'] : digitos(dados.cep).length !== 8 ? ['cep', 'Preencha o CEP do local.'] : !$('aceite').checked ? ['aceite', 'Marque a autorização para a equipe usar os seus dados e fotos.'] : null
  $('erro').textContent = falta?.[1] || ''
  if (falta) return $(falta[0]).focus()
  $('enviar').disabled = true; $('enviar').textContent = 'Enviando…'
  let pedido = null, enviados = 0
  try { pedido = await registrar(dados) } catch (x) { console.error(x) }
  if (pedido) enviados = await subir(pedido.id)
  const n = todos().length, faltam = n - enviados
  $('ok-t').textContent = pedido ? `Pedido nº ${pedido.numero} recebido` : 'Falta só mandar pelo WhatsApp'
  $('ok-p').textContent = pedido ? 'Toque no botão para avisar a equipe no WhatsApp. Ela confere as medidas e as fotos e responde por lá com o valor confirmado.' : 'O seu orçamento já está escrito na mensagem. Toque no botão e envie para a equipe.'
  $('ok-f').textContent = faltam ? `${pedido ? `${faltam} arquivo(s) não foram enviados.` : 'As fotos e os vídeos não foram junto.'} Anexe na conversa do WhatsApp.` : ''
  $('ok-wa').href = `https://wa.me/${WA}?text=${encodeURIComponent(mensagem(pedido?.numero, dados, enviados))}`
  $('monta').hidden = true; $('barra').hidden = true; $('ok').hidden = false; $('ok').focus(); $('ok').scrollIntoView({ block: 'center' })
})

desenhar()
$('monta').hidden = false; $('barra').hidden = false; $('carregando').hidden = true
