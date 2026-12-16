import { html, useState, useEffect, useMemo, sb, q, useDados, erro, avisar, ir, Carregando, Vazio, Selo, Cabecalho, Campo, Texto, Numero, Escolha, AreaTexto, campo, brl, num, btu, reduzirFoto, TIPOS, ESTADOS, SITUACOES, veValores, eDono } from './base.js'

const corSituacao = { estoque: 'ok', reservado: 'aviso', vendido: 'mudo', inativo: 'mudo' }

export function ListaEstoque({ filtro }) {
  const [busca, setBusca] = useState(''), [sit, setSit] = useState(filtro === 'sem-preco' ? 'sem-preco' : 'ativos')
  const [l, carregando, recarregar] = useDados(() => q(sb.from('equipamentos').select('id, codigo, titulo, marca, modelo, capacidade_btu, condicao, estado, situacao, preco, publicado, fotos, origem').order('codigo', { ascending: false })))
  const lista = useMemo(() => (l || []).filter((e) => {
    if (sit === 'ativos' && !['estoque', 'reservado'].includes(e.situacao)) return false
    if (sit === 'sem-preco' && (e.preco || !['estoque', 'reservado'].includes(e.situacao))) return false
    if (sit === 'fora-site' && (e.publicado || !['estoque', 'reservado'].includes(e.situacao))) return false
    if (['vendido', 'inativo'].includes(sit) && e.situacao !== sit) return false
    const t = busca.trim().toLowerCase()
    return !t || [e.codigo, e.titulo, e.marca, e.modelo].join(' ').toLowerCase().includes(t)
  }), [l, busca, sit])
  async function publicar(e, v) {
    if (v && !e.preco) return avisar('Coloque o preço antes de publicar no site.', 'erro')
    try { await q(sb.from('equipamentos').update({ publicado: v }).eq('id', e.id)); avisar(v ? `${e.codigo} aparece no site.` : `${e.codigo} saiu do site.`); recarregar() } catch (x) { erro(x) }
  }
  return html`<${Cabecalho} titulo="Estoque">${veValores() ? html`<a class="btn pri" href="#/estoque/novo">+ Cadastrar</a>` : null}<//>
    <div class="filtros">
      <input type="search" placeholder="Buscar por código, marca, modelo…" value=${busca} onInput=${(e) => setBusca(e.target.value)} />
      <${Escolha} v=${sit} set=${setSit} opcoes=${{ ativos: 'Disponíveis (estoque e reservados)', 'sem-preco': 'Sem preço', 'fora-site': 'Fora do site', vendido: 'Vendidos', inativo: 'Inativos', todos: 'Todos' }} />
    </div>
    ${carregando && !l ? html`<${Carregando} />` : !lista.length ? html`<${Vazio}>Nenhum equipamento encontrado.<//>` : html`
    <div class="grade">${lista.map((e) => html`<article class="item" key=${e.id}>
      <a href=${'#/estoque/' + e.id} class="foto">${e.fotos?.[0] ? html`<img loading="lazy" src=${e.fotos[0]} alt="" />` : html`<span>sem foto</span>`}</a>
      <div class="corpo">
        <a href=${'#/estoque/' + e.id}><small>${e.codigo} · ${e.marca || ''}${e.origem === 'globe' ? ' · Globe' : ''}</small><b>${e.titulo}</b></a>
        <div class="selos"><${Selo} tipo=${corSituacao[e.situacao]}>${SITUACOES[e.situacao]}<//>${e.condicao === 'novo' ? html`<${Selo} tipo="azul">Novo<//>` : html`<${Selo}>${ESTADOS[e.estado]}<//>`}</div>
        <div class="linha"><b class=${e.preco ? '' : 'alerta'}>${e.preco ? brl(e.preco) : 'Sem preço'}</b>
          ${veValores() && ['estoque', 'reservado'].includes(e.situacao) ? html`<label class="chave" title="Mostrar no site"><input type="checkbox" checked=${e.publicado} onChange=${(ev) => publicar(e, ev.target.checked)} /><span>No site</span></label>` : null}</div>
      </div></article>`)}</div>`}`
}

const NOVO = { titulo: '', tipo: 'split_hiwall', marca: '', modelo: '', capacidade_btu: '', fluido: '', alimentacao: '', peso_kg: '', condicao: 'usado', estado: 'nao_testado', situacao: 'estoque', preco: '', preco_mercado: '', publicado: false, origem: 'arthico', origem_ref: '', fotos: [], ficha: '', observacoes: '' }

export function FormEquipamento({ id }) {
  const novo = id === 'novo'
  const [e, setE] = useState(novo ? NOVO : null), [custo, setCusto] = useState({ custo: '', fornecedor: '' }), [enviando, setEnviando] = useState(0), [salvando, setSalvando] = useState(false)
  const [historia, setHistoria] = useState(null)
  const s = campo(setE), sc = campo(setCusto), pode = veValores()
  useEffect(() => {
    if (novo) return
    q(sb.from('equipamentos').select('*, reservado:clientes(id, nome)').eq('id', id).single()).then(setE).catch(erro)
    if (pode) q(sb.from('equipamentos_custos').select('*').eq('equipamento_id', id)).then(([c]) => c && setCusto(c)).catch(erro)
    if (pode) q(sb.from('orcamento_itens').select('orcamentos(id, numero, status, clientes(nome))').eq('equipamento_id', id)).then(setHistoria).catch(() => {})
  }, [id])
  if (!e) return html`<${Carregando} />`

  // Título automático a partir de tipo, marca e capacidade (se o título estiver vazio)
  const sugerido = [TIPOS[e.tipo], e.marca, e.capacidade_btu ? btu(num(e.capacidade_btu)) : ''].filter(Boolean).join(' ')
  const margem = num(e.preco) && num(custo.custo) ? num(e.preco) - num(custo.custo) : null

  async function salvar(ev) {
    ev?.preventDefault(); setSalvando(true)
    try {
      const d = { ...e, titulo: e.titulo.trim() || sugerido, capacidade_btu: num(e.capacidade_btu), peso_kg: num(e.peso_kg), preco: num(e.preco), preco_mercado: num(e.preco_mercado) }
      delete d.reservado; delete d.id; delete d.criado_em; delete d.atualizado_em
      if (novo) delete d.codigo
      if (d.publicado && !d.preco) { d.publicado = false; avisar('Sem preço o item fica fora do site.', 'erro') }
      if (['vendido', 'inativo'].includes(d.situacao)) d.publicado = false
      const salvo = novo ? await q(sb.from('equipamentos').insert(d).select().single()) : await q(sb.from('equipamentos').update(d).eq('id', id).select().single())
      if (custo.custo !== '' || custo.fornecedor) await q(sb.from('equipamentos_custos').upsert({ equipamento_id: salvo.id, custo: num(custo.custo), fornecedor: custo.fornecedor || null }))
      avisar(`${salvo.codigo} salvo.`)
      if (novo) ir('/estoque/' + salvo.id); else setE({ ...salvo, reservado: e.reservado })
    } catch (x) { erro(x) } finally { setSalvando(false) }
  }

  async function enviarFotos(arquivos) {
    if (novo) return avisar('Salve o equipamento antes de enviar fotos.', 'erro')
    setEnviando(arquivos.length)
    const urls = []
    for (const f of arquivos) {
      try {
        const blob = await reduzirFoto(f), caminho = `equipamentos/${e.codigo}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`
        await q(sb.storage.from('fotos').upload(caminho, blob, { contentType: 'image/jpeg', cacheControl: '31536000' }))
        urls.push(sb.storage.from('fotos').getPublicUrl(caminho).data.publicUrl)
      } catch (x) { erro(x) }
      setEnviando((n) => n - 1)
    }
    if (urls.length) {
      const fotos = [...(e.fotos || []), ...urls]
      try { await q(sb.from('equipamentos').update({ fotos }).eq('id', id)); setE((o) => ({ ...o, fotos })); avisar(`${urls.length} foto(s) enviada(s).`) } catch (x) { erro(x) }
    }
  }
  async function mexerFoto(i, acao) {
    const fotos = [...e.fotos]
    if (acao === 'capa') fotos.unshift(...fotos.splice(i, 1))
    else if (acao === 'apagar') {
      if (!confirm('Apagar esta foto?')) return
      const [url] = fotos.splice(i, 1), m = url.match(/\/storage\/v1\/object\/public\/fotos\/(.+)$/)
      if (m) sb.storage.from('fotos').remove([decodeURIComponent(m[1])])
    }
    try { await q(sb.from('equipamentos').update({ fotos }).eq('id', id)); setE((o) => ({ ...o, fotos })) } catch (x) { erro(x) }
  }
  async function apagar() {
    if (!confirm(`Apagar ${e.codigo} de vez? Se ele já entrou em orçamento, prefira marcar como Inativo.`)) return
    try { await q(sb.from('equipamentos').delete().eq('id', id)); avisar('Equipamento apagado.'); ir('/estoque') } catch (x) { erro(x) }
  }

  return html`<${Cabecalho} titulo=${novo ? 'Novo equipamento' : e.codigo} voltar="/estoque">
      ${!novo && pode && ['estoque', 'reservado'].includes(e.situacao) ? html`<a class="btn" href=${'#/orcamentos/novo?equipamento=' + id}>Orçar este</a>` : null}
      ${pode ? html`<button class="btn pri" onClick=${salvar} disabled=${salvando}>Salvar</button>` : null}<//>
    <form onSubmit=${salvar}><fieldset disabled=${!pode} class="form">
      <section class="bloco"><h2>Equipamento</h2><div class="campos">
        <${Campo} rotulo="Tipo"><${Escolha} v=${e.tipo} set=${s('tipo')} opcoes=${TIPOS} /><//>
        <${Campo} rotulo="Marca"><${Texto} v=${e.marca} set=${s('marca')} list="marcas" /><//>
        <${Campo} rotulo="Modelo"><${Texto} v=${e.modelo} set=${s('modelo')} /><//>
        <${Campo} rotulo="Capacidade (BTU/h)"><${Numero} v=${e.capacidade_btu} set=${s('capacidade_btu')} placeholder="12000" /><//>
        <${Campo} rotulo="Título no site" dica=${'Vazio = ' + sugerido} largo><${Texto} v=${e.titulo} set=${s('titulo')} placeholder=${sugerido} /><//>
        <${Campo} rotulo="Gás"><${Texto} v=${e.fluido} set=${s('fluido')} placeholder="R-410A" list="gases" /><//>
        <${Campo} rotulo="Alimentação"><${Texto} v=${e.alimentacao} set=${s('alimentacao')} placeholder="220 V, monofásico, 60 Hz" /><//>
        <${Campo} rotulo="Peso (kg)"><${Numero} v=${e.peso_kg} set=${s('peso_kg')} /><//>
      </div></section>
      <section class="bloco"><h2>Situação</h2><div class="campos">
        <${Campo} rotulo="Condição"><${Escolha} v=${e.condicao} set=${s('condicao')} opcoes=${{ usado: 'Usado', novo: 'Novo' }} /><//>
        ${e.condicao === 'usado' ? html`<${Campo} rotulo="Estado"><${Escolha} v=${e.estado} set=${s('estado')} opcoes=${ESTADOS} /><//>` : null}
        <${Campo} rotulo="Situação"><${Escolha} v=${e.situacao} set=${s('situacao')} opcoes=${SITUACOES} /><//>
        <${Campo} rotulo="Origem"><${Escolha} v=${e.origem} set=${s('origem')} opcoes=${{ arthico: 'Arthico', globe: 'Globe' }} /><//>
        ${e.reservado ? html`<${Campo} rotulo="Reservado / vendido para"><a href=${'#/clientes/' + e.reservado.id}>${e.reservado.nome}</a><//>` : null}
      </div></section>
      ${pode ? html`<section class="bloco"><h2>Preço</h2><div class="campos">
        <${Campo} rotulo="Preço de venda (R$)" dica="Aparece no site"><${Numero} v=${e.preco} set=${s('preco')} /><//>
        <${Campo} rotulo="Preço de mercado (R$)" dica="Referência OLX / Mercado Livre"><${Numero} v=${e.preco_mercado} set=${s('preco_mercado')} /><//>
        <${Campo} rotulo="Custo (R$)" dica="Só dono e vendedor veem"><${Numero} v=${custo.custo} set=${sc('custo')} /><//>
        <${Campo} rotulo="Fornecedor"><${Texto} v=${custo.fornecedor} set=${sc('fornecedor')} /><//>
        ${margem !== null ? html`<div class="resumo">Margem: <b>${brl(margem)}</b> (${Math.round((margem / num(e.preco)) * 100)}%)${num(e.preco_mercado) ? html` · ${Math.round((1 - num(e.preco) / num(e.preco_mercado)) * 100)}% abaixo do mercado` : null}</div>` : null}
        <label class="chave grande"><input type="checkbox" checked=${e.publicado} onChange=${(ev) => s('publicado')(ev.target.checked)} /><span>Mostrar no site</span></label>
      </div></section>` : html`<section class="bloco"><h2>Preço</h2><p>${brl(e.preco)}</p></section>`}
      <section class="bloco"><h2>Fotos</h2>
        <div class="fotos">${(e.fotos || []).map((f, i) => html`<figure key=${f}><img src=${f} alt="" />${pode ? html`<figcaption>
          ${i ? html`<button type="button" class="link" onClick=${() => mexerFoto(i, 'capa')}>Usar como capa</button>` : html`<span>Capa</span>`}
          <button type="button" class="link perigo" onClick=${() => mexerFoto(i, 'apagar')}>Apagar</button></figcaption>` : null}</figure>`)}
          ${pode ? html`<label class="addfoto"><input type="file" accept="image/*" multiple hidden onChange=${(ev) => { enviarFotos([...ev.target.files]); ev.target.value = '' }} />
            ${enviando ? `Enviando ${enviando}…` : novo ? 'Salve para enviar fotos' : '+ Fotos'}</label>` : null}
        </div></section>
      <section class="bloco"><h2>Detalhes</h2><div class="campos">
        <${Campo} rotulo="Ficha técnica (aparece no site)" largo><${AreaTexto} v=${e.ficha} set=${s('ficha')} /><//>
        <${Campo} rotulo="Observações internas" largo><${AreaTexto} v=${e.observacoes} set=${s('observacoes')} /><//>
      </div></section>
      ${historia?.length ? html`<section class="bloco"><h2>Orçamentos com este item</h2><ul class="lista">${historia.map(({ orcamentos: o }) => html`<li><a href=${'#/orcamentos/' + o.id}><b>#${o.numero} · ${o.clientes?.nome}</b><span>${o.status}</span></a></li>`)}</ul></section>` : null}
      ${pode ? html`<div class="rodape-form"><button class="btn pri">Salvar</button>${!novo && eDono() ? html`<button type="button" class="btn perigo" onClick=${apagar}>Apagar</button>` : null}</div>` : null}
    </fieldset></form>
    <datalist id="marcas">${['Carrier', 'Midea', 'Springer', 'LG', 'Samsung', 'Daikin', 'Fujitsu', 'Elgin', 'Gree', 'Trane', 'Hitachi', 'Agratto', 'Philco', 'Consul', 'Electrolux', 'TCL', 'York'].map((m) => html`<option value=${m} />`)}</datalist>
    <datalist id="gases">${['R-410A', 'R-32', 'R-22', 'R-407C', 'R-134a'].map((m) => html`<option value=${m} />`)}</datalist>`
}
