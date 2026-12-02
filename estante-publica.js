/* Estante do clube, versão pública (página inicial e visita guiada).
   Lê os livros do mês já cadastrados em /leitura/admin (coleção "leituras", leitura pública nas regras)
   direto pela API do Firestore, sem carregar o Firebase. Notas e nomes das integrantes não aparecem aqui.
   Uso: <div id="x"></div> + ARC_ESTANTE_PUBLICA(document.getElementById('x'), {aoCarregar(total){...}}) */
(function(){
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const txt=f=>f&&f.stringValue!=null?f.stringValue:'';
  const css=`
.estp-turma+.estp-turma{margin-top:22px}
.estp-turma>h3{margin:0 0 10px;font:600 13px var(--body,sans-serif);letter-spacing:.14em;text-transform:uppercase;color:#e8c98a}
.estp{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:22px 14px}
.estp li{display:flex;flex-direction:column;gap:5px;min-width:0}
.estp .capa{position:relative;padding-bottom:9px;margin-bottom:3px}
.estp .capa::after{content:"";position:absolute;left:-8px;right:-8px;bottom:0;height:5px;border-radius:2px;
  background:linear-gradient(to bottom,rgba(232,201,138,.85),rgba(120,78,40,.8));box-shadow:0 4px 8px rgba(0,0,0,.4)}
.estp .c{width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:3px 6px 6px 3px;display:block;
  box-shadow:0 0 0 1px rgba(214,180,108,.5),-3px 0 0 rgba(0,0,0,.25) inset,0 8px 16px rgba(0,0,0,.45)}
.estp .sc{width:100%;aspect-ratio:2/3;border-radius:3px 6px 6px 3px;display:grid;place-items:center;padding:8px;box-sizing:border-box;text-align:center;
  background:linear-gradient(160deg,#3a2560,#170f33);box-shadow:0 0 0 1px rgba(214,180,108,.5),0 8px 16px rgba(0,0,0,.45);
  color:#f3e6c8;font:500 13px/1.2 var(--display,serif)}
.estp b{font:600 13.5px/1.2 var(--display,serif);color:var(--cream,#f6ecd9);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.estp small{font-size:11.5px;line-height:1.3;color:var(--muted,#cbb9dd)}
.estp .tag{position:absolute;left:50%;top:8px;transform:translateX(-50%);white-space:nowrap;font:700 9.5px var(--body,sans-serif);letter-spacing:.08em;text-transform:uppercase;color:#2a1640;background:#f3cf7a;padding:3px 7px;border-radius:999px;box-shadow:0 2px 6px rgba(0,0,0,.4)}
@media (min-width:760px){.estp{grid-template-columns:repeat(auto-fill,minmax(118px,1fr))}}`;
  function estilo(){if(document.getElementById('estp-css'))return;const s=document.createElement('style');s.id='estp-css';s.textContent=css;document.head.appendChild(s)}

  async function livros(cfgUrl){
    const s=await (await fetch(cfgUrl,{cache:'no-store'})).text();
    const key=(s.match(/apiKey:\s*"([^"]+)"/)||[])[1],pid=(s.match(/projectId:\s*"([^"]+)"/)||[])[1];
    if(!key||!pid)return[];
    const r=await fetch('https://firestore.googleapis.com/v1/projects/'+pid+'/databases/(default)/documents:runQuery?key='+key,{method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({structuredQuery:{from:[{collectionId:'leituras'}],orderBy:[{field:{fieldPath:'inicio'},direction:'DESCENDING'}],limit:120}})});
    if(!r.ok)return[];
    return (await r.json()).filter(x=>x.document).map(x=>{const f=x.document.fields||{};
      return {titulo:txt(f.titulo),autor:txt(f.autor),mes:txt(f.mes),capa:txt(f.capa)}}).filter(l=>l.titulo)}

  function lista(ls,atual){
    return '<ul class="estp">'+ls.map((l,i)=>'<li><div class="capa">'+
      (l.capa?'<img class="c" src="'+esc(l.capa)+'" alt="Capa de '+esc(l.titulo)+'" loading="lazy" decoding="async">':'<span class="sc">'+esc(l.titulo)+'</span>')+
      (i===0&&atual?'<span class="tag">Lendo agora</span>':'')+'</div>'+
      '<b>'+esc(l.titulo)+'</b>'+(l.autor?'<small>'+esc(l.autor)+'</small>':'')+(l.mes?'<small>'+esc(l.mes)+'</small>':'')+
    '</li>').join('')+'</ul>'}

  window.ARC_ESTANTE_PUBLICA=async function(el,op){
    op=op||{};if(!el)return;estilo();
    const turmas=op.turmas||[{cfg:'/config.js',nome:'Turma presencial'},{cfg:'/online/config.js',nome:'Turma online'}];
    const res=await Promise.all(turmas.map(t=>livros(t.cfg).catch(()=>[])));
    const com=turmas.map((t,i)=>({t,ls:res[i]})).filter(x=>x.ls.length);
    const total=com.reduce((a,x)=>a+x.ls.length,0);
    if(!total){op.aoCarregar&&op.aoCarregar(0);return}
    el.innerHTML=com.map(x=>'<div class="estp-turma">'+(com.length>1?'<h3>'+esc(x.t.nome)+'</h3>':'')+lista(x.ls,op.marcarAtual!==false)+'</div>').join('');
    op.aoCarregar&&op.aoCarregar(total)};
})();
