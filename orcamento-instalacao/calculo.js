// Conta do orçamento de instalação. Usada pela página do cliente e pelo painel (admin/js/instalacoes.js), para os dois darem o mesmo valor.
// aparelho = { tipo, btu, linha, eletrica: 'tem' | 'fazer' | 'nao_sei', eletrica_m, dreno: idem, dreno_m }
// Distância null = o cliente não sabe: a conta usa os metros inclusos e avisa que falta medir.
export const btus = (n) => `${Number(n).toLocaleString('pt-BR')} BTU/h`
export const nomeAparelho = (a, tabela) => (a.tipo === 'outro' || !tabela.tipos[a.tipo] ? 'Duto, multi split, splitão ou a definir' : `${tabela.tipos[a.tipo].nome.replace(/ \(.*/, '')} ${btus(a.btu)}`)

function ponto(a, chave, regra, nome) {
  const itens = [], avisos = []
  if (a[chave] === 'nao_sei') avisos.push(`${nome}: conferir se já existe`)
  if (a[chave] === 'fazer') {
    const m = a[chave + '_m']
    itens.push({ descricao: `${nome}, até ${regra.metros_inclusos} m`, quantidade: 1, unidade: 'un', preco: regra.valor })
    if (m > regra.metros_inclusos) itens.push({ descricao: `${nome}: metro extra`, quantidade: m - regra.metros_inclusos, unidade: 'm', preco: regra.metro_extra })
    if (m == null) avisos.push(`${nome}: medir a distância`)
  }
  return { itens, avisos }
}

export function calcularAparelho(a, tabela) {
  const inclusos = tabela.metros_inclusos, nome = nomeAparelho(a, tabela)
  const faixa = tabela.tipos[a.tipo]?.faixas.find((f) => a.btu <= f.ate_btu)
  const itens = [], avisos = []
  if (!faixa) avisos.push('Instalação deste tipo: valor depois da avaliação')
  else {
    itens.push({ descricao: `Instalação ${nome}, até ${inclusos} m de tubulação`, quantidade: 1, unidade: 'un', preco: faixa.instalacao })
    if (a.linha > inclusos) itens.push({ descricao: 'Metro extra de tubulação', quantidade: a.linha - inclusos, unidade: 'm', preco: faixa.metro_extra })
  }
  if (a.linha == null) avisos.push('Tubulação: medir a distância')
  for (const p of [ponto(a, 'eletrica', tabela.ponto_eletrico, 'Ponto elétrico'), ponto(a, 'dreno', tabela.dreno, 'Ponto de dreno')]) { itens.push(...p.itens); avisos.push(...p.avisos) }
  return { nome, itens, avisos, semPreco: !faixa, total: itens.reduce((t, i) => t + i.quantidade * i.preco, 0) }
}

export function calcular(aparelhos, tabela) {
  const partes = aparelhos.map((a) => calcularAparelho(a, tabela))
  return { partes, total: partes.reduce((t, p) => t + p.total, 0), semPreco: partes.some((p) => p.semPreco), avisos: partes.flatMap((p) => p.avisos) }
}
