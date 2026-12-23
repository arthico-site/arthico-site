import { html, render, useState, useEffect, sb, configurado, sessao, useRota, Avisos, avisar, erro, q, useDados, Carregando, Cabecalho, Selo, brl, data, somaDias, hoje, PAPEIS, eDono, veValores, Escolha } from './base.js'
import { ListaEstoque, FormEquipamento } from './estoque.js'
import { ListaClientes, FormCliente } from './clientes.js'
import { ListaOrcamentos, EditorOrcamento, ImprimirOrcamento } from './orcamentos.js'
import { ListaInstalacoes, DetalheInstalacao } from './instalacoes.js'
import { ListaVendas, DetalheVenda } from './vendas.js'
import { Configuracoes } from './configuracoes.js'

function Entrar() {
  const [modo, setModo] = useState('entrar'), [email, setEmail] = useState(''), [senha, setSenha] = useState(''), [nome, setNome] = useState(''), [ocupado, setOcupado] = useState(false)
  async function enviar(ev) {
    ev.preventDefault(); setOcupado(true)
    try {
      if (modo === 'entrar') { const { error } = await sb.auth.signInWithPassword({ email, password: senha }); if (error) throw error }
      else if (modo === 'criar') {
        const { data: d, error } = await sb.auth.signUp({ email, password: senha, options: { data: { nome }, emailRedirectTo: location.origin + '/admin/' } }); if (error) throw error
        avisar(d.session ? 'Acesso criado.' : 'Acesso criado. Confirme pelo link enviado ao seu e-mail.'); setModo('entrar')
      } else {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/admin/' }); if (error) throw error
        avisar('Enviamos um link para criar uma nova senha.'); setModo('entrar')
      }
    } catch (e) { erro(e) } finally { setOcupado(false) }
  }
  return html`<div class="entrar"><form class="cartao" onSubmit=${enviar}>
    <img src="/logo.png" alt="Arthico" class="logo" />
    <h1>${modo === 'entrar' ? 'Painel Arthico' : modo === 'criar' ? 'Criar acesso' : 'Recuperar senha'}</h1>
    ${modo === 'criar' ? html`<label class="campo"><span>Seu nome</span><input required value=${nome} onInput=${(e) => setNome(e.target.value)} /></label>` : null}
    <label class="campo"><span>E-mail</span><input type="email" required autocomplete="username" value=${email} onInput=${(e) => setEmail(e.target.value)} /></label>
    ${modo !== 'recuperar' ? html`<label class="campo"><span>Senha</span><input type="password" required minlength="8" autocomplete=${modo === 'criar' ? 'new-password' : 'current-password'} value=${senha} onInput=${(e) => setSenha(e.target.value)} /></label>` : null}
    <button class="btn pri" disabled=${ocupado}>${modo === 'entrar' ? 'Entrar' : modo === 'criar' ? 'Criar acesso' : 'Enviar link'}</button>
    <div class="links">
      ${modo !== 'entrar' ? html`<a href="#" onClick=${(e) => { e.preventDefault(); setModo('entrar') }}>Voltar para entrar</a>` : html`
        <a href="#" onClick=${(e) => { e.preventDefault(); setModo('recuperar') }}>Esqueci a senha</a>
        <a href="#" onClick=${(e) => { e.preventDefault(); setModo('criar') }}>Criar acesso para a equipe</a>`}
    </div></form></div>`
}

function NovaSenha({ pronto }) {
  const [s, set] = useState('')
  async function salvar(ev) { ev.preventDefault(); try { await q(sb.auth.updateUser({ password: s })); avisar('Senha alterada.'); pronto() } catch (e) { erro(e) } }
  return html`<div class="entrar"><form class="cartao" onSubmit=${salvar}><h1>Nova senha</h1>
    <label class="campo"><span>Nova senha (mínimo 8 caracteres)</span><input type="password" minlength="8" required value=${s} onInput=${(e) => set(e.target.value)} /></label>
    <button class="btn pri">Salvar senha</button></form></div>`
}

const MENU = [
  ['/', 'Início', '◧'], ['/estoque', 'Estoque', '▦'], ['/instalacoes', 'Instalações', '⚒'], ['/orcamentos', 'Orçamentos', '✎', true], ['/clientes', 'Clientes', '☺'], ['/vendas', 'Vendas', '$', true], ['/configuracoes', 'Configurações', '⚙', 'dono'],
]

function Inicio() {
  const [d, carregando] = useDados(async () => {
    const eq = await q(sb.from('equipamentos').select('situacao, publicado, preco'))
    const r = { estoque: eq.filter((e) => e.situacao === 'estoque').length, reservados: eq.filter((e) => e.situacao === 'reservado').length, publicados: eq.filter((e) => e.publicado && ['estoque', 'reservado'].includes(e.situacao)).length, semPreco: eq.filter((e) => ['estoque', 'reservado'].includes(e.situacao) && !e.preco).length }
    if (veValores()) {
      const ini = hoje().slice(0, 8) + '01'
      r.orc = await q(sb.from('orcamentos').select('id, numero, total, status, validade, clientes(nome)').in('status', ['rascunho', 'enviado']).order('criado_em', { ascending: false }).limit(8))
      r.vendas = await q(sb.from('vendas').select('total, status').gte('data', ini).neq('status', 'cancelada'))
      r.areceber = await q(sb.from('vendas').select('id, numero, total, clientes(nome), pagamentos(valor)').eq('status', 'aberta').order('data').limit(8))
    }
    r.garantias = await q(sb.from('garantias').select('id, descricao, fim, venda_id, clientes(nome)').gte('fim', hoje()).lte('fim', somaDias(30)).order('fim'))
    // Sem a tabela (supabase/04 ainda não rodado) o Início continua abrindo
    r.instalacoes = (await sb.from('pedidos_instalacao').select('id', { count: 'exact', head: true }).eq('status', 'novo')).count || 0
    return r
  })
  if (carregando && !d) return html`<${Carregando} />`
  if (!d) return null
  const mes = (d.vendas || []).reduce((s, v) => s + Number(v.total), 0)
  return html`<${Cabecalho} titulo=${'Olá, ' + (sessao.perfil?.nome || '')}>${veValores() ? html`<a class="btn pri" href="#/orcamentos/novo">+ Novo orçamento</a>` : null}<//>
    ${d.instalacoes ? html`<div class="faixa ok"><a href="#/instalacoes"><b>${d.instalacoes} pedido(s) de instalação</b> esperando a equipe →</a></div>` : null}
    <div class="numeros">
      <a href="#/estoque" class="num"><b>${d.estoque}</b><span>em estoque</span></a>
      <a href="#/estoque" class="num"><b>${d.publicados}</b><span>no site</span></a>
      <a href="#/estoque?f=sem-preco" class=${'num' + (d.semPreco ? ' alerta' : '')}><b>${d.semPreco}</b><span>sem preço</span></a>
      ${veValores() ? html`<a href="#/vendas" class="num"><b>${brl(mes)}</b><span>vendido no mês (${d.vendas.length})</span></a>` : html`<div class="num"><b>${d.reservados}</b><span>reservados</span></div>`}
    </div>
    ${veValores() ? html`<section class="bloco"><h2>Orçamentos em aberto</h2>
      ${d.orc.length ? html`<ul class="lista">${d.orc.map((o) => html`<li><a href=${'#/orcamentos/' + o.id}><b>#${o.numero} · ${o.clientes?.nome}</b><span>${brl(o.total)} · ${o.status === 'enviado' ? 'enviado' : 'rascunho'} · válido até ${data(o.validade)}</span></a></li>`)}</ul>` : html`<p class="mudo">Nenhum orçamento em aberto.</p>`}
    </section>
    <section class="bloco"><h2>A receber</h2>
      ${d.areceber.length ? html`<ul class="lista">${d.areceber.map((v) => { const pago = (v.pagamentos || []).reduce((s, p) => s + Number(p.valor), 0); return html`<li><a href=${'#/vendas/' + v.id}><b>Venda #${v.numero} · ${v.clientes?.nome}</b><span>falta ${brl(v.total - pago)} de ${brl(v.total)}</span></a></li>` })}</ul>` : html`<p class="mudo">Nada a receber.</p>`}
    </section>` : null}
    <section class="bloco"><h2>Garantias que vencem em 30 dias</h2>
      ${d.garantias.length ? html`<ul class="lista">${d.garantias.map((g) => html`<li><a href=${veValores() ? '#/vendas/' + g.venda_id : '#/'}><b>${g.clientes?.nome}</b><span>${g.descricao} · até ${data(g.fim)}</span></a></li>`)}</ul>` : html`<p class="mudo">Nenhuma garantia vencendo.</p>`}
    </section>`
}

function Equipe() {
  const [l, carregando, recarregar] = useDados(() => q(sb.from('perfis').select('*').order('criado_em')))
  async function mudar(p, k, v) { try { await q(sb.from('perfis').update({ [k]: v }).eq('id', p.id)); avisar('Equipe atualizada.'); recarregar() } catch (e) { erro(e) } }
  return html`<${Cabecalho} titulo="Equipe" voltar="/configuracoes" />
    <p class="mudo">Quem precisa de acesso entra em <b>${location.origin}/admin</b>, toca em “Criar acesso para a equipe” e depois você libera aqui escolhendo o papel.</p>
    ${carregando && !l ? html`<${Carregando} />` : html`<div class="tabela"><table><thead><tr><th>Nome</th><th>E-mail</th><th>Papel</th><th>Ativo</th></tr></thead><tbody>
      ${(l || []).map((p) => html`<tr key=${p.id}><td>${p.nome}</td><td>${p.email}</td>
        <td>${p.id === sessao.perfil.id ? PAPEIS[p.papel] : html`<${Escolha} v=${p.papel} set=${(v) => mudar(p, 'papel', v)} opcoes=${PAPEIS} />`}</td>
        <td>${p.id === sessao.perfil.id ? 'Sim' : html`<input type="checkbox" checked=${p.ativo} onChange=${(e) => mudar(p, 'ativo', e.target.checked)} />`}</td></tr>`)}
    </tbody></table></div>`}
    <p class="mudo">Dono: tudo. Vendedor: estoque, clientes, orçamentos e vendas. Técnico: consulta estoque, clientes e garantias, sem ver valores de custo nem vendas.</p>`
}

function Rotas() {
  const r = useRota(), [cam, qs] = r.split('?'), p = cam.split('/').filter(Boolean), params = new URLSearchParams(qs || '')
  if (!p.length) return html`<${Inicio} />`
  const [a, b, c] = p
  if (a === 'estoque') return b ? html`<${FormEquipamento} id=${b} key=${b} />` : html`<${ListaEstoque} filtro=${params.get('f')} />`
  if (a === 'instalacoes') return b ? html`<${DetalheInstalacao} id=${b} key=${b} />` : html`<${ListaInstalacoes} />`
  if (a === 'clientes') return b ? html`<${FormCliente} id=${b} key=${b} />` : html`<${ListaClientes} />`
  if (a === 'orcamentos' && veValores()) return b ? (c === 'imprimir' ? html`<${ImprimirOrcamento} id=${b} />` : html`<${EditorOrcamento} id=${b} key=${b} cliente=${params.get('cliente')} equipamento=${params.get('equipamento')} />`) : html`<${ListaOrcamentos} />`
  if (a === 'vendas' && veValores()) return b ? html`<${DetalheVenda} id=${b} key=${b} />` : html`<${ListaVendas} />`
  if (a === 'configuracoes' && eDono()) return b === 'equipe' ? html`<${Equipe} />` : html`<${Configuracoes} />`
  return html`<${Cabecalho} titulo="Página não encontrada" voltar="/" />`
}

function Painel() {
  const r = useRota(), imprimir = r.endsWith('/imprimir')
  const menu = MENU.filter(([, , , req]) => !req || (req === 'dono' ? eDono() : veValores()))
  const ativo = (rota) => (rota === '/' ? r === '/' : r.startsWith(rota))
  if (imprimir) return html`<${Rotas} />`
  return html`<div class="painel">
    <aside class="lateral"><img src="/logo.png" alt="Arthico" class="logo" />
      <nav>${menu.map(([rota, nome, ico]) => html`<a href=${'#' + rota} class=${ativo(rota) ? 'on' : ''}><i>${ico}</i>${nome}</a>`)}</nav>
      <div class="eu"><b>${sessao.perfil.nome}</b><span>${PAPEIS[sessao.perfil.papel]}</span>
        <a href="/" target="_blank" rel="noopener">Ver o site ↗</a>
        <button class="link" onClick=${() => sb.auth.signOut()}>Sair</button></div>
    </aside>
    <div class="topo-movel"><img src="/logo.png" alt="Arthico" /><span>${sessao.perfil.nome}</span>
      ${eDono() ? html`<a href="#/configuracoes" aria-label="Configurações">⚙</a>` : null}<button class="link" onClick=${() => sb.auth.signOut()}>Sair</button></div>
    <main class="conteudo"><${Rotas} /></main>
    <nav class="inferior">${menu.slice(0, 6).map(([rota, nome, ico]) => html`<a href=${'#' + rota} class=${ativo(rota) ? 'on' : ''}><i>${ico}</i><span>${nome}</span></a>`)}</nav>
  </div>`
}

function App() {
  const [estado, setEstado] = useState('iniciando'), [recuperando, setRecuperando] = useState(false)
  async function carregarPerfil(sess) {
    if (!sess) { sessao.perfil = null; setEstado('sair'); return }
    try {
      const [perfil] = await q(sb.from('perfis').select('*').eq('id', sess.user.id))
      sessao.perfil = perfil || { id: sess.user.id, nome: sess.user.email, papel: 'pendente' }
      if (sessao.perfil.papel !== 'pendente' && sessao.perfil.ativo !== false) {
        const [cfg] = await q(sb.from('configuracoes').select('*').eq('id', 1)); sessao.config = cfg
      }
      setEstado(sessao.perfil.papel === 'pendente' || sessao.perfil.ativo === false ? 'pendente' : 'ok')
    } catch (e) { erro(e); setEstado('sair') }
  }
  useEffect(() => {
    if (!configurado) return
    sb.auth.getSession().then(({ data: d }) => carregarPerfil(d.session))
    const { data: { subscription } } = sb.auth.onAuthStateChange((ev, sess) => {
      if (ev === 'PASSWORD_RECOVERY') setRecuperando(true)
      if (ev === 'SIGNED_IN' || ev === 'SIGNED_OUT') setTimeout(() => carregarPerfil(sess), 0)
    })
    return () => subscription.unsubscribe()
  }, [])
  if (!configurado) return html`<div class="entrar"><div class="cartao"><h1>Painel Arthico</h1><p>O painel ainda não está ligado ao banco de dados. Preencha o endereço e a chave do Supabase em <code>admin/config.js</code>.</p></div></div>`
  if (recuperando) return html`<${NovaSenha} pronto=${() => setRecuperando(false)} /><${Avisos} />`
  return html`${estado === 'iniciando' ? html`<${Carregando} />` : estado === 'sair' ? html`<${Entrar} />` : estado === 'pendente'
    ? html`<div class="entrar"><div class="cartao"><h1>Aguardando liberação</h1><p>O seu acesso foi criado. Peça ao responsável pela Arthico para liberar você no painel (Configurações → Equipe).</p><button class="btn" onClick=${() => sb.auth.signOut()}>Sair</button></div></div>`
    : html`<${Painel} />`}<${Avisos} />`
}

render(html`<${App} />`, document.getElementById('app'))
