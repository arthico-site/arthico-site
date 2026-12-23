// Pedidos de instalação feitos em /orcamento-instalacao/: a equipe vê as fotos, confere as medidas, confirma e gera o orçamento.
import { html, useState, useEffect, sb, q, useDados, erro, avisar, ir, Carregando, Vazio, Selo, Cabecalho, Campo, Texto, Numero, Escolha, AreaTexto, brl, num, data, foneWa, soDigitos, somaDias, sessao, veValores, eDono } from './base.js'
import { calcular } from '/orcamento-instalacao/calculo.js'

const STATUS = { novo: 'Novo', visita: 'Visita marcada', confirmado: 'Medidas confirmadas', perdido: 'Não fechou' }
const COR = { novo: 'aviso', visita: 'azul', confirmado: 'ok', perdido: 'mudo' }
const PONTO = { tem: 'Já tem', fazer: 'Precisa fazer', nao_sei: 'Cliente não sabe' }
const lerTabela = () => fetch('/orcamento-instalacao/precos.json', { cache: 'no-cache' }).then((r) => r.json())
const lugar = (p) => [p.bairro, p.cidade].filter(Boolean).join(', ') || p.cep

export function ListaInstalacoes() {
  const [st, setSt] = useState('abertos')
  const [l, carregando] = useDados(() => q(sb.from('pedidos_instalacao').select('id, numero, nome, bairro, cidade, cep, status, visita_em, aparelhos, criado_em, orcamento_id').order('numero', { ascending: false }).limit(300)))
  const lista = (l || []).filter((p) => st === 'todos' || (st === 'abertos' ? p.status !== 'perdido' && !p.orcamento_id : p.status === st))
  return html`<${Cabecalho} titulo="Pedidos de instalação"><a class="btn" href="/orcamento-instalacao/" target="_blank" rel="noopener">Ver a página ↗</a><//>
    <div class="filtros"><${Escolha} v=${st} set=${setSt} opcoes=${{ abertos: 'Em aberto', ...STATUS, todos: 'Todos' }} /></div>
    ${carregando && !l ? html`<${Carregando} />` : !lista.length ? html`<${Vazio}>Nenhum pedido aqui.<//>` : html`<ul class="lista">${lista.map((p) => html`<li key=${p.id}><a href=${'#/instalacoes/' + p.id}><b>nº ${p.numero} · ${p.nome} <${Selo} tipo=${COR[p.status]}>${STATUS[p.status]}<//></b>
      <span>${p.aparelhos.length} aparelho(s) · ${lugar(p)} · ${data(p.criado_em)}${p.visita_em ? ` · visita ${new Date(p.visita_em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}` : ''}</span></a></li>`)}</ul>`}`
}

// Data e hora no formato do <input type="datetime-local">, no fuso do aparelho
const paraCampo = (iso) => { if (!iso) return ''; const d = new Date(iso); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16) }

export function DetalheInstalacao({ id }) {
  const [p, setP] = useState(null), [tabela, setTabela] = useState(null), [arqs, setArqs] = useState(null), [ocupado, setOcupado] = useState(false)
  useEffect(() => {
    Promise.all([q(sb.from('pedidos_instalacao').select('*').eq('id', id).single()), lerTabela()]).then(([d, t]) => { setP({ ...d, medidas: d.medidas || d.aparelhos }); setTabela(t) }).catch(erro)
    ;(async () => {
      const l = await q(sb.storage.from('instalacoes').list(id))
      const urls = l.length ? await q(sb.storage.from('instalacoes').createSignedUrls(l.map((f) => `${id}/${f.name}`), 3600)) : []
      setArqs(l.map((f, i) => ({ nome: f.name, video: /^video/.test(f.metadata?.mimetype || ''), url: urls[i].signedUrl })))
    })().catch((e) => { erro(e); setArqs([]) })
  }, [id])
  if (!p || !tabela) return html`<${Carregando} />`

  const r = calcular(p.medidas, tabela), valores = veValores(), s = (k) => (v) => setP((x) => ({ ...x, [k]: v }))
  const medir = (i, k) => (v) => setP((x) => ({ ...x, medidas: x.medidas.map((a, j) => (j === i ? { ...a, [k]: v } : a)) }))
  const metros = (i, k) => (v) => medir(i, k)(v === '' ? null : Math.max(0, Math.round(num(v) || 0)))
  const wa = foneWa(p.telefone)

  async function gravar(extra = {}) {
    const d = { medidas: p.medidas, notas: p.notas || null, visita_em: p.visita_em || null, visita_paga: num(p.visita_paga), status: p.status, ...extra }
    const n = await q(sb.from('pedidos_instalacao').update(d).eq('id', id).select().single())
    setP({ ...n, medidas: n.medidas || n.aparelhos }); return n
  }
  const salvar = (extra, msg = 'Pedido salvo.') => async () => { setOcupado(true); try { await gravar(extra); avisar(msg) } catch (e) { erro(e) } finally { setOcupado(false) } }

  async function gerarOrcamento() {
    setOcupado(true)
    try {
      await gravar()
      const todos = await q(sb.from('clientes').select('id, telefone'))
      const cli = todos.find((c) => soDigitos(c.telefone).replace(/^55(?=\d{10,11}$)/, '') === p.telefone)
        || await q(sb.from('clientes').insert({ nome: p.nome, telefone: p.telefone, cep: p.cep, bairro: p.bairro, cidade: p.cidade, origem: 'site' }).select().single())
      const visita = num(p.visita_paga) || 0
      const orc = await q(sb.from('orcamentos').insert({ cliente_id: cli.id, validade: somaDias(sessao.config?.validade_orcamento_dias || 7), desconto: visita, local_instalacao: `${lugar(p)}, CEP ${p.cep}`, observacoes: `Pedido de instalação nº ${p.numero} do site.${visita ? ' Desconto referente à visita técnica já paga.' : ''}` }).select().single())
      const itens = r.partes.flatMap((x, n) => x.itens.map((i) => ({ orcamento_id: orc.id, tipo: 'servico', descricao: r.partes.length > 1 && !i.descricao.startsWith('Instalação') ? `Aparelho ${n + 1}: ${i.descricao}` : i.descricao, quantidade: i.quantidade, unidade: i.unidade, preco_unit: i.preco })))
      if (itens.length) await q(sb.from('orcamento_itens').insert(itens.map((x, ordem) => ({ ...x, ordem }))))
      await q(sb.from('pedidos_instalacao').update({ orcamento_id: orc.id }).eq('id', id))
      avisar(`Orçamento #${orc.numero} criado.`); ir('/orcamentos/' + orc.id)
    } catch (e) { erro(e) } finally { setOcupado(false) }
  }
  async function apagar() {
    if (!confirm(`Apagar o pedido nº ${p.numero} e todas as fotos dele?`)) return
    try {
      if (arqs?.length) await q(sb.storage.from('instalacoes').remove(arqs.map((a) => `${id}/${a.nome}`)))
      await q(sb.from('pedidos_instalacao').delete().eq('id', id)); avisar('Pedido apagado.'); ir('/instalacoes')
    } catch (e) { erro(e) }
  }

  return html`<${Cabecalho} titulo=${`Instalação nº ${p.numero}`} voltar="/instalacoes"><${Selo} tipo=${COR[p.status]}>${STATUS[p.status]}<//>
      ${wa ? html`<a class="btn wa" target="_blank" rel="noopener" href=${'https://wa.me/' + wa}>WhatsApp</a>` : null}
      <button class="btn pri" disabled=${ocupado} onClick=${salvar()}>Salvar</button><//>
    ${p.confirmado_por ? html`<div class="faixa ok">Medidas confirmadas por <b>${p.confirmado_por}</b> em ${data(p.confirmado_em)}.</div>` : null}
    ${p.orcamento_id && valores ? html`<div class="faixa ok"><a href=${'#/orcamentos/' + p.orcamento_id}>Abrir o orçamento deste pedido →</a></div>` : null}
    <section class="bloco"><h2>${p.nome}</h2><p>${p.telefone} · ${lugar(p)} · CEP ${p.cep}<br/>Pedido em ${data(p.criado_em)}</p>${p.observacoes ? html`<p><b>O cliente escreveu:</b> ${p.observacoes}</p>` : null}</section>

    <section class="bloco"><h2>Fotos e vídeos</h2>${!arqs ? html`<p class="mudo">Carregando…</p>` : !arqs.length ? html`<p class="mudo">O cliente não enviou arquivos pelo site.</p>` : html`<div class="fotos">${arqs.map((a) => html`<figure key=${a.nome}>${a.video ? html`<video src=${a.url} controls preload="metadata" style="width:100%;aspect-ratio:4/3;background:#000"></video>` : html`<a href=${a.url} target="_blank" rel="noopener"><img src=${a.url} alt=${a.nome} /></a>`}
      <figcaption><span>${a.nome.startsWith('evap') ? 'Unidade de dentro' : 'Unidade de fora'}</span><a href=${a.url} target="_blank" rel="noopener">Abrir</a></figcaption></figure>`)}</div>`}</section>

    <section class="bloco"><h2>Medidas</h2><p class="mudo">Corrija aqui o que estiver diferente nas fotos ou na visita. Campo vazio: falta medir.</p>
      ${p.medidas.map((a, i) => html`<h3>Aparelho ${i + 1}</h3><div class="campos">
        <${Campo} rotulo="Tipo"><${Escolha} v=${a.tipo} set=${(v) => setP((x) => ({ ...x, medidas: x.medidas.map((m, j) => (j === i ? { ...m, tipo: v, btu: tabela.tipos[v].btus.includes(m.btu) ? m.btu : tabela.tipos[v].btus[0] ?? null } : m)) }))} opcoes=${Object.fromEntries(Object.entries(tabela.tipos).map(([k, t]) => [k, t.nome]))} /><//>
        ${tabela.tipos[a.tipo]?.btus.length ? html`<${Campo} rotulo="Capacidade"><${Escolha} v=${a.btu} set=${(v) => medir(i, 'btu')(Number(v))} opcoes=${Object.fromEntries(tabela.tipos[a.tipo].btus.map((b) => [b, b.toLocaleString('pt-BR') + ' BTUs']))} /><//>` : null}
        <${Campo} rotulo="Entre as unidades (m)" dica=${p.aparelhos[i]?.linha == null ? 'Cliente não sabia' : `Cliente informou ${p.aparelhos[i].linha} m`}><${Numero} v=${a.linha} set=${metros(i, 'linha')} /><//>
        <${Campo} rotulo="Ponto elétrico"><${Escolha} v=${a.eletrica} set=${medir(i, 'eletrica')} opcoes=${PONTO} /><//>
        ${a.eletrica === 'fazer' ? html`<${Campo} rotulo="Distância da elétrica (m)"><${Numero} v=${a.eletrica_m} set=${metros(i, 'eletrica_m')} /><//>` : null}
        <${Campo} rotulo="Dreno"><${Escolha} v=${a.dreno} set=${medir(i, 'dreno')} opcoes=${PONTO} /><//>
        ${a.dreno === 'fazer' ? html`<${Campo} rotulo="Distância do dreno (m)"><${Numero} v=${a.dreno_m} set=${metros(i, 'dreno_m')} /><//>` : null}
      </div>`)}
      ${r.avisos.length ? html`<p class="alerta">Falta conferir: ${r.avisos.join('; ')}.</p>` : null}
      ${p.status !== 'confirmado' ? html`<div class="botoes"><button class="btn ok" disabled=${ocupado} onClick=${salvar({ status: 'confirmado' }, 'Medidas confirmadas.')}>Confirmar medidas</button></div>` : null}</section>

    <section class="bloco"><h2>Visita e andamento</h2><div class="campos">
      <${Campo} rotulo="Situação"><${Escolha} v=${p.status} set=${s('status')} opcoes=${STATUS} /><//>
      <${Campo} rotulo="Data da visita"><${Texto} type="datetime-local" v=${paraCampo(p.visita_em)} set=${(v) => s('visita_em')(v ? new Date(v).toISOString() : null)} /><//>
      ${valores ? html`<${Campo} rotulo="Visita paga (R$)" dica="Entra como desconto no orçamento"><${Numero} v=${p.visita_paga} set=${s('visita_paga')} placeholder=${String(tabela.visita)} /><//>` : null}
      <${Campo} rotulo="Anotações da equipe" largo><${AreaTexto} v=${p.notas} set=${s('notas')} /><//></div></section>

    ${valores ? html`<section class="bloco"><h2>Valor pelas medidas</h2>${tabela.exemplo ? html`<p class="alerta">A tabela ainda está com valores de exemplo. Confira cada preço no orçamento.</p>` : null}
      <div class="tabela"><table><tbody>${r.partes.flatMap((x) => x.itens).map((i) => html`<tr><td>${i.descricao}</td><td>${i.quantidade} ${i.unidade}</td><td>${brl(i.quantidade * i.preco)}</td></tr>`)}
      <tr><td><b>Total</b></td><td></td><td><b>${brl(r.total)}</b></td></tr></tbody></table></div>
      ${p.total_visto != null && Number(p.total_visto) !== r.total ? html`<p class="mudo">No site, o cliente viu ${brl(p.total_visto)}.</p>` : null}
      ${!p.orcamento_id ? html`<div class="botoes"><button class="btn pri" disabled=${ocupado || p.status !== 'confirmado'} onClick=${gerarOrcamento}>Gerar orçamento</button></div>${p.status !== 'confirmado' ? html`<p class="mudo">Confirme as medidas para gerar o orçamento.</p>` : null}` : null}</section>` : null}
    ${eDono() ? html`<div class="rodape-form"><button class="btn perigo" onClick=${apagar}>Apagar pedido e fotos</button></div>` : null}`
}
