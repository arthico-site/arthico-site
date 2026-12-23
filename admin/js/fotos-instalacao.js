// Fotos e vídeos que o cliente mandou no pedido de instalação. Aparecem no pedido e continuam no orçamento, na venda e no cadastro do cliente.
import { html, useState, useEffect, sb, q, erro } from './base.js'

export async function arquivosDoPedido(id) {
  const l = await q(sb.storage.from('instalacoes').list(id))
  const urls = l.length ? await q(sb.storage.from('instalacoes').createSignedUrls(l.map((f) => `${id}/${f.name}`), 3600)) : []
  return l.map((f, i) => ({ nome: f.name, video: /^video/.test(f.metadata?.mimetype || ''), url: urls[i].signedUrl }))
}

export function Galeria({ arqs }) {
  if (!arqs) return html`<p class="mudo">Carregando…</p>`
  if (!arqs.length) return html`<p class="mudo">O cliente não enviou arquivos pelo site.</p>`
  return html`<div class="fotos">${arqs.map((a) => html`<figure key=${a.nome}>${a.video ? html`<video src=${a.url} controls preload="metadata" style="width:100%;aspect-ratio:4/3;background:#000"></video>` : html`<a href=${a.url} target="_blank" rel="noopener"><img src=${a.url} alt=${a.nome} /></a>`}
    <figcaption><span>${a.nome.startsWith('evap') ? 'Unidade de dentro' : 'Unidade de fora'}</span><a href=${a.url} target="_blank" rel="noopener">Abrir</a></figcaption></figure>`)}</div>`
}

// Passe o orçamento (telas de orçamento e venda) ou o cliente (cadastro). Sem pedido do site, não mostra nada.
export function FotosDaInstalacao({ orcamento, cliente }) {
  const [l, setL] = useState([])
  useEffect(() => {
    setL([])
    if (!orcamento && !cliente) return
    let vale = true
    const busca = orcamento
      ? sb.from('pedidos_instalacao').select('id, numero').eq('orcamento_id', orcamento)
      : sb.from('pedidos_instalacao').select('id, numero, orcamentos!inner(cliente_id)').eq('orcamentos.cliente_id', cliente)
    q(busca.order('numero', { ascending: false })).then((ps) => {
      if (!vale) return
      setL(ps)
      ps.forEach((p) => arquivosDoPedido(p.id).catch((e) => { erro(e); return null }).then((arqs) => vale && setL((x) => x.map((y) => (y.id === p.id ? { ...y, arqs, falhou: !arqs } : y)))))
    }).catch(erro)
    return () => { vale = false }
  }, [orcamento, cliente])
  return l.map((p) => html`<section class="bloco" key=${p.id}><h2>Fotos e vídeos do cliente</h2>
    ${p.falhou ? html`<p class="alerta">Não foi possível carregar as fotos agora. Abra o pedido para tentar de novo.</p>` : html`<${Galeria} arqs=${p.arqs} />`}
    <p><a href=${'#/instalacoes/' + p.id}>Abrir o pedido de instalação nº ${p.numero} →</a></p></section>`)
}
