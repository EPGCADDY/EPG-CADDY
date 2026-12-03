import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const nodes=new Map();
const get=id=>{
  if(!nodes.has(id))nodes.set(id,{firstElementChild:{innerHTML:''},innerHTML:'',textContent:'',hidden:false,className:'',classList:{remove(){},add(){}},addEventListener(){}});
  return nodes.get(id);
};
const token='b'.repeat(44);
const players=[
  {id:'p1',name:'Chinito',handicap:8,holes:[{hole:1,gross:4,net:4,par:4,relativeToPar:0},{hole:2,gross:4,net:3,par:4,relativeToPar:-1},{hole:10,gross:5,net:4,par:5,relativeToPar:-1},{hole:11,gross:4,net:3,par:4,relativeToPar:-1}],totals:{holes:4,gross:17,net:14,relativeToPar:-3}},
  {id:'p2',name:'Roberto',handicap:0,holes:[{hole:1,gross:5,net:4,par:4,relativeToPar:0},{hole:2,gross:6,net:5,par:4,relativeToPar:1},{hole:10,gross:5,net:4,par:5,relativeToPar:-1},{hole:11,gross:5,net:5,par:4,relativeToPar:1}],totals:{holes:4,gross:21,net:18,relativeToPar:1}},
  {id:'p3',name:'Pablo',handicap:0,tournamentCategory:'jr_7_8',tee:'JR 7/8',holes:[{hole:1,gross:6,net:6,par:4,relativeToPar:2},{hole:2,gross:5,net:5,par:4,relativeToPar:1},{hole:10,gross:5,net:5,par:5,relativeToPar:0},{hole:11,gross:4,net:4,par:4,relativeToPar:0}],totals:{holes:4,gross:20,net:20,relativeToPar:3}}
];
const stream={id:'stream-group',groupLabel:'GRUPO CHINITO',snapshot:{mode:'general',status:'active',course:'EL PULTÉ',playedAt:'2026-10-09T11:00:00-06:00',courseHoles:[{hole:1,par:4},{hole:2,par:4},{hole:10,par:5},{hole:11,par:4}],players}};
const context={URL,URLSearchParams,console,Date,setTimeout(){return 1},clearTimeout(){},location:{hash:'#tournament='+token,href:'https://lab.example/live.html',origin:'https://lab.example'},document:{getElementById:get,addEventListener(){}},addEventListener(){},GSCScoresUI:{bindRows(){}},fetch:async()=>({ok:true,status:200,json:async()=>({ok:true,streams:[stream],tournament:{name:'LIVE 48H',revision:1},serverAt:'2026-10-09T17:00:00Z'})})};

vm.runInNewContext(fs.readFileSync('live-view.js','utf8'),context);
await new Promise(resolve=>setImmediate(resolve));
const rendered=get('liveViewerGroups').innerHTML;

assert.match(rendered,/RESULTADOS DEL GRUPO/,'Live shared card must include the group cumulative results block at the bottom');
assert.doesNotMatch(rendered,/RESULTADOS ACUMULADOS/,'Live shared card must keep accumulated results only in the group footer');
assert.match(rendered,/<th>NOMBRE<\/th><th>HOYO<\/th><th>1–9<\/th><th>10–18<\/th><th>1–18<\/th>/,'Group summary must show first nine, second nine and full round columns');
assert.match(rendered,/filled under">-2<\/td>/,'second-nine score must extend cumulative +/- from the first nine');
const chinitoCard=rendered.split('<section class="player-live">').map(section=>section.split('</section>')[0]).find(section=>section.includes('<strong>Chinito</strong>'));
const cumulativeRow=chinitoCard.match(/<tr><td>\+ \/ −<\/td>(.*?)<\/tr>/)?.[1]||'';
const cumulativeCells=[...cumulativeRow.matchAll(/<td(?: class="([^"]*)")?>(.*?)<\/td>/g)].map(match=>({className:match[1]||'',text:match[2]}));
assert.equal(cumulativeCells[1].text,'-1','second played hole must show cumulative +/-');
assert.equal(cumulativeCells[2].text,'','unplayed hole 3 must not repeat the previous cumulative result');
assert.equal(cumulativeCells[8].text,'','unplayed hole 9 must stay blank');
assert.equal(cumulativeCells[9].text,'-2','first played second-nine hole must include first-nine result');
assert.match(rendered,/filled under">-3<\/td>/,'cumulative +/- must continue through the full round');
assert.match(rendered,/CHINITO[\s\S]*<td>11<\/td>[\s\S]*GROSS 8[\s\S]*NETO 7[\s\S]*\+\/- -1[\s\S]*GROSS 9[\s\S]*NETO 7[\s\S]*\+\/- -2[\s\S]*GROSS 17[\s\S]*NETO 14[\s\S]*\+\/- -3/,'Handicap player must show correct first nine, second nine and full-round totals');
assert.match(rendered,/ROBERTO[\s\S]*GROSS 11[\s\S]*\+\/- \+1[\s\S]*GROSS 10[\s\S]*\+\/- E[\s\S]*GROSS 21[\s\S]*\+\/- \+1/,'Scratch player must show gross and +/- totals without Neto');
const scratchCard=rendered.split('<section class="player-live">').map(section=>section.split('</section>')[0]).find(section=>section.includes('<strong>Roberto</strong>'));
assert.ok(scratchCard,'Scratch player card must appear in Live');
assert.doesNotMatch(scratchCard,/<td>NETO<\/td>|<small>NETO<\/small>/,'Scratch Live card must omit the Neto row and Neto total');
assert.match(scratchCard,/<td>GROSS<\/td>[\s\S]*<small>GROSS<\/small>/,'Scratch Live card must retain Gross row and total');
const juniorCard=rendered.split('<section class="player-live">').map(section=>section.split('</section>')[0]).find(section=>section.includes('<strong>Pablo</strong>'));
assert.ok(juniorCard,'JR player must appear in Live card');
assert.match(juniorCard,/JR 7\/8[\s\S]*<td>SCORES<\/td>/,'JR Live card must identify category and use SCORES');
assert.doesNotMatch(juniorCard,/HCP|GROSS|NETO/,'JR Live card must not expose HCP, Gross or Neto labels');
assert.match(rendered,/SCORES 20[\s\S]*\+\/- \+3/,'JR group totals must show accumulated Scores and +/- across both nines');
const adminUi=fs.readFileSync('event-administration-ui.js','utf8');
assert.match(adminUi,/function guestGroupResultsTable\(snapshot\)/,'Organizer 48h Live card must render the same group results table');
assert.match(adminUi,/RESULTADOS DEL GRUPO/,'Organizer 48h Live card must include group totals');
assert.match(adminUi,/PRIMERA VUELTA · 1–9[\s\S]*SEGUNDA VUELTA · 10–18[\s\S]*TOTAL · 1–18/,'Organizer 48h card must use the same three cumulative round totals');
assert.match(adminUi,/function guestSegmentTotals/,'Organizer 48h card must calculate segments from score holes');

console.log('PASS R244: Live compartido muestra RESULTADOS DEL GRUPO acumulados por jugador al final de la tarjeta.');
