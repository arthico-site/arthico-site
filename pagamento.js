/*
 * Pagamento online dos kits (Asaas). Botões [data-pagar="SKU"] nascem com display:none e só aparecem quando
 * /api/pagar diz que o pagamento está ativo (segredo ASAAS_API_KEY configurado na Cloudflare).
 * Os valores vêm do servidor. CPF e cartão são digitados na página do Asaas, nunca aqui.
 */
(function () {
  var css = document.createElement('style');
  css.textContent = '.pg-on [data-pagar]{display:flex!important;justify-content:center;width:100%;margin:10px 0 0;border:0;background:#0b3d82;color:#fff;cursor:pointer;font-family:inherit}'
    + '#pg-dlg{border:0;border-radius:18px;padding:0;width:calc(100% - 24px);max-width:460px;color:#0a1f3d;box-shadow:0 30px 80px rgba(0,0,0,.35)}#pg-dlg::backdrop{background:rgba(8,20,30,.6)}'
    + '#pg-dlg form{padding:24px;margin:0}#pg-dlg h3{margin:0 44px 2px 0;font-size:20px;line-height:1.3}#pg-dlg p{margin:0 0 14px;font-size:14.5px;color:#5d6b7c}#pg-dlg p a{color:#0b3d82}'
    + '#pg-dlg .x{position:absolute;right:12px;top:12px;width:40px;height:40px;border:0;border-radius:50%;background:#f4f7fb;font-size:17px;cursor:pointer;color:inherit}'
    + '#pg-dlg .op{display:grid;grid-template-columns:20px 1fr auto;gap:10px;align-items:center;padding:10px 12px;border-bottom:1px solid #e2e8ef;cursor:pointer;font-size:15.5px}'
    + '#pg-dlg .op small{color:#5d6b7c;font-size:13.5px}#pg-dlg .op:has(:checked){background:#eef5fc}#pg-dlg input[type=radio],#pg-dlg input[type=checkbox]{width:18px;height:18px;margin:0;accent-color:#0b3d82}'
    + '#pg-dlg .cep{display:block;font-weight:600;font-size:14.5px;margin:0 0 14px}#pg-dlg .cep input{display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:11px 12px;font:inherit;font-size:16px;border:1px solid #c8d3df;border-radius:10px}'
    + '#pg-dlg .ac{display:grid;grid-template-columns:20px 1fr;gap:10px;margin:16px 0;font-size:14px;line-height:1.45;cursor:pointer}'
    + '#pg-dlg .er{color:#a3210f;font-weight:600}#pg-dlg .btn{width:100%;box-sizing:border-box;justify-content:center;white-space:normal;text-align:center;font-family:inherit}'
    + '#pg-dlg button.btn{border:0;background:#0b3d82;color:#fff;cursor:pointer}#pg-dlg button.btn:disabled{opacity:.6;cursor:default}#pg-dlg a.btn{margin-top:10px}#pg-dlg [hidden]{display:none!important}';
  document.head.appendChild(css);

  fetch('/api/pagar').then(function (r) { return r.json(); }).then(function (d) {
    if (d.ativo) document.documentElement.classList.add('pg-on');
  }).catch(function () {});

  var reais = function (v) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var escapa = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var cepSalvo = function () { try { return JSON.parse(localStorage.getItem('arthico_cep') || 'null').cep || ''; } catch (e) { return ''; } };

  function abrir(sku, nome) {
    fetch('/api/pagar?sku=' + encodeURIComponent(sku)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      if (!d.opcoes) throw 0;
      montar(sku, nome, d.opcoes);
    }).catch(function () { location.href = zap(sku, nome); });
  }
  function zap(sku, nome) {
    return 'https://wa.me/551156144306?text=' + encodeURIComponent('Olá! Quero pagar online o kit instalado ' + sku + ' – ' + nome + '. Meu bairro/CEP: ');
  }

  function montar(sku, nome, opcoes) {
    var d = document.getElementById('pg-dlg');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'pg-dlg'; d.setAttribute('aria-labelledby', 'pg-tit');
      document.body.appendChild(d);
      d.addEventListener('click', function (ev) { if (ev.target === d || ev.target.closest('.x')) d.close(); });
    }
    d.innerHTML = '<form><button type="button" class="x" aria-label="Fechar">✕</button><h3 id="pg-tit">Pagar online</h3><p>' + escapa(nome) + '<br>Aparelho novo com instalação padrão</p>'
      + '<label class="cep">CEP do local da instalação<input name="cep" inputmode="numeric" autocomplete="postal-code" maxlength="9" placeholder="00000-000" required value="' + escapa(cepSalvo()) + '"></label>'
      + opcoes.map(function (o, i) {
        return '<label class="op"><input type="radio" name="forma" value="' + o.forma + '"' + (i ? '' : ' checked') + '><span><b>' + (o.forma === 'pix' ? 'Pix' : 'Cartão ' + o.forma + 'x de ' + reais(o.parcela)) + '</b></span><small>total ' + reais(o.total) + '</small></label>';
      }).join('')
      + '<label class="ac"><input type="checkbox" name="aceite" required><span>Entendi que o preço inclui a <b>instalação padrão</b> (até 3 m de tubulação, suporte e dreno). Metro extra, altura e parte elétrica são orçados antes do serviço. Se o aparelho faltar no fornecedor, escolho outro modelo ou recebo tudo de volta. Vale a <a href="/politica-de-troca-e-devolucao/" target="_blank">política de troca e devolução</a>.</span></label>'
      + '<p class="er" role="alert" hidden></p><button type="submit" class="btn">Ir para o pagamento</button>'
      + '<a class="btn wa" target="_blank" rel="noopener" hidden href="' + escapa(zap(sku, nome)) + '">Falar pelo WhatsApp</a>'
      + '<p style="margin:12px 0 0;font-size:13px">Você termina na página segura do Asaas, em nome de Globe Construction Company Ltda. No cartão, escolha lá o mesmo número de parcelas daqui: o total não muda se você escolher menos vezes.</p></form>';
    var f = d.querySelector('form'), er = d.querySelector('.er'), bt = d.querySelector('button.btn'), wa = d.querySelector('a.wa');
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      er.hidden = wa.hidden = true; bt.disabled = true; bt.textContent = 'Abrindo o pagamento…';
      var forma = f.elements.forma.value;
      fetch('/api/pagar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sku: sku, forma: forma === 'pix' ? forma : Number(forma), cep: f.elements.cep.value }) })
        .then(function (r) { return r.json(); })
        .then(function (r) { if (!r.url) throw r; location.href = r.url; })
        .catch(function (r) {
          er.textContent = r.mensagem || 'Sem conexão. Tente de novo.'; er.hidden = false; wa.hidden = r.erro === 'cep';
          bt.disabled = false; bt.textContent = 'Ir para o pagamento';
        });
    });
    d.showModal();
  }

  // Ao voltar do Asaas pelo botão do navegador, a página pode vir da memória com o botão travado
  window.addEventListener('pageshow', function (ev) { var d = document.getElementById('pg-dlg'); if (ev.persisted && d && d.open) d.close(); });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-pagar]');
    if (b) abrir(b.dataset.pagar, b.dataset.nome);
  });
})();
