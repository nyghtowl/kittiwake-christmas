import assert from 'node:assert/strict';
import fs from 'node:fs';
const code=fs.readFileSync(new URL('../marine-schedule.js',import.meta.url),'utf8');
const {createMarineSchedule,WHALE_CHANCE,DOLPHIN_CHANCE}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
let state=1234567;const rng=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
let whales=0,turtles=0,passes=0,dolphins=0,nurse=0,reef=0;
for(let i=0;i<100000;i++){
 const e=createMarineSchedule(rng);const n=k=>e.filter(x=>x.kind===k).length;
 assert.equal(n('ray-greeting'),3);assert.equal(n('pelagic'),3);assert.ok(n('turtle')<=2);assert.ok(n('whale')<=1);
 assert.ok(e.every(v=>v.at>=0&&v.at+v.span<600&&v.started===null&&!v.done));
 assert.ok(n('dolphin')<=1&&n('nurse')<=1&&n('reef')<=1); dolphins+=n('dolphin');nurse+=n('nurse');reef+=n('reef');whales+=n('whale');turtles+=n('turtle');passes+=n('pelagic');
}
assert.equal(WHALE_CHANCE,.005);assert.equal(DOLPHIN_CHANCE,.045);assert.ok(dolphins>4200&&dolphins<4800);assert.ok(nurse>42000&&nurse<44000);assert.ok(reef>21000&&reef<23000);assert.ok(whales>=390&&whales<=610);
console.log('PASS: 100,000 seeded dive schedules. Whale ' +(whales/1000).toFixed(3)+'%; mean turtle windows '+(turtles/100000).toFixed(2)+'; 3 pelagic windows.');

console.log('Dolphin pod '+(dolphins/1000).toFixed(3)+'%; nurse shark '+(nurse/1000).toFixed(3)+'%; reef shark '+(reef/1000).toFixed(3)+'% (fictional game schedules).');

for(let i=0;i<10000;i++){const e=createMarineSchedule(rng,1200);assert.equal(e.filter(x=>x.kind==='ray-greeting').length,6);assert.equal(e.filter(x=>x.kind==='pelagic').length,6);assert.ok(e.every(v=>v.at+v.span<1200));assert.ok(e.filter(x=>x.kind==='whale').length<=1&&e.filter(x=>x.kind==='dolphin').length<=1);}
console.log('PASS: longer exploration schedule bounds and common passes.');
