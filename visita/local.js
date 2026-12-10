/* Visita: guarda as coisas da visitante só neste aparelho (localStorage, prefixo arcadiaVisita:) */
window.VLOCAL=(function(){
  const P='arcadiaVisita:';
  const get=(k,d)=>{try{const v=localStorage.getItem(P+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
  const set=(k,v)=>{try{localStorage.setItem(P+k,JSON.stringify(v))}catch(e){}};
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let tt;const toast=m=>{const t=document.getElementById('toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2800)};
  const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const data=t=>new Date(t).toLocaleDateString('pt-BR',{day:'2-digit',month:'short'});
  return {get,set,esc,toast,id,data};
})();
