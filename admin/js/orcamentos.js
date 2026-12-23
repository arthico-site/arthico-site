import { html, useState, useEffect, useMemo, sb, q, useDados, erro, avisar, ir, Carregando, Vazio, Selo, Cabecalho, Campo, Texto, Numero, Escolha, AreaTexto, campo, brl, num, data, btu, somaDias, foneWa, sessao, STATUS_ORC, ESTADOS } from './base.js'
import { FotosDaInstalacao } from './fotos-instalacao.js'
import { CamposCliente, limparCliente } from './clientes.js'

const corStatus = { rascunho: '', enviado: 'azul', aprovado: 'ok', recusado: 'mudo', cancelado: 'mudo' }
const TIPOS_ITEM = { equipamento: 'Equipamento', servico: 'Serviço', material: 'Material', outro: 'Outro' }

export function ListaOrcamentos() {
  const [st, setSt] = useState('abertos'), [busca, setBusca] = useState('')
  const [l, carregando] = useDados(() => q(sb.from('orcamentos').select('id, numero, status, total, validade, criado_em, clientes(nome)').order('numero', { ascending: false }).limit(500)))
  const lista = useMemo(() => (l || []).filter((o) => (st === 'todos' || (st === 'abertos' ? ['rascunho', 'enviado'].includes(o.status) : o.status === st))
    && (!busca.trim() || `${o.numero} ${o.clientes?.nome}`.toLowerCase().includes(busca.trim().toLowerCase()))), [l, st, busca])
  return html`<${Cabecalho} titulo="Orçamentos"><a class="btn pri" href="#/orcamentos/novo">+ Novo orçamento</a><//>
    <div class="filtros"><input type="search" placeholder="Buscar por número ou cliente…" value=${busca} onInput=${(e) => setBusca(e.target.value)} />
      <${Escolha} v=${st} set=${setSt} opcoes=${{ abertos: 'Em aberto', aprovado: 'Aprovados', recusado: 'Recusados', cancelado: 'Cancelados', todos: 'Todos' }} /></div>
    ${carregando && !l ? html`<${Carregando} />` : !lista.length ? html`<${Vazio}>Nenhum orçamento aqui.<//>` : html`
    <ul class="lista">${lista.map((o) => html`<li key=${o.id}><a href=${'#/orcamentos/' + o.id}><b>#${o.numero} · ${o.clientes?.nome}</b>
      <span>${brl(o.total)} · ${data(o.criado_em)} · <${Selo} tipo=${corStatus[o.status]}>${STATUS_ORC[o.status]}<//>${['rascunho', 'enviado'].includes(o.status) && o.validade < new Date().toISOString().slice(0, 10) ? html` <${Selo} tipo="aviso">vencido<//>` : null}</span></a></li>`)}</ul>`}`
}

// ───────── Seletor de cliente (busca ou cadastra na hora) ─────────
function EscolherCliente({ valor, aoEscolher }) {
  const [busca, setBusca] = useState(''), [lista, setLista] = useState([]), [novo, setNovo] = useState(null)
  useEffect(() => { q(sb.from('clientes').select('id, nome, telefone, bairro, cidade, endereco, numero').order('nome')).then(setLista).catch(erro) }, [])
  if (valor) return html`<div class="escolhido"><div><b>${valor.nome}</b><span>${[valor.telefone, valor.bairro].filter(Boolean).join(' · ')}</span></div><button type="button" class="link" onClick=${() => aoEscolher(null)}>Trocar</button></div>`
  if (novo) return html`<div class="subform">${html`<${CamposCliente} c=${novo} set=${setNovo} />`}
    <div class="rodape-form"><button type="button" class="btn pri" onClick=${async () => { if (!novo.nome.trim()) return avisar('Preencha o nome.', 'erro'); try { aoEscolher(await q(sb.from('clientes').insert(limparCliente(novo)).select().single())); setNovo(null) } catch (x) { erro(x) } }}>Salvar cliente</button>
    <button type="button" class="btn" onClick=${() => setNovo(null)}>Cancelar</button></div></div>`
  const t = busca.trim().toLowerCase(), achados = t ? lista.filter((c) => `${c.nome} ${c.telefone}`.toLowerCase().includes(t)).slice(0, 8) : []
  return html`<div class="busca-cliente"><input type="search" placeholder="Digite o nome ou telefone do cliente…" value=${busca} onInput=${(e) => setBusca(e.target.value)} />
    ${achados.length ? html`<ul class="sugestoes">${achados.map((c) => html`<li><button type="button" onClick=${() => aoEscolher(c)}><b>${c.nome}</b> <span>${c.telefone || ''}</span></button></li>`)}</ul>` : null}
    <button type="button" class="btn" onClick=${() => setNovo({ tipo: 'pf', nome: busca, telefone: '', cidade: 'São Paulo', uf: 'SP', origem: 'whatsapp' })}>+ Cadastrar cliente novo</button></div>`
}

// ───────── Seletor de equipamento do estoque ─────────
function EscolherEquipamento({ aoEscolher, fechar, jaUsados }) {
  const [busca, setBusca] = useState('')
  const [l] = useDados(() => q(sb.from('equipamentos').select('id, codigo, titulo, marca, modelo, capacidade_btu, condicao, estado, situacao, preco, fotos').in('situacao', ['estoque', 'reservado']).order('codigo')))
  const t = busca.trim().toLowerCase(), lista = (l || []).filter((e) => !jaUsados.includes(e.id) && (!t || [e.codigo, e.titulo, e.marca, e.modelo].join(' ').toLowerCase().includes(t)))
  return html`<div class="modal" onClick=${(e) => e.target.classList.contains('modal') && fechar()}><div class="janela">
    <header><b>Equipamento do estoque</b><button type="button" class="link" onClick=${fechar}>Fechar</button></header>
    <input type="search" autofocus placeholder="Buscar…" value=${busca} onInput=${(e) => setBusca(e.target.value)} />
    <ul class="lista escolha">${lista.map((e) => html`<li><button type="button" onClick=${() => aoEscolher(e)}>
      ${e.fotos?.[0] ? html`<img src=${e.fotos[0]} alt="" />` : html`<i></i>`}<div><b>${e.codigo} · ${e.titulo}</b><span>${brl(e.preco)} · ${e.condicao === 'novo' ? 'Novo' : ESTADOS[e.estado]}${e.situacao === 'reservado' ? ' · reservado' : ''}</span></div></button></li>`)}</ul>
  </div></div>`
}

// ───────── Seletor de serviço/material da tabela ─────────
function EscolherServico({ servicos, btuRef, aoEscolher, fechar }) {
  const cabe = (s) => !btuRef || ((!s.btu_min || btuRef >= s.btu_min) && (!s.btu_max || btuRef <= s.btu_max))
  const [todos, setTodos] = useState(!btuRef)
  const lista = servicos.filter((s) => todos || cabe(s))
  return html`<div class="modal" onClick=${(e) => e.target.classList.contains('modal') && fechar()}><div class="janela">
    <header><b>Serviços e materiais</b><button type="button" class="link" onClick=${fechar}>Fechar</button></header>
    ${btuRef ? html`<label class="chave"><input type="checkbox" checked=${todos} onChange=${(e) => setTodos(e.target.checked)} /><span>Mostrar todos (sugerindo para ${btu(btuRef)})</span></label>` : null}
    ${['servico', 'material'].map((tp) => html`<h3>${tp === 'servico' ? 'Serviços' : 'Materiais'}</h3><ul class="lista escolha">${lista.filter((s) => s.tipo === tp).map((s) => html`<li><button type="button" onClick=${() => aoEscolher(s)}><div><b>${s.nome}</b><span>${brl(s.preco)} / ${s.unidade}</span></div></button></li>`)}</ul>`)}
    ${!servicos.length ? html`<p class="mudo">A tabela de serviços está vazia. Cadastre em Configurações.</p>` : null}
  </div></div>`
}

export function EditorOrcamento({ id, cliente: clienteInicial, equipamento: equipInicial }) {
  const novo = id === 'novo', cfg = sessao.config || {}
  const [o, setO] = useState(null), [itens, setItens] = useState([]), [cliente, setCliente] = useState(null), [servicos, setServicos] = useState([])
  const [modal, setModal] = useState(null), [salvando, setSalvando] = useState(false), [aprovando, setAprovando] = useState(null), [venda, setVenda] = useState(null), [mudou, setMudou] = useState(false)
  const s = (k) => (v) => { setO((x) => ({ ...x, [k]: v })); setMudou(true) }

  useEffect(() => {
    q(sb.from('servicos').select('*').eq('ativo', true).order('ordem')).then(setServicos).catch(erro)
    if (novo) {
      setO({ status: 'rascunho', validade: somaDias(cfg.validade_orcamento_dias || 7), desconto: '', condicoes_pagamento: '', observacoes: '', local_instalacao: '' })
      if (clienteInicial) q(sb.from('clientes').select('*').eq('id', clienteInicial).single()).then(escolherCliente).catch(erro)
      if (equipInicial) q(sb.from('equipamentos').select('*').eq('id', equipInicial).single()).then((e) => addEquip(e)).catch(erro)
      return
    }
    Promise.all([q(sb.from('orcamentos').select('*, clientes(*)').eq('id', id).single()), q(sb.from('orcamento_itens').select('*, equipamentos(codigo, capacidade_btu)').eq('orcamento_id', id).order('ordem')), q(sb.from('vendas').select('id, numero').eq('orcamento_id', id))])
      .then(([orc, its, vs]) => { setCliente(orc.clientes); delete orc.clientes; setO(orc); setItens(its); setVenda(vs[0] || null) }).catch(erro)
  }, [id])
  if (!o) return html`<${Carregando} />`

  const travado = ['aprovado', 'cancelado', 'recusado'].includes(o.status)
  function escolherCliente(c) { setCliente(c); setMudou(true); if (c && !o?.local_instalacao) setO((x) => x && ({ ...x, local_instalacao: [c.endereco, c.numero, c.bairro, c.cidade].filter(Boolean).join(', ') })) }
  function addEquip(e) { setItens((l) => [...l, { tipo: 'equipamento', equipamento_id: e.id, equipamentos: { codigo: e.codigo, capacidade_btu: e.capacidade_btu }, descricao: `${e.titulo}${e.modelo ? ' · modelo ' + e.modelo : ''} (${e.condicao === 'novo' ? 'novo' : 'usado, ' + (ESTADOS[e.estado] || '').toLowerCase()})`, quantidade: 1, unidade: 'un', preco_unit: e.preco || 0 }]); setModal(null); setMudou(true) }
  function addServ(sv) { setItens((l) => [...l, { tipo: sv.tipo, servico_id: sv.id, descricao: sv.nome, quantidade: sv.unidade === 'm' ? 3 : 1, unidade: sv.unidade, preco_unit: sv.preco }]); setModal(null); setMudou(true) }
  function addLivre() { setItens((l) => [...l, { tipo: 'outro', descricao: '', quantidade: 1, unidade: 'un', preco_unit: '' }]); setMudou(true) }
  const mexer = (i, k, v) => { setItens((l) => l.map((x, j) => (j === i ? { ...x, [k]: v } : x))); setMudou(true) }
  const tirar = (i) => { setItens((l) => l.filter((_, j) => j !== i)); setMudou(true) }
  const mover = (i, d) => { setItens((l) => { const c = [...l], [x] = c.splice(i, 1); c.splice(Math.max(0, i + d), 0, x); return c }); setMudou(true) }
  const subtotal = itens.reduce((t, x) => t + (num(x.quantidade) || 0) * (num(x.preco_unit) || 0), 0), total = Math.max(subtotal - (num(o.desconto) || 0), 0)
  const btuRef = Math.max(0, ...itens.map((x) => x.equipamentos?.capacidade_btu || 0)) || null

  async function salvar() {
    if (!cliente) { avisar('Escolha o cliente.', 'erro'); return null }
    if (itens.some((x) => !String(x.descricao).trim())) { avisar('Há um item sem descrição.', 'erro'); return null }
    setSalvando(true)
    try {
      const d = { cliente_id: cliente.id, validade: o.validade, desconto: num(o.desconto) || 0, condicoes_pagamento: o.condicoes_pagamento || null, observacoes: o.observacoes || null, local_instalacao: o.local_instalacao || null }
      const salvo = novo || !o.id ? await q(sb.from('orcamentos').insert(d).select().single()) : await q(sb.from('orcamentos').update(d).eq('id', o.id).select().single())
      await q(sb.from('orcamento_itens').delete().eq('orcamento_id', salvo.id))
      if (itens.length) await q(sb.from('orcamento_itens').insert(itens.map((x, i) => ({ orcamento_id: salvo.id, tipo: x.tipo, equipamento_id: x.equipamento_id || null, servico_id: x.servico_id || null, descricao: x.descricao.trim(), quantidade: num(x.quantidade) || 1, unidade: x.unidade || 'un', preco_unit: num(x.preco_unit) || 0, ordem: i }))))
      const atual = await q(sb.from('orcamentos').select('*').eq('id', salvo.id).single())
      setO(atual); setMudou(false); avisar(`Orçamento #${atual.numero} salvo.`)
      if (novo) ir('/orcamentos/' + atual.id)
      return atual
    } catch (x) { erro(x); return null } finally { setSalvando(false) }
  }

  async function enviarWhats() {
    const atual = mudou || novo ? await salvar() : o; if (!atual) return
    const fone = foneWa(cliente.telefone)
    const linhas = itens.map((x) => `• ${Number(num(x.quantidade)).toLocaleString('pt-BR')} ${x.unidade} ${x.descricao}: ${brl((num(x.quantidade) || 0) * (num(x.preco_unit) || 0))}`)
    const txt = [`Olá, ${cliente.nome.split(' ')[0]}! Segue o orçamento nº ${atual.numero} da ${cfg.empresa?.nome || 'Arthico Climatização'}:`, '', ...linhas, '',
      num(atual.desconto) ? `Desconto: ${brl(atual.desconto)}` : null, `*Total: ${brl(atual.total)}*`, atual.condicoes_pagamento ? `Pagamento: ${atual.condicoes_pagamento}` : null, `Válido até ${data(atual.validade)}.`, '', 'Qualquer dúvida, estou à disposição!'].filter((l) => l !== null).join('\n')
    window.open(`https://wa.me/${fone}?text=${encodeURIComponent(txt)}`, '_blank')
    if (atual.status === 'rascunho') { try { setO(await q(sb.from('orcamentos').update({ status: 'enviado', enviado_em: new Date().toISOString() }).eq('id', atual.id).select().single())) } catch (x) { erro(x) } }
    if (!fone) avisar('O cliente não tem telefone cadastrado: escolha o contato no WhatsApp.', 'erro')
  }

  async function aprovar() {
    if (mudou && !(await salvar())) return
    try {
      const vid = await q(sb.rpc('aprovar_orcamento', { p_orcamento: o.id, p_forma: aprovando || null }))
      avisar('Venda criada e estoque atualizado.'); ir('/vendas/' + vid)
    } catch (x) { erro(x) }
  }
  async function mudarStatus(st) { try { setO(await q(sb.from('orcamentos').update({ status: st, decidido_em: ['recusado', 'cancelado'].includes(st) ? new Date().toISOString() : null }).eq('id', o.id).select().single())); avisar('Orçamento ' + STATUS_ORC[st].toLowerCase() + '.') } catch (x) { erro(x) } }
  async function duplicar() {
    try {
      const n = await q(sb.from('orcamentos').insert({ cliente_id: cliente.id, validade: somaDias(cfg.validade_orcamento_dias || 7), desconto: o.desconto, condicoes_pagamento: o.condicoes_pagamento, observacoes: o.observacoes, local_instalacao: o.local_instalacao }).select().single())
      const livres = itens.filter((x) => x.tipo !== 'equipamento')
      if (livres.length) await q(sb.from('orcamento_itens').insert(livres.map((x, i) => ({ orcamento_id: n.id, tipo: x.tipo, servico_id: x.servico_id, descricao: x.descricao, quantidade: x.quantidade, unidade: x.unidade, preco_unit: x.preco_unit, ordem: i }))))
      avisar(`Cópia criada: #${n.numero}` + (livres.length < itens.length ? ' (sem os equipamentos, escolha de novo)' : '')); ir('/orcamentos/' + n.id)
    } catch (x) { erro(x) }
  }

  return html`<${Cabecalho} titulo=${novo ? 'Novo orçamento' : `Orçamento #${o.numero}`} voltar="/orcamentos">
      ${!novo ? html`<${Selo} tipo=${corStatus[o.status]}>${STATUS_ORC[o.status]}<//>` : null}
      ${!travado ? html`<button class="btn pri" onClick=${salvar} disabled=${salvando}>${salvando ? 'Salvando…' : 'Salvar'}</button>` : null}<//>
    ${venda ? html`<div class="faixa ok">Aprovado. <a href=${'#/vendas/' + venda.id}>Ver a venda #${venda.numero} →</a></div>` : null}
    <section class="bloco"><h2>Cliente</h2>${travado ? html`<div class="escolhido"><div><b>${cliente?.nome}</b><span>${cliente?.telefone || ''}</span></div><a href=${'#/clientes/' + cliente?.id}>Abrir</a></div>` : html`<${EscolherCliente} valor=${cliente} aoEscolher=${escolherCliente} />`}</section>

    ${o.id ? html`<${FotosDaInstalacao} orcamento=${o.id} />` : null}

    <section class="bloco"><h2>Itens</h2>
      ${itens.length ? html`<div class="itens">${itens.map((x, i) => html`<div class="it" key=${i}>
        <div class="it-topo"><${Selo} tipo=${x.tipo === 'equipamento' ? 'azul' : ''}>${TIPOS_ITEM[x.tipo]}${x.equipamentos?.codigo ? ' · ' + x.equipamentos.codigo : ''}<//>
          ${!travado ? html`<span class="it-acoes"><button type="button" class="link" onClick=${() => mover(i, -1)} disabled=${!i} title="Subir">↑</button><button type="button" class="link" onClick=${() => mover(i, 1)} title="Descer">↓</button><button type="button" class="link perigo" onClick=${() => tirar(i)}>Remover</button></span>` : null}</div>
        <textarea rows="2" disabled=${travado} value=${x.descricao} onInput=${(e) => mexer(i, 'descricao', e.target.value)} placeholder="Descrição"></textarea>
        <div class="it-valores">
          <label>Qtd<input inputmode="decimal" disabled=${travado || x.tipo === 'equipamento'} value=${x.quantidade} onInput=${(e) => mexer(i, 'quantidade', e.target.value)} /></label>
          <label>Un.<input disabled=${travado} value=${x.unidade} onInput=${(e) => mexer(i, 'unidade', e.target.value)} /></label>
          <label>Preço un. (R$)<input inputmode="decimal" disabled=${travado} value=${x.preco_unit} onInput=${(e) => mexer(i, 'preco_unit', e.target.value)} /></label>
          <div class="it-total">${brl((num(x.quantidade) || 0) * (num(x.preco_unit) || 0))}</div></div></div>`)}</div>` : html`<p class="mudo">Adicione o equipamento, a instalação e os materiais.</p>`}
      ${!travado ? html`<div class="botoes"><button type="button" class="btn" onClick=${() => setModal('equip')}>+ Equipamento do estoque</button><button type="button" class="btn" onClick=${() => setModal('serv')}>+ Instalação / material</button><button type="button" class="btn" onClick=${addLivre}>+ Item livre</button></div>` : null}
      <div class="totais"><div><span>Subtotal</span><b>${brl(subtotal)}</b></div>
        <div><span>Desconto (R$)</span>${travado ? html`<b>${brl(o.desconto)}</b>` : html`<input inputmode="decimal" value=${o.desconto} onInput=${(e) => s('desconto')(e.target.value)} />`}</div>
        <div class="grande"><span>Total</span><b>${brl(total)}</b></div></div>
    </section>

    <section class="bloco"><h2>Condições</h2><fieldset disabled=${travado} class="form"><div class="campos">
      <${Campo} rotulo="Válido até"><input type="date" value=${o.validade} onInput=${(e) => s('validade')(e.target.value)} /><//>
      <${Campo} rotulo="Pagamento" largo><${Texto} v=${o.condicoes_pagamento} set=${s('condicoes_pagamento')} placeholder="Ex.: Pix à vista ou 3x no cartão" list="formas" /><//>
      <${Campo} rotulo="Local da instalação" largo><${Texto} v=${o.local_instalacao} set=${s('local_instalacao')} /><//>
      <${Campo} rotulo="Observações (saem no orçamento)" largo><${AreaTexto} v=${o.observacoes} set=${s('observacoes')} /><//>
    </div></fieldset><datalist id="formas">${(cfg.formas_pagamento || []).map((f) => html`<option value=${f} />`)}</datalist></section>

    ${!novo ? html`<section class="bloco acoes-orc">
      <a class="btn" href=${'#/orcamentos/' + o.id + '/imprimir'} target="_blank" onClick=${(e) => { if (mudou) { e.preventDefault(); avisar('Salve antes de imprimir.', 'erro') } }}>Imprimir / PDF</a>
      ${!travado ? html`<button class="btn wa" onClick=${enviarWhats}>Enviar pelo WhatsApp</button>` : null}
      ${['rascunho', 'enviado'].includes(o.status) ? html`<button class="btn ok" onClick=${() => setAprovando(o.condicoes_pagamento || '')}>Cliente aprovou</button><button class="btn" onClick=${() => mudarStatus('recusado')}>Cliente recusou</button>` : null}
      ${o.status === 'recusado' ? html`<button class="btn" onClick=${() => mudarStatus('rascunho')}>Reabrir</button>` : null}
      <button class="btn" onClick=${duplicar}>Duplicar</button>
    </section>` : null}

    ${aprovando !== null ? html`<div class="modal"><div class="janela"><header><b>Confirmar venda</b></header>
      <p>Isso cria a venda de <b>${brl(total)}</b> para <b>${cliente?.nome}</b>, marca os equipamentos como vendidos (saem do site) e registra as garantias.</p>
      <${Campo} rotulo="Forma de pagamento"><${Texto} v=${aprovando} set=${setAprovando} list="formas" /><//>
      <div class="rodape-form"><button class="btn ok" onClick=${aprovar}>Confirmar venda</button><button class="btn" onClick=${() => setAprovando(null)}>Cancelar</button></div></div></div>` : null}
    ${modal === 'equip' ? html`<${EscolherEquipamento} aoEscolher=${addEquip} fechar=${() => setModal(null)} jaUsados=${itens.map((x) => x.equipamento_id).filter(Boolean)} />` : null}
    ${modal === 'serv' ? html`<${EscolherServico} servicos=${servicos} btuRef=${btuRef} aoEscolher=${addServ} fechar=${() => setModal(null)} />` : null}`
}

export function ImprimirOrcamento({ id }) {
  const [d] = useDados(async () => {
    const [o, itens] = await Promise.all([q(sb.from('orcamentos').select('*, clientes(*)').eq('id', id).single()), q(sb.from('orcamento_itens').select('*').eq('orcamento_id', id).order('ordem'))])
    return { o, itens }
  })
  useEffect(() => { if (d) { document.title = `Orçamento ${d.o.numero} - ${d.o.clientes?.nome}`; setTimeout(() => print(), 400) } }, [d])
  if (!d) return html`<${Carregando} />`
  const { o, itens } = d, c = o.clientes || {}, emp = sessao.config?.empresa || {}
  return html`<div class="folha">
    <div class="nao-imprime"><button class="btn pri" onClick=${() => print()}>Imprimir / salvar em PDF</button> <a class="btn" href=${'#/orcamentos/' + id}>Voltar</a></div>
    <header class="folha-cab"><img src="/logo.png" alt="" /><div><b>${emp.nome}</b><span>${emp.endereco}</span><span>WhatsApp ${emp.telefone} · ${emp.site}</span></div>
      <div class="folha-num"><b>Orçamento nº ${o.numero}</b><span>Emitido em ${data(o.criado_em)}</span><span>Válido até ${data(o.validade)}</span></div></header>
    <section class="folha-cli"><b>Cliente:</b> ${c.nome}${c.documento ? ` · ${c.tipo === 'pj' ? 'CNPJ' : 'CPF'} ${c.documento}` : ''}${c.telefone ? ` · ${c.telefone}` : ''}
      ${o.local_instalacao ? html`<br /><b>Local:</b> ${o.local_instalacao}` : null}</section>
    <table class="folha-tab"><thead><tr><th>Descrição</th><th>Qtd</th><th>Preço un.</th><th>Total</th></tr></thead><tbody>
      ${itens.map((x) => html`<tr><td>${x.descricao}</td><td>${Number(x.quantidade).toLocaleString('pt-BR')} ${x.unidade}</td><td>${brl(x.preco_unit)}</td><td>${brl(x.quantidade * x.preco_unit)}</td></tr>`)}
    </tbody><tfoot>
      ${Number(o.desconto) ? html`<tr><td colspan="3">Subtotal</td><td>${brl(o.subtotal)}</td></tr><tr><td colspan="3">Desconto</td><td>− ${brl(o.desconto)}</td></tr>` : null}
      <tr class="tot"><td colspan="3">Total</td><td>${brl(o.total)}</td></tr></tfoot></table>
    ${o.condicoes_pagamento ? html`<p><b>Pagamento:</b> ${o.condicoes_pagamento}</p>` : null}
    ${o.observacoes ? html`<p class="pre">${o.observacoes}</p>` : null}
    <p class="folha-cond">${sessao.config?.condicoes_orcamento}</p>
  </div>`
}
