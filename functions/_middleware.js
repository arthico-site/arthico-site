// www.arthico.com.br leva para https://arthico.com.br (mesmo endereço canônico do Netlify)
export const onRequest = async ({ request, next }) => {
  const url = new URL(request.url)
  if (url.hostname === 'www.arthico.com.br') {
    url.hostname = 'arthico.com.br'
    url.protocol = 'https:'
    return Response.redirect(url.toString(), 301)
  }
  return next()
}
