/* Central de LCs: partes usadas pelas páginas das integrantes e pela administração */
window.LC=(function(){
  /* linhas de leitura do clube. Linha nova: acrescente aqui (e no firestore.rules, em lcLinha) */
  const LINHAS={
    oficial:{n:'LC oficial',d:'Fantasia e romantasia'},
    romance:{n:'LC de Romance',d:'LC fixa bimestral'},
    suspense:{n:'LC de Suspense e Thriller',d:'LC fixa bimestral'},
    truecrime:{n:'LC de True Crime',d:'LC fixa bimestral'},
    especial:{n:'LC especial',d:'Leitura temática'}
  };
  const ESTADOS={rascunho:'Rascunho (só a administração vê)',aberta:'Aberta',pausa:'Em pausa',encerrada:'Encerrada'};
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const slug=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const LS={get(k,d){try{const v=localStorage.getItem('arcadiaOnline:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('arcadiaOnline:'+k,JSON.stringify(v))}catch(e){}}};
  const hoje=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const MESES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  const MESESL=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  const SEMANA=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
  const dCurta=iso=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||'');return m?(+m[3])+' '+MESES[+m[2]-1]:''};
  const dLonga=iso=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||'');if(!m)return '';const d=new Date(+m[1],+m[2]-1,+m[3]);return SEMANA[d.getDay()]+', '+(+m[3])+' de '+MESESL[+m[2]-1]};
  function periodo(lc){const a=dCurta(lc.inicio),b=dCurta(lc.fim);
    if(a&&b)return a+' a '+b+(String(lc.fim).slice(0,4)!==String(new Date().getFullYear())?' de '+String(lc.fim).slice(0,4):'');
    if(a)return 'Começa '+a;if(b)return 'Até '+b;return ''}
  /* situação que as integrantes veem */
  function situacao(lc){
    if(lc.estado==='encerrada')return {k:'encerrada',n:'Encerrada'};
    if(lc.estado==='pausa')return {k:'pausa',n:'Em pausa'};
    if(lc.estado==='aberta'&&lc.inicio&&lc.inicio>hoje())return {k:'breve',n:'Em breve'};
    if(lc.estado==='aberta')return {k:'aberta',n:'Acontecendo'};
    return {k:'rascunho',n:'Rascunho'}}
  const linha=k=>LINHAS[k]||LINHAS.especial;
  /* área especial: só links do próprio site (/...) ou https */
  const areaOk=u=>/^\/[a-z0-9\-\/?=&#._]*$/i.test(u||'')||/^https:\/\/[^\s"'<>]+$/i.test(u||'');
  const rotuloTrecho=l=>{l=l.trim().replace(/\s+/g,' ');let m=l.match(/^(?:cap[a-zíi.]*\s*)?(\d+)\s*(?:-|–|—|a|ao|até)\s*(\d+)$/i);if(m)return 'Capítulos '+m[1]+' a '+m[2];
    m=l.match(/^(?:cap[a-zíi.]*\s*)?(\d+)$/i);if(m)return 'Capítulo '+m[1];return l.slice(0,60)};

  const carregar=src=>new Promise((ok,no)=>{const sc=document.createElement('script');sc.src=src;sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});
  async function firebaseJs(){const V='10.12.2';
    await carregar(`https://www.gstatic.com/firebasejs/${V}/firebase-app-compat.js`);
    await carregar(`https://www.gstatic.com/firebasejs/${V}/firebase-auth-compat.js`);
    await carregar(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore-compat.js`)}
  /* integrante: conta do aparelho + senha do clube (a mesma do sprint). Usa a tela #gate da página. */
  async function entrar(){
    const $=id=>document.getElementById(id);
    await firebaseJs();
    if(!firebase.apps.length)firebase.initializeApp(window.ARCADIA_FIREBASE||(window.ARCADIA_CONFIG||{}).firebase);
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
    return {db,uid};
  }
  /* capa enviada pela administração -> jpeg pequeno (cabe no documento) */
  function capa(file){return new Promise((ok,no)=>{const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{const k=Math.min(1,1200/img.naturalHeight,800/img.naturalWidth);const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);let d='';for(const q of [.88,.8,.72,.64,.56]){d=c.toDataURL('image/jpeg',q);if(d.length<380000)break}
      if(d.length>=380000){const c2=document.createElement('canvas');c2.width=Math.round(c.width*.7);c2.height=Math.round(c.height*.7);c2.getContext('2d').drawImage(c,0,0,c2.width,c2.height);d=c2.toDataURL('image/jpeg',.75)}
      ok(d)};img.onerror=()=>{URL.revokeObjectURL(url);no(new Error('imagem'))};img.src=url})}
  return {LINHAS,ESTADOS,esc,slug,LS,hoje,dCurta,dLonga,periodo,situacao,linha,areaOk,rotuloTrecho,firebaseJs,entrar,capa};
})();
