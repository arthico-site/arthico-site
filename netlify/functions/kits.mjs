// Kits "aparelho novo + instalação padrão" para o site: /api/kits
// O preço do kit é calculado aqui, no servidor, para o custo do aparelho e a margem nunca chegarem ao navegador.
// Preço do kit = custo × (1 + margem) + instalação padrão (por tipo e faixa de BTU), arredondado para cima.
// Dados: kits/modelos.json. Com "preco_kit" o preço vem pronto (calculado fora do repositório, que é público);
// sem ele, usa "custo" + margem de kits/modelos.json (aparelhos e custo) e kits/regras.json (margem e instalação).
// A pasta /kits não é servida pelo site (ver netlify.toml). Quando o Painel Arthico tiver a tabela de kits, esta função passa a ler de lá.
import catalogo from '../../kits/modelos.json' with { type: 'json' }
import regras from '../../kits/regras.json' with { type: 'json' }

const TIPOS = {
  'hi-wall': 'Split Hi-Wall', 'piso-teto': 'Split Piso Teto', cassete: 'Split Cassete', duto: 'Split Duto', 'multi-split': 'Multi Split', splitao: 'Splitão',
}

export function instalacao(m, r = regras) {
  const t = r.instalacao?.[m.tipo] || {}
  const faixa = (t.faixas || []).find((f) => f.ate_btu == null || m.btu <= f.ate_btu)
  return (faixa?.preco || 0) + (t.base || 0) + (t.por_evaporadora || 0) * (m.evaporadoras || 1) + (t.por_tr || 0) * Math.ceil((m.btu || 0) / 12000)
}

export function precoKit(m, r = regras) {
  const margem = r.margem_por_marca?.[m.marca] ?? r.margem_por_tipo?.[m.tipo] ?? r.margem_padrao ?? 0.3
  const passo = r.arredondar_para || 10
  return Math.ceil((Number(m.custo) * (1 + margem) + instalacao(m, r)) / passo) * passo
}

export function montar(cat = catalogo, r = regras) {
  const kits = (cat.modelos || []).filter((m) => (Number(m.preco_kit) > 0 || Number(m.custo) > 0) && TIPOS[m.tipo]).map((m) => ({
    sku: m.sku, tipo: m.tipo, tipo_nome: TIPOS[m.tipo], marca: m.marca, linha: m.linha, btu: m.btu, ciclo: m.ciclo, tensao: m.tensao,
    inverter: !!m.inverter, wifi: !!m.wifi, evaporadoras: m.evaporadoras || null, config: m.config || null, foto: m.foto || null,
    preco_kit: Number(m.preco_kit) > 0 ? Number(m.preco_kit) : precoKit(m, r), a_partir_de: !!r.instalacao?.[m.tipo]?.a_partir_de,
  }))
  return { atualizado_em: cat.atualizado_em, exemplo: cat.fonte === 'exemplo', tipos: TIPOS, kits }
}

export default async () => new Response(JSON.stringify(montar()), {
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60', 'netlify-cdn-cache-control': 'public, s-maxage=300, stale-while-revalidate=600' },
})

export const config = { path: '/api/kits' }
