/* Identidade visual do Salão de Hogwarts por data (carregar no <head>, antes do CSS pintar).
   Cada identidade é uma coleção: os fundos ficam em /online/hogwarts/temas/<id>/ e o CSS escolhe o arquivo por ambiente
   (html[data-tema][data-sala]) e por orientação da tela. Para uma coleção nova (livro 2...), acrescente uma linha
   em TEMAS com a data de início (horário de Campo Grande) e as regras em hg.css.
   Prévia para a administração: abra qualquer página do Salão com ?tema=livro1 (vale até fechar a aba; ?tema=auto volta ao normal). */
(function(){
  const T=(y,m,d,h=0)=>Date.UTC(y,m-1,d,h+4); /* Campo Grande, UTC-4 */
  const TEMAS=[
    {id:'natal',inicio:0,nome:'LC Especial de Natal',ano:'LC Especial de Natal 2026',livro:'Harry Potter e a Pedra Filosofal',neve:true},
    {id:'livro1',inicio:T(2026,12,26),nome:'LC Especial: Harry Potter',ano:'LC Especial: Harry Potter',livro:'Harry Potter e a Pedra Filosofal',neve:false,magia:true}
  ];
  let previa='';
  try{const q=new URLSearchParams(location.search).get('tema');
    if(q==='auto')sessionStorage.removeItem('hogwartsOnline:temaPrevia');
    else if(q&&TEMAS.some(t=>t.id===q))sessionStorage.setItem('hogwartsOnline:temaPrevia',q);
    previa=sessionStorage.getItem('hogwartsOnline:temaPrevia')||''}catch(e){}
  const agora=Date.now();
  let tema=TEMAS.filter(t=>agora>=t.inicio).pop();
  if(previa)tema=TEMAS.find(t=>t.id===previa)||tema;
  /* ambiente: a pasta logo depois de /online/hogwarts/ (vazia = Salão Principal) */
  const m=location.pathname.match(/\/hogwarts\/([^/]+)/);
  const sala=m?m[1]:'salao';
  const h=document.documentElement;h.dataset.tema=tema.id;h.dataset.sala=sala;
  window.HG_TEMA=Object.assign({previa:!!previa,sala},tema);
  /* objetos mágicos da coleção (catálogo da administração), um conjunto por ambiente */
  if(tema.magia){const base=(location.pathname.match(/^(.*\/hogwarts\/)/)||[0,'/online/hogwarts/'])[1]+'temas/'+tema.id+'/';
    const l=document.createElement('link');l.rel='stylesheet';l.href=base+'magia.css';document.head.appendChild(l);
    const s=document.createElement('script');s.src=base+'magia.js';s.defer=true;document.head.appendChild(s)}
  /* textos marcados com data-tema-txt="nome|ano|livro" acompanham a identidade */
  const troca=()=>{document.querySelectorAll('[data-tema-txt]').forEach(el=>{const k=el.dataset.temaTxt;if(tema[k])el.textContent=tema[k]});
    if(previa&&!document.getElementById('hgPrevia')){const b=document.createElement('a');b.id='hgPrevia';b.href='?tema=auto';
      b.textContent='Prévia da identidade: '+tema.livro+' ('+tema.id+'). Toque para sair.';
      b.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:99;padding:8px 12px;border-radius:10px;background:#3a1f5c;color:#fff;font:600 13px system-ui,sans-serif;text-align:center;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.4)';
      document.body.appendChild(b)}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',troca);else troca();
})();
