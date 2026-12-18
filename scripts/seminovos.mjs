// Gera seminovos/index.html a partir do index.html, para a página de seminovos usar o mesmo topo, rodapé, estilo e código.
// Roda sozinho no build (npm run build:cloudflare). Para rodar à mão: node scripts/seminovos.mjs
// Não edite seminovos/index.html: edite o index.html (a parte de dentro de <template id="pg-seminovos">) e rode de novo.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const URL_PG = 'https://arthico.com.br/seminovos/'
const TITULO = 'Seminovos e ar-condicionado usado à pronta entrega em São Paulo | Arthico'
const DESC = 'Ar-condicionado seminovo e usado à pronta entrega em São Paulo: splits, piso-teto, condensadoras e self contained com preço abaixo do mercado, fotos reais e ficha técnica. WhatsApp (11) 5614-4306.'

let s = readFileSync('index.html', 'utf8')
const troca = (de, para) => { if (!s.includes(de)) throw new Error('seminovos.mjs: não achei ' + de.slice(0, 60)); s = s.replace(de, para) }

// Só o conteúdo da página: tira o que é da home e solta o <template>
s = s.replace(/<!-- HOME:INICIO[\s\S]*?<!-- HOME:FIM -->\n?/, '')
s = s.replace(/<!-- Página \/seminovos\/[^\n]*\n<template id="pg-seminovos">\n?([\s\S]*?)<\/template>/, '$1')
if (s.includes('HOME:INICIO') || s.includes('pg-seminovos')) throw new Error('seminovos.mjs: marcadores não encontrados no index.html')

// Cabeçalho da página (título, descrição, endereço canônico, compartilhamento)
const at = (v) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
s = s.replace(/<title>[^<]*<\/title>/, `<title>${TITULO}</title>`)
s = s.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${at(DESC)}">`)
troca('<link rel="canonical" href="https://arthico.com.br/">', `<link rel="canonical" href="${URL_PG}">`)
troca('<meta property="og:url" content="https://arthico.com.br/">', `<meta property="og:url" content="${URL_PG}">`)
s = s.replace(/<meta (property="og:title"|name="twitter:title") content="[^"]*">/g, `<meta $1 content="${at(TITULO)}">`)
s = s.replace(/<meta (property="og:description"|name="twitter:description") content="[^"]*">/g, `<meta $1 content="${at(DESC)}">`)
s = s.replace('<body', '<!-- Página gerada por scripts/seminovos.mjs a partir do index.html: não edite este arquivo. -->\n<body')

// Links da home (#kits, #empresas…) passam a apontar para a página inicial
troca('<a class="logo" href="#">', '<a class="logo" href="/">')
s = s.replace(/href="#([a-z])/g, 'href="/#$1')
troca('<a class="semi" href="/seminovos/">', '<a class="semi on" href="/seminovos/">')

mkdirSync('seminovos', { recursive: true })
writeFileSync('seminovos/index.html', s)
console.log('seminovos/index.html gerado')
