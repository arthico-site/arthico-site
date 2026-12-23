import { html, useState, useEffect, useMemo, sb, q, useDados, erro, avisar, ir, Carregando, Vazio, Selo, Cabecalho, Campo, Texto, Escolha, AreaTexto, campo, brl, data, hoje, soDigitos, foneWa, veValores, eDono, STATUS_ORC, STATUS_VENDA } from './base.js'
import { FotosDaInstalacao } from './fotos-instalacao.js'

export const ORIGENS = { whatsapp: 'WhatsApp', site: 'Site', instagram: 'Instagram', facebook: 'Facebook', google: 'Google', indicacao: 'Indicação', loja: 'Visitou a loja', globe: 'Cliente Globe', outro: 'Outro' }

export function ListaClientes() {
  const [busca, setBusca] = useState('')
  const [l, carregando] = useDados(() => q(sb.from('clientes').select('id, nome, telefone, cidade, bairro, tipo, documento').order('nome')))
  const lista = useMemo(() => { const t = busca.trim().toLowerCase(), d = soDigitos(busca); return (l || []).filter((c) => !t || c.nome.toLowerCase().includes(t) || (d.length > 2 && (soDigitos(c.telefone).includes(d) || soDigitos(c.documento).includes(d)))) }, [l, busca])
  return html`<${Cabecalho} titulo="Clientes">${veValores() ? html`<a class="btn pri" href="#/clientes/novo">+ Cliente</a>` : null}<//>
    <div class="filtros"><input type="search" placeholder="Buscar por nome, telefone, CPF/CNPJ…" value=${busca} onInput=${(e) => setBusca(e.target.value)} /></div>
    ${carregando && !l ? html`<${Carregando} />` : !lista.length ? html`<${Vazio}>${l?.length ? 'Nenhum cliente encontrado.' : 'Nenhum cliente cadastrado ainda.'}<//>` : html`
      <ul class="lista">${lista.map((c) => html`<li key=${c.id}><a href=${'#/clientes/' + c.id}><b>${c.nome}</b><span>${[c.telefone, c.bairro, c.cidade].filter(Boolean).join(' · ')}</span></a></li>`)}</ul>`}`
}

const NOVO = { tipo: 'pf', nome: '', documento: '', telefone: '', email: '', cep: '', endereco: '', numero: '', complemento: '', bairro: '', cidade: 'São Paulo', uf: 'SP', origem: 'whatsapp', observacoes: '' }

// Formulário de cliente. Usado na tela de clientes e, em versão compacta, dentro do orçamento (aoSalvar).
export function CamposCliente({ c, set }) {
  const s = campo(set)
  async function buscarCep(v) {
    s('cep')(v); const d = soDigitos(v); if (d.length !== 8) return
    try { const r = await fetch(`https://viacep.com.br/ws/${d}/json/`).then((r) => r.json()); if (!r.erro) set((o) => ({ ...o, endereco: r.logradouro || o.endereco, bairro: r.bairro || o.bairro, cidade: r.localidade || o.cidade, uf: r.uf || o.uf })) } catch {}
  }
  return html`<div class="campos">
    <${Campo} rotulo="Tipo"><${Escolha} v=${c.tipo} set=${s('tipo')} opcoes=${{ pf: 'Pessoa física', pj: 'Empresa' }} /><//>
    <${Campo} rotulo=${c.tipo === 'pj' ? 'Razão social / nome' : 'Nome'} largo><${Texto} v=${c.nome} set=${s('nome')} required /><//>
    <${Campo} rotulo="WhatsApp / telefone"><${Texto} v=${c.telefone} set=${s('telefone')} type="tel" placeholder="(11) 90000-0000" /><//>
    <${Campo} rotulo=${c.tipo === 'pj' ? 'CNPJ' : 'CPF'}><${Texto} v=${c.documento} set=${s('documento')} inputmode="numeric" /><//>
    <${Campo} rotulo="E-mail"><${Texto} v=${c.email} set=${s('email')} type="email" /><//>
    <${Campo} rotulo="Como chegou"><${Escolha} v=${c.origem} set=${s('origem')} opcoes=${ORIGENS} vazio="" /><//>
    <${Campo} rotulo="CEP" dica="Preenche o endereço sozinho"><${Texto} v=${c.cep} set=${buscarCep} inputmode="numeric" /><//>
    <${Campo} rotulo="Endereço" largo><${Texto} v=${c.endereco} set=${s('endereco')} /><//>
    <${Campo} rotulo="Número"><${Texto} v=${c.numero} set=${s('numero')} /><//>
    <${Campo} rotulo="Complemento"><${Texto} v=${c.complemento} set=${s('complemento')} /><//>
    <${Campo} rotulo="Bairro"><${Texto} v=${c.bairro} set=${s('bairro')} /><//>
    <${Campo} rotulo="Cidade"><${Texto} v=${c.cidade} set=${s('cidade')} /><//>
    <${Campo} rotulo="UF"><${Texto} v=${c.uf} set=${s('uf')} maxlength="2" /><//>
    <${Campo} rotulo="Observações" largo><${AreaTexto} v=${c.observacoes} set=${s('observacoes')} /><//>
  </div>`
}

export const limparCliente = (c) => { const d = { ...c }; ['id', 'criado_em', 'atualizado_em', 'criado_por'].forEach((k) => delete d[k]); d.origem = d.origem || null; return d }

export function FormCliente({ id }) {
  const novo = id === 'novo'
  const [c, setC] = useState(novo ? NOVO : null), [hist, setHist] = useState(null)
  useEffect(() => {
    if (novo) return
    q(sb.from('clientes').select('*').eq('id', id).single()).then(setC).catch(erro)
    Promise.all([
      veValores() ? q(sb.from('orcamentos').select('id, numero, status, total, criado_em').eq('cliente_id', id).order('criado_em', { ascending: false })) : [],
      veValores() ? q(sb.from('vendas').select('id, numero, status, total, data').eq('cliente_id', id).order('data', { ascending: false })) : [],
      q(sb.from('garantias').select('id, descricao, fim, venda_id').eq('cliente_id', id).order('fim', { ascending: false })),
      q(sb.from('equipamentos').select('id, codigo, titulo, situacao').eq('reservado_para', id)),
    ]).then(([orc, vendas, garantias, equip]) => setHist({ orc, vendas, garantias, equip })).catch(erro)
  }, [id])
  if (!c) return html`<${Carregando} />`
  async function salvar(ev) {
    ev?.preventDefault()
    if (!c.nome.trim()) return avisar('Preencha o nome.', 'erro')
    try {
      const salvo = novo ? await q(sb.from('clientes').insert(limparCliente(c)).select().single()) : await q(sb.from('clientes').update(limparCliente(c)).eq('id', id).select().single())
      avisar('Cliente salvo.'); if (novo) ir('/clientes/' + salvo.id); else setC(salvo)
    } catch (x) { erro(x) }
  }
  async function apagar() { if (!confirm(`Apagar ${c.nome}?`)) return; try { await q(sb.from('clientes').delete().eq('id', id)); avisar('Cliente apagado.'); ir('/clientes') } catch (x) { erro(x) } }
  const wa = foneWa(c.telefone)
  return html`<${Cabecalho} titulo=${novo ? 'Novo cliente' : c.nome} voltar="/clientes">
      ${wa ? html`<a class="btn wa" target="_blank" rel="noopener" href=${'https://wa.me/' + wa}>WhatsApp</a>` : null}
      ${!novo && veValores() ? html`<a class="btn" href=${'#/orcamentos/novo?cliente=' + id}>+ Orçamento</a>` : null}
      ${veValores() ? html`<button class="btn pri" onClick=${salvar}>Salvar</button>` : null}<//>
    <form onSubmit=${salvar}><fieldset disabled=${!veValores()} class="form"><section class="bloco"><${CamposCliente} c=${c} set=${setC} /></section></fieldset></form>
    ${hist ? html`
      ${hist.equip.length ? html`<section class="bloco"><h2>Equipamentos</h2><ul class="lista">${hist.equip.map((e) => html`<li><a href=${'#/estoque/' + e.id}><b>${e.codigo} · ${e.titulo}</b><span>${e.situacao}</span></a></li>`)}</ul></section>` : null}
      ${veValores() ? html`<section class="bloco"><h2>Orçamentos</h2>${hist.orc.length ? html`<ul class="lista">${hist.orc.map((o) => html`<li><a href=${'#/orcamentos/' + o.id}><b>#${o.numero} · ${brl(o.total)}</b><span>${STATUS_ORC[o.status]} · ${data(o.criado_em)}</span></a></li>`)}</ul>` : html`<p class="mudo">Nenhum.</p>`}</section>
      <section class="bloco"><h2>Compras</h2>${hist.vendas.length ? html`<ul class="lista">${hist.vendas.map((v) => html`<li><a href=${'#/vendas/' + v.id}><b>Venda #${v.numero} · ${brl(v.total)}</b><span>${STATUS_VENDA[v.status]} · ${data(v.data)}</span></a></li>`)}</ul>` : html`<p class="mudo">Nenhuma.</p>`}</section>` : null}
      ${veValores() ? html`<${FotosDaInstalacao} cliente=${id} />` : null}
      <section class="bloco"><h2>Garantias</h2>${hist.garantias.length ? html`<ul class="lista">${hist.garantias.map((g) => html`<li><div><b>${g.descricao}</b><span>até ${data(g.fim)} ${g.fim >= hoje() ? html`<${Selo} tipo="ok">vigente<//>` : html`<${Selo}>vencida<//>`}</span></div></li>`)}</ul>` : html`<p class="mudo">Nenhuma.</p>`}</section>
      ${eDono() ? html`<div class="rodape-form"><button class="btn perigo" onClick=${apagar}>Apagar cliente</button></div>` : null}` : null}`
}
