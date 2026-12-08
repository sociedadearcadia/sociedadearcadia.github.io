/* Objetos mágicos do livro 1, por ambiente (catálogo da administração). Carregado por /online/hogwarts/tema.js só na identidade livro1.
   A Biblioteca fica sem objetos (sprints pedem calma). Para mudar a distribuição, edite SALAS. */
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const SVG={
    pomo:'<svg viewBox="0 0 46 20"><defs><radialGradient id="l1g" cx="35%" cy="35%"><stop offset="0" stop-color="#fff3c2"/><stop offset=".45" stop-color="#e9b94a"/><stop offset="1" stop-color="#9a6a17"/></radialGradient><linearGradient id="l1p" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fbfbff"/><stop offset="1" stop-color="#b9c2d6"/></linearGradient></defs><path class="asa e" d="M17 10 C11 2 3 1 0 3 C4 5 6 7 8 9 C4 9 2 11 1 13 C7 14 12 13 17 11Z" fill="url(#l1p)" stroke="#8f99b0" stroke-width=".5"/><path class="asa d" d="M29 10 C35 2 43 1 46 3 C42 5 40 7 38 9 C42 9 44 11 45 13 C39 14 34 13 29 11Z" fill="url(#l1p)" stroke="#8f99b0" stroke-width=".5"/><circle cx="23" cy="11" r="6.5" fill="url(#l1g)" style="filter:drop-shadow(0 0 4px rgba(255,214,120,.8))"/><path d="M18 9.5 C21 11 25 11 28 9.5" stroke="#9a6a17" stroke-width=".5" fill="none"/></svg>',
    carta:'<svg viewBox="0 0 38 27"><rect x="1" y="1" width="36" height="25" rx="2" fill="#efe1bd" stroke="#b9975a" stroke-width=".8"/><path d="M1 2 L19 15 L37 2" fill="none" stroke="#b9975a" stroke-width=".9"/><circle cx="19" cy="15" r="4.2" fill="#6b2a7a"/><circle cx="19" cy="15" r="2.4" fill="none" stroke="#a45bb5" stroke-width=".6"/></svg>',
    moeda:c=>'<svg viewBox="0 0 26 26"><circle cx="13" cy="13" r="12" fill="'+c[0]+'" stroke="'+c[1]+'" stroke-width="1.2"/><circle cx="13" cy="13" r="8.5" fill="none" stroke="'+c[1]+'" stroke-width=".8"/><circle cx="10" cy="9" r="3" fill="#fff" opacity=".35"/></svg>',
    sapo:'<svg viewBox="0 0 46 34"><ellipse cx="23" cy="22" rx="16" ry="9" fill="#6b3d1e"/><ellipse cx="9" cy="29" rx="7" ry="3.2" fill="#5a3218"/><ellipse cx="37" cy="29" rx="7" ry="3.2" fill="#5a3218"/><circle cx="15" cy="13" r="5" fill="#7a4724"/><circle cx="31" cy="13" r="5" fill="#7a4724"/><circle cx="15" cy="12" r="1.6" fill="#2a160a"/><circle cx="31" cy="12" r="1.6" fill="#2a160a"/><path d="M15 23 Q23 27 31 23" stroke="#3c200e" stroke-width="1.2" fill="none"/><ellipse cx="18" cy="18" rx="5" ry="2" fill="#9a6339" opacity=".5"/></svg>',
    feijao:c=>'<svg viewBox="0 0 13 9"><ellipse cx="6.5" cy="4.5" rx="6" ry="4" fill="'+c+'"/><ellipse cx="4.5" cy="3" rx="2" ry="1" fill="#fff" opacity=".45"/></svg>',
    pena:'<svg viewBox="0 0 22 60"><path d="M11 2 C19 12 20 30 13 50 L11 58 L9 50 C2 30 3 12 11 2Z" fill="#f7f3ea" stroke="#cfc5b0" stroke-width=".6"/><path d="M11 6 L11 58" stroke="#b9a988" stroke-width=".8"/><path d="M11 14 L16 10 M11 20 L17 15 M11 26 L17 21 M11 18 L6 13 M11 24 L5 19 M11 30 L5 25" stroke="#ded5c2" stroke-width=".5"/></svg>',
    lembrol:'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="rgba(170,190,230,.22)" stroke="#d5def0" stroke-width="1.2"/><g class="fumaca"><ellipse cx="17" cy="21" rx="9" ry="4.5" fill="#f4f6fb" opacity=".85"/><ellipse cx="24" cy="17" rx="5" ry="3" fill="#ffffff" opacity=".7"/></g><circle class="verm" cx="20" cy="20" r="16" fill="rgba(220,30,50,.55)"/><path d="M10 11 Q14 6 21 6" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/></svg>',
    capa:'<svg viewBox="0 0 60 56"><g class="livro"><rect x="12" y="30" width="36" height="22" rx="2" fill="#5a2a5e" stroke="#c9a865" stroke-width="1"/><rect x="15" y="33" width="30" height="16" fill="none" stroke="#c9a865" stroke-width=".6"/></g><path class="pano" d="M4 22 C16 18 44 18 56 22 L58 54 C46 50 40 56 30 52 C20 56 14 50 2 54Z" fill="rgba(205,214,232,.85)" stroke="#eef2fa" stroke-width=".8"/></svg>',
    xadrez:'<svg viewBox="0 0 84 34"><rect x="0" y="30" width="84" height="4" fill="#3a2a1a" opacity=".6"/><g class="cav"><path d="M14 30 L14 26 L16 24 C13 20 14 12 20 8 L24 6 L25 10 C28 13 28 18 26 20 L22 18 L22 24 L24 26 L24 30Z" fill="#e8e2d4" stroke="#8a7a60" stroke-width=".8"/></g><g class="tor"><path d="M56 30 L56 26 L58 24 L58 12 L56 12 L56 6 L59 6 L59 8 L62 8 L62 6 L65 6 L65 8 L68 8 L68 6 L71 6 L71 12 L69 12 L69 24 L71 26 L71 30Z" fill="#3c3a40" stroke="#9a8f7a" stroke-width=".8"/></g></svg>'
  };
  const MOEDAS=[['#e3b64a','#9a6a17'],['#d6dbe4','#7f8796'],['#c27a3d','#7a4419']];
  const FEIJOES=['#a98bd6','#e28a52','#d9576a','#7fbf8a','#e6c35a'];
  const peca={
    pomo:()=>'<div class="o l1-pomo">'+SVG.pomo+'</div>',
    cartas:()=>'<div class="o" style="inset:0">'+[0,1,2].map(()=>'<div class="o l1-carta">'+SVG.carta+'</div>').join('')+'</div>',
    moedas:()=>'<div class="o l1-moedas">'+MOEDAS.map(c=>'<div class="o l1-moeda">'+SVG.moeda(c)+'</div>').join('')+'</div>',
    sapo:()=>'<div class="o l1-sapo">'+SVG.sapo+'</div>',
    feijoes:()=>'<div class="o l1-feijoes">'+FEIJOES.map(c=>'<div class="o l1-feijao">'+SVG.feijao(c)+'</div>').join('')+'</div>',
    pena:()=>'<div class="o l1-pena">'+SVG.pena+'</div>',
    lembrol:()=>'<div class="o l1-lembrol">'+SVG.lembrol+'</div>',
    capa:()=>'<div class="o l1-capa">'+SVG.capa+'</div>',
    xadrez:()=>'<div class="o l1-xadrez">'+SVG.xadrez+'</div>'
  };
  /* o que aparece em cada ambiente (além de velas, chaves, vassoura e coruja, que já existiam) */
  const SALAS={
    salao:['pomo','cartas','moedas'],
    chapeu:['pomo'],
    misterios:['capa','lembrol','xadrez'],
    espelho:['pena'],
    correio:['cartas','pena'],
    questionario:['pomo','sapo','feijoes'],
    biblioteca:[]
  };
  function monta(sala){const old=document.querySelector('.l1');if(old)old.remove();
    const lista=SALAS[sala]||[];if(!lista.length)return;
    const box=document.createElement('div');box.className='l1';box.setAttribute('aria-hidden','true');box.innerHTML=lista.map(k=>peca[k]()).join('');
    const f=document.querySelector('.hg-fundo');if(f)f.after(box);else document.body.prepend(box)}
  window.HG_L1={monta,SALAS};
  const vai=()=>monta((window.HG_TEMA||{}).sala||'salao');
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',vai);else vai();
})();
