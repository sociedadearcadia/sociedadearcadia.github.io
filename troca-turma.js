/* Botão "trocar de turma" das páginas de administração (presencial ⇄ online).
   Vai para a mesma página na outra turma; se ela não existir lá, abre o painel da outra turma.
   Página de administração nova: coloque <script src="/troca-turma.js" defer></script> antes de </body>. */
(function () {
  var p = location.pathname, q = location.search;
  var online = p.indexOf('/online/') === 0;
  var alvo, painel = online ? '/admin/' : '/online/admin/', direto = false;
  if (p.indexOf('/vencedoras/admin') === 0) {
    // página única para as duas turmas: troca pelo ?turma=
    online = new URLSearchParams(q).get('turma') === 'online';
    alvo = '/vencedoras/admin/?turma=' + (online ? 'presencial' : 'online');
    painel = online ? '/admin/' : '/online/admin/';
    direto = true;
  } else {
    alvo = (online ? p.slice(7) : '/online' + p) || '/';
  }
  var outra = online ? 'presencial' : 'online';

  var css = document.createElement('style');
  css.textContent =
    '.troca-turma{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;margin:10px auto 4px;padding:8px 10px;max-width:min(94vw,760px);position:relative;z-index:30;' +
    'font:500 13px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#f3e9ff;text-align:center;text-shadow:0 1px 6px rgba(15,0,30,.9)}' +
    '.troca-turma .tt-aqui{opacity:.85}' +
    '.troca-turma .tt-aqui b{color:#f0d89a;font-weight:700}' +
    '.troca-turma a{text-shadow:none;display:inline-flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;text-decoration:none;font-weight:700;font-size:14px;' +
    'color:#2a1240;background:linear-gradient(135deg,#f6e3a8,#e7c2ff);box-shadow:0 4px 16px rgba(20,0,40,.35),inset 0 0 0 1px rgba(255,255,255,.5);white-space:nowrap}' +
    '.troca-turma a:active{transform:scale(.97)}' +
    '.troca-turma svg{width:16px;height:16px;flex:none}';
  document.head.appendChild(css);

  var bar = document.createElement('nav');
  bar.className = 'troca-turma';
  bar.setAttribute('aria-label', 'Trocar de turma');
  bar.innerHTML = '<span class="tt-aqui">Você está na administração <b>' + (online ? 'online' : 'presencial') + '</b></span>' +
    '<a href="' + alvo + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 8h14l-4-4M20 16H6l4 4"/></svg>Ir para a ' + outra + '</a>';
  document.body.insertBefore(bar, document.body.firstChild);

  if (direto) return;
  bar.querySelector('a').addEventListener('click', function (e) {
    e.preventDefault();
    var href = alvo;
    fetch(href, { method: 'HEAD', cache: 'no-store' })
      .then(function (r) { location.href = r.ok ? href : painel; })
      .catch(function () { location.href = painel; });
  });
})();
