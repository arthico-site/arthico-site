/*
 * Campanha dos kits (Verão Arthico): faixa no topo, "preço no Pix ou em até 6x no cartão" em cada kit e botão da campanha.
 * Carregado sem defer no <head>, porque a home usa window.CAMPANHA para montar os cards.
 * O preço dos kits não muda aqui: o que está em kits/modelos.json passa a ser o preço no Pix.
 *
 * Como mudar (só o bloco CONFIG):
 *   ativa          -> false desliga tudo na hora; o site volta ao texto normal
 *   fim            -> último dia da campanha (AAAA-MM-DD, horário de São Paulo). Depois dele a campanha some sozinha
 *   parcelas       -> máximo de vezes no cartão
 *   taxas          -> taxa da maquininha, em %, para cada número de parcelas. Mudou aqui, mude também em kits/pagamento.json (pagamento online)
 *                     Hoje: tabela padrão do PagBank (Visa e Mastercard, vendas acima de R$ 2.000/mês), não a promocional de 30 dias.
 *   repassar       -> true: a taxa entra no preço do cartão (a Arthico recebe o mesmo valor do Pix)
 *                     false: cartão pelo mesmo preço do Pix (a Arthico paga a taxa)
 *   taxasDeExemplo -> true enquanto as taxas não forem as reais. No site publicado, valores de exemplo NUNCA
 *                     aparecem: o kit diz "até 6x no cartão" e convida a simular pelo WhatsApp. Ao preencher as taxas reais, mude para false.
 */
(function () {
  var CONFIG = {
    ativa: true,
    nome: 'Verão Arthico',
    fim: '2027-03-20',
    parcelas: 6,
    taxas: { 1: 3.49, 2: 4.97, 3: 6.45, 4: 7.92, 5: 9.40, 6: 10.88 },
    taxasDeExemplo: false,
    repassar: true
  };

  // Fim do dia em São Paulo (UTC-3)
  var acaba = new Date(CONFIG.fim + 'T23:59:59-03:00');
  var C = window.CAMPANHA = { ativa: CONFIG.ativa && Date.now() <= acaba.getTime() };
  if (!C.ativa) return;

  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var p = CONFIG.fim.split('-');
  var ate = Number(p[2]) + ' de ' + MESES[Number(p[1]) - 1];
  var n = CONFIG.parcelas;
  var reais = function (v, casas) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: casas, maximumFractionDigits: casas }); };

  document.documentElement.classList.add('camp-on'); // mostra o topo de verão da home antes da primeira pintura
  C.botao = 'Quero no preço de verão';
  C.selo = 'Preço de verão';

  // Taxa de exemplo só aparece em teste: computador local e prévia de PR do Netlify
  var teste = /^(localhost|127\.0\.0\.1|deploy-preview-\d+--arthico-site\.netlify\.app)$/.test(location.hostname);
  var mostraValores = !CONFIG.taxasDeExemplo || teste;
  var ex = CONFIG.taxasDeExemplo ? ' (exemplo)' : '';
  var escapa = function (t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  // Conta de uma opção do cartão. Parcela arredondada para cima no centavo; o total é sempre parcelas × valor da parcela.
  C.simular = function (preco, vezes) {
    var total = CONFIG.repassar ? preco / (1 - CONFIG.taxas[vezes] / 100) : preco;
    var centavos = Math.ceil(Math.round(total * 100) / vezes);
    return { vezes: vezes, parcela: centavos / 100, total: centavos * vezes / 100 };
  };

  // Versão curta, para o topo da home
  C.resumoCartao = function (preco) {
    if (!mostraValores) return ' ou em até ' + n + 'x no cartão';
    var s = C.simular(preco, n);
    return ' ou <b>' + n + 'x de ' + reais(s.parcela, 2) + '</b> no cartão (total ' + reais(s.total, 2) + ')';
  };

  // Texto do cartão de um kit, com o botão do simulador
  C.cartao = function (k) {
    if (!mostraValores) return 'ou em até <strong>' + n + 'x no cartão</strong>, na maquininha<br><a class="camp-sim" target="_blank" rel="noopener" href="' + escapa(link(C.msgSimular(k))) + '">Simular no WhatsApp</a>';
    var s = C.simular(k.preco, n);
    return 'ou <strong>' + n + 'x de ' + reais(s.parcela, 2) + '</strong> no cartão' + ex + '<br>total no cartão: ' + reais(s.total, 2)
      + '<br><button type="button" class="camp-sim" data-camp-sim="' + escapa(JSON.stringify(k)) + '">Simular no cartão</button>';
  };
  C.msg = function (k, s) {
    return 'Olá! Quero no preço de verão o kit instalado ' + k.sku + ' – ' + k.nome + ' (' + (k.apd ? 'a partir de ' : '') + reais(k.preco, 0) + ' no Pix). '
      + (s ? 'Quero pagar no cartão em ' + s.vezes + 'x' + (CONFIG.taxasDeExemplo ? '' : ' de ' + reais(s.parcela, 2) + ' (total ' + reais(s.total, 2) + ')') + '. ' : '') + 'Meu bairro/CEP: ';
  };
  C.msgSimular = function (k) {
    return 'Olá! Quero simular no cartão, em até ' + n + 'x, o kit instalado ' + k.sku + ' – ' + k.nome + ' (' + (k.apd ? 'a partir de ' : '') + reais(k.preco, 0) + ' no Pix). Meu bairro/CEP: ';
  };
  var link = function (msg) { return 'https://wa.me/551156144306?text=' + encodeURIComponent(msg); };

  var css = document.createElement('style');
  css.textContent = '.camp-faixa{display:block;background:#ffc93c;color:#0a2342;text-decoration:none;font-size:15px;line-height:1.4}'
    + '.camp-faixa div{max-width:1200px;margin:0 auto;padding:10px 24px;display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:2px 14px;text-align:center}'
    + '.camp-faixa b{font-size:16px}.camp-faixa u{font-weight:700;text-underline-offset:3px}'
    + '.camp-cartao{display:block;font-size:13.5px;line-height:1.45;color:var(--ink);margin-top:4px}'
    + '.kc .preco .camp-cartao{font-size:13px;color:var(--ink)}'
    + '.camp-pg{background:#fff8e1;border:1px solid #f3dc9a;border-radius:14px;padding:14px 18px;margin:0 0 26px;font-size:15px}'
    + '.camp-kits .card img{object-fit:contain;background:#fff;padding:10px}.camp-kits .card .btn{white-space:normal;text-align:center}'
    + '.kc .btn.wa,.kit .btn.wa{white-space:normal;text-align:center;line-height:1.25}'
    + '.camp-sim{display:inline-block;text-decoration:none;border:1px solid var(--brand);border-radius:999px;background:#fff;margin-top:8px;padding:8px 14px;font-weight:600;font-size:13.5px;line-height:1.3;font-family:inherit;color:var(--brand);cursor:pointer}'
    + '#camp-dlg{border:0;border-radius:18px;padding:0;width:calc(100% - 24px);max-width:440px;color:#0a1f3d;box-shadow:0 30px 80px rgba(0,0,0,.35)}#camp-dlg::backdrop{background:rgba(8,20,30,.6)}'
    + '#camp-dlg form{padding:24px;margin:0}#camp-dlg h3{margin:0 44px 2px 0;font-size:20px;line-height:1.3}#camp-dlg p{margin:0 0 14px;font-size:14.5px;color:#5d6b7c}'
    + '#camp-dlg .x{position:absolute;right:12px;top:12px;width:40px;height:40px;border:0;border-radius:50%;background:#f4f7fb;font-size:17px;cursor:pointer;color:inherit}'
    + '#camp-dlg .ex{background:#fff8e1;border:1px solid #f3dc9a;color:#6b4a00;border-radius:10px;padding:8px 12px}'
    + '#camp-dlg label{display:grid;grid-template-columns:20px 1fr auto;gap:10px;align-items:center;padding:11px 12px;border-bottom:1px solid #e2e8ef;cursor:pointer;font-size:15.5px}'
    + '#camp-dlg label small{color:#5d6b7c;font-size:13.5px}#camp-dlg label:has(:checked){background:#eef5fc}#camp-dlg input{width:18px;height:18px;margin:0;accent-color:#0b3d82}'
    + '#camp-dlg .btn{width:100%;justify-content:center;margin-top:18px;white-space:normal;text-align:center}'
    + '@media(max-width:600px){.camp-faixa div{padding:8px 10px}.camp-faixa,.camp-faixa b{font-size:13.5px}.camp-faixa u{display:none}}';
  document.head.appendChild(css);

  C.condicoes = '<b>' + CONFIG.nome + ': durante todo o verão, até ' + ate + '.</b> O preço anunciado é no Pix, com aparelho novo e instalação padrão. '
    + 'Se preferir, pague em até ' + n + 'x no cartão'
    + (!mostraValores ? ': peça a simulação pelo WhatsApp e receba o valor das parcelas e o total antes de fechar.' : !CONFIG.repassar ? ', pelo mesmo preço.' : ': simule as parcelas em cada kit e veja o total.');

  // Simulador: uma janela só, aberta por qualquer botão "Simular no cartão" (inclusive os criados depois)
  function abrirSimulador(k) {
    var d = document.getElementById('camp-dlg');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'camp-dlg'; d.setAttribute('aria-labelledby', 'camp-tit');
      document.body.appendChild(d);
      d.addEventListener('click', function (ev) { if (ev.target === d || ev.target.closest('.x')) d.close(); });
    }
    var opcoes = [];
    for (var v = 1; v <= n; v++) opcoes.push(C.simular(k.preco, v));
    d.innerHTML = '<form method="dialog"><button type="button" class="x" aria-label="Fechar">✕</button><h3 id="camp-tit">Simular no cartão</h3><p>' + escapa(k.nome) + '<br>' + (k.apd ? 'A partir de ' : '') + '<b>' + reais(k.preco, 0) + ' no Pix</b>, com instalação padrão</p>'
      + (CONFIG.taxasDeExemplo ? '<p class="ex">Valores de exemplo, só para esta prévia.</p>' : '')
      + opcoes.map(function (s) {
        return '<label><input type="radio" name="vezes" value="' + s.vezes + '"' + (s.vezes === n ? ' checked' : '') + '><span><b>' + s.vezes + 'x de ' + reais(s.parcela, 2) + '</b></span><small>total ' + reais(s.total, 2) + '</small></label>';
      }).join('')
      + '<p style="margin-top:14px">Isto é uma simulação. Na maquininha, vale para Visa e Mastercard; outras bandeiras podem ter outro valor.' + (k.apd ? ' Neste tipo de kit o valor final sai na visita técnica, e as parcelas mudam junto.' : ' Adicionais de instalação, se precisar, são orçados antes.') + '</p>'
      + '<a class="btn wa" target="_blank" rel="noopener"></a></form>';
    var botao = d.querySelector('a.btn');
    var escolher = function () {
      var s = opcoes[Number(d.querySelector('input:checked').value) - 1];
      botao.textContent = 'Quero em ' + s.vezes + 'x · WhatsApp';
      botao.href = link(C.msg(k, s));
    };
    d.querySelector('form').addEventListener('change', escolher);
    escolher();
    d.showModal();
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-camp-sim]');
    if (b) abrirSimulador(JSON.parse(b.dataset.campSim));
  });

  function pronto(f) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', f) : f(); }
  // A faixa entra assim que o <body> existe, antes da primeira pintura, para a página não pular
  var faixa = document.createElement('a');
  faixa.className = 'camp-faixa';
  faixa.href = '/#kits';
  faixa.innerHTML = '<div><b>' + CONFIG.nome + ': ar-condicionado com instalação</b><span>Preço especial no Pix ou em até ' + n + 'x no cartão, até ' + ate + '</span><u>Ver kits</u></div>';
  var seminovos = /^\/seminovos(\/|$)/.test(location.pathname); // usados não entram na campanha
  var porFaixa = function () { document.body.insertBefore(faixa, document.body.firstChild); };
  if (!seminovos) {
    if (document.body) porFaixa();
    else new MutationObserver(function (_, o) { if (document.body) { o.disconnect(); porFaixa(); } }).observe(document.documentElement, { childList: true });
  }

  pronto(function () {
    if (seminovos) return;
    if (document.getElementById('kits')) faixa.href = '#kits';
    else if (document.getElementById('camp-kits')) faixa.href = '#camp-kits';

    document.querySelectorAll('[data-camp-condicoes]').forEach(function (el) { el.className = 'camp-pg'; el.innerHTML = C.condicoes; el.hidden = false; });

    // Páginas /kit/…/ (geradas no build): completa o preço e troca o botão
    document.querySelectorAll('[data-camp-kit]').forEach(function (el) {
      var k = JSON.parse(el.dataset.campKit);
      el.querySelector('[data-camp-pix]').textContent = ' no Pix';
      el.querySelector('[data-camp-cartao]').innerHTML = '<span class="camp-cartao">' + C.cartao(k) + '</span>';
      var b = document.querySelector('[data-camp-botao]');
      b.textContent = C.botao;
      b.href = link(C.msg(k));
    });
  });
})();
