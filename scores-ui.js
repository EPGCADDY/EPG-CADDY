(function(root,factory){const api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;root.GSCScoresUI=api})(globalThis,function(root){
  'use strict';
function isJuniorPlayer(player){return ['jr_7_8','jr_9_10','jr_12_13','jr_15_18'].includes(typeof player==="string"?player:player?.tournamentCategory)}

  const logo='/assets/official-logos/golf-score-card-gt-horizontal-original.webp';
  const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function modeLabel(mode){return ({general:"MEDAL PLAY",match_play:"MATCH PLAY",four_ball:"FOUR BALL",stableford:"STABLEFORD",universales:"UNIVERSALES"})[mode]||String(mode||"").toUpperCase()}
  function header(event,course,date,mode,title="SCORES"){return '<header class="scores-heading"><div class="scores-heading-top"><h2>'+escape(title)+'</h2><img src="'+logo+'" alt="Golf Score Card Guatemala"></div><div class="scores-event">'+escape(event)+'</div><div class="scores-meta">'+escape([course,modeLabel(mode),date].filter(Boolean).join(' · '))+'</div></header>'}
  function date(value){const calendar=/^\d{4}-\d{2}-\d{2}$/.test(String(value));const d=new Date(calendar?value+'T12:00:00Z':value);return Number.isFinite(d.getTime())?new Intl.DateTimeFormat('es-GT',{timeZone:'America/Guatemala',day:'numeric',month:'long',year:'numeric'}).format(d).toUpperCase():'—'}
  function holeValues(player){const holes=new Map();for(const h of Array.isArray(player?.holes)?player.holes:Object.values(player?.holes||{})){const n=Number(h?.hole);if(Number.isInteger(n)&&n>=1&&n<=18)holes.set(n,h)}return Array.from({length:18},(_,i)=>{const h=holes.get(i+1);if(!h)return '—';if(isJuniorPlayer(player))return h.explicitX?'X':Number.isInteger(h.gross)?String(h.gross):'—';if(h.explicitX)return 'X/—';return (Number.isInteger(h.gross)?h.gross:'—')+'/'+(Number.isInteger(h.net)?h.net:'—')})}
  function grid(player){const values=holeValues(player),holes=new Map((Array.isArray(player?.holes)?player.holes:Object.values(player?.holes||{})).map(h=>[Number(h?.hole),h]));return [0,9].map(start=>'<table class="scores-nine"><thead><tr><th>HOYO</th>'+values.slice(start,start+9).map((_,i)=>'<th>'+(start+i+1)+'</th>').join('')+'</tr></thead><tbody><tr><th>'+(isJuniorPlayer(player)?'SCORES':'G/N<small>GROSS<br>NETO</small>')+'</th>'+values.slice(start,start+9).map(value=>'<td>'+escape(value)+'</td>').join('')+'</tr><tr><th>+/- ACUMULADO</th>'+values.slice(start,start+9).map((_,i)=>{const hole=start+i+1,item=holes.get(hole);if(!item||item.explicitX||!Number.isInteger(item.gross))return '<td>—</td>';const total=Array.from({length:hole},(_,j)=>holes.get(j+1)).reduce((sum,h)=>{if(!h||h.explicitX||!Number.isInteger(h.gross)||!Number.isInteger(h.par))return sum;const net=Number.isInteger(h.net)?h.net:Number.isInteger(h.strokes)?h.gross-h.strokes:h.gross;return sum+net-h.par},0);return '<td>'+escape(total===0?'E':total>0?'+'+total:String(total))+'</td>'}).join('')+'</tr></tbody></table>').join('')}
  let modal=null,returnFocus=null,speakingIdentity='';
  function close(){if(!modal)return;modal.remove();modal=null;root.document.removeEventListener('keydown',keys);returnFocus?.focus({preventScroll:true})}
  function keys(event){if(event.key==='Escape'){event.preventDefault();close()}else if(event.key==='Tab'&&modal){event.preventDefault();const controls=[modal.querySelector('[data-scores-close]'),root.document.getElementById('gscShortcutsButton')].filter(Boolean);const index=controls.indexOf(root.document.activeElement);controls[(index+(event.shiftKey?-1:1)+controls.length)%controls.length].focus()}}
  function detail(player,snapshot,eventName){close();returnFocus=root.document.activeElement;modal=root.document.createElement('div');modal.className='scores-detail-backdrop';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','18 scores de '+player.name);modal.innerHTML='<section class="scores-detail"><button data-scores-close type="button" aria-label="Cerrar detalle de scores">X</button>'+header(eventName||snapshot.tournament||'',snapshot.course,date(snapshot.playedAt),snapshot.mode)+'<h3>'+escape(player.name)+'</h3>'+(isJuniorPlayer(player)?'':'<p>G/N = GROSS / NETO</p>')+grid(player)+'<p>— = HOYO SIN SCORE</p></section>';root.document.body.appendChild(modal);modal.querySelector('[data-scores-close]').onclick=close;root.document.addEventListener('keydown',keys);modal.querySelector('[data-scores-close]').focus({preventScroll:true})}
  // Keep taps on the persistent table container when a LIVE refresh replaces rows.
  const pendingTaps=new WeakMap();
  const interactive=event=>event.target?.closest?.('button,a,input,select,summary');
  function stopAudio(){root.GSCDeviceClosures?.cancel?.();try{root.speechSynthesis?.cancel?.()}catch{}}
  function speakRow(row,identity){
    const text=String(row?.audioText||'').trim();if(!text)return false;
    if(speakingIdentity===identity){stopAudio();speakingIdentity='';return true}
    stopAudio();speakingIdentity=identity;
    const done=()=>{if(speakingIdentity===identity)speakingIdentity=''};
    if(root.GSCDeviceClosures?.speak){Promise.resolve(root.GSCDeviceClosures.speak(text)).finally(done);return true}
    if(root.speechSynthesis&&root.SpeechSynthesisUtterance){
      const utterance=new root.SpeechSynthesisUtterance(text);utterance.lang='es-GT';utterance.rate=1;utterance.volume=1;utterance.onend=done;utterance.onerror=done;root.speechSynthesis.speak(utterance);return true;
    }
    done();return true;
  }
  function bindRows(target,rows){
    for(const node of target.querySelectorAll('[data-score-player]')){
      const row=rows[Number(node.dataset.scorePlayer)];if(!row)continue;
      const identity=JSON.stringify([row.eventName||'',row.streamId||row.group?.id||row.snapshot?.id||'',row.player.participantId||row.player.id||row.player.name]);
      const openDetail=()=>{pendingTaps.delete(target);if(speakRow(row,identity))return;if(!modal)detail(row.player,row.snapshot||{},row.eventName)};
      node.ondblclick=event=>{if(interactive(event)){pendingTaps.delete(target);return}event.preventDefault();openDetail()};
      node.onclick=event=>{
        if(interactive(event)){pendingTaps.delete(target);return}
        if(row.audioText){event.preventDefault();pendingTaps.delete(target);speakRow(row,identity);return}
        const now=Date.now(),last=pendingTaps.get(target);
        if(last?.identity===identity&&now-last.time<=600)openDetail();
        else pendingTaps.set(target,{identity,time:now});
      };
      node.onkeydown=event=>{if(event.target===node&&event.key==='Enter'){event.preventDefault();pendingTaps.delete(target);if(!speakRow(row,identity))detail(row.player,row.snapshot||{},row.eventName)}};
    }
  }
  return {header,date,holeValues,grid,detail,close,bindRows};
});
