// Cloudflare Workers (static assets): mesmo site da Cloudflare Pages, num Worker só.
// Os arquivos estáticos vêm de dist/ (npm run build:cloudflare); as rotas /api reusam as funções de functions/.
import { onRequestGet as estoque } from './functions/api/estoque.js'
import { onRequestGet as kits } from './functions/api/kits.js'
import { onRequestGet as foto } from './functions/api/foto/[id].js'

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
    const m = url.pathname.match(/^\/api\/foto\/([^/]+)$/)
    if (m) return foto({ ...c, params: { id: m[1] } })
    return env.ASSETS.fetch(request)
  },
}
