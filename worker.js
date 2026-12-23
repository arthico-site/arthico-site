// Cloudflare Workers (static assets): mesmo site da Cloudflare Pages, num Worker só.
// Os arquivos estáticos vêm de dist/ (npm run build:cloudflare); as rotas /api reusam as funções de functions/.
import { onRequestGet as estoque } from './functions/api/estoque.js'
import { onRequestGet as kits } from './functions/api/kits.js'
import { onRequestGet as opcoesPagar, onRequestPost as pagar } from './functions/api/pagar.js'
import { onRequestGet as foto } from './functions/api/foto/[id].js'

// Kits que saíram de linha: o endereço antigo (Google, links enviados) leva ao kit que entrou no lugar
const TROCADOS = {
  'kit-hw-002': '/kit/split-hi-wall-tcl-breezein-ai-12-000-btus-kit-hw-007/',
  'kit-hw-003': '/kit/split-hi-wall-agratto-liv-top-18-000-btus-kit-hw-008/',
  'kit-hw-004': '/kit/split-hi-wall-agratto-zen-top-24-000-btus-kit-hw-009/',
  'kit-hw-005': '/kit/split-hi-wall-agratto-liv-top-24-000-btus-kit-hw-010/',
  'kit-cs-001': '/kit/split-cassete-philco-eco-m16-36-000-btus-kit-cs-003/',
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    if (url.hostname === 'www.arthico.com.br') {
      url.hostname = 'arthico.com.br'
      url.protocol = 'https:'
      return Response.redirect(url.toString(), 301)
    }
    const c = { request, env, ctx, params: {} }
    if (url.pathname === '/api/estoque') return estoque(c)
    if (url.pathname === '/api/kits') return kits(c)
    if (url.pathname === '/api/pagar') {
      if (request.method === 'GET') return opcoesPagar(c)
      if (request.method === 'POST') return pagar(c)
      return new Response(null, { status: 405, headers: { allow: 'GET, POST' } })
    }
    const trocado = TROCADOS[url.pathname.match(/^\/kit\/.*(kit-[a-z]+-\d+)\/?$/)?.[1]]
    if (trocado) return Response.redirect(url.origin + trocado, 301)
    const m = url.pathname.match(/^\/api\/foto\/([^/]+)$/)
    if (m) return foto({ ...c, params: { id: m[1] } })
    return env.ASSETS.fetch(request)
  },
}
