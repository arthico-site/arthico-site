/*
 * Rastreio de conversões (Google Ads / Google Analytics).
 *
 * Google Ads: cada clique em "WhatsApp" (wa.me) conta na conversão "Clique no WhatsApp".
 * Google Analytics: registra cliques no WhatsApp e em telefone (tel:), cada um com seu nome.
 * O texto das mensagens de WhatsApp nunca vai para o Google (veja esconderDoGoogle).
 * Enquanto os códigos abaixo estiverem vazios, este arquivo não faz nada.
 *
 * Como preencher (passo a passo no guia de Google Ads da Arthico):
 *   GOOGLE_ADS_ID      -> "AW-1234567890"  (Google Ads > Metas > Conversões > configurar tag)
 *   CONVERSAO_WHATSAPP -> "AbCdEfGh123"    (o texto depois da barra em send_to: 'AW-1234567890/AbCdEfGh123')
 *   GA4_ID             -> "G-XXXXXXXXXX"   (opcional, Google Analytics)
 */
(function () {
  var GOOGLE_ADS_ID = 'AW-18639628637';
  var CONVERSAO_WHATSAPP = 'o61cCOWRsNYdEN3SiLhF';
  var GA4_ID = 'G-BRPTXLJ77N';

  if (!GOOGLE_ADS_ID && !GA4_ID) return;

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + (GOOGLE_ADS_ID || GA4_ID);
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  if (GOOGLE_ADS_ID) gtag('config', GOOGLE_ADS_ID);
  if (GA4_ID) gtag('config', GA4_ID);

  // Clique em link de WhatsApp ou telefone, inclusive em botões criados depois (catálogo, calculadora)
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var canal = /wa\.me|api\.whatsapp\.com/.test(href) ? 'whatsapp' : href.indexOf('tel:') === 0 ? 'telefone' : '';
    if (!canal) return;
    if (canal === 'whatsapp' && GOOGLE_ADS_ID && CONVERSAO_WHATSAPP) {
      gtag('event', 'conversion', { send_to: GOOGLE_ADS_ID + '/' + CONVERSAO_WHATSAPP });
    }
    if (GA4_ID) {
      gtag('event', 'contato_' + canal, { send_to: GA4_ID, pagina: location.pathname, link_texto: (a.textContent || '').trim().slice(0, 60) });
    }
  }, true);

  // O Google Analytics mede sozinho os "cliques de saída" e manda o endereço inteiro do link. Nos links de WhatsApp esse
  // endereço leva o texto da mensagem (nome, empresa, CEP), que não pode ir para o Google. Por isso o clique para aqui:
  // é o último ouvinte do site e o primeiro antes do Google, que só é carregado depois dele. O contato já foi contado acima.
  function esconderDoGoogle(ev) {
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (a && /wa\.me|api\.whatsapp\.com/.test(a.getAttribute('href'))) ev.stopImmediatePropagation();
  }
  function carregar() {
    document.addEventListener('click', esconderDoGoogle);
    document.addEventListener('auxclick', esconderDoGoogle);
    document.head.appendChild(s);
  }
  if (document.readyState === 'complete') carregar();
  else document.addEventListener('DOMContentLoaded', carregar);
})();
