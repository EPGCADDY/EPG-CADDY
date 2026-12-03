import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html=fs.readFileSync('index-grupal.html','utf8');
const liveView=fs.readFileSync('live-view.js','utf8');
const scoresUi=fs.readFileSync('scores-ui.js','utf8');
const liveHtml=fs.readFileSync('live.html','utf8');
assert.doesNotMatch(html,/\+\/-\s*ACUM(?:\.|ULADO)?/i,'la fila de resultado acumulado debe rotularse sólo +/-');
assert.doesNotMatch(liveView,/\+\/-\s*ACUM(?:\.|ULADO)?/i,'Live debe rotularse sólo +/-');
assert.doesNotMatch(scoresUi,/\+\/-\s*ACUM(?:\.|ULADO)?/i,'score table debe rotularse sólo +/-');
assert.match(html,/\.scorecard \.concept\{[^}]*text-align:center/,'las etiquetas SCORES, YDS, HDCP, GROSS, NETO y +/- deben quedar centradas');
assert.match(html,/\.scorecard th,\.scorecard td\{[^}]*text-align:center/,'las cifras de score deben quedar centradas');
assert.match(liveHtml,/\.score-live th:first-child,\.score-live td:first-child\{[^}]*text-align:center/,'las etiquetas de fila Live, incluido HDCP, deben quedar centradas');
const versusStart=html.indexOf('function versusParSpeech(diff){');
const versusEnd=html.indexOf('\nfunction segmentSpeech(title,holes){',versusStart);
assert(versusStart>=0&&versusEnd>versusStart,'No se encontró formateador relativo al par');
const versusContext={};vm.createContext(versusContext);vm.runInContext(html.slice(versusStart,versusEnd),versusContext);
assert.equal(versusContext.versusParSpeech(0),'EVEN','el audio debe anunciar EVEN al quedar par');
assert.equal(versusContext.versusParSpeech(1),'1 sobre par','se conserva la locución arriba del par');
assert.equal(versusContext.versusParSpeech(-1),'1 bajo par','se conserva la locución bajo par');
const start=html.indexOf('function playerRecordedTimeline(player){');
const end=html.indexOf('window.GSCPlayerNameAudio=',start);
assert(start>=0&&end>start,'No se encontró motor de audio por jugador');
const helperStart=html.indexOf('function audioPlayerUsesHandicap(player){');
const helperEnd=html.indexOf('\nfunction cumulativeAllPlayersSpeech(){',helperStart);
assert(helperStart>=0&&helperEnd>helperStart,'No se encontró regla de audio por hándicap');
const code=html.slice(helperStart,helperEnd)+'\n'+html.slice(start,end);

const FRONT=[1,2,3,4,5,6,7,8,9],BACK=[10,11,12,13,14,15,16,17,18],ALL=[...FRONT,...BACK];
const HOLE_SPEECH_NAMES={1:'uno',2:'dos',3:'tres',4:'cuatro',5:'cinco',6:'seis',7:'siete',8:'ocho',9:'nueve',10:'diez',11:'once',12:'doce',13:'trece',14:'catorce',15:'quince',16:'dieciséis',17:'diecisiete',18:'dieciocho'};

function roundFrom(startHole,endHole,handicap=0,category=null){
  const order=startHole===1?[...FRONT,...BACK]:[...BACK,...FRONT],holes={};let tick=1;
  for(const h of order){holes[h]={gross:4,net:4,par:4,updatedAt:new Date(tick++*1000).toISOString()};if(h===endHole)break;}
  return {configured:true,mode:'general',players:[{id:'p1',name:'JAIME',handicap,tournamentCategory:category,holes},{id:'p2',name:'RODRIGO',handicap:0,holes:structuredClone(holes)},{id:'p3',name:'FRANCISCO',handicap:0,holes:structuredClone(holes)},{id:'p4',name:'RICARDO',handicap:0,holes:structuredClone(holes)}]};
}
function run(mode,startHole,endHole,handicap=0,category=null){
  const round=roundFrom(startHole,endHole,handicap,category);round.mode=mode;
  const ctx={round,FRONT,BACK,ALL,HOLE_SPEECH_NAMES,isOmittedScore:()=>false,isJuniorPlayer:player=>['jr_7_8','jr_9_10','jr_12_13','jr_15_18'].includes(player?.tournamentCategory),
    isUniversalesRound:()=>mode==='universales',isStablefordRound:()=>mode==='stableford',isFourBallRound:()=>mode==='four_ball',
    universalesSegment:holes=>({pointsById:{p1:holes.length*3}}),
    stablefordTotals:(player,holes)=>({points:holes.length*2,count:holes.length}),
    window:{GSCFourBall:{teamIndexForPlayer:index=>Math.floor(index/2)}},
    totals:(player,holes)=>({count:holes.length,gross:holes.length*4,net:holes.length*4-(Number(player.handicap)||0),par:holes.length*4}),
    versusParSpeech:()=> 'even',parSpeech:n=>n===0?'par':`${Math.abs(n)} ${n>0?'sobre par':'bajo par'}`};
  vm.createContext(ctx);vm.runInContext(code,ctx);
  return ctx.requestedPlayerResultSpeech(round.players[0]);
}

for(const handicap of [0,8,-3]){
  const speech=run('general',1,5,handicap);
  assert.match(speech,/Gross 20/, 'la categoría general debe anunciar gross');
  if(handicap===0){assert.doesNotMatch(speech,/Neto|más\/menos al par/i,'scratch debe anunciar solo Gross');}
  else{assert.match(speech,/Neto /,'todo hándicap distinto de cero, también negativo, debe anunciar Neto');assert.match(speech,/más\/menos al par /i,'todo hándicap debe anunciar más/menos al par');}
}

for(const category of ['jr_7_8','jr_9_10','jr_12_13','jr_15_18']){
  const speech=run('general',1,5,0,category);
  assert.match(speech,/Scores 20/,'las cuatro categorías JR deben anunciar SCORES');
  assert.match(speech,/más\/menos al par /i,'JR debe conservar el resultado acumulado al par');
  assert.doesNotMatch(speech,/Gross|Neto|HCP|handicap/i,'JR no debe anunciar Gross, Neto ni handicap');
}

for(const mode of ['universales','stableford']){
  let speech=run(mode,1,5);
  assert.match(speech,/Puntos /i,mode+' debe anunciar puntos');
  assert.doesNotMatch(speech,/Gros|Neto/i,mode+' NO debe anunciar scores');

  speech=run(mode,1,13);
  assert.match(speech,/Acumulado total\. Puntos /i,mode+' debe dar segundo nivel acumulado en puntos');
  assert.doesNotMatch(speech,/Gros|Neto/i,mode+' acumulado NO debe anunciar scores');

  speech=run(mode,10,4);
  assert.match(speech,/Acumulado total\. Puntos /i,mode+' debe acumular correctamente si inicia por hoyo 10');
  assert.doesNotMatch(speech,/Gros|Neto/i,mode+' desde hoyo 10 NO debe anunciar scores');
}

console.log('PASS audio: scratch sólo Gross; hándicaps +/− Gross y Neto con más/menos al par; JR 7/8, 9/10, 12/13 y 15/18 sólo Scores con resultado al par; UNIVERSALES/STABLEFORD conservan PUNTOS');
