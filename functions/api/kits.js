// Cloudflare Pages: /api/kits. Mesma lógica da função do Netlify (netlify/functions/kits.mjs).
import { montar } from '../../netlify/functions/kits.mjs'

export const onRequestGet = () => new Response(JSON.stringify(montar()), {
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60' },
})
