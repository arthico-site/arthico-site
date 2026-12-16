// Base do painel: Preact + htm (sem etapa de build), cliente Supabase, utilidades e componentes comuns.
import { h, render, Fragment, useState, useEffect, useMemo, useRef, useCallback, htm, createClient } from './vendor.js'
import { SUPABASE_URL, SUPABASE_KEY } from '../config.js'

export const html = htm.bind(h)
export { render, Fragment, useState, useEffect, useMemo, useRef, useCallback }

export const configurado = Boolean(SUPABASE_URL && SUPABASE_KEY)
export const sb = configurado ? createClient(SUPABASE_URL, SUPABASE_KEY) : null

// ───────── Formatação ─────────
const fmtBRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const brl = (v) => (v === null || v === undefined || v === '' ? '–' : fmtBRL.format(Number(v)))
export const num = (v) => (v === '' || v === null || v === undefined ? null : Number(String(v).replace(/\./g, '').replace(',', '.')))
export const data = (d) => (d ? new Date(String(d).length === 10 ? d + 'T12:00' : d).toLocaleDateString('pt-BR') : '–')
export const hoje = () => new Date().toISOString().slice(0, 10)
export const somaDias = (n) => { const d = new Date(); d.setDate(d.getDate() + Number(n || 0)); return d.toISOString().slice(0, 10) }
export const btu = (n) => (n ? `${Number(n).toLocaleString('pt-BR')} BTU/h` : '')
export const soDigitos = (s) => String(s || '').replace(/\D/g, '')
export const foneWa = (s) => { const d = soDigitos(s); return d.length >= 12 ? d : d.length >= 10 ? '55' + d : '' }

export const TIPOS = { split_hiwall: 'Split hi-wall', split_piso_teto: 'Split piso-teto', split_cassete: 'Split cassete', split_duto: 'Split duto', multi_split: 'Multi split', janela: 'Janela', portatil: 'Portátil', vrf_condensadora: 'VRF condensadora', vrf_evaporadora: 'VRF evaporadora', self_contained: 'Self contained', fancoil: 'Fancoil', chiller: 'Chiller', rooftop: 'Rooftop', torre_resfriamento: 'Torre de resfriamento', cortina_ar: 'Cortina de ar', exaustor: 'Exaustor', condensadora: 'Unidade condensadora', evaporadora: 'Evaporadora', conjunto: 'Conjunto de unidades', outro: 'Outro' }
export const ESTADOS = { funcionando: 'Funcionando', revisado: 'Revisado', nao_testado: 'Não testado', defeito: 'Com defeito', pecas: 'Para peças' }
export const SITUACOES = { estoque: 'Em estoque', reservado: 'Reservado', vendido: 'Vendido', inativo: 'Inativo' }
export const STATUS_ORC = { rascunho: 'Rascunho', enviado: 'Enviado', aprovado: 'Aprovado', recusado: 'Recusado', cancelado: 'Cancelado' }
export const STATUS_VENDA = { aberta: 'A receber', paga: 'Paga', cancelada: 'Cancelada' }
export const PAPEIS = { dono: 'Dono', vendedor: 'Vendedor', tecnico: 'Técnico', pendente: 'Aguardando liberação' }

// ───────── Estado global simples ─────────
export const sessao = { perfil: null, config: null }
export const veValores = () => ['dono', 'vendedor'].includes(sessao.perfil?.papel)
export const eDono = () => sessao.perfil?.papel === 'dono'

// ───────── Rotas (hash) ─────────
export function useRota() {
  const [r, setR] = useState(location.hash.slice(1) || '/')
  useEffect(() => { const f = () => { setR(location.hash.slice(1) || '/'); window.scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return r
}
export const ir = (r) => { location.hash = r }

// ───────── Avisos ─────────
let setAvisos = null
export function Avisos() {
  const [l, set] = useState([]); setAvisos = set
  return html`<div class="avisos">${l.map((a) => html`<div class=${'aviso ' + a.tipo} key=${a.id}>${a.msg}</div>`)}</div>`
}
export function avisar(msg, tipo = 'ok') {
  const id = Math.random(); setAvisos?.((l) => [...l, { id, msg, tipo }]); setTimeout(() => setAvisos?.((l) => l.filter((a) => a.id !== id)), tipo === 'erro' ? 7000 : 3500)
}
export const erro = (e) => { console.error(e); avisar(traduzErro(e), 'erro') }
function traduzErro(e) {
  const m = e?.message || String(e)
  if (/row-level security|permission denied/i.test(m)) return 'Você não tem permissão para isso.'
  if (/Invalid login credentials/i.test(m)) return 'E-mail ou senha incorretos.'
  if (/Email not confirmed/i.test(m)) return 'Confirme o seu e-mail antes de entrar (veja a caixa de entrada).'
  if (/duplicate key.*codigo/i.test(m)) return 'Já existe um equipamento com esse código.'
  if (/violates foreign key/i.test(m)) return 'Não dá para apagar: este registro está ligado a orçamentos ou vendas.'
  if (/Failed to fetch|NetworkError/i.test(m)) return 'Sem conexão com o servidor. Verifique a internet.'
  return m
}

// Executa uma consulta do Supabase e lança o erro, se houver
export async function q(promessa) { const { data, error } = await promessa; if (error) throw error; return data }

// Hook para carregar dados
export function useDados(fn, deps = []) {
  const [st, set] = useState({ carregando: true, dados: null })
  const recarregar = useCallback(() => { set((s) => ({ ...s, carregando: true })); return fn().then((d) => set({ carregando: false, dados: d })).catch((e) => { erro(e); set({ carregando: false, dados: null, erro: e }) }) }, deps)
  useEffect(() => { recarregar() }, [recarregar])
  return [st.dados, st.carregando, recarregar]
}

// ───────── Componentes de formulário ─────────
export function Campo({ rotulo, dica, children, largo }) {
  return html`<label class=${'campo' + (largo ? ' largo' : '')}><span>${rotulo}</span>${children}${dica ? html`<small>${dica}</small>` : null}</label>`
}
export function Texto({ v, set, ...p }) { return html`<input value=${v ?? ''} onInput=${(e) => set(e.target.value)} ...${p} />` }
export function Numero({ v, set, ...p }) { return html`<input inputmode="decimal" value=${v ?? ''} onInput=${(e) => set(e.target.value)} ...${p} />` }
export function Escolha({ v, set, opcoes, vazio, ...p }) {
  return html`<select value=${v ?? ''} onChange=${(e) => set(e.target.value)} ...${p}>
    ${vazio !== undefined ? html`<option value="">${vazio}</option>` : null}
    ${Object.entries(opcoes).map(([k, t]) => html`<option value=${k}>${t}</option>`)}</select>`
}
export function AreaTexto({ v, set, ...p }) { return html`<textarea rows="3" value=${v ?? ''} onInput=${(e) => set(e.target.value)} ...${p}></textarea>` }

export function Carregando() { return html`<div class="carregando">Carregando…</div>` }
export function Vazio({ children }) { return html`<div class="vazio">${children}</div>` }
export function Selo({ tipo, children }) { return html`<span class=${'selo ' + (tipo || '')}>${children}</span>` }

export function Cabecalho({ titulo, voltar, children }) {
  return html`<header class="cab">
    ${voltar ? html`<a class="voltar" href=${'#' + voltar} aria-label="Voltar">‹</a>` : null}
    <h1>${titulo}</h1><div class="acoes">${children}</div></header>`
}

// Atualiza um campo de um objeto de estado: const s = setter(obj, set); s('nome')(valor)
export const campo = (set) => (k) => (v) => set((o) => ({ ...o, [k]: v }))

// Reduz a foto no próprio celular antes de enviar (economiza espaço e dados)
export async function reduzirFoto(arquivo, max = 1600, qualidade = 0.82) {
  const img = await createImageBitmap(arquivo).catch(() => null)
  if (!img) return arquivo
  const s = Math.min(1, max / Math.max(img.width, img.height))
  const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s)
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return await new Promise((r) => c.toBlob((b) => r(b || arquivo), 'image/jpeg', qualidade))
}
