// Cloudflare Pages: /api/estoque. Mesma lógica da função do Netlify (netlify/functions/estoque.mjs).
import { SUPABASE_URL, SUPABASE_KEY } from '../../admin/config.js'
import { comTeste } from '../../estoque-testados.js'

// Estoque para o site. Ordem de preferência:
// 1. Painel Arthico (Supabase, vitrine pública: só itens publicados) — quando admin/config.js ou as variáveis SUPABASE_URL/SUPABASE_KEY estão preenchidos.
// 2. ArkhonERP (API /api/v1/equipamentos_usados) quando a chave está configurada
// (variáveis ARKHON_API_URL e ARKHON_API_KEY na Cloudflare). Sem chave, ou se a API falhar, usa o estoque.json do site.
// Preço: o do ERP; se o ERP não tiver preço, usa o precos.json (pesquisa de mercado −15%).
// Condição (novo/usado): "condicao": "novo" no precos.json marca o item como novo; o padrão é usado.
const TIPOS = { split_hiwall: 'Split hi-wall', split_piso_teto: 'Split piso-teto', split_cassete: 'Split cassete', split_duto: 'Split duto', multi_split: 'Multi split', janela: 'Janela', portatil: 'Portátil', vrf_condensadora: 'VRF condensadora', vrf_evaporadora: 'VRF evaporadora', self_contained: 'Self contained', fancoil: 'Fancoil', chiller: 'Chiller', rooftop: 'Rooftop', torre_resfriamento: 'Torre de resfriamento', cortina_ar: 'Cortina de ar', exaustor: 'Exaustor', condensadora: 'Unidade condensadora', evaporadora: 'Evaporadora', conjunto: 'Conjunto de unidades', outro: 'Outro' }

const resposta = (corpo) => new Response(JSON.stringify(corpo), {
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60' },
})

export const onRequestGet = async ({ request, env }) => {
  const estatico = (p) => env.ASSETS.fetch(new URL(p, request.url))
  const precos = await estatico('/precos.json').then((r) => r.json()).catch(() => ({}))
  const comPreco = (i) => ({ ...i, condicao: precos[i.codigo]?.condicao || i.condicao || 'usado', preco: Number(i.preco) > 0 ? Number(i.preco) : precos[i.codigo]?.preco ?? null })
  const sbUrl = (env.SUPABASE_URL || SUPABASE_URL || '').replace(/\/$/, ''), sbKey = env.SUPABASE_KEY || SUPABASE_KEY
  if (sbUrl && sbKey) {
    try {
      const headers = { apikey: sbKey }
      if (!sbKey.startsWith('sb_')) headers.authorization = `Bearer ${sbKey}`
      const r = await fetch(`${sbUrl}/rest/v1/vitrine?select=*&order=codigo`, { headers, signal: AbortSignal.timeout(8000) })
      if (r.ok) {
        const lista = await r.json()
        const itens = lista.map(comTeste).map((e) => ({ ...e, preco: e.preco === null ? null : Number(e.preco), peso_kg: e.peso_kg === null ? null : Number(e.peso_kg), tipo_nome: TIPOS[e.tipo] || 'Equipamento', fotos: e.fotos || [] }))
        const atualizado = lista.reduce((m, e) => (e.atualizado_em > m ? e.atualizado_em : m), '')
        return resposta({ atualizado_em: atualizado || new Date().toISOString(), fonte: 'painel', itens })
      }
      console.error('Supabase respondeu', r.status, await r.text())
    } catch (e) { console.error('Supabase indisponível', e) }
  }
  const url = (env.ARKHON_API_URL || '').replace(/\/$/, ''), chave = env.ARKHON_API_KEY
  if (url && chave) {
    try {
      const r = await fetch(`${url}/api/v1/equipamentos_usados`, { headers: { authorization: `Bearer ${chave}` }, signal: AbortSignal.timeout(8000) })
      if (r.ok) {
        const { dados } = await r.json()
        const itens = (dados || []).map(comTeste).map((e) => comPreco({ ...e, tipo_nome: TIPOS[e.tipo] || 'Equipamento', fotos: (e.fotos || []).slice(0, 6).map((id) => `/api/foto/${id}`) }))
        return resposta({ atualizado_em: new Date().toISOString(), fonte: 'arkhonerp', itens })
      }
      console.error('ArkhonERP respondeu', r.status)
    } catch (e) { console.error('ArkhonERP indisponível', e) }
  }
  const snap = await estatico('/estoque.json').then((r) => r.json())
  return resposta({ ...snap, itens: snap.itens.map(comTeste).map(comPreco) })
}

