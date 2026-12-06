(function(root,factory){const api=factory(root);if(typeof module==="object"&&module.exports)module.exports=api;if(root)root.GSCLiveControl=api})(typeof globalThis!=="undefined"?globalThis:this,function(root){
  "use strict";
  // LIVE PUBLICATION REFRESH 2026-09-20 · deploy trigger only, no functional change

  const STORAGE_KEY="golf-score-card-gt-live-control-v1",POLICY_VERSION="gsc-gt-live-v1";
  let adapter=null,mounted=false,publishTimer=null,publishRunning=false,publishAgain=false,publishCompletion=null,finishPublish=null,foregroundStatus=false,tournamentConnectRetryTimer=null,tournamentConnectRetryRoundId="",tournamentConnectRetryCount=0,tournamentConnectCompletion=null,finishTournamentConnect=null;
  const $=id=>root?.document?.getElementById(id)||null;
  const text=(value,max=120)=>String(value??"").trim().replace(/\s+/g," ").slice(0,max);
  const escapeHtml=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const integer=(value,min,max,fallback=null)=>{const number=Number(value);return Number.isInteger(number)&&number>=min&&number<=max?number:fallback};
  const iso=(value,fallback=new Date().toISOString())=>{const date=new Date(value||fallback);return Number.isFinite(date.getTime())?date.toISOString():new Date().toISOString()};
  function mutationId(){const value=root?.crypto?.randomUUID?.().replace(/-/g,"")||`${Date.now()}${Math.random().toString(36).slice(2)}`;return`live-mutation-${value}`}
  function liveState(){try{const value=JSON.parse(root.localStorage.getItem(STORAGE_KEY)||"null");return value&&value.version===1?value:{version:1}}catch{return{version:1}}}
  function saveState(value){try{root.localStorage.setItem(STORAGE_KEY,JSON.stringify({...value,version:1}));return true}catch{return false}}
  function apiUrl(){return typeof root?.gscgApiUrl==="function"?root.gscgApiUrl("/api/live"):"/api/live"}
  async function request(action,payload={},publisherSecret=""){
    const headers={"Content-Type":"application/json"};if(publisherSecret)headers.Authorization=`LivePublisher ${publisherSecret}`;
    let response;try{response=await root.fetch(apiUrl(),{method:"POST",headers,cache:"no-store",credentials:"same-origin",body:JSON.stringify({action,...payload})})}catch{return{ok:false,code:"NETWORK_ERROR",status:0}}
    const body=await response.json().catch(()=>({ok:false,code:`HTTP_${response.status}`}));return{...body,ok:response.ok&&body?.ok!==false,status:response.status};
  }
  function holeEntry(value,number){
    if(!value||typeof value!=="object")return null;const hole=integer(value.hole??number,1,18,null);if(!hole)return null;
    const explicitX=String(value.status||"").toLowerCase()==="x"||value.explicitX===true,gross=explicitX?null:integer(value.gross,1,30,null);if(!explicitX&&gross===null)return null;
    return{hole,par:integer(value.par,3,6,null),strokeIndex:integer(value.strokeIndex??value.si,1,18,null),gross,handicapStrokes:integer(value.handicapStrokes??value.strokes,0,3,0),net:explicitX?null:integer(value.net,-10,30,gross),relativeToPar:explicitX?null:integer(value.relativeToPar??value.diff,-20,30,null),stablefordPoints:integer(value.stablefordPoints,0,20,null),universalesPoints:integer(value.universalesPoints??(value.mode==="universales"?value.points:null),0,6,null),explicitX,updatedAt:iso(value.updatedAt)};
  }
  function playerTotals(holes){
    const scored=holes.filter(item=>!item.explicitX&&Number.isInteger(item.gross)),gross=scored.reduce((sum,item)=>sum+item.gross,0),net=scored.reduce((sum,item)=>sum+(Number.isInteger(item.net)?item.net:item.gross),0),par=scored.reduce((sum,item)=>sum+(Number.isInteger(item.par)?item.par:0),0),stableford=scored.some(item=>Number.isInteger(item.stablefordPoints))?scored.reduce((sum,item)=>sum+(item.stablefordPoints||0),0):null,universales=scored.some(item=>Number.isInteger(item.universalesPoints))?scored.reduce((sum,item)=>sum+(item.universalesPoints||0),0):null;
    return{holes:holes.length,gross,net,par,relativeToPar:net-par,stablefordPoints:stableford,universalesPoints:universales};
  }
  function buildLiveSnapshot(round,context={}){
    if(!round?.configured||round.provisional||!Array.isArray(round.players)||!round.players.length)return null;
    const players=round.players.slice(0,6).map((player,index)=>{const holes=Object.entries(player.holes||{}).map(([number,value])=>holeEntry(value,number)).filter(Boolean).sort((left,right)=>left.hole-right.hole),handicap=Number(player.handicap);return{id:text(player.id||`player-${index+1}`,80),name:text(player.name||`JUGADOR ${index+1}`,80),tournamentCategory:text(round.mode==="stableford"?round.stablefordCategory:player.tournamentCategory,24),handicap:Number.isSafeInteger(handicap)?handicap:0,tee:text(player.tee,40)||"—",visualSlot:integer(player.slot,1,6,index+1),holes,totals:playerTotals(holes)}});
    if(round.mode==="universales"&&[3,4].includes(players.length)){const base=players.length===3?[6,4,2]:[6,4,2,0];for(let hole=1;hole<=18;hole++){const entries=players.map(player=>player.holes.find(item=>item.hole===hole));if(entries.some(item=>!item||item.explicitX||!Number.isInteger(item.net)))continue;const ranked=entries.map((item,index)=>({net:item.net,index})).sort((a,b)=>a.net-b.net||a.index-b.index);for(let start=0;start<ranked.length;){let end=start+1;while(end<ranked.length&&ranked[end].net===ranked[start].net)end++;const points=base.slice(start,end).reduce((sum,value)=>sum+value,0)/(end-start);for(let index=start;index<end;index++)entries[ranked[index].index].universalesPoints=points;start=end}}for(const player of players)player.totals=playerTotals(player.holes)}
    const pars=(Array.isArray(context.pars)?context.pars:[]).slice(0,18).map((par,index)=>({hole:index+1,par:integer(par,3,6,null)}));
    return{schemaVersion:1,appVersion:"V353",roundId:text(round.id,160),groupLabel:text(round.liveGroupLabel,120)||`GRUPO ${players[0].name}`,course:text(context.course||round.course,120)||"CAMPO",courseHoles:pars,tournament:text(round.tournament?.name,120)||null,mode:["general","match_play","four_ball","stableford","universales"].includes(round.mode)?round.mode:"general",status:round.status==="corrected"?"corrected":round.officiallyClosedAt?"officially_closed":"active",playedAt:iso(round.createdAt),updatedAt:iso(round.updatedAt),officiallyClosedAt:round.officiallyClosedAt?iso(round.officiallyClosedAt):null,players};
  }
  function currentSnapshot(roundOverride=null){const round=roundOverride||adapter?.getRound?.();return buildLiveSnapshot(round,{course:adapter?.getCourseName?.(),pars:adapter?.getPars?.()})}
  function publicAppOrigin(){const origin=String(root.location.origin||"");try{const host=new URL(origin).hostname.toLowerCase();if(host==="golf-sc-gt-lab.vercel.app")return origin;if(/^golf-sc-gt(?:-|\.)/.test(host))return"https://golf-sc-gt-lab.vercel.app"}catch{}return origin}
  function viewerUrl(kind,token){const url=new URL("/live.html",publicAppOrigin());url.hash=`${kind}=${encodeURIComponent(token)}`;return url.toString()}
  function hubUrl(kind="",token=""){const url=new URL("/live-hub.html",publicAppOrigin());if(token)url.hash=`${kind==="tournament"||kind==="general"?"general":"stream"}=${encodeURIComponent(token)}`;return url.toString()}
  function setStatus(message,tone="",background=false){if(background&&foregroundStatus)return;if(!background)foregroundStatus=true;const target=$("liveControlStatus");if(!target)return;target.textContent=message;target.dataset.tone=tone}
  function stateMessage(code){return({NETWORK_ERROR:"SIN SEÑAL · EL ÚLTIMO SCORE QUEDA EN COLA",LIVE_CONSENT_REQUIRED:"FALTA CONFIRMAR EL PERMISO DE TODOS",LIVE_GROUP_CONSENT_REQUIRED:"EL GRUPO COMPLETO DEBE AUTORIZAR",LIVE_PLAYER_SCOPE_REQUIRED:"SELECCIONA UN JUGADOR",LIVE_REVISION_CONFLICT:"SINCRONIZANDO LA VERSIÓN MÁS RECIENTE",LIVE_NOT_ACTIVE:"EL ENLACE YA NO ESTÁ ACTIVO",LIVE_EXPIRED:"EL ENLACE CADUCÓ",LIVE_SHARE_PLAYER_REQUIRED:"EL LIVE ANTERIOR YA NO TIENE PERMISO · REVISA SU VIGENCIA",LIVE_SHARE_EVENT_EXPIRED:"EL ENLACE LIVE CADUCÓ",LIVE_SHARE_EVENT_CLOSED:"ESTA RONDA YA ESTÁ CERRADA",PERSONAL_EVENT_CLOSED:"ESTA RONDA YA ESTÁ CERRADA",LIVE_SHARE_REVOKED:"EL ENLACE LIVE FUE REVOCADO",LIVE_REVOKED:"EL ENLACE LIVE FUE REVOCADO",PERSONAL_ACCESS_NOT_ENABLED:"EL ACCESO AL EVENTO NO ESTÁ ACTIVADO",LIVE_RATE_LIMITED:"DEMASIADAS SOLICITUDES · ESPERA UN MINUTO",LIVE_JOIN_CODE_INVALID:"CÓDIGO DE TORNEO INVÁLIDO",LIVE_GROUP_LABEL_REQUIRED:"ESCRIBE EL NOMBRE O NÚMERO DEL GRUPO",LIVE_TOURNAMENT_CAPACITY_REACHED:"TORNEO COMPLETO · MÁXIMO 100 JUGADORES",LIVE_TOURNAMENT_MODE_MISMATCH:"ESTA SCORE CARD USA OTRA MODALIDAD","42703":"TORNEOS NO DISPONIBLES · FALTA ACTUALIZAR EL SERVIDOR",DATABASE_MIGRATION_REQUIRED:"LIVE AÚN NO ESTÁ ACTIVADO EN LA BASE CENTRAL",DATABASE_NOT_CONFIGURED:"LIVE CENTRAL NO DISPONIBLE"})[String(code||"")]||"NO SE PUDO COMPLETAR LIVE"}
  function consentIds(scope){const snapshot=currentSnapshot();if(!snapshot)return[];if(scope==="player")return[$("livePlayerSelect")?.value].filter(Boolean);return snapshot.players.map(player=>player.id)}
  function renderConsent(){
    const snapshot=currentSnapshot(),scope=document.querySelector('input[name="liveScope"]:checked')?.value||"group",target=$("liveConsentPlayers"),select=$("livePlayerSelect");if(!target||!select)return;
    const players=snapshot?.players||[];select.innerHTML=players.map(player=>`<option value="${escapeHtml(player.id)}">${escapeHtml(player.name)}</option>`).join("");select.classList.toggle("hidden",scope!=="player");
    const ids=new Set(consentIds(scope));target.innerHTML=players.filter(player=>ids.has(player.id)).map(player=>`<label><input type="checkbox" data-live-consent="${escapeHtml(player.id)}"> ${escapeHtml(player.name)} AUTORIZA ESTA VISTA LIVE</label>`).join("")||"INICIA UNA RONDA PARA COMPARTIR";
  }
  function consentPayload(scope){const ids=consentIds(scope),checked=[...document.querySelectorAll("[data-live-consent]:checked")].map(input=>input.dataset.liveConsent);if(ids.length!==checked.length||ids.some(id=>!checked.includes(id)))return null;return{confirmed:true,playerIds:checked,policyVersion:POLICY_VERSION,confirmedAt:new Date().toISOString(),authority:"scorekeeper"}}
  function renderActive(){
    const state=liveState(),stream=state.stream,owned=state.tournamentOwned,active=!!(stream?.publisherSecret&&stream?.viewerToken),snapshot=currentSnapshot();
    $("liveActivate")?.classList.toggle("hidden",active);$("liveActive")?.classList.toggle("hidden",!active);$("liveNoRound")?.classList.toggle("hidden",!!snapshot);
    if($("liveShareLink"))$("liveShareLink").value=active?viewerUrl("stream",stream.viewerToken):"";
    if($("liveExpires"))$("liveExpires").textContent=active?`ENLACE ACTIVO HASTA ${new Date(stream.expiresAt).toLocaleString("es-GT")}`:"";
    if($("liveJoinState"))$("liveJoinState").textContent=stream?.tournamentId?`SCORECARD CONECTADA AL TORNEO · ${stream.groupLabel||"LIVE"}`:"ESTE GRUPO NO ESTÁ UNIDO A UN TORNEO";
    $("liveTournamentOwned")?.classList.toggle("hidden",!owned?.viewerToken);if(owned?.viewerToken){$("liveTournamentLink").value=viewerUrl("tournament",owned.viewerToken);$("liveTournamentCode").textContent=owned.joinCode||"—"}
    const button=$("gscLiveLaunch");if(button){button.classList.toggle("active",active);button.textContent=active?"COMPARTIR LIVE ●":"COMPARTIR LIVE"}
    const belongsToCurrentRound=!active||!snapshot||stream.roundId===snapshot.roundId;
    if(active&&!belongsToCurrentRound)setStatus("ESTE ENLACE PERTENECE A OTRA RONDA · REVÓCALO ANTES DE CREAR EL NUEVO","warning",true);
    else if(active)setStatus(stream.pendingSnapshot?"SINCRONIZACIÓN PENDIENTE · SE REINTENTARÁ CON SEÑAL":"EN VIVO · ENLACE PRIVADO Y SÓLO LECTURA",stream.pendingSnapshot?"warning":"ok",true);
    else setStatus(snapshot?"LISTO PARA AUTORIZAR LIVE":"INICIA UNA RONDA PARA ACTIVAR LIVE","",true);
  }
  async function activateStream(){
    const snapshot=currentSnapshot();if(!snapshot){setStatus("INICIA UNA RONDA PARA ACTIVAR LIVE","warning");return false}
    const scope=document.querySelector('input[name="liveScope"]:checked')?.value==="player"?"player":"group",selectedPlayerIds=consentIds(scope),consent=consentPayload(scope);if(!consent){setStatus("CONFIRMA EL PERMISO DE CADA JUGADOR MOSTRADO","warning");return false}
    const button=$("liveActivateButton");button.disabled=true;setStatus("CREANDO ENLACE PRIVADO…");const result=await request("create_stream",{scope,selectedPlayerIds,consent,durationHours:Number($("liveDuration")?.value)||24,groupLabel:snapshot.groupLabel,snapshot});button.disabled=false;
    if(!result.ok){setStatus(stateMessage(result.code),"warning");return false}
    const state=liveState();state.stream={roundId:snapshot.roundId,scope,streamId:result.streamId,publisherSecret:result.publisherSecret,viewerToken:result.viewerToken,revision:Number(result.revision)||0,expiresAt:result.expiresAt,groupLabel:snapshot.groupLabel,pendingSnapshot:null,tournamentId:null};saveState(state);renderActive();return true;
  }
  function openLivePanel(){
    if(!$("gscLiveOverlay"))return;
    foregroundStatus=false;renderConsent();renderActive();root.document.body.classList.add("gsc-live-open");$("gscLiveOverlay").classList.add("visible");$("gscLiveOverlay").setAttribute("aria-hidden","false");
  }
  function quickShareNotice(message,tone=""){
    setStatus(message,tone);
    root.document.getElementById("gscQuickShareNotice")?.remove();
    const notice=root.document.createElement("div");notice.id="gscQuickShareNotice";notice.setAttribute("role",tone==="warning"?"alert":"status");
    notice.style.cssText="position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);z-index:2147483647;padding:16px;background:#071007;color:#fff;border:2px solid #31ff00;border-radius:12px;font:700 16px Arial;text-align:center";
    notice.textContent=message;root.document.body.appendChild(notice);root.setTimeout(()=>notice.remove(),8000);
  }
  async function quickShareGroup(){
    const snapshot=currentSnapshot();if(!snapshot){quickShareNotice("INICIA UNA RONDA PARA COMPARTIR LIVE","warning");return false}
    if(snapshot.status==="officially_closed"){quickShareNotice("ESTA RONDA YA ESTÁ CERRADA · SUS SCORES SE CONSERVAN","warning");return false}
    let state=liveState(),stream=state.stream;
    const expired=value=>Number.isFinite(Date.parse(value?.expiresAt))&&Date.parse(value.expiresAt)<=Date.now();
    const enrolled=state.privateStream?.roundId===snapshot.roundId&&!expired(state.privateStream)?{kind:'private',stream:state.privateStream}:stream?.roundId===snapshot.roundId&&stream.tournamentId&&!expired(stream)?{kind:'tournament',stream}:null;
    if(enrolled&&root.GSCOneUseLive){const result=await root.GSCOneUseLive.share(enrolled.kind,enrolled.stream.tournamentId,snapshot.tournament||'LIVE',{eventKind:enrolled.kind,forceStream:true});if(!result.ok)quickShareNotice(stateMessage(result.code),'warning');return result.ok}
    if(!(stream?.publisherSecret&&stream?.viewerToken&&stream.roundId===snapshot.roundId&&stream.scope==="group"&&!expired(stream))){
      const selectedPlayerIds=snapshot.players.map(player=>player.id),consent={confirmed:true,playerIds:selectedPlayerIds,policyVersion:POLICY_VERSION,confirmedAt:new Date().toISOString(),authority:"scorekeeper_share_live_button"};
      setStatus("CREANDO ENLACE LIVE DEL GRUPO…");
      const result=await request("create_stream",{scope:"group",selectedPlayerIds,consent,durationHours:24,groupLabel:snapshot.groupLabel,snapshot:{...snapshot,tournament:null}});
      if(!result.ok){quickShareNotice(stateMessage(result.code),"warning");return false}
      state=liveState();state.stream={roundId:snapshot.roundId,scope:"group",streamId:result.streamId,publisherSecret:result.publisherSecret,viewerToken:result.viewerToken,revision:Number(result.revision)||0,expiresAt:result.expiresAt,groupLabel:snapshot.groupLabel,pendingSnapshot:null,tournamentId:null};saveState(state);stream=state.stream;renderActive();
    }
    const url=viewerUrl("stream",stream.viewerToken),shareData={title:"GOLF SCORE CARD GT · LIVE",text:"Sigue en vivo la Score Card de este grupo. Vista privada y sólo lectura.",url};
    if(root.navigator.share){try{await root.navigator.share(shareData);await recordInvitationLiveShare();setStatus("COMPARTIR LIVE LISTO","ok");return true}catch(error){if(error?.name==="AbortError")return false}}
    try{await root.navigator.clipboard.writeText(url);await recordInvitationLiveShare();quickShareNotice("ENLACE LIVE COPIADO","ok");return true}catch{quickShareNotice("NO SE PUDO COMPARTIR EN ESTE DISPOSITIVO","warning");return false}
  }
  async function recoverRevision(state){const stream=state.stream,result=await request("read",{kind:"stream",viewerToken:stream.viewerToken});if(result.ok&&result.stream){stream.revision=Number(result.stream.revision)||0;saveState(state);return true}return false}
  async function publishLatest(){
    if(publishRunning){publishAgain=true;return false}const state=liveState(),stream=state.stream,snapshot=stream?.pendingSnapshot||currentSnapshot();if(!stream?.publisherSecret||!snapshot||stream.roundId!==snapshot.roundId)return false;
    publishCompletion=new Promise(resolve=>{finishPublish=resolve});publishRunning=true;stream.pendingSnapshot=snapshot;stream.pendingMutationId=stream.pendingMutationId||mutationId();saveState(state);
    let result=await request("publish",{clientMutationId:stream.pendingMutationId,expectedRevision:Number(stream.revision)||0,snapshot},stream.publisherSecret);
    if(result.status===409&&await recoverRevision(state)){const refreshed=liveState();result=await request("publish",{clientMutationId:refreshed.stream.pendingMutationId,expectedRevision:Number(refreshed.stream.revision)||0,snapshot},refreshed.stream.publisherSecret)}
    const latest=liveState();if(result.ok&&latest.stream?.streamId===stream.streamId){latest.stream.revision=Number(result.revision)||latest.stream.revision;if(latest.stream.pendingMutationId===stream.pendingMutationId){latest.stream.pendingSnapshot=null;latest.stream.pendingMutationId=null}saveState(latest);setStatus("EN VIVO · ACTUALIZACIÓN CONFIRMADA","ok",true)}else if(latest.stream?.streamId===stream.streamId){if(latest.stream.pendingMutationId===stream.pendingMutationId)latest.stream.pendingSnapshot=snapshot;saveState(latest);setStatus(stateMessage(result.code),"warning",true)}
    publishRunning=false;finishPublish?.();publishCompletion=null;finishPublish=null;renderActive();if(publishAgain){publishAgain=false;setTimeout(publishLatest,0)}return result.ok;
  }
  let tournamentConnectRunning=false;
  function clearTournamentConnectRetry(roundId=""){
    if(roundId&&tournamentConnectRetryRoundId&&roundId!==tournamentConnectRetryRoundId)return false;
    clearTimeout(tournamentConnectRetryTimer);tournamentConnectRetryTimer=null;tournamentConnectRetryRoundId="";tournamentConnectRetryCount=0;return true;
  }
  function scheduleTournamentConnectRetry(roundValue){
    const roundId=text(roundValue?.id,160);if(!roundId||!roundValue?.configured)return false;
    if(tournamentConnectRetryRoundId!==roundId){clearTournamentConnectRetry();tournamentConnectRetryRoundId=roundId}
    if(tournamentConnectRetryTimer||tournamentConnectRetryCount>=7)return false;
    const delays=[1200,2500,5000,8000,12000,15000,15000],delay=delays[tournamentConnectRetryCount++];
    tournamentConnectRetryTimer=setTimeout(()=>{tournamentConnectRetryTimer=null;const current=adapter?.getRound?.();if(!current?.configured||String(current.id)!==roundId){clearTournamentConnectRetry(roundId);return}void connectPendingRoundTournament(current)},delay);return true;
  }
  async function connectPendingRoundTournament(roundValue){
    if(!roundValue?.configured)return false;
    if(tournamentConnectRunning){if(tournamentConnectCompletion)await tournamentConnectCompletion;const connected=[liveState().stream,liveState().privateStream].find(item=>item?.roundId===roundValue.id);return !!connected?.tournamentId}
    let selection;try{selection=JSON.parse(root.localStorage.getItem("gsc-tournament-connect-selection-v1")||"null")}catch{return false}
    const snapshot=currentSnapshot(roundValue),tournamentId=text(selection?.id,50);
    if(!snapshot||!tournamentId||selection?.roundId&&selection.roundId!==roundValue.id)return false;
    if(selection.personal&&selection.roundId===roundValue.id&&selection.players?.length===roundValue.players?.length&&roundValue.players.every(player=>selection.players.some(assigned=>assigned.id===player.id&&text(assigned.name).toUpperCase()===text(player.name).toUpperCase()))){roundValue.personalEventId=tournamentId;roundValue.liveGroupLabel=selection.groupLabel;roundValue.tournament={name:selection.label}}
    if(!roundValue.tournament?.name&&!(selection.personal&&roundValue.personalEventId===tournamentId))return false;
    const privateEvent=selection.eventKind==='private';if(privateEvent&&(!selection.personal||selection.roundId!==roundValue.id||roundValue.personalEventId!==tournamentId))return false;
    const state=liveState(),stream=state[privateEvent?'privateStream':'stream'];
    if(stream?.roundId===snapshot.roundId&&stream?.tournamentId===tournamentId&&selection.connected!==false){
      if(selection.roundId!==snapshot.roundId){selection.roundId=snapshot.roundId;try{root.localStorage.setItem("gsc-tournament-connect-selection-v1",JSON.stringify(selection))}catch{}}
      clearTournamentConnectRetry(snapshot.roundId);
      return true;
    }
    tournamentConnectCompletion=new Promise(resolve=>{finishTournamentConnect=resolve});tournamentConnectRunning=true;
    try{
      const ownedTournament=state.tournamentOwned?.tournamentId===tournamentId?state.tournamentOwned:null;
      const joinCode=text(selection?.joinCode||ownedTournament?.joinCode,20).toUpperCase();
      const result=selection.personal&&root.GSCPersonalEvents?await connectPersonalEvent(selection,roundValue):await connectTournamentById(tournamentId,selection?.groupLabel||snapshot.groupLabel,joinCode);
      if(result?.ok){selection.roundId=snapshot.roundId;selection.connected=true;try{root.localStorage.setItem("gsc-tournament-connect-selection-v1",JSON.stringify(selection))}catch{};clearTournamentConnectRetry(snapshot.roundId);onRoundPersisted(roundValue);return true}
      setStatus(`${stateMessage(result?.code)} · REINTENTANDO VINCULAR EL TORNEO`,"warning",true);scheduleTournamentConnectRetry(roundValue);return false;
    }catch(error){setStatus(`${stateMessage(error?.code||"NETWORK_ERROR")} · REINTENTANDO VINCULAR EL TORNEO`,"warning",true);scheduleTournamentConnectRetry(roundValue);return false;
    }finally{tournamentConnectRunning=false;finishTournamentConnect?.();tournamentConnectCompletion=null;finishTournamentConnect=null}
  }
  function onRoundPersisted(roundValue,explicitTournament=false){let state=liveState(),snapshot=currentSnapshot(roundValue);if(!snapshot)return false;if(state.privateRound?.roundId!==snapshot.roundId)void connectPendingRoundTournament(roundValue);void persistPrivateSnapshot(snapshot);root.GSCPrivateRounds?.syncPending(roundValue);if(state.privateRound?.roundId===snapshot.roundId&&!explicitTournament)return true;state=liveState();if(!state.stream?.publisherSecret||state.stream.roundId!==snapshot.roundId)return true;state.stream.pendingSnapshot=snapshot;state.stream.pendingMutationId=mutationId();saveState(state);clearTimeout(publishTimer);publishTimer=setTimeout(publishLatest,350);return true}
  async function prepareTournamentScores(roundValue){
    const snapshot=currentSnapshot(roundValue);if(!snapshot)return false;
    await connectPendingRoundTournament(roundValue);
    onRoundPersisted(roundValue,true);
    const selection=JSON.parse(root.localStorage.getItem("gsc-tournament-connect-selection-v1")||"null");
    if(selection?.personal&&selection.eventKind==="private"&&selection.roundId===roundValue.id){await persistPrivateSnapshot(currentSnapshot(roundValue));clearTimeout(privatePublishTimer);if(privatePublishing&&privatePublishCompletion)await privatePublishCompletion;return publishPrivateLatest()}
    clearTimeout(publishTimer);
    if(publishRunning&&publishCompletion)await publishCompletion;
    return publishLatest();
  }
  async function revokeStream(){const state=liveState();if(!state.stream?.publisherSecret)return false;setStatus("REVOCANDO ENLACE…");const result=await request("revoke_stream",{},state.stream.publisherSecret);if(!result.ok&&result.status!==410){setStatus(stateMessage(result.code),"warning");return false}delete state.stream;saveState(state);renderConsent();renderActive();return true}
  async function createTournament(){const name=text($("liveTournamentName")?.value,120),mode=$("liveTournamentMode")?.value||currentSnapshot()?.mode||"general";if(!name){setStatus("ESCRIBE EL NOMBRE DEL TORNEO","warning");return false}if(!$("liveTournamentConsent")?.checked){setStatus("CONFIRMA QUE PUEDES CREAR Y COMPARTIR EL TORNEO","warning");return false}setStatus("CREANDO TORNEO LIVE…");const result=await request("create_tournament",{name,mode,durationDays:Number($("liveTournamentDays")?.value)||2,consent:{confirmed:true,confirmedAt:new Date().toISOString()}});if(!result.ok){setStatus(stateMessage(result.code),"warning");return false}const state=liveState();state.tournamentOwned={tournamentId:result.tournamentId,name,mode:result.mode,organizerSecret:result.organizerSecret,viewerToken:result.viewerToken,joinCode:result.joinCode,expiresAt:result.expiresAt};saveState(state);renderActive();setStatus("TORNEO LIVE CREADO · "+String(result.mode||mode).toUpperCase()+" · COMPARTE EL CÓDIGO","ok");return true}
  async function joinTournament(){const state=liveState(),stream=state.stream,joinCode=text($("liveJoinCode")?.value,20).toUpperCase(),groupLabel=text($("liveGroupLabel")?.value,120);if(!stream?.publisherSecret){setStatus("ACTIVA PRIMERO EL LIVE DEL GRUPO","warning");return false}if(!groupLabel){setStatus("ESCRIBE EL NOMBRE O NÚMERO DEL GRUPO","warning");return false}setStatus("CONECTANDO MI SCORE CARD AL TORNEO…");const result=await request("join_tournament",{joinCode,groupLabel},stream.publisherSecret);if(!result.ok){setStatus(stateMessage(result.code),"warning");return false}stream.tournamentId=result.tournamentId;stream.groupLabel=result.groupLabel;saveState(state);renderActive();setStatus("SCORE CARD CONECTADA AL TORNEO · PUEDES SEGUIR ANOTANDO NORMALMENTE","ok");return true}
  async function leaveTournament(){const state=liveState();if(!state.stream?.publisherSecret)return false;const result=await request("leave_tournament",{},state.stream.publisherSecret);if(!result.ok){setStatus(stateMessage(result.code),"warning");return false}state.stream.tournamentId=null;saveState(state);renderActive();return true}
  async function revokeTournament(){const state=liveState();if(!state.tournamentOwned?.organizerSecret)return false;const result=await request("revoke_tournament",{},state.tournamentOwned.organizerSecret);if(!result.ok&&result.status!==410){setStatus(stateMessage(result.code),"warning");return false}delete state.tournamentOwned;saveState(state);renderActive();return true}
  async function copyValue(id){const value=$(id)?.value;if(!value)return false;try{await root.navigator.clipboard.writeText(value);setStatus("ENLACE COPIADO","ok");return true}catch{$(id).select();root.document.execCommand?.("copy");setStatus("ENLACE COPIADO","ok");return true}}
  async function recordInvitationLiveShare(){try{const response=await root.fetch("/api/app-access?action=record-live-share",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:"{}"});return response.ok}catch{return false}}
  async function shareStream(){const value=$("liveShareLink")?.value;if(!value)return false;if(root.navigator.share){try{await root.navigator.share({title:"GOLF SCORE CARD GT. LIVE",text:"Sigue esta ronda en vivo. Vista privada y sólo lectura.",url:value});await recordInvitationLiveShare();return true}catch{}}const copied=await copyValue("liveShareLink");if(copied)await recordInvitationLiveShare();return copied}
  async function shareTournament(){const value=$("liveTournamentLink")?.value;if(!value)return false;if(root.navigator.share){try{await root.navigator.share({title:"GOLF SCORE CARD GT. LIVE",text:"Sigue la General del torneo en vivo desde cualquier país. Vista sólo lectura.",url:value});await recordInvitationLiveShare();return true}catch{}}const copied=await copyValue("liveTournamentLink");if(copied)await recordInvitationLiveShare();return copied}
  function openValue(id){const value=$(id)?.value;if(value)root.open(value,"_blank","noopener,noreferrer")}
  function openHub(kind="",token=""){root.open(hubUrl(kind,token),"_blank","noopener,noreferrer");setStatus("MONITOR DEL TORNEO ABIERTO EN OTRA VENTANA","ok");return true}
  function openFollow(){const raw=text($("liveFollowLink")?.value,1000);try{const url=new URL(raw);if(!/^https?:$/.test(url.protocol)||url.origin!==root.location.origin||!url.pathname.endsWith("/live.html")||!/^#(?:stream|tournament)=[A-Za-z0-9_-]{40,100}$/.test(url.hash))throw new Error("link");const params=new URLSearchParams(url.hash.replace(/^#/,"")),kind=params.has("tournament")?"general":"stream",token=params.get(kind==="general"?"tournament":"stream");openHub(kind,token);return true}catch{setStatus("PEGA UN ENLACE LIVE VÁLIDO DE ESTA APLICACIÓN","warning");return false}}
  function inject(){
    const style=root.document.createElement("style");style.id="gsc-live-control-v353";style.textContent=`
      .gsc-live-launch{position:static;min-width:58px;min-height:26px;padding:0 10px;border:1px solid #31ff00;border-radius:999px;background:#000;color:#31ff00;font:900 9px Arial;letter-spacing:.6px}.gsc-live-launch.active{background:#31ff00;color:#000;box-shadow:0 0 12px rgba(49,255,0,.45)}
      .gsc-live-overlay{position:fixed;inset:0;z-index:13000;display:none;overflow:auto;overscroll-behavior:contain;padding:max(16px,env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) max(16px,env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));background:rgba(0,0,0,.97);color:#fff}.gsc-live-overlay.visible{display:block}.gsc-live-panel{width:min(720px,100%);margin:0 auto;border:1px solid #31ff00;border-radius:12px;background:#050505;padding:16px}.gsc-live-head{display:flex;justify-content:space-between;gap:12px;align-items:center}.gsc-live-head h1{margin:0;color:#31ff00;font-size:21px}.gsc-live-close,.gsc-live-panel button{min-height:42px;border:1px solid #555;border-radius:7px;background:#080808;color:#fff;font-weight:900;padding:6px 10px}.gsc-live-panel button.primary{border:0;background:#31ff00;color:#000}.gsc-live-status{margin:12px 0;padding:10px;border:1px solid #333;border-radius:7px;text-align:center;color:#31ff00;font-size:11px;font-weight:900}.gsc-live-status[data-tone=warning]{color:#ffd05a;border-color:#6b581d}.gsc-live-section{margin-top:12px;padding:12px;border:1px solid #333;border-radius:8px}.gsc-live-section h2{margin:0 0 8px;color:#31ff00;font-size:14px}.gsc-live-note{color:#aaa;font-size:10px;line-height:1.45}.gsc-live-choice{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:9px 0}.gsc-live-choice label,.gsc-live-consents label{display:block;padding:9px;border:1px solid #444;border-radius:6px;font-size:11px;font-weight:800}.gsc-live-consents{display:grid;gap:6px;margin:8px 0}.gsc-live-panel input[type=text],.gsc-live-panel input[type=url],.gsc-live-panel select{width:100%;min-height:43px;margin:5px 0;padding:8px;border:1px solid #555;border-radius:6px;background:#000;color:#fff;font-weight:800}.gsc-live-actions{display:grid;grid-template-columns:repeat(2,1fr);gap:7px;margin-top:8px}.gsc-live-code{display:block;margin:7px 0;padding:10px;border:1px dashed #31ff00;color:#31ff00;text-align:center;font-size:20px;letter-spacing:2px}.hidden{display:none!important}@media(max-width:800px){.gsc-live-launch{top:max(12px,calc(env(safe-area-inset-top,0px) + 3px));right:calc(env(safe-area-inset-right,0px) + 143px);min-height:20px;font-size:7px}.gsc-live-overlay{padding:max(8px,env(safe-area-inset-top,0px)) env(safe-area-inset-right,0px) max(8px,env(safe-area-inset-bottom,0px)) env(safe-area-inset-left,0px)}.gsc-live-panel{min-height:calc(100dvh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px) - 16px);border-radius:0;border-left:0;border-right:0}.gsc-live-actions{grid-template-columns:1fr}}
      .gsc-live-viewer{text-align:center;padding:22px 12px}.gsc-live-viewer .primary{width:100%;min-height:58px;font-size:18px}.gsc-live-organizer-toggle{width:100%;margin-top:14px}.gsc-live-organizer-panel{margin-top:8px}
    `;root.document.head.appendChild(style);
    const launch=root.document.createElement("button");launch.id="gscLiveLaunch";launch.className="gsc-live-launch";launch.type="button";launch.textContent="COMPARTIR LIVE";launch.setAttribute("aria-label","Compartir Live de Golf Score Card GT");const toolbar=root.document.getElementById("roundUtilityBar");if(toolbar)toolbar.prepend(launch);else root.document.body.appendChild(launch);
    const overlay=root.document.createElement("div");overlay.id="gscLiveOverlay";overlay.className="gsc-live-overlay";overlay.setAttribute("aria-hidden","true");overlay.innerHTML=`<section class="gsc-live-panel" role="dialog" aria-modal="true" aria-labelledby="gscLiveTitle"><div class="gsc-live-head"><h1 id="gscLiveTitle">GOLF SCORE CARD GT. LIVE</h1><button class="gsc-live-close" id="closeGscLive" type="button">ATRÁS</button></div><p class="gsc-live-note">EL JUGADOR O RESPONSABLE AUTORIZA QUÉ SCORE CARD SE VE. EL VISITANTE NO INSTALA LA APP, NO EDITA SCORES Y NUNCA RECIBE CONTACTOS, UBICACIÓN, AUDIO, IA NI APUESTAS.</p><div class="gsc-live-status" id="liveControlStatus" role="status" aria-live="polite">LISTO</div><section class="gsc-live-section"><h2>MONITOR DEL TORNEO EN VIVO</h2><p class="gsc-live-note">VER RESULTADOS DE TODOS O SEGUIR JUGADORES / GRUPOS. TU SCORE CARD EN CURSO NO SE TOCA.</p><button class="primary" id="liveOpenHub" type="button">ABRIR MONITOR DEL TORNEO</button></section><div id="liveNoRound" class="gsc-live-section hidden"><h2>RONDA NECESARIA</h2><p class="gsc-live-note">INICIA O RECUPERA UNA RONDA PARA CREAR EL ENLACE.</p></div><section class="gsc-live-section" id="liveActivate"><h2>AUTORIZAR ESTA RONDA</h2><div class="gsc-live-choice"><label><input type="radio" name="liveScope" value="group" checked> GRUPO LIVE</label><label><input type="radio" name="liveScope" value="player"> JUGADOR LIVE</label></div><select id="livePlayerSelect" class="hidden" aria-label="Jugador que se compartirá"></select><div class="gsc-live-consents" id="liveConsentPlayers"></div><label class="gsc-live-note">DURACIÓN DEL ENLACE<select id="liveDuration"><option value="12">12 HORAS</option><option value="24" selected>24 HORAS</option><option value="48">48 HORAS</option><option value="72">72 HORAS</option></select></label><button class="primary" id="liveActivateButton" type="button">ACTIVAR ENLACE PRIVADO</button></section><section class="gsc-live-section hidden" id="liveActive"><h2>RONDA EN VIVO</h2><p class="gsc-live-note">COMPARTIR LIVE · MUNDIAL · WHATSAPP, MENSAJES, CORREO, AIRDROP, X O CUALQUIER APP.</p><input id="liveShareLink" type="url" readonly aria-label="Enlace privado de la ronda"><div id="liveExpires" class="gsc-live-note"></div><div class="gsc-live-actions"><button class="primary" id="liveShareButton" type="button">COMPARTIR LIVE</button><button id="liveCopyButton" type="button">COPIAR</button><button id="liveOpenButton" type="button">VER EN OTRA VENTANA</button><button id="liveRevokeButton" type="button">REVOCAR</button></div></section><section class="gsc-live-section"><h2>TORNEO LIVE · GRUPOS DINÁMICOS</h2><p class="gsc-live-note">VARIOS TELÉFONOS DEL MISMO GRUPO PUEDEN LLEVAR SU SCORE CARD. LA GENERAL COMPUTA UNA SOLA VEZ CADA JUGADOR Y HOYO.</p><input id="liveTournamentName" type="text" maxlength="120" placeholder="NOMBRE DEL TORNEO"><select id="liveTournamentDays"><option value="1">1 DÍA</option><option value="2" selected>2 DÍAS</option><option value="4">4 DÍAS</option><option value="8">8 DÍAS</option></select><label class="gsc-live-note"><input id="liveTournamentConsent" type="checkbox"> TENGO AUTORIZACIÓN PARA CREAR Y COMPARTIR ESTE TORNEO</label><button id="liveCreateTournament" class="primary" type="button">CREAR TORNEO LIVE</button><div id="liveTournamentOwned" class="hidden"><span class="gsc-live-code" id="liveTournamentCode">—</span><input id="liveTournamentLink" type="url" readonly><div class="gsc-live-actions"><button class="primary" id="liveShareTournament" type="button">COMPARTIR LIVE</button><button id="liveCopyTournament" type="button">COPIAR ENLACE</button><button id="liveOpenTournament" type="button">ABRIR GENERAL</button><button id="liveRevokeTournament" type="button">REVOCAR TORNEO</button></div></div><hr style="border-color:#333;margin:14px 0"><input id="liveGroupLabel" type="text" maxlength="120" placeholder="NOMBRE O NÚMERO DEL GRUPO · OBLIGATORIO"><input id="liveJoinCode" type="text" maxlength="10" placeholder="CÓDIGO DEL TORNEO"><div class="gsc-live-actions"><button id="liveJoinTournament" type="button">CONECTAR MI SCORE CARD AL TORNEO</button><button id="liveLeaveTournament" type="button">SALIR DEL TORNEO</button></div><div class="gsc-live-note" id="liveJoinState"></div></section><section class="gsc-live-section"><h2>SEGUIR JUGADOR / GRUPO CON ENLACE</h2><p class="gsc-live-note">NORMALMENTE BUSCAS A LA PERSONA EN EL MONITOR DEL TORNEO. PEGA UN ENLACE SÓLO SI NO APARECE AHÍ; SE AGREGARÁ A TU SEGUIMIENTO SIN TOCAR TU TARJETA.</p><input id="liveFollowLink" type="url" placeholder="PEGA AQUÍ EL ENLACE LIVE"><button id="liveFollowOpen" type="button">ABRIR SEGUIMIENTO</button></section></section>`;root.document.body.appendChild(overlay);
    const tournamentMode=root.document.createElement("select");tournamentMode.id="liveTournamentMode";tournamentMode.setAttribute("aria-label","Modalidad del torneo");tournamentMode.innerHTML='<option value="general">MEDAL PLAY NORMAL</option><option value="match_play">MATCH PLAY</option><option value="four_ball">FOUR BALL</option><option value="stableford">STABLEFORD</option><option value="universales">UNIVERSALES</option>';overlay.querySelector("#liveTournamentDays")?.before(tournamentMode);const activeMode=currentSnapshot()?.mode;if(activeMode)tournamentMode.value=activeMode;
    const panel=overlay.querySelector(".gsc-live-panel"),sections=[...panel.querySelectorAll(":scope > .gsc-live-section")],viewer=sections.shift();
    const intro=panel.querySelector(":scope > .gsc-live-note");if(intro)intro.remove();
    viewer.id="liveViewerSection";viewer.classList.add("gsc-live-viewer");viewer.querySelector("h2").textContent="MONITOR DEL TORNEO EN VIVO";viewer.querySelector("p").textContent="VER RESULTADOS, BUSCAR JUGADORES O FILTRAR POR CATEGORÍA.";$("liveOpenHub").textContent="ABRIR MONITOR";
    const toggle=root.document.createElement("button");toggle.id="liveOrganizerToggle";toggle.className="gsc-live-organizer-toggle";toggle.type="button";toggle.setAttribute("aria-expanded","false");toggle.textContent="ORGANIZAR TORNEO";
    const organizer=root.document.createElement("div");organizer.id="liveOrganizerPanel";organizer.className="gsc-live-organizer-panel hidden";sections.forEach(section=>{if(["liveNoRound","liveActivate","liveActive"].includes(section.id))panel.appendChild(section);else organizer.appendChild(section)});panel.append(toggle,organizer);
    if(root.GSC_GUEST_ACCESS){toggle.remove();organizer.remove()}
  }
  function bind(){
    const on=(id,handler)=>{const element=$(id);if(element)element.onclick=handler};
    on("gscLiveLaunch",()=>{if(currentSnapshot())return quickShareGroup();foregroundStatus=false;renderConsent();renderActive();root.document.body.classList.add("gsc-live-open");$("gscLiveOverlay").classList.add("visible");$("gscLiveOverlay").setAttribute("aria-hidden","false")});on("closeGscLive",()=>{root.document.body.classList.remove("gsc-live-open");$("gscLiveOverlay").classList.remove("visible");$("gscLiveOverlay").setAttribute("aria-hidden","true")});
    document.querySelectorAll('input[name="liveScope"]').forEach(input=>input.onchange=renderConsent);const playerSelect=$("livePlayerSelect");if(playerSelect)playerSelect.onchange=renderConsent;on("liveOpenHub",()=>openHub());on("liveActivateButton",activateStream);on("liveShareButton",shareStream);on("liveCopyButton",()=>copyValue("liveShareLink"));on("liveOpenButton",()=>openValue("liveShareLink"));on("liveRevokeButton",revokeStream);on("liveCreateTournament",createTournament);on("liveShareTournament",shareTournament);on("liveCopyTournament",()=>copyValue("liveTournamentLink"));on("liveOpenTournament",()=>openHub("general",liveState().tournamentOwned?.viewerToken));on("liveRevokeTournament",revokeTournament);on("liveJoinTournament",joinTournament);on("liveLeaveTournament",leaveTournament);on("liveFollowOpen",openFollow);
    const retryPendingRoundConnection=()=>{const state=liveState();if(state.stream?.pendingSnapshot)publishLatest();const round=adapter?.getRound?.();if(round?.configured)void connectPendingRoundTournament(round)};
    root.addEventListener("online",retryPendingRoundConnection);root.addEventListener("focus",retryPendingRoundConnection);root.addEventListener("pageshow",retryPendingRoundConnection);root.document.addEventListener("visibilitychange",()=>{if(!root.document.hidden)retryPendingRoundConnection()});
  }
  async function recoverAuditedHolePositions(round){
    if(!round?.configured||!root.GSCPersonalEvents||!adapter?.applyScoreRepairs)return;
    let selection;try{selection=JSON.parse(root.localStorage.getItem('gsc-tournament-connect-selection-v1')||'null')}catch{return}
    if(!selection?.personal||selection.roundId!==round.id)return;
    const result=await root.GSCPersonalEvents.request('read',{eventId:selection.id,eventKind:selection.eventKind||'tournament'});
    if(result.ok)adapter.applyScoreRepairs(result.scoreRepairs||[]);
  }
  function mount(options){if(mounted||!root?.document)return false;adapter=options||{};inject();bind();const home=$("tournamentLiveHome");if(home)home.onclick=()=>openHub();const organizerToggle=$("liveOrganizerToggle");if(organizerToggle)organizerToggle.onclick=()=>{const panel=$("liveOrganizerPanel");if(!panel)return;const open=panel.classList.contains("hidden");panel.classList.toggle("hidden",!open);organizerToggle.setAttribute("aria-expanded",String(open));organizerToggle.textContent=open?"CERRAR ORGANIZACIÓN":"ORGANIZAR TORNEO"};mounted=true;renderConsent();renderActive();const round=adapter?.getRound?.();if(round?.configured){void recoverAuditedHolePositions(round);if(liveState().privateRound?.roundId!==round.id)void connectPendingRoundTournament(round);void persistPrivateSnapshot(currentSnapshot(round));root.GSCPrivateRounds?.syncPending(round)}return true}
  async function createTournamentDirect(name,mode="general"){
    name=text(name,120);if(!name)return{ok:false,code:"LIVE_TOURNAMENT_NAME_REQUIRED"};
    mode=["general","match_play","four_ball","stableford","universales"].includes(mode)?mode:"general";
    const result=await request("create_tournament",{name,mode,durationDays:2,consent:{confirmed:true,confirmedAt:new Date().toISOString(),authority:"scorekeeper_create_tournament"}});
    if(!result.ok)return result;
    const state=liveState();state.tournamentOwned={tournamentId:result.tournamentId,name,mode:result.mode,organizerSecret:result.organizerSecret,viewerToken:result.viewerToken,joinCode:result.joinCode,expiresAt:result.expiresAt};saveState(state);renderActive();
    return{...result,name};
  }
  async function connectTournamentById(tournamentId,groupLabel="",joinCode=""){
    const snapshot=currentSnapshot();if(!snapshot)return{ok:false,code:"LIVE_ROUND_REQUIRED"};
    let state=liveState(),stream=state.stream;
    if(!(stream?.publisherSecret&&stream.roundId===snapshot.roundId&&stream.scope==="group"&&!expired(stream))){
      const selectedPlayerIds=snapshot.players.map(player=>player.id),consent={confirmed:true,playerIds:selectedPlayerIds,policyVersion:POLICY_VERSION,confirmedAt:new Date().toISOString(),authority:"scorekeeper_tournament_connect"};
      const created=await request("create_stream",{scope:"group",selectedPlayerIds,consent,durationHours:24,groupLabel:groupLabel||snapshot.groupLabel,snapshot});
      if(!created.ok)return created;
      state=liveState();state.stream={roundId:snapshot.roundId,scope:"group",streamId:created.streamId,publisherSecret:created.publisherSecret,viewerToken:created.viewerToken,revision:Number(created.revision)||0,expiresAt:created.expiresAt,groupLabel:groupLabel||snapshot.groupLabel,pendingSnapshot:null,tournamentId:null};saveState(state);stream=state.stream;
    }
    // Older LIVE backends support joining by tournament code but not by ID.
    // The round-creation flow owns the code, so use that compatible route when needed.
    const result=await joinTournamentWithFallback(tournamentId,groupLabel||snapshot.groupLabel,joinCode,stream.publisherSecret);
    if(result.ok){state=liveState();if(state.stream){state.stream.tournamentId=result.tournamentId;state.stream.groupLabel=result.groupLabel||groupLabel||snapshot.groupLabel;saveState(state)}renderActive()}
    return result;
  }
  async function connectPrivateRound(privateRoundId,joinCode,roundValue=null){
    const base=currentSnapshot(roundValue);if(!base)return{ok:false,code:"LIVE_ROUND_REQUIRED"};const snapshot={...base,tournament:null};
    let state=liveState(),stream=state.privateStream;
    if(!(stream?.privateRound&&stream.publisherSecret&&stream.roundId===snapshot.roundId)){
      const ids=snapshot.players.map(player=>player.id),created=await request("create_private_stream",{scope:"group",selectedPlayerIds:ids,consent:{confirmed:true,playerIds:ids,policyVersion:POLICY_VERSION,confirmedAt:new Date().toISOString()},durationHours:24,groupLabel:snapshot.groupLabel,snapshot});
      if(!created.ok)return created;
      stream={privateRound:true,roundId:snapshot.roundId,scope:"group",streamId:created.streamId,publisherSecret:created.publisherSecret,viewerToken:created.viewerToken,revision:Number(created.revision)||0,expiresAt:created.expiresAt,groupLabel:snapshot.groupLabel};
    }
    const result=await request("join_private_round",{privateRoundId,joinCode:text(joinCode,20).toUpperCase(),groupLabel:snapshot.groupLabel},stream.publisherSecret);
    if(!result.ok)return result;
    state=liveState();state.privateStream={...stream,tournamentId:result.tournamentId};state.privateRound={id:privateRoundId,name:result.name,viewerToken:result.viewerToken,roundId:snapshot.roundId};saveState(state);
    return result;
  }
  async function connectPersonalEvent(event,roundValue=null){
    const result=await root.GSCPersonalEvents.request('read',{eventId:event.id||event.eventId,eventKind:event.eventKind||'tournament'});if(!result.ok)return result;
    const snapshot=currentSnapshot(roundValue),member=result.membership;if(!snapshot)return{ok:false,code:'LIVE_ROUND_REQUIRED'};
    const privateEvent=(event.eventKind||'tournament')==='private',slot=privateEvent?'privateStream':'stream',state=liveState();let stream=state[slot];
    if(!stream?.publisherSecret||stream.roundId!==snapshot.roundId||(stream.tournamentId&&stream.tournamentId!==(event.id||event.eventId))||new Date(stream.expiresAt)<=new Date()){const ids=member.players.map(p=>p.id),created=await request(privateEvent?'create_private_stream':'create_stream',{scope:ids.length===1?'player':'group',selectedPlayerIds:ids,consent:{confirmed:true,playerIds:ids},groupLabel:member.groupLabel,snapshot});if(!created.ok)return created;stream={roundId:snapshot.roundId,scope:ids.length===1?'player':'group',streamId:created.streamId,publisherSecret:created.publisherSecret,viewerToken:created.viewerToken,revision:Number(created.revision)||0,expiresAt:created.expiresAt,groupLabel:member.groupLabel,privateRound:privateEvent};state[slot]=stream;saveState(state)}
    const joined=await request(privateEvent?'join_private_round_by_id':'join_tournament_by_id',{tournamentId:event.id||event.eventId,groupLabel:member.groupLabel},stream.publisherSecret);
    if(joined.ok){stream.tournamentId=joined.tournamentId;state[slot]=stream;if(privateEvent){state.privateRound={id:joined.tournamentId,roundId:snapshot.roundId};saveState(state);await publishPrivateLatest()}else saveState(state);renderActive()}return joined;
  }
  let privatePublishTimer=null,privatePublishing=false,privatePublishCompletion=null,finishPrivatePublish=null;
  async function persistPrivateSnapshot(snapshot){
    if(!snapshot)return;const state=liveState();if(!state.privateStream?.publisherSecret||state.privateStream.roundId!==snapshot.roundId)return;
    state.privateStream.pendingSnapshot={...snapshot,tournament:null};state.privateStream.pendingMutationId=mutationId();saveState(state);clearTimeout(privatePublishTimer);privatePublishTimer=setTimeout(publishPrivateLatest,350);
  }
  async function publishPrivateLatest(){
    if(privatePublishing)return false;const state=liveState(),stream=state.privateStream;if(!stream?.pendingSnapshot)return false;privatePublishing=true;privatePublishCompletion=new Promise(resolve=>{finishPrivatePublish=resolve});
    let result=await request("publish_private_round",{clientMutationId:stream.pendingMutationId,expectedRevision:Number(stream.revision)||0,snapshot:stream.pendingSnapshot},stream.publisherSecret);
    if(result.status===409){const read=await request("read_private_round",{kind:"stream",viewerToken:stream.viewerToken});if(read.ok)result=await request("publish_private_round",{clientMutationId:stream.pendingMutationId,expectedRevision:Number(read.stream.revision)||0,snapshot:stream.pendingSnapshot},stream.publisherSecret)}
    const latest=liveState();if(latest.privateStream?.streamId===stream.streamId){if(result.ok){latest.privateStream.revision=Number(result.revision)||0;if(latest.privateStream.pendingMutationId===stream.pendingMutationId){latest.privateStream.pendingSnapshot=null;latest.privateStream.pendingMutationId=null}}saveState(latest)}
    privatePublishing=false;finishPrivatePublish?.();privatePublishCompletion=null;finishPrivatePublish=null;if(result.ok&&liveState().privateStream?.pendingSnapshot)void publishPrivateLatest();return result.ok;
  }
  async function disconnectPrivateRound(roundValue,alreadyDetached=false){
    let state=liveState();const stream=state.privateStream;
    if(stream?.roundId===roundValue?.id&&stream.publisherSecret&&!alreadyDetached){const result=await request('leave_private_round',{},stream.publisherSecret);if(!result.ok)return result}
    clearTimeout(privatePublishTimer);privatePublishTimer=null;clearTournamentConnectRetry();
    state=liveState();if(state.privateStream?.roundId===roundValue?.id)delete state.privateStream;if(state.privateRound?.roundId===roundValue?.id)delete state.privateRound;saveState(state);renderActive();return{ok:true,left:true};
  }
  async function disconnectTournament(){
    const state=liveState(),stream=state.stream;if(!stream?.publisherSecret)return{ok:true,left:false};
    const result=await request("leave_tournament",{},stream.publisherSecret);
    if(result.ok&&state.stream){state.stream.tournamentId=null;saveState(state);renderActive()}return result;
  }
  async function joinTournamentWithFallback(tournamentId,groupLabel,joinCode,publisherSecret){
    const label=groupLabel||currentSnapshot()?.groupLabel||"GRUPO";
    let result=await request("join_tournament_by_id",{tournamentId,groupLabel:label},publisherSecret);
    if(!result.ok&&joinCode&&([404,405].includes(Number(result.status))||["LIVE_ACTION_UNSUPPORTED","HTTP_404","HTTP_405"].includes(String(result.code||""))))
      result=await request("join_tournament",{joinCode:text(joinCode,20).toUpperCase(),groupLabel:label},publisherSecret);
    return result;
  }
  root.addEventListener?.("online",()=>{void publishPrivateLatest()});
  return{STORAGE_KEY,POLICY_VERSION,buildLiveSnapshot,playerTotals,holeEntry,publicAppOrigin,viewerUrl,hubUrl,request,mount,onRoundPersisted,prepareTournamentScores,publishLatest,quickShareGroup,connectPrivateRound,connectPersonalEvent,publishPrivateLatest,createTournamentDirect,connectTournamentById,joinTournamentWithFallback,disconnectTournament,disconnectPrivateRound};
});
