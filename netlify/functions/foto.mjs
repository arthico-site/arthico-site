// Foto de um equipamento: busca no ArkhonERP com a chave (que fica só no servidor) e devolve a imagem com cache.
export default async (req, context) => {
  const id = context.params.id
  if (!/^[0-9a-f-]{36}$/.test(id || '')) return new Response('não encontrada', { status: 404 })
  const url = (Netlify.env.get('ARKHON_API_URL') || '').replace(/\/$/, ''), chave = Netlify.env.get('ARKHON_API_KEY')
  if (!url || !chave) return new Response('não configurado', { status: 404 })
  const r = await fetch(`${url}/api/v1/equipamentos_usados/foto/${id}`, { headers: { authorization: `Bearer ${chave}` }, redirect: 'follow' })
  if (!r.ok) return new Response('não encontrada', { status: 404 })
  return new Response(r.body, { headers: { 'content-type': r.headers.get('content-type') || 'image/jpeg', 'cache-control': 'public, max-age=86400', 'netlify-cdn-cache-control': 'public, s-maxage=604800' } })
}

export const config = { path: '/api/foto/:id' }
