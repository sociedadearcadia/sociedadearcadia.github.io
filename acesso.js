/* Turma presencial: entrada individual (conta Google ou e-mail e senha) + aprovação da administração.
   Substitui a senha do clube. Feito a partir de /online/acesso.js. Vai em todas as páginas das integrantes do presencial
   (não nas de administração) e no /sprint/. Para colocar numa página nova: rode python3 ferramentas/acesso-presencial.py.
   Enquanto a pessoa não estiver aprovada, a página fica coberta e o Firebase da página não carrega. */
(function(){
  if(/\/admin(\/|$)/.test(location.pathname)||/^\/online(\/|$)/.test(location.pathname))return;
  var V='10.12.2',BASE='https://www.gstatic.com/firebasejs/'+V+'/';
  var LSK='arcadiaAcesso:';
  var liberar,liberado=new Promise(function(ok){liberar=ok});
  var origAppend=Node.prototype.appendChild;

  /* as páginas carregam o Firebase sozinhas: aqui elas esperam a liberação e não carregam de novo */
  Node.prototype.appendChild=function(el){
    if(el&&el.tagName==='SCRIPT'&&el.src&&el.src.indexOf('gstatic.com/firebasejs/')>=0&&!el.__arcAcesso){
      liberado.then(function(){setTimeout(function(){if(el.onload)el.onload({type:'load',target:el})},0)});
      return el}
    return origAppend.call(this,el)};

  function carregar(src){return new Promise(function(ok,no){var s=document.createElement('script');s.__arcAcesso=1;s.src=src;s.onload=ok;s.onerror=no;origAppend.call(document.head,s)})}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(LSK+k);if(v===null)localStorage.removeItem(LSK+k);else localStorage.setItem(LSK+k,v)}catch(e){}}

  var css='#arcAcesso{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:20px;overflow:auto;'+
    'background:radial-gradient(ellipse at 50% 20%,#3a2366 0%,#170f33 60%,#0d0820 100%);font-family:"Nunito Sans",system-ui,sans-serif;color:#f3eadb}'+
    '#arcAcesso .cx{width:100%;max-width:420px;text-align:center;background:rgba(23,15,51,.72);border:1px solid rgba(214,180,108,.45);border-radius:22px;padding:28px 22px;box-shadow:0 20px 60px rgba(0,0,0,.45)}'+
    '#arcAcesso img{width:76px;height:76px;border-radius:50%}'+
    '#arcAcesso .lb{font:500 12.5px "EB Garamond",Georgia,serif;letter-spacing:.24em;text-transform:uppercase;color:#e7c987;margin:14px 0 4px}'+
    '#arcAcesso h2{font:500 26px Lora,Georgia,serif;margin:0 0 10px}'+
    '#arcAcesso p{font-size:15px;line-height:1.5;color:#cfc3e6;margin:0 0 14px}'+
    '#arcAcesso input{width:100%;font:16px "Nunito Sans",system-ui,sans-serif;color:#f3eadb;background:rgba(23,15,51,.8);border:1px solid rgba(214,180,108,.45);border-radius:12px;padding:12px 14px;margin:0 0 12px;box-sizing:border-box}'+
    '#arcAcesso button{width:100%;font:700 16px "Nunito Sans",system-ui,sans-serif;border:0;border-radius:999px;padding:14px 18px;cursor:pointer;background:linear-gradient(180deg,#e1d2ff,#c9b6f2);color:#170f33}'+
    '#arcAcesso button.sec{background:transparent;color:#c9b6f2;border:1px solid rgba(201,182,242,.5);margin-top:10px;font-weight:600;font-size:14px;padding:10px}'+
    '#arcAcesso .casas{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px}'+
    '#arcAcesso .casas button{font:600 14px "Nunito Sans",system-ui,sans-serif;padding:11px 8px;border-radius:12px;background:rgba(23,15,51,.8);color:#f3eadb;border:1px solid rgba(214,180,108,.45);margin:0}'+
    '#arcAcesso .casas button[aria-pressed="true"]{background:linear-gradient(180deg,#e1d2ff,#c9b6f2);color:#170f33;border-color:transparent}'+
    '#arcAcesso .casas button.nao{grid-column:1/-1;font-size:13px}'+
    '#arcAcesso .ct{text-align:left;font-size:14px;color:#e7c987;margin:2px 0 8px}'+
    '#arcAcesso a{color:#c9b6f2}#arcAcesso .er{color:#f2a0b8;font-size:14px}';
  var st=document.createElement('style');st.textContent=css;origAppend.call(document.head||document.documentElement,st);
  var box=document.createElement('div');box.id='arcAcesso';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
  function tela(html){box.innerHTML='<div class="cx"><img src="/selo-arcadia.png" alt=""><p class="lb">Turma presencial</p>'+html+'</div>';
    if(!box.parentNode)(document.body?origAppend.call(document.body,box):document.addEventListener('DOMContentLoaded',function(){origAppend.call(document.body,box)}))}
  tela('<h2>Área das integrantes</h2><p>Carregando…</p>');

  var auth,db;
  function entrarGoogle(){var p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
    auth.signInWithPopup(p).catch(function(e){
      if(e&&(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment'))return auth.signInWithRedirect(p);
      if(e&&e.code!=='auth/popup-closed-by-user'&&e.code!=='auth/cancelled-popup-request')erro('Não foi possível entrar ('+(e.code||'erro')+'). Tente de novo.')})}
  function erro(t){var e=box.querySelector('.er');if(e)e.textContent=t}
  function sair(){ls('membroOk',null);auth.signOut()}

  function pedirLogin(){
    tela('<h2>Área das integrantes</h2><p>Entre com a sua conta Google ou com e-mail e senha. No primeiro acesso, a administração do clube aprova a sua entrada.</p>'+
      '<button type="button" id="aaG">Entrar com Google</button><button type="button" class="sec" id="aaE">Entrar com e-mail e senha</button><p class="er" style="margin:12px 0 0"></p>'+
      '<p style="margin:16px 0 0;font-size:14px">Ainda não faz parte? <a href="/lista-de-espera/?m=presencial">Entre na lista de espera</a></p>');
    box.querySelector('#aaG').onclick=entrarGoogle;box.querySelector('#aaE').onclick=function(){formEmail(false)}}

  var MSG={'auth/invalid-credential':'E-mail ou senha incorretos.','auth/wrong-password':'E-mail ou senha incorretos.','auth/user-not-found':'Não existe conta com este e-mail. Toque em "Criar conta".',
    'auth/email-already-in-use':'Já existe conta com este e-mail. Toque em "Já tenho conta".','auth/weak-password':'A senha precisa ter pelo menos 6 caracteres.',
    'auth/invalid-email':'Confira o e-mail.','auth/too-many-requests':'Muitas tentativas. Espere alguns minutos e tente de novo.','auth/operation-not-allowed':'Entrada com e-mail ainda não está ativada. Avise a administração.'};
  function formEmail(criar){
    tela('<h2>'+(criar?'Criar conta':'Entrar com e-mail')+'</h2><p>'+(criar?'Use o e-mail que você quiser e crie uma senha (pelo menos 6 caracteres).':'Digite o e-mail e a senha da sua conta.')+'</p>'+
      (criar?'<input id="aaNo" maxlength="120" autocomplete="name" placeholder="Seu nome">':'')+
      '<input id="aaM" type="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="Seu e-mail">'+
      '<input id="aaS1" type="password" autocomplete="'+(criar?'new-password':'current-password')+'" placeholder="Senha">'+
      '<button type="button" id="aaOk">'+(criar?'Criar conta':'Entrar')+'</button><p class="er" style="margin:12px 0 0"></p>'+
      '<button type="button" class="sec" id="aaT">'+(criar?'Já tenho conta':'Criar conta')+'</button>'+
      (criar?'':'<button type="button" class="sec" id="aaEs">Esqueci minha senha</button>')+
      '<button type="button" class="sec" id="aaV">Voltar</button>');
    box.querySelector('#aaV').onclick=pedirLogin;box.querySelector('#aaT').onclick=function(){formEmail(!criar)};
    var es=box.querySelector('#aaEs');if(es)es.onclick=function(){var m=box.querySelector('#aaM').value.trim();if(!m)return erro('Digite seu e-mail primeiro.');
      auth.sendPasswordResetEmail(m).then(function(){erro('');box.querySelector('.er').style.color='#bff0d2';box.querySelector('.er').textContent='Enviamos um link para '+m+' criar uma senha nova. Confira também o spam.'})
        .catch(function(e){erro(MSG[e.code]||'Não deu para enviar ('+e.code+').')})};
    box.querySelector('#aaOk').onclick=function(){var m=box.querySelector('#aaM').value.trim(),s=box.querySelector('#aaS1').value,b=this;
      if(!m||!s)return erro('Preencha e-mail e senha.');
      var nome=criar?box.querySelector('#aaNo').value.trim().replace(/\s+/g,' '):'';if(criar&&nome.length<2)return erro('Escreva seu nome.');
      b.disabled=true;erro('');
      (criar?auth.createUserWithEmailAndPassword(m,s).then(function(c){ls('nome',nome);return c.user.updateProfile({displayName:nome})}):auth.signInWithEmailAndPassword(m,s))
        .catch(function(e){b.disabled=false;erro(MSG[e.code]||'Não foi possível entrar ('+(e.code||'erro')+').')})}}

  function aguardando(u,ped){
    tela('<h2>Pedido enviado</h2><p>A administração vai aprovar o seu acesso. Depois disso, é só abrir esta página de novo.</p>'+
      '<p style="font-size:14px">Conta: <b>'+esc(u.email)+'</b>'+(ped&&ped.nome?'<br>Nome: <b>'+esc(ped.nome)+'</b>':'')+'</p>'+
      '<button type="button" id="aaR">Já fui aprovada, verificar</button><button type="button" class="sec" id="aaS">Usar outra conta</button>');
    box.querySelector('#aaR').onclick=function(){verificar(u)};box.querySelector('#aaS').onclick=sair}

  function pedir(u,encerrado){
    var M=((window.ARCADIA_CONFIG||{}).membros||[]).map(String);
    tela('<h2>'+(encerrado?'Acesso encerrado':'Pedir acesso')+'</h2><p>'+(encerrado?'O acesso desta conta foi encerrado. Se precisar, peça de novo e a administração avalia.':'Você entrou como <b>'+esc(u.email)+'</b>. Escolha o seu nome para a administração aprovar.')+'</p>'+
      '<p class="ct">Seu nome no clube</p>'+
      (M.length?'<select id="aaN" style="width:100%;font:16px \'Nunito Sans\',system-ui,sans-serif;color:#f3eadb;background:rgba(23,15,51,.8);border:1px solid rgba(214,180,108,.45);border-radius:12px;padding:12px 14px;margin:0 0 12px"><option value="">Escolha seu nome</option>'+M.map(function(n){return '<option>'+esc(n)+'</option>'}).join('')+'</select>'
        :'<input id="aaN" maxlength="30" autocomplete="name" placeholder="Seu nome">')+
      '<button type="button" id="aaP">Pedir acesso</button><button type="button" class="sec" id="aaS">Usar outra conta</button><p class="er" style="margin:12px 0 0"></p>');
    box.querySelector('#aaS').onclick=sair;
    var lembrado=(function(){try{return (JSON.parse(localStorage.getItem('arcadia:me')||'null')||{}).name||JSON.parse(localStorage.getItem('arcadia:leituraNome')||'""')}catch(e){return ''}})();
    if(lembrado&&M.indexOf(lembrado)>=0)box.querySelector('#aaN').value=lembrado;
    box.querySelector('#aaP').onclick=function(){var nome=box.querySelector('#aaN').value.trim().replace(/\s+/g,' ').slice(0,30);
      if(nome.length<2)return erro('Escolha o seu nome.');this.disabled=true;var b=this;
      /* nome repetido não entra: se outra integrante já usa esse nome, pede outro */
      var chave=nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'');
      db.collection('turma').doc('nomes').get().then(function(d){var l=d.exists&&Array.isArray(d.data().chaves)?d.data().chaves:[];return l.indexOf(chave)>=0},function(){return false}).then(function(usado){
      if(usado){b.disabled=false;return erro('Já existe uma integrante com o nome "'+nome+'". Escolha outro nome, por exemplo com sobrenome ou inicial.')}
      return db.collection('pedidosAcesso').doc(u.uid).set({email:u.email,nome:nome,casa:'',desejos:'',em:firebase.firestore.FieldValue.serverTimestamp()})
        .then(function(){aguardando(u,{nome:nome})})}).catch(function(e){b.disabled=false;erro('Não deu para enviar ('+(e.code||'erro')+'). Tente de novo.')})}}


  /* o nome da conta é o nome nas páginas: os campos "Escolha seu nome" ficam fixos nele (não dá para escolher outra) */
  function travarNome(n){
    if(!n||window.__arcNomeTravado)return;window.__arcNomeTravado=1;
    var IDS=['nome','sNome','fNome','lNome','cNome','painelNome'];
    try{var st=document.createElement('style');st.textContent='select.arcEu{-webkit-appearance:none;appearance:none;background-image:none!important;pointer-events:none;opacity:1!important}#painelNome.arcEu{display:none!important}';document.head.appendChild(st)}catch(e){}
    function aplicar(){document.querySelectorAll('select').forEach(function(s){
      if(IDS.indexOf(s.id)<0||s.dataset.livre)return;
      var tem=false;for(var i=0;i<s.options.length;i++){if((s.options[i].value||s.options[i].text)===n){tem=true;break}}
      if(!tem)s.add(new Option(n,n));
      if(s.value!==n){s.value=n;s.dispatchEvent(new Event('change',{bubbles:true}))}
      if(!s.classList.contains('arcEu')){s.classList.add('arcEu');s.tabIndex=-1;s.setAttribute('aria-readonly','true');s.title='Seu nome no clube'}
    })}
    aplicar();try{new MutationObserver(function(){aplicar()}).observe(document.body,{childList:true,subtree:true})}catch(e){}
    document.addEventListener('DOMContentLoaded',aplicar);
  }
  /* o nome aprovado vira o nome escolhido nas páginas (sprint, leitura, agenda...) deste aparelho */
  function turma(eu){
    try{if(eu&&eu.nome){var n=String(eu.nome).slice(0,30),me=JSON.parse(localStorage.getItem('arcadia:me')||'null');
      localStorage.setItem('arcadia:aprovada',JSON.stringify(n));
      /* cada conta só registra no próprio nome (trava nas regras): as páginas já abrem com ele escolhido */
      me=me&&typeof me==='object'?me:{};me.name=n;localStorage.setItem('arcadia:me',JSON.stringify(me));
      ['leituraNome','agendaNome','desafioNome','desejosNome','livrosNome','ideiasNome','votacaoNome','redesNome','limpezaNome','estanteNome','arcadianaNome','bingoNome','cartasNome','lcNome','painelNome'].forEach(function(k){localStorage.setItem('arcadia:'+k,JSON.stringify(n))});travarNome(n)}}catch(e){}
    /* nomes das integrantes aprovadas (inclui quem entrou depois da lista fixa): /sprint/config.js junta na lista */
    return db.collection('turma').doc('publico').get().then(function(d){
      var l=d.exists?(d.data().lista||[]):[];var nomes=l.map(function(x){return typeof x==='string'?x:(x&&x.nome)||''}).filter(Boolean);
      try{var antes=localStorage.getItem('arcadia:nomes');localStorage.setItem('arcadia:nomes',JSON.stringify(nomes));
        var M=(window.ARCADIA_CONFIG||{}).membros;if(Array.isArray(M))nomes.forEach(function(x){if(M.indexOf(x)<0)M.push(x)});
        if(antes!==JSON.stringify(nomes)&&eu&&eu.nome&&M&&M.indexOf(eu.nome)<0)M.push(eu.nome)}catch(e){}
    }).catch(function(e){console.warn('turma',e)})}
  function verificar(u){
    db.collection('membros').doc(u.uid).get().then(function(d){
      if(d.exists){ls('membroOk',u.uid);return turma(d.data()).then(function(){box.remove();st.remove();liberar()})}
      ls('membroOk',null);
      /* a administração não precisa pedir acesso: entra como integrante aprovada na primeira visita */
      return db.collection('admins').doc(u.uid).get().then(function(a){
        if(!a.exists)return false;
        var M=((window.ARCADIA_CONFIG||{}).membros||[]).map(String),me=(function(){try{return (JSON.parse(localStorage.getItem('arcadia:me')||'null')||{}).name||''}catch(e){return ''}})();
        var nome=String(M.indexOf(me)>=0?me:(M.indexOf('Bia')>=0?'Bia':(u.displayName||u.email.split('@')[0]))).slice(0,30);
        return db.collection('membros').doc(u.uid).set({email:u.email,nome:nome,casa:'',desejos:'',em:Date.now(),aprovadoEm:firebase.firestore.FieldValue.serverTimestamp()})
          .then(function(){ls('membroOk',u.uid);return turma({nome:nome}).then(function(){box.remove();st.remove();liberar()})}).then(function(){return true})
      }).catch(function(){return false}).then(function(ok){if(ok)return;
      return db.collection('pedidosAcesso').doc(u.uid).get().then(function(p){p.exists?aguardando(u,p.data()):pedir(u,ls('foiMembro')===u.uid)})})
    }).catch(function(e){console.warn(e);tela('<h2>Sem conexão</h2><p>Verifique a internet e recarregue a página.</p><button type="button" onclick="location.reload()">Recarregar</button>')})}

  (async function(){
    try{
      if(!window.ARCADIA_CONFIG||!window.ARCADIA_CONFIG.membros){try{await carregar('/sprint/config.js')}catch(e){}}
      await carregar(BASE+'firebase-app-compat.js');await carregar(BASE+'firebase-auth-compat.js');await carregar(BASE+'firebase-firestore-compat.js');
      var cfg=window.ARCADIA_FIREBASE||(window.ARCADIA_CONFIG&&window.ARCADIA_CONFIG.firebase);
      if(!cfg||!cfg.apiKey){tela('<h2>Sem conexão</h2><p>Recarregue a página.</p>');return}
      if(!firebase.apps.length)firebase.initializeApp(cfg);
      auth=firebase.auth();db=firebase.firestore();
      try{await auth.getRedirectResult()}catch(e){console.warn(e)}
      auth.onAuthStateChanged(function(u){
        if(!u||u.isAnonymous||!u.email)return pedirLogin();
        verificar(u)})
    }catch(e){console.warn(e);tela('<h2>Sem conexão</h2><p>Verifique a internet e recarregue a página.</p><button type="button" onclick="location.reload()">Recarregar</button>')}
  })();
  /* aprovada uma vez neste aparelho: lembra, para avisar "Acesso encerrado" se for removida */
  liberado.then(function(){try{ls('foiMembro',firebase.auth().currentUser.uid)}catch(e){}});
})();
