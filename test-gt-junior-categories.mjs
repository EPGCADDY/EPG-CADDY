import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import artifacts from './card-artifacts.js';
import scoresUI from './scores-ui.js';
import liveControl from './live-control.js';
import hub from './live-hub.js';
import './match-play.js';
import './four-ball.js';
const html=fs.readFileSync('index-grupal.html','utf8');
for(const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))if(match[1].trim())new vm.Script(match[1]);
const categoryCode=html.slice(html.indexOf('const TOURNAMENT_CATEGORIES='),html.indexOf('function readPlayerDirectory()'));
const ctx={TEES:{Blanco:{label:'BLANCAS'},Plateado:{label:'PLATEADAS'},'JR 9/10':{label:'JR 9/10'}},ACTIVE_COURSE_KEY:'san_isidro',normalizeWhatsAppCountryCode:x=>x||'502',normalizePlayerCode:x=>x||'',canonicalPlayerName:x=>x,normalizeWhatsApp:x=>x||''};vm.createContext(ctx);vm.runInContext(categoryCode+'\nthis.categories=TOURNAMENT_PRELOAD_CATEGORIES;',ctx);
const juniors=['jr_7_8','jr_9_10','jr_12_13','jr_15_18'];assert.deepEqual(Object.keys(ctx.categories).slice(0,4),juniors);assert.deepEqual(Object.keys(ctx.categories).slice(4),['championship','a','b','c','d','senior','super_senior','female']);
for(const category of juniors){assert.equal(ctx.normalizePlayer({name:category,tournamentCategory:category,tee:'Blanco',handicap:25},0).handicap,0);assert.equal(ctx.normalizeTournamentCategory(ctx.categories[category]),category)}
assert.equal(ctx.normalizePlayer({name:'ADULTO',tournamentCategory:'senior',tee:'Blanco',handicap:18},0).handicap,18);
assert.equal(ctx.defaultTeeForTournamentCategory('jr_9_10'),'JR 9/10');assert.equal(ctx.defaultTeeForTournamentCategory('jr_7_8'),'');
assert.equal(ctx.defaultTeeForTournamentCategory('jr_12_13'),'');assert.equal(ctx.defaultTeeForTournamentCategory('jr_15_18'),'');
const holes=Object.fromEntries(Array.from({length:18},(_,i)=>[i+1,{hole:i+1,par:4,gross:5,net:5,strokes:0,diff:1,updatedAt:new Date(i*1000).toISOString()}]));
const players=juniors.map((tournamentCategory,i)=>({id:'p'+i,name:'JUNIOR '+i,tournamentCategory,handicap:0,tee:'Plateado',holes}));
const snapshot={configured:true,status:'officially_closed',sha256:'a'.repeat(64),version:1,course:'San Isidro',playedAt:'2026-12-02',mode:'general',players};
const visible=html=>html.replace(/<style[\s\S]*?<\/style>/g,'').replace(/<[^>]*>/g,' ');
const cards=artifacts.build(snapshot);for(const item of cards.all){assert.doesNotMatch(visible(item.html),/gross|neto|hdcp|handicap|\bHCP\b/i);assert.match(visible(item.html),/SCORES/)}
for(const player of players){const grid=scoresUI.grid(player);assert.doesNotMatch(grid,/gross|neto|G\/N/i);assert.match(grid,/SCORES/);assert.equal(scoresUI.holeValues({...player,holes:Object.values(player.holes)})[0],'5')}
const speechCode=html.slice(html.indexOf('function playerRecordedTimeline(player){'),html.indexOf('window.GSCPlayerNameAudio='));
const FRONT=[1,2,3,4,5,6,7,8,9],BACK=[10,11,12,13,14,15,16,17,18];const sc={round:snapshot,FRONT,BACK,ALL:[...FRONT,...BACK],HOLE_SPEECH_NAMES:{18:'dieciocho'},isOmittedScore:()=>false,isUniversalesRound:()=>false,isStablefordRound:()=>false,totals:(p,hs)=>({count:hs.length,gross:hs.length*5,net:hs.length*5,par:hs.length*4}),versusParSpeech:n=>n+' sobre par'};vm.createContext(sc);vm.runInContext(speechCode,sc);for(const p of players){const speech=sc.requestedPlayerResultSpeech(p);assert.match(speech,/Scores/);assert.doesNotMatch(speech,/gros|neto/i)}
const live=liveControl.buildLiveSnapshot(snapshot);assert.deepEqual(live.players.map(p=>p.tournamentCategory),juniors);assert.deepEqual(live.players.map(p=>p.handicap),[0,0,0,0]);const streams=new Map([['g',{id:'g',snapshot:live}]]);for(const category of juniors)assert.equal(hub.categoryIndex(streams)[category].length,1);
const rawAdult=artifacts.build({...snapshot,players:[{...players[0],tournamentCategory:'senior',handicap:18}]});assert.match(visible(rawAdult.global.html),/GROSS/);assert.match(visible(rawAdult.global.html),/NETO/);
assert.doesNotMatch(html,/JR910_PREVIEW|Mateo Castillo/,'No temporary Mateo card or query-specific architecture is introduced');
console.log('PASS GT juniors: first four options; existing category order intact; HCP0; manual older junior tees; JR9/10 source mapping; no invented JR7/8; global/personal cards, Scores UI, audio, LIVE categories; adult rendering intact; no temporary-card code');

for(const mode of ['stableford','match_play','four_ball','universales']){const output=artifacts.build({...snapshot,mode,stablefordCategory:'jr_9_10'});for(const card of output.all)assert.doesNotMatch(visible(card.html),/gross|neto|hdcp|handicap|\bHCP\b/i,mode+' junior card');}
console.log('PASS junior shared cards in all existing modes contain no Gross/Neto/handicap labels');
