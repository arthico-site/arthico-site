// IndexNow (Bing, Yandex, Seznam, Naver…): avisa os buscadores de que as páginas do sitemap mudaram, para recrawl rápido.
// Roda no fim do build, só no deploy de produção da Cloudflare (Workers Builds na branch main). Erro de rede não quebra o build.
// A chave é o arquivo /<chave>.txt na raiz do site (o Bing confere esse arquivo). Para trocar a chave, troque o arquivo e a constante.
import { readFileSync } from 'node:fs'

const CHAVE = '6bfa2e91233016e47f39b3442f6905bb'
const HOST = 'arthico.com.br'

export async function avisar() {
  if (process.env.WORKERS_CI_BRANCH !== 'main' && !process.env.INDEXNOW_FORCAR) return console.log('indexnow: fora da produção, nada enviado')
  const urls = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  try {
    const r = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key: CHAVE, keyLocation: `https://${HOST}/${CHAVE}.txt`, urlList: urls }),
      signal: AbortSignal.timeout(15000),
    })
    console.log(`indexnow: ${urls.length} URLs enviadas, resposta ${r.status}`)
  } catch (e) { console.log('indexnow: não foi possível avisar agora:', e.message) }
}
