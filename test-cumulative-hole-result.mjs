import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const cardArtifacts = require('./card-artifacts.js');
for (const repo of ['current']) {
  const source = fs.readFileSync(`index-grupal.html`, 'utf8');
  const cell = source.match(/ const scoreCell=.*$/m)[0].trim();
  const totals = source.match(/function totals\(p,holes\)\{[\s\S]*?\n\}/)[0];
  const player = { holes: {} };
  const context = {
    p: player, JR910_PREVIEW: false, ALL: Array.from({ length: 18 }, (_, i) => i + 1),
    derivedScoreForHole: (p, h) => p.holes[h],
    isOmittedScore: s => s?.status === 'x',
    resultClass: n => n < 0 ? 'under' : n > 0 ? 'over' : 'even',
    vr: n => n === 0 ? 'E' : n > 0 ? `+${n}` : String(n),
    escapeHtml: String, grossMarkHtml: s => String(s.gross)
  };
  vm.createContext(context);
  vm.runInContext(`${totals}\n${cell}\nthis.cell = scoreCell`, context);
  const add = (h, net) => { player.holes[h] = { gross: net, net, par: 4 }; };
  add(1, 5); add(2, 3); add(3, 3);
  assert.equal(context.cell(1, 'diff'), '<td class="over">+1</td>');
  assert.equal(context.cell(2, 'diff'), '<td class="even">EVEN</td>');
  context.JR910_PREVIEW = true;
  assert.equal(context.cell(2, 'diff'), '<td class="even">—</td>');
  context.JR910_PREVIEW = false;
  assert.equal(context.cell(3, 'diff'), '<td class="under">-1</td>');
  assert.equal(context.cell(4, 'diff'), '<td class=""></td>');
  add(9, 5); add(10, 5);
  assert.equal(context.cell(9, 'diff'), '<td class="even">EVEN</td>');
  context.JR910_PREVIEW = true;
  assert.equal(context.cell(9, 'diff'), '<td class="even">—</td>');
  context.JR910_PREVIEW = false;
  assert.equal(context.cell(10, 'diff'), '<td class="over">+1</td>');
  player.holes[2].net = 5;
  assert.equal(context.cell(10, 'diff'), '<td class="over">+3</td>');
  player.holes[2].status = 'x';
  assert.match(context.cell(2, 'diff'), />X<\/td>/);
  assert.equal(context.cell(10, 'diff'), '<td class="over">+2</td>');
  for (const [name, color] of [['under', 'var(--lime)'], ['over', 'var(--red)'], ['even', '#fff']]) {
    assert.ok(source.includes(`.${name}{color:${color}!important`));
  }
  const golfPlayers=[{id:"p1",name:"Mateo Castillo",tee:"Plateado",tournamentCategory:"jr_9_10",handicap:0,holes:{}}];
  const addScore=(hole,gross,par=4)=>{golfPlayers[0].holes[hole]={hole,gross,par,net:gross,strokes:0};};
  addScore(1,5);addScore(2,3);addScore(3,3);
  const baseSnapshot={status:"officially_closed",sha256:"test",version:1,mode:"general",course:"San Isidro",playedAt:"2026-12-02T12:00:00Z",players:golfPlayers,holesPlayed:Array.from({length:18},(_,i)=>i+1)};
  const previewCard=cardArtifacts.build({...baseSnapshot,jr910Preview:true});
  assert.ok(previewCard.global.html.includes("<th>SCORE</th>"));
  assert.ok(previewCard.global.html.includes("+/- ACUMULADO"));
  assert.ok(previewCard.global.html.includes(">—</td>"));
  assert.ok(previewCard.global.html.includes("+/- ACUMULADO"));
  assert.ok(previewCard.global.html.includes(">-1</td>"));
  assert.ok(!["<th>NETO</th>","<th>HDCP</th>","<th>HCP</th>","G/N","EVEN"].some(value=>previewCard.global.html.includes(value)));
  assert.ok(!["<th>NETO</th>","<th>HDCP</th>","<th>HCP</th>","G/N","EVEN"].some(value=>previewCard.global.html.includes(value)));
  const standardCard=cardArtifacts.build(baseSnapshot);
  assert.ok(standardCard.global.html.includes("<th>NETO</th>"));
  console.log(`${repo} PASS preview cumulative card without net/handicap, dash for even, unchanged standard card`);
}
