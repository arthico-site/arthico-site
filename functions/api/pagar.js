// /api/pagar: pagamento online dos kits pelo Asaas Checkout (página de pagamento do próprio Asaas).
//   GET  /api/pagar            -> { ativo }  (o site só mostra o botão quando a chave está configurada)
//   GET  /api/pagar?sku=...    -> { ativo, opcoes: Pix e 1x a 6x, com parcela e total }
//   POST /api/pagar { sku, forma, cep } -> { url }  (forma: "pix" ou o número de parcelas)
// O preço sai sempre do servidor, nunca do navegador. CPF e cartão são digitados só no Asaas.
// Chave: segredo ASAAS_API_KEY na Cloudflare. O prefixo dela diz se é produção ou sandbox.
// Só kits de preço fechado e CEP sem taxa de deslocamento; o resto continua no WhatsApp.
import { montar } from '../../netlify/functions/kits.mjs'
import atendimento from '../../atendimento.json' with { type: 'json' }
import config from '../../kits/pagamento.json' with { type: 'json' }

const SITE = 'https://arthico.com.br'

const json = (dados, status = 200) => new Response(JSON.stringify(dados), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
})
const erro = (status, codigo, mensagem) => json({ erro: codigo, mensagem }, status)

const kitPagavel = (sku) => montar().kits.find((k) => k.sku === sku && !k.a_partir_de)

// Mesma conta de CAMPANHA.simular (campanha.js): parcela arredondada para cima, total = parcelas × parcela
export function opcoes(preco) {
  const cartao = Object.entries(config.taxas).map(([v, taxa]) => {
    const vezes = Number(v)
    const centavos = Math.ceil(Math.round((preco / (1 - taxa / 100)) * 100) / vezes)
    return { forma: vezes, parcela: centavos / 100, total: (centavos * vezes) / 100 }
  })
  return [{ forma: 'pix', parcela: preco, total: preco }, ...cartao]
}

// CEP atendido sem taxa: só aí o preço do site é o preço final
export function cepSemTaxa(cep) {
  const regiao = atendimento.regioes.find((r) => r.faixas_cep.some(([de, ate]) => cep >= de && cep <= ate))
  return !!regiao && regiao.atende && regiao.taxa === 0
}

async function fotoBase64(k, { request, env }) {
  if (!k.foto) return null
  const r = await env.ASSETS.fetch(new Request(new URL(k.foto, request.url)))
  if (!r.ok) return null
  let texto = ''
  for (const b of new Uint8Array(await r.arrayBuffer())) texto += String.fromCharCode(b)
  return btoa(texto)
}

export function corpoCheckout(k, opcao, cep, id) {
  const pix = opcao.forma === 'pix'
  const parcelado = !pix && opcao.forma > 1
  const capacidade = k.config || `${k.btu.toLocaleString('pt-BR')} BTUs`
  const volta = (r) => `${SITE}/pagamento/?r=${r}&kit=${k.sku}`
  return {
    billingTypes: [pix ? 'PIX' : 'CREDIT_CARD'],
    // O Asaas recusa INSTALLMENT sozinho: exige DETACHED junto
    chargeTypes: parcelado ? ['DETACHED', 'INSTALLMENT'] : ['DETACHED'],
    ...(parcelado && { installment: { maxInstallmentCount: opcao.forma } }),
    minutesToExpire: config.minutos_para_pagar,
    externalReference: `${k.sku}|${pix ? 'pix' : opcao.forma + 'x'}|${cep}|${id}`,
    callback: { successUrl: volta('ok'), cancelUrl: volta('cancelado'), expiredUrl: volta('expirado') },
    items: [{
      name: `${k.sku} ${k.marca} ${k.linha}`.slice(0, 30).trim(),
      description: `${k.tipo_nome} ${k.marca} ${k.linha} ${capacidade} com instalação padrão. CEP ${cep}. ${pix ? 'Pix' : `Cartão ${opcao.forma}x`}`.slice(0, 150),
      quantity: 1,
      value: opcao.total,
    }],
  }
}

async function criarCheckout(corpo, chave) {
  const base = chave.startsWith('$aact_hmlg_') ? 'https://api-sandbox.asaas.com' : 'https://api.asaas.com'
  const r = await fetch(`${base}/v3/checkouts`, {
    method: 'POST',
    // O Asaas exige User-Agent, e o Worker não manda um sozinho
    headers: { access_token: chave, 'content-type': 'application/json', 'user-agent': 'arthico-site' },
    body: JSON.stringify(corpo),
    signal: AbortSignal.timeout(15000),
  })
  return { status: r.status, dados: await r.json().catch(() => null) }
}

export function onRequestGet({ request, env }) {
  const ativo = !!env.ASAAS_API_KEY?.trim()
  const sku = new URL(request.url).searchParams.get('sku')
  if (!sku || !ativo) return json({ ativo })
  const k = kitPagavel(sku)
  return k ? json({ ativo, opcoes: opcoes(k.preco_kit) }) : erro(404, 'kit', 'Este kit não pode ser pago online.')
}

export async function onRequestPost(c) {
  const { request, env } = c
  const chave = env.ASAAS_API_KEY?.trim()
  if (!chave) return erro(503, 'inativo', 'O pagamento online não está disponível agora.')
  if (request.headers.get('origin') !== new URL(request.url).origin) return erro(403, 'origem', 'Pedido recusado.')
  const pedido = await request.json().catch(() => null)
  const k = kitPagavel(pedido?.sku)
  const opcao = k && opcoes(k.preco_kit).find((o) => o.forma === pedido.forma)
  if (!opcao) return erro(400, 'pedido', 'Kit ou forma de pagamento inválida.')
  const cep = String(pedido.cep ?? '').replace(/\D/g, '')
  if (cep.length !== 8) return erro(400, 'cep', 'Digite os 8 números do CEP.')
  if (!cepSemTaxa(cep)) return erro(422, 'regiao', 'Nesta região o valor pode mudar. Confirme com a gente pelo WhatsApp antes de pagar.')

  try {
    const corpo = corpoCheckout(k, opcao, cep, crypto.randomUUID().slice(0, 8))
    const foto = await fotoBase64(k, c)
    const comFoto = foto ? { ...corpo, items: [{ ...corpo.items[0], imageBase64: foto }] } : corpo
    let r = await criarCheckout(comFoto, chave)
    if (r.status === 400 && foto) { // foto recusada não pode impedir a venda
      console.warn('asaas recusou com foto', JSON.stringify(r.dados?.errors))
      r = await criarCheckout(corpo, chave)
    }
    const { id, link } = r.dados || {}
    if (r.status >= 300 || !(link || id)) throw new Error(`${r.status} ${JSON.stringify(r.dados?.errors)}`)
    return json({ url: link || `https://asaas.com/checkoutSession/show?id=${encodeURIComponent(id)}` })
  } catch (e) {
    console.error('asaas checkout', e.message)
    return erro(502, 'asaas', 'Não conseguimos abrir o pagamento agora. Tente de novo ou fale com a gente pelo WhatsApp.')
  }
}
