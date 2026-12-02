/* Jogos ao vivo da Sociedade Arcádia (quiz, tier list, sorteio): partes comuns.
   A página carrega antes: /fx.js, /config.js e /online/sprint/config.js. */
window.JOGOS=(function(){
  const $=id=>document.getElementById(id);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const slug=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const LS={get(k,d){try{const v=localStorage.getItem('arcadiaOnline:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
    set(k,v){try{localStorage.setItem('arcadiaOnline:'+k,JSON.stringify(v))}catch(e){}}};
  const CFG=window.ARCADIA_CONFIG||{};
  const membros=()=>((window.ARCADIA_CONFIG||{}).membros||[]).map(String);
  /* nome de quem usa este aparelho (o mesmo das outras páginas) */
  function meuNome(){const l=LS.get('jogosNome','')||LS.get('votacaoNome','')||LS.get('leituraNome','')||LS.get('livrosNome','')||LS.get('agendaNome','')||((LS.get('me',null)||{}).name||'');
    return membros().find(n=>slug(n)===slug(l))||''}
  function guardaNome(n){LS.set('jogosNome',n);LS.set('leituraNome',n)}
  let tt;function toast(m){const t=$('toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2800)}
  const load=src=>new Promise((ok,no)=>{const sc=document.createElement('script');sc.src=src;sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});
  async function scripts(){const FB='10.12.2';
    await load(`https://www.gstatic.com/firebasejs/${FB}/firebase-app-compat.js`);
    await load(`https://www.gstatic.com/firebasejs/${FB}/firebase-auth-compat.js`);
    await load(`https://www.gstatic.com/firebasejs/${FB}/firebase-firestore-compat.js`)}

  /* Integrante: mesmo acesso das outras páginas (senha do clube no presencial; conta aprovada no online) */
  async function integrante(){
    await scripts();
    if(!firebase.apps.length)firebase.initializeApp(window.ARCADIA_FIREBASE||CFG.firebase);
    const auth=firebase.auth();
    let u=await new Promise(ok=>{const off=auth.onAuthStateChanged(x=>{off();ok(x)})});
    if(!u)u=(await auth.signInAnonymously()).user;
    const uid=u.uid,db=firebase.firestore();
    if(LS.get('membroOk','')!==uid){
      let ok=false;try{ok=(await db.collection('membros').doc(uid).get()).exists}catch(e){}
      if(!ok){try{const k=JSON.parse(localStorage.getItem('arcadiaOnline:chave')||'""');if(k){await db.collection('membros').doc(uid).set({chave:k,em:Date.now()});ok=true}}catch(e){}}
      if(!ok)await new Promise(done=>{$('gate').hidden=false;setTimeout(()=>$('gateInput').focus(),80);
        $('gateForm').onsubmit=async ev=>{ev.preventDefault();const chave=$('gateInput').value.trim().toLowerCase();if(!chave)return;
          $('gateBtn').disabled=true;$('gateErr').hidden=true;
          try{await db.collection('membros').doc(uid).set({chave,em:Date.now()});try{localStorage.setItem('arcadiaOnline:chave',JSON.stringify(chave))}catch(e){}$('gate').hidden=true;done()}
          catch(e){$('gateErr').textContent='Senha incorreta. Confira com a administração do clube.';$('gateErr').hidden=false}
          $('gateBtn').disabled=false}});
      LS.set('membroOk',uid)}
    return {db,uid,FV:firebase.firestore.FieldValue}}

  /* Administração ou conselho: login Google num app separado (não mexe no acesso de integrante) */
  async function gestao(st,pronto){
    await scripts();
    const app=firebase.apps.find(a=>a.name==='admin')||firebase.initializeApp(window.ARCADIA_FIREBASE||CFG.firebase,'admin');
    const auth=app.auth(),db=app.firestore();
    try{await auth.getRedirectResult()}catch(e){console.warn(e)}
    let iniciou=false;
    auth.onAuthStateChanged(async u=>{
      if(!u||u.isAnonymous){
        st.innerHTML='<p>Esta parte é só para a administração e o conselho.</p><button class="btn" id="g">Entrar com Google</button>';
        $('g').onclick=async()=>{const p=new firebase.auth.GoogleAuthProvider();try{await auth.signInWithPopup(p)}
          catch(e){if(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment')auth.signInWithRedirect(p);
            else if(e.code!=='auth/popup-closed-by-user'&&e.code!=='auth/cancelled-popup-request')st.insertAdjacentHTML('beforeend','<p class="muted small">Não foi possível entrar: '+esc(e.code)+'</p>')}};
        return}
      let admin=false,conselho=false;try{admin=(await db.collection('admins').doc(u.uid).get()).exists}catch(e){}
      if(!admin&&u.email){try{conselho=(await db.collection('conselho').doc(u.email.toLowerCase()).get()).exists}catch(e){}}
      if(!admin&&!conselho){st.innerHTML='<p>Você entrou como <b>'+esc(u.email)+'</b>, mas esta conta não tem acesso.</p><button class="btn ghost" id="out">Sair</button>';$('out').onclick=()=>auth.signOut();return}
      st.innerHTML='<p class="muted small" style="margin:0">Conectada como '+esc(u.email)+' · <a href="#" id="out" style="color:inherit">sair</a></p>';
      $('out').onclick=e=>{e.preventDefault();auth.signOut();location.reload()};
      if(!iniciou){iniciou=true;pronto({db,auth,u,admin,FV:firebase.firestore.FieldValue,TS:firebase.firestore.Timestamp})}})}

  /* As quatro opções do quiz: símbolo e cor da Arcádia (lua, estrela, chama, rosa) */
  const SIMB=[
    {n:'Lua',c:'#c9b6f2',svg:'<path d="M15.5 3.5a8.5 8.5 0 1 0 5 13.2A7 7 0 0 1 15.5 3.5z"/>'},
    {n:'Estrela',c:'#e8c98a',svg:'<path d="M12 2.5l2.6 6.4 6.9.5-5.3 4.4 1.7 6.7L12 16.8l-5.9 3.7 1.7-6.7-5.3-4.4 6.9-.5z"/>'},
    {n:'Chama',c:'#f2a8e0',svg:'<path d="M12 2.5c1 3.5 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.6 1.4-4.2 2.6-5.3.2 1.8 1 2.9 2.1 3.4-.6-3.4.1-6.6.8-9.1z"/>'},
    {n:'Rosa',c:'#9cc4ff',svg:'<circle cx="12" cy="10" r="5.2"/><path d="M12 15.2v6.3M12 18.5c-1.6-1.4-3.6-1.7-5-1.2M12 19.8c1.6-1.3 3.4-1.5 4.8-1"/>'}];
  const simbolo=(i,cls)=>'<svg class="'+(cls||'simb')+'" viewBox="0 0 24 24" aria-hidden="true" style="--c:'+SIMB[i].c+'">'+SIMB[i].svg+'</svg>';
  /* número aleatório justo (para o sorteio) */
  const aleatorio=n=>{const a=new Uint32Array(1);const lim=Math.floor(4294967296/n)*n;let x;do{crypto.getRandomValues(a);x=a[0]}while(x>=lim);return x%n};
  /* estrelinhas na tela */
  function brilho(){const b=document.createElement('div');b.className='burst';
    for(let i=0;i<26;i++){const s=document.createElement('i');const a=Math.random()*Math.PI*2,r=90+Math.random()*220;
      s.style.setProperty('--x',Math.cos(a)*r+'px');s.style.setProperty('--y',Math.sin(a)*r+'px');s.style.animationDelay=(Math.random()*.25)+'s';b.appendChild(s)}
    document.body.appendChild(b);setTimeout(()=>b.remove(),1900)}
  /* Regra fixa do quiz (as duas turmas). Para mudar a regra, mude só aqui. */
  const REGRA_QUIZ=['Cada pergunta tem um tempo para responder, que aparece na tela.',
    'Acertou: ganha de 500 a 1.000 pontos. Quanto mais rápido, mais pontos.',
    'Errou ou não respondeu: zero ponto naquela pergunta. Ninguém perde pontos.',
    'Vale a primeira resposta: depois de tocar, não dá para trocar.',
    'Desempate: fica na frente quem acertou mais perguntas. Se ainda empatar, quem somou menos tempo nas respostas certas.',
    'Cada pessoa joga com um celular e um nome só.',
    'Quando houver prêmio, ele é anunciado antes de o quiz começar.'];
  function regraQuiz(aberta){return '<details class="regra"'+(aberta?' open':'')+'><summary>Regras do quiz</summary><ul>'+REGRA_QUIZ.map(x=>'<li>'+x+'</li>').join('')+'</ul></details>'}
  return {$,esc,slug,LS,membros,meuNome,guardaNome,toast,integrante,gestao,SIMB,simbolo,aleatorio,brilho,REGRA_QUIZ,regraQuiz};
})();
/* Tier list: níveis e resultado coletivo */
window.TIER=(function(){
  const N=[{l:'S',c:'#f6d38d',d:'Lendário'},{l:'A',c:'#f2a8e0',d:'Amei'},{l:'B',c:'#c9b6f2',d:'Gostei'},{l:'C',c:'#9cc4ff',d:'Tanto faz'},{l:'D',c:'#8fd6c4',d:'Não curti'}];
  /* média dos níveis de cada item (só de quem deu nível) -> nível mais próximo */
  function resultado(itens,votos){
    return itens.map((nome,i)=>{const v=votos.map(x=>(x.t||[])[i]).filter(n=>Number.isInteger(n)&&n>=0&&n<N.length);
      const m=v.length?v.reduce((a,b)=>a+b,0)/v.length:null;return {nome,n:v.length,m,nivel:m==null?-1:Math.round(m)}})}
  function quadro(res,esc){
    return '<div class="quadro">'+N.map((t,k)=>{const its=res.filter(r=>r.nivel===k).sort((a,b)=>a.m-b.m);
      return '<div class="faixa" style="--c:'+t.c+'"><b title="'+t.d+'">'+t.l+'</b><div>'+(its.length?its.map(r=>'<span>'+esc(r.nome)+'<small>'+r.n+'</small></span>').join(''):'')+'</div></div>'}).join('')+'</div>'}
  return {N,resultado,quadro};
})();
