/* Ferramentas da visita (/visita/sprint/, /visita/artes/): só abrem com uma visita em andamento neste aparelho.
   A página /visita/ guarda {tel, inicio} em localStorage ao abrir a visita; passados os 3 dias, volta para /visita/ (tela de fim). */
(function(){
  var v=null;try{v=JSON.parse(localStorage.getItem('arcVisitaOnline'))}catch(e){}
  if(!v||!v.tel||!v.inicio||Date.now()>=v.inicio+3*864e5)location.replace('/visita/');
})();
