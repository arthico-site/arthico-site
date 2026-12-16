import { html, useState, useEffect, sb, q, useDados, erro, avisar, Carregando, Cabecalho, Campo, Texto, Numero, AreaTexto, brl, num, sessao } from './base.js'

const GARANTIAS = { usado_no_estado: 'Usado vendido no estado (não testado)', usado_revisado: 'Usado revisado / funcionando', novo: 'Novo', instalacao: 'Instalação (mão de obra)' }

export function Configuracoes() {
  const [c, setC] = useState(null)
  useEffect(() => { q(sb.from('configuracoes').select('*').eq('id', 1).single()).then(setC).catch(erro) }, [])
  if (!c) return html`<${Carregando} />`
  const emp = (k) => (v) => setC((o) => ({ ...o, empresa: { ...o.empresa, [k]: v } }))
  const gar = (k) => (v) => setC((o) => ({ ...o, garantia_dias: { ...o.garantia_dias, [k]: v } }))
  async function salvar() {
    try {
      const d = { empresa: c.empresa, garantia_dias: Object.fromEntries(Object.entries(c.garantia_dias).map(([k, v]) => [k, num(v) || 0])), validade_orcamento_dias: num(c.validade_orcamento_dias) || 7, condicoes_orcamento: c.condicoes_orcamento, formas_pagamento: String(c.formas_pagamento).split(',').map((s) => s.trim()).filter(Boolean) }
      sessao.config = await q(sb.from('configuracoes').update(d).eq('id', 1).select().single()); setC(sessao.config); avisar('Configurações salvas.')
    } catch (x) { erro(x) }
  }
  return html`<${Cabecalho} titulo="Configurações"><a class="btn" href="#/configuracoes/equipe">Equipe</a><button class="btn pri" onClick=${salvar}>Salvar</button><//>
    <section class="bloco"><h2>Garantia (dias)</h2><p class="mudo">Usado na hora de aprovar um orçamento para registrar a garantia de cada item. 0 = sem garantia.</p><div class="campos">
      ${Object.entries(GARANTIAS).map(([k, t]) => html`<${Campo} rotulo=${t}><${Numero} v=${c.garantia_dias[k]} set=${gar(k)} /><//>`)}</div></section>
    <section class="bloco"><h2>Orçamentos</h2><div class="campos">
      <${Campo} rotulo="Validade padrão (dias)"><${Numero} v=${c.validade_orcamento_dias} set=${(v) => setC({ ...c, validade_orcamento_dias: v })} /><//>
      <${Campo} rotulo="Formas de pagamento (separadas por vírgula)" largo><${Texto} v=${Array.isArray(c.formas_pagamento) ? c.formas_pagamento.join(', ') : c.formas_pagamento} set=${(v) => setC({ ...c, formas_pagamento: v })} /><//>
      <${Campo} rotulo="Condições gerais (rodapé do orçamento)" largo><${AreaTexto} v=${c.condicoes_orcamento} set=${(v) => setC({ ...c, condicoes_orcamento: v })} /><//>
    </div></section>
    <section class="bloco"><h2>Dados da empresa (saem no orçamento)</h2><div class="campos">
      <${Campo} rotulo="Nome"><${Texto} v=${c.empresa.nome} set=${emp('nome')} /><//>
      <${Campo} rotulo="Telefone"><${Texto} v=${c.empresa.telefone} set=${emp('telefone')} /><//>
      <${Campo} rotulo="CNPJ"><${Texto} v=${c.empresa.cnpj} set=${emp('cnpj')} /><//>
      <${Campo} rotulo="Site"><${Texto} v=${c.empresa.site} set=${emp('site')} /><//>
      <${Campo} rotulo="Endereço" largo><${Texto} v=${c.empresa.endereco} set=${emp('endereco')} /><//>
    </div></section>
    <${TabelaServicos} />`
}

function TabelaServicos() {
  const [l, carregando, recarregar] = useDados(() => q(sb.from('servicos').select('*').order('ordem')))
  const [ed, setEd] = useState({})
  if (carregando && !l) return html`<${Carregando} />`
  const val = (s, k) => (ed[s.id]?.[k] !== undefined ? ed[s.id][k] : s[k] ?? '')
  const mudar = (s, k, v) => setEd((e) => ({ ...e, [s.id]: { ...e[s.id], [k]: v } }))
  async function salvar(s) {
    const d = ed[s.id]; if (!d) return
    const x = { ...d }; ['preco', 'btu_min', 'btu_max', 'ordem'].forEach((k) => { if (k in x) x[k] = num(x[k]) })
    if ('preco' in x && x.preco === null) x.preco = 0
    try { await q(sb.from('servicos').update(x).eq('id', s.id)); setEd((e) => { const n = { ...e }; delete n[s.id]; return n }); avisar('Serviço salvo.'); recarregar() } catch (e) { erro(e) }
  }
  async function novo(tipo) { try { await q(sb.from('servicos').insert({ tipo, nome: tipo === 'servico' ? 'Novo serviço' : 'Novo material', unidade: tipo === 'servico' ? 'un' : 'm', preco: 0, ordem: (l?.length || 0) * 10 + 10 })); recarregar() } catch (e) { erro(e) } }
  async function apagar(s) { if (!confirm(`Apagar "${s.nome}"?`)) return; try { await q(sb.from('servicos').delete().eq('id', s.id)); recarregar() } catch (e) { erro(e) } }
  return html`<section class="bloco"><h2>Tabela de instalação, serviços e materiais</h2>
    <p class="mudo">Os valores iniciais são um rascunho de referência. A faixa de BTU serve para o orçamento sugerir o serviço certo para cada aparelho.</p>
    <div class="tabela"><table class="editavel"><thead><tr><th>Tipo</th><th>Nome</th><th>Un.</th><th>Preço (R$)</th><th>BTU de</th><th>BTU até</th><th>Ativo</th><th></th></tr></thead><tbody>
      ${(l || []).map((s) => html`<tr key=${s.id} class=${ed[s.id] ? 'mudou' : ''}>
        <td>${s.tipo === 'servico' ? 'Serviço' : 'Material'}</td>
        <td><input value=${val(s, 'nome')} onInput=${(e) => mudar(s, 'nome', e.target.value)} /></td>
        <td><input class="curto" value=${val(s, 'unidade')} onInput=${(e) => mudar(s, 'unidade', e.target.value)} /></td>
        <td><input class="curto" inputmode="decimal" value=${val(s, 'preco')} onInput=${(e) => mudar(s, 'preco', e.target.value)} /></td>
        <td><input class="curto" inputmode="numeric" value=${val(s, 'btu_min')} onInput=${(e) => mudar(s, 'btu_min', e.target.value)} /></td>
        <td><input class="curto" inputmode="numeric" value=${val(s, 'btu_max')} onInput=${(e) => mudar(s, 'btu_max', e.target.value)} /></td>
        <td><input type="checkbox" checked=${val(s, 'ativo')} onChange=${(e) => mudar(s, 'ativo', e.target.checked)} /></td>
        <td class="nowrap">${ed[s.id] ? html`<button class="btn pri" onClick=${() => salvar(s)}>Salvar</button>` : html`<button class="link perigo" onClick=${() => apagar(s)}>Apagar</button>`}</td></tr>`)}
    </tbody></table></div>
    <div class="botoes"><button class="btn" onClick=${() => novo('servico')}>+ Serviço</button><button class="btn" onClick=${() => novo('material')}>+ Material</button></div></section>`
}
