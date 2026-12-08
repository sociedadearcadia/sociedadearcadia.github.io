/* Teste de Afinidade Bruxa: cálculo do resultado (regras da V3.0, Parte II do documento da administração).
   Casas: soma das 24 questões H (total sempre 96). Empate no topo = casas copredominantes; secundária = próximo nível;
   diferença de 1 a 3 pontos entre os dois maiores níveis = "afinidade próxima". A casa do Chapéu nunca desempata.
   Alinhamento: T = soma dos 16 pesos A (-32 a 32).
   Ordem da Fênix: T >= 8 e pelo menos três +2 em duas ou mais dimensões.
   Comensais da Morte: T <= -8 e pelo menos três -2, com pelo menos dois em E ou P.
   Senão, inconclusivo. Índices independentes: 100 × soma dos positivos ÷ 32 e 100 × soma dos negativos ÷ 32. */
(function(){
const CASA={G:'grifinoria',S:'sonserina',C:'corvinal',L:'lufalufa'};
function calcula(banco,r){
  const pts={grifinoria:0,sonserina:0,corvinal:0,lufalufa:0};let T=0,pos=0,neg=0;const mais2=[],menos2=[];
  banco.q.forEach(q=>{const op=q.o.find(o=>o.id===r[q.id]);if(!op)throw new Error('falta '+q.id);
    if(q.t==='h')Object.keys(op.s).forEach(k=>pts[CASA[k]]+=op.s[k]);
    else{const v=op.s;T+=v;if(v>0)pos+=v;if(v<0)neg-=v;if(v===2)mais2.push(q.d);if(v===-2)menos2.push(q.d)}});
  const niveis=[...new Set(Object.values(pts))].sort((a,b)=>b-a);
  const top=Object.keys(pts).filter(c=>pts[c]===niveis[0]);
  const sec=niveis.length>1?Object.keys(pts).filter(c=>pts[c]===niveis[1]):[];
  const dif=niveis.length>1?niveis[0]-niveis[1]:0;
  let al='inconclusivo';
  if(T>=8&&mais2.length>=3&&new Set(mais2).size>=2)al='ordem';
  else if(T<=-8&&menos2.length>=3&&menos2.filter(d=>d==='E'||d==='P').length>=2)al='comensais';
  const um=x=>Math.round(x*10)/10;
  return{pts,top,sec,proxima:dif>=1&&dif<=3?dif:0,T,al,ordem:um(pos*100/32),comensais:um(neg*100/32)}}
window.HG_AFIN_CALC=calcula;
})();
