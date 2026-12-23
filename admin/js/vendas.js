import { html, useState, useMemo, sb, q, useDados, erro, avisar, Carregando, Vazio, Selo, Cabecalho, Campo, Texto, Numero, Escolha, brl, num, data, hoje, sessao, eDono, STATUS_VENDA } from './base.js'
import { FotosDaInstalacao } from './fotos-instalacao.js'

const corVenda = { aberta: 'aviso', paga: 'ok', cancelada: 'mudo' }

export function ListaVendas() {
  const [mes, setMes] = useState(hoje().slice(0, 7))
  const [l, carregando] = useDados(() => q(sb.from('vendas').select('id, numero, status, total, data, clientes(nome), pagamentos(valor)').order('numero', { ascending: false }).limit(1000)))
  const lista = useMemo(() => (l || []).filter((v) => !mes || v.data.startsWith(mes)), [l, mes])
  const validas = lista.filter((v) => v.status !== 'cancelada'), total = validas.reduce((s, v) => s + Number(v.total), 0)
  const recebido = validas.reduce((s, v) => s + (v.pagamentos || []).reduce((t, p) => t + Number(p.valor), 0), 0)
  return html`<${Cabecalho} titulo="Vendas" />
    <div class="filtros"><label class="campo"><span>Mês</span><input type="month" value=${mes} onInput=${(e) => setMes(e.target.value)} /></label>${mes ? html`<button class="link" onClick=${() => setMes('')}>Ver todas</button>` : null}</div>
    <div class="numeros"><div class="num"><b>${validas.length}</b><span>vendas</span></div><div class="num"><b>${brl(total)}</b><span>vendido</span></div><div class="num"><b>${brl(recebido)}</b><span>recebido</span></div><div class=${'num' + (total - recebido > 0 ? ' alerta' : '')}><b>${brl(total - recebido)}</b><span>a receber</span></div></div>
    ${carregando && !l ? html`<${Carregando} />` : !lista.length ? html`<${Vazio}>Nenhuma venda ${mes ? 'neste mês' : 'ainda'}. As vendas nascem quando um orçamento é aprovado.<//>` : html`
    <ul class="lista">${lista.map((v) => html`<li key=${v.id}><a href=${'#/vendas/' + v.id}><b>Venda #${v.numero} · ${v.clientes?.nome}</b><span>${brl(v.total)} · ${data(v.data)} · <${Selo} tipo=${corVenda[v.status]}>${STATUS_VENDA[v.status]}<//></span></a></li>`)}</ul>`}`
}

export function DetalheVenda({ id }) {
  const [d, carregando, recarregar] = useDados(async () => {
    const v = await q(sb.from('vendas').select('*, clientes(id, nome, telefone), orcamentos(id, numero, local_instalacao)').eq('id', id).single())
    const [itens, pags, gars] = await Promise.all([
      v.orcamento_id ? q(sb.from('orcamento_itens').select('*').eq('orcamento_id', v.orcamento_id).order('ordem')) : [],
      q(sb.from('pagamentos').select('*').eq('venda_id', id).order('data')),
      q(sb.from('garantias').select('*').eq('venda_id', id).order('fim')),
    ])
    return { v, itens, pags, gars }
  }, [id])
  const [pg, setPg] = useState({ valor: '', forma: '', data: hoje() }), [nf, setNf] = useState(null)
  if (!d) return carregando ? html`<${Carregando} />` : null
  const { v, itens, pags, gars } = d, pago = pags.reduce((s, p) => s + Number(p.valor), 0), falta = Math.max(Number(v.total) - pago, 0)
  async function addPag(ev) {
    ev.preventDefault(); const valor = num(pg.valor || falta)
    if (!valor) return avisar('Informe o valor.', 'erro')
    try { await q(sb.from('pagamentos').insert({ venda_id: id, valor, forma: pg.forma || v.forma_pagamento, data: pg.data })); setPg({ valor: '', forma: '', data: hoje() }); avisar('Pagamento registrado.'); recarregar() } catch (x) { erro(x) }
  }
  async function tirarPag(p) { if (!confirm(`Apagar o pagamento de ${brl(p.valor)}?`)) return; try { await q(sb.from('pagamentos').delete().eq('id', p.id)); recarregar() } catch (x) { erro(x) } }
  async function salvarNf() { try { await q(sb.from('vendas').update({ nota_fiscal: nf }).eq('id', id)); setNf(null); avisar('Nota fiscal salva.'); recarregar() } catch (x) { erro(x) } }
  async function cancelar() { if (!confirm('Cancelar esta venda? Os equipamentos voltam ao estoque (fora do site) e as garantias são apagadas.')) return; try { await q(sb.rpc('cancelar_venda', { p_venda: id })); avisar('Venda cancelada.'); recarregar() } catch (x) { erro(x) } }

  return html`<${Cabecalho} titulo=${'Venda #' + v.numero} voltar="/vendas"><${Selo} tipo=${corVenda[v.status]}>${STATUS_VENDA[v.status]}<//><//>
    <section class="bloco"><div class="campos">
      <${Campo} rotulo="Cliente"><a href=${'#/clientes/' + v.clientes.id}>${v.clientes.nome}</a><//>
      <${Campo} rotulo="Data">${data(v.data)}<//>
      <${Campo} rotulo="Total"><b>${brl(v.total)}</b><//>
      ${v.orcamentos ? html`<${Campo} rotulo="Orçamento"><a href=${'#/orcamentos/' + v.orcamentos.id}>#${v.orcamentos.numero}</a><//>` : null}
      ${v.forma_pagamento ? html`<${Campo} rotulo="Pagamento combinado">${v.forma_pagamento}<//>` : null}
      ${v.orcamentos?.local_instalacao ? html`<${Campo} rotulo="Local" largo>${v.orcamentos.local_instalacao}<//>` : null}
      <${Campo} rotulo="Nota fiscal">${nf === null ? html`<span>${v.nota_fiscal || '–'} <button class="link" onClick=${() => setNf(v.nota_fiscal || '')}>Editar</button></span>` : html`<span class="em-linha"><input value=${nf} onInput=${(e) => setNf(e.target.value)} placeholder="Número da NF" /><button class="btn" onClick=${salvarNf}>OK</button></span>`}<//>
    </div></section>
    ${v.orcamento_id ? html`<${FotosDaInstalacao} orcamento=${v.orcamento_id} />` : null}
    <section class="bloco"><h2>Itens</h2><div class="tabela"><table><thead><tr><th>Descrição</th><th>Qtd</th><th>Total</th></tr></thead><tbody>
      ${itens.map((x) => html`<tr><td>${x.descricao}</td><td>${Number(x.quantidade).toLocaleString('pt-BR')} ${x.unidade}</td><td>${brl(x.quantidade * x.preco_unit)}</td></tr>`)}</tbody></table></div></section>
    <section class="bloco"><h2>Pagamentos</h2>
      ${pags.length ? html`<ul class="lista">${pags.map((p) => html`<li><div><b>${brl(p.valor)}</b><span>${p.forma || ''} · ${data(p.data)}</span></div>${v.status !== 'cancelada' ? html`<button class="link perigo" onClick=${() => tirarPag(p)}>Apagar</button>` : null}</li>`)}</ul>` : null}
      <p>Recebido <b>${brl(pago)}</b> · falta <b class=${falta ? 'alerta' : ''}>${brl(falta)}</b></p>
      ${v.status === 'aberta' ? html`<form class="em-linha" onSubmit=${addPag}>
        <input inputmode="decimal" placeholder=${'Valor (' + brl(falta) + ')'} value=${pg.valor} onInput=${(e) => setPg({ ...pg, valor: e.target.value })} />
        <input placeholder="Forma" list="formas2" value=${pg.forma} onInput=${(e) => setPg({ ...pg, forma: e.target.value })} />
        <input type="date" value=${pg.data} onInput=${(e) => setPg({ ...pg, data: e.target.value })} />
        <button class="btn pri">Registrar pagamento</button></form>
        <datalist id="formas2">${(sessao.config?.formas_pagamento || []).map((f) => html`<option value=${f} />`)}</datalist>` : null}
    </section>
    <section class="bloco"><h2>Garantias</h2>${gars.length ? html`<ul class="lista">${gars.map((g) => html`<li><div><b>${g.descricao}</b><span>${data(g.inicio)} até ${data(g.fim)} ${g.fim >= hoje() ? html`<${Selo} tipo="ok">vigente<//>` : html`<${Selo}>vencida<//>`}</span></div></li>`)}</ul>` : html`<p class="mudo">Sem garantia registrada.</p>`}</section>
    ${eDono() && v.status !== 'cancelada' ? html`<div class="rodape-form"><button class="btn perigo" onClick=${cancelar}>Cancelar venda</button></div>` : null}`
}
