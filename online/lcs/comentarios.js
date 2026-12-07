/* Comentários por capítulos de uma LC (mesma ideia de /online/leitura/capitulos/).
   Cada parte só abre quando a integrante diz que já leu até o fim dela (guardado no aparelho). */
window.LCComentarios=function(o){
  const {db,uid,ref,box,sel,chave,toast}=o,esc=LC.esc,LS=LC.LS;
  const APROVADA=(()=>{try{return JSON.parse(localStorage.getItem('arcadiaOnline:aprovada')||'""')||''}catch(e){return ''}})();
  const col=ref.collection('comentarios');
  let T=[],coms=[],abertos=new Set(),rascunho={},rascEd={},editando=null,confirmando=-1;
  const quando=ts=>{if(!ts||!ts.toDate)return'agora';const d=ts.toDate(),h=new Date();const dd=Math.round((new Date(h.toDateString())-new Date(d.toDateString()))/864e5);
    const hr=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
    return dd<=0?'hoje, '+hr:dd===1?'ontem, '+hr:d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})};
  const SETA='<svg class="seta" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const CAD='<svg class="cad" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const ate=()=>{const v=LS.get(chave,-1);return typeof v==='number'?v:-1};
  col.orderBy('em').onSnapshot(p=>{coms=p.docs.map(d=>Object.assign({_id:d.id},d.data({serverTimestamps:'estimate'})));render()},e=>console.warn(e));

  function guarda(){box.querySelectorAll('textarea[data-t]').forEach(t=>rascunho[t.dataset.t]=t.value);box.querySelectorAll('textarea[data-ed]').forEach(t=>rascEd[t.dataset.ed]=t.value)}
  function render(){guarda();
    const at=document.activeElement,foco=at&&at.tagName==='TEXTAREA'&&box.contains(at)?{sel:at.dataset.t!=null?'textarea[data-t="'+at.dataset.t+'"]':'textarea[data-ed="'+CSS.escape(at.dataset.ed||'')+'"]',a:at.selectionStart,b:at.selectionEnd}:null;
    desenha();
    if(foco){const t=box.querySelector(foco.sel);if(t){t.focus({preventScroll:true});try{t.setSelectionRange(foco.a,foco.b)}catch(e){}}}}
  function desenha(){
    const lido=ate();
    box.innerHTML=T.map((nome,i)=>{
      const cs=coms.filter(c=>c.trecho===i),n=cs.length,livre=i<=lido,ab=livre&&abertos.has(i);
      const cont=n?n+(n>1?' comentários':' comentário'):'nenhum comentário';
      let corpo='';
      if(!livre){
        corpo=confirmando===i
          ?'<p class="aviso">Você já leu até o fim de <b>'+esc(nome)+'</b>? As partes de antes também vão abrir.</p><div class="row"><button class="btn" type="button" data-sim="'+i+'">Sim, já li</button><button class="btn ghost" type="button" data-nao="1">Ainda não</button></div>'
          :'<p class="aviso">'+CAD+'Fechado para evitar spoiler. '+(n?'Tem '+cont+' esperando por você.':'')+'</p><button class="btn ghost" type="button" data-li="'+i+'">Já li até o fim desta parte</button>';
      }else if(ab){
        corpo=(n?'<ul class="coms">'+cs.map(c=>{const meu=c.uid===uid||(!!APROVADA&&c.nome===APROVADA);
          if(editando===c._id)return '<li><div class="quem"><b>'+esc(c.nome)+'</b></div><div class="novo" style="margin-top:6px"><textarea data-ed="'+esc(c._id)+'" maxlength="1500">'+esc(rascEd[c._id]!=null?rascEd[c._id]:c.texto)+'</textarea><div class="row"><button class="btn" type="button" data-salva-ed="'+esc(c._id)+'" style="padding:9px 16px;font-size:14px">Salvar</button><button class="btn ghost" type="button" data-cancela-ed="1" style="padding:9px 16px;font-size:14px">Cancelar</button></div></div></li>';
          return '<li><div class="quem"><b>'+esc(c.nome)+'</b><span>'+quando(c.em)+(c.editado?' · editado':'')+'</span></div><p class="txt">'+esc(c.texto)+'</p>'+(meu?'<div class="acoes"><button class="lnk" type="button" data-edita="'+esc(c._id)+'">Editar</button><button class="lnk del" type="button" data-apaga="'+esc(c._id)+'">Apagar</button></div>':'')+'</li>'}).join('')+'</ul>':'<p class="vazio">Ninguém comentou esta parte ainda. Pode ser a primeira.</p>')
          +'<div class="novo"><textarea data-t="'+i+'" maxlength="1500" placeholder="O que você achou desta parte?">'+esc(rascunho[i]||'')+'</textarea><button class="btn" type="button" data-envia="'+i+'">Comentar</button></div>';
      }
      return '<div class="tr '+(livre?(ab?'aberto':''):'fechado')+'"><button class="cab" type="button" data-tr="'+i+'" aria-expanded="'+(ab||!livre&&confirmando===i)+'"><span><span class="nome">'+(livre?'':CAD)+esc(nome)+'</span><br><span class="cont">'+cont+'</span></span>'+SETA+'</button>'+(livre&&!ab?'':'<div class="corpo">'+corpo+'</div>')+'</div>'}).join('');
  }
  box.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.tr!=null){const i=+d.tr;if(i<=ate()){abertos.has(i)?abertos.delete(i):abertos.add(i)}else confirmando=confirmando===i?-1:i;render();return}
    if(d.li!=null){confirmando=+d.li;render();return}
    if(d.nao){confirmando=-1;render();return}
    if(d.sim!=null){const i=+d.sim;LS.set(chave,Math.max(ate(),i));confirmando=-1;abertos.add(i);render();return}
    if(d.edita){editando=d.edita;delete rascEd[d.edita];render();return}
    if(d.cancelaEd){editando=null;render();return}
    if(d.salvaEd){const t=box.querySelector('textarea[data-ed="'+CSS.escape(d.salvaEd)+'"]'),v=t.value.trim();if(!v){toast('O comentário está vazio');return}
      b.disabled=true;try{await col.doc(d.salvaEd).update({texto:v,editado:firebase.firestore.FieldValue.serverTimestamp()});editando=null;render();toast('Comentário editado')}
      catch(err){console.warn(err);toast('Não foi possível salvar. Tente de novo.');b.disabled=false}return}
    if(d.apaga){if(!confirm('Apagar este comentário?'))return;
      try{await col.doc(d.apaga).delete();toast('Comentário apagado')}catch(err){console.warn(err);toast('Não foi possível apagar.')}return}
    if(d.envia!=null){const i=+d.envia,t=box.querySelector('textarea[data-t="'+i+'"]'),v=t.value.trim();
      if(!sel.value){toast('Escolha seu nome primeiro');if(o.aoPedirNome)o.aoPedirNome();return}
      if(!v){toast('Escreva seu comentário');t.focus();return}
      b.disabled=true;rascunho[i]='';t.value='';
      try{await col.add({trecho:i,nome:sel.value,texto:v,uid,em:firebase.firestore.FieldValue.serverTimestamp()});
        LS.set('leituraNome',sel.value);toast('Comentário publicado')}
      catch(err){console.warn(err);rascunho[i]=v;render();toast('Não foi possível publicar. Tente de novo.')}
      const nb=box.querySelector('[data-envia="'+i+'"]');if(nb)nb.disabled=false;b.disabled=false}
  });
  return {trechos(l){T=l;render()},render};
};
