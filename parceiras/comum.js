/* Parceiras da Sociedade Arcádia: desenho do card (página pública e prévia da administração). */
window.PARC=(function(){
  const TIPOS={autora:{n:'Autora',pl:'Autoras',ic:'pena'},loja:{n:'Loja',pl:'Lojas',ic:'sacola'},marca:{n:'Marca',pl:'Marcas',ic:'brilho'},perfil:{n:'Perfil literário',pl:'Perfis literários',ic:'livro'},outro:{n:'Parceria',pl:'Outras',ic:'estrela'}};
  /* Parceiras fixas no código: aparecem sempre. Se a mesma parceira for cadastrada em /parceiras/admin, vale o cadastro. */
  const FIXAS=[
    {nome:'Panda Print',tipo:'loja',texto:'Loja parceira da Sociedade Arcádia em Campo Grande (MS). Fale com ela pelo Instagram ou pelo WhatsApp.',instagram:'pandaprints.cg',whatsapp:'5567998324685',visivel:true,ordem:-1}];
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ic=k=>window.ARC_ICONE?window.ARC_ICONE(k):'';
  const arroba=s=>String(s||'').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/^@/,'').replace(/[/?#].*$/,'');
  /* WhatsApp: só números, com 55 do Brasil na frente */
  const zap=s=>{let d=String(s||'').replace(/\D/g,'');if(!d)return'';if(d.length<=11)d='55'+d;return d};
  const url=s=>{s=String(s||'').trim();if(!s)return'';if(!/^https?:\/\//i.test(s))s='https://'+s;return s};
  function card(p){
    const t=TIPOS[p.tipo]||TIPOS.outro,ig=arroba(p.instagram),lk=url(p.link),wa=zap(p.whatsapp);
    return '<article class="parc'+(p.visivel===false?' oculta':'')+'">'+
      '<div class="pc-top">'+(p.foto?'<img class="pc-foto" src="'+esc(p.foto)+'" alt="" loading="lazy">':'<span class="pc-foto vazio">'+ic(t.ic)+'</span>')+
      '<div><p class="pc-tipo">'+ic(t.ic)+esc(t.n)+'</p><h2>'+esc(p.nome)+'</h2></div></div>'+
      (p.texto?'<p class="pc-txt">'+esc(p.texto)+'</p>':'')+
      (p.encontro?'<p class="pc-enc">'+ic('calendario')+esc(p.encontro)+'</p>':'')+
      (p.cupom?'<div class="pc-cupom"><span class="pc-cl">'+ic('cupom')+'<span><b>'+esc(p.cupom)+'</b>'+(p.cupomTexto?'<small>'+esc(p.cupomTexto)+'</small>':'')+'</span></span><button type="button" class="pc-copiar" data-c="'+esc(p.cupom)+'">Copiar</button></div>':'')+
      (p.posts&&p.posts.length?'<button type="button" class="btn pc-ver" data-nome="'+esc(p.nome)+'">'+ic('sacola')+'Ver produtos ('+p.posts.length+')</button>':'')+
      ((ig||lk||wa)?'<div class="pc-bts">'+(ig?'<a class="btn ghost" href="https://instagram.com/'+encodeURIComponent(ig)+'" target="_blank" rel="noopener">'+ic('instagram')+'@'+esc(ig)+'</a>':'')+
        (wa?'<a class="btn ghost" href="https://wa.me/'+wa+'" target="_blank" rel="noopener">'+ic('balao')+'WhatsApp</a>':'')+
        (lk?'<a class="btn ghost" href="'+esc(lk)+'" target="_blank" rel="noopener">'+ic('link')+esc(p.linkTexto||'Visitar')+'</a>':'')+'</div>':'')+
      '</article>'}
  function copiar(raiz,toast){raiz.addEventListener('click',async e=>{const b=e.target.closest('.pc-copiar');if(!b)return;
    try{await navigator.clipboard.writeText(b.dataset.c);toast('Cupom copiado')}catch(x){toast('Cupom: '+b.dataset.c)}})}
  return {TIPOS,FIXAS,card,copiar,arroba,url,zap,esc};
})();
