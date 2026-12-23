// Monta a pasta dist/ que a Cloudflare Pages publica: só os arquivos públicos do site.
// Fica de fora o que não pode ser servido: tabela de custo dos kits, SQL, scripts e código das funções.
import { cpSync, rmSync, readdirSync, mkdirSync } from 'node:fs'
import './seminovos.mjs' // gera seminovos/index.html a partir do index.html
import { avisar } from './indexnow.mjs'
const FORA = new Set(['.git', '.github', 'node_modules', 'dist', 'kits', 'netlify', 'functions', 'scripts', 'supabase', 'cloudflare',
  'netlify.toml', 'package.json', 'package-lock.json', 'README.md', 'wrangler.toml', 'wrangler.jsonc', 'worker.js', 'estoque-testados.js', '.gitignore'])
rmSync('dist', { recursive: true, force: true })
mkdirSync('dist')
for (const nome of readdirSync('.')) if (!FORA.has(nome) && !nome.startsWith('.')) cpSync(nome, `dist/${nome}`, { recursive: true })
cpSync('cloudflare', 'dist', { recursive: true }) // _headers e 404.html
await import('./kits-paginas.mjs') // páginas /kit/…/, feed-google.xml e kits no sitemap
await avisar() // IndexNow (Bing), só em produção
console.log('dist/ pronto:', readdirSync('dist').length, 'itens')
