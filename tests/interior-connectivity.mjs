// Tests the actual holdBlocked rule with the same generated collision solids.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);
const js=fs.readFileSync(new URL('game.js',root),'utf8');
const data=fs.readFileSync(new URL('interior-layout.js',root),'utf8');
const interiorSolids=JSON.parse(data.match(/export const solids=(.*?);/)[1]);
const code=js.slice(js.indexOf('const inRange='),js.indexOf('function routeLabel('));
const blocked=new Function('interiorSolids',code+'return holdBlocked;')(interiorSolids);
const free=([x,y,z])=>!blocked({x,y,z});
const entries=[[0,1.4,-6.1],[0,6.12,7.5],[0,1.4,28.9],[15,1.4,-3.4],[15,5.9,12.6]];
const goals=[[0,1.6,13],[1.75,.51,-4.21],[-2.74,1.2,5.0]];
for(const p of [...entries,...goals]) assert.ok(free(p),'Unobstructed entry/discovery '+p);
const grid=p=>p.map(x=>Math.round(x*2));const real=p=>p.map(x=>x/2);
function reachable(start,targets){
 const wanted=new Set(targets.map(p=>grid(p).join(','))),todo=[grid(start)],seen=new Set([todo[0].join(',')]);let hits=0;
 for(let at=0;at<todo.length;at++){
  const p=todo[at];if(wanted.delete(p.join(',')))hits++;
  for(let axis=0;axis<3;axis++)for(let d of [-1,1]){
   const n=[...p];n[axis]+=d;const key=n.join(',');if(seen.has(key))continue;seen.add(key);if(free(real(n)))todo.push(n);
  }
 }
 return {hits,wanted:[...wanted],count:todo.length,visited:todo};
}
const aft=reachable([0,1.5,-6],[[0,1.5,13],[0,1.5,29],[0,6,29],[0,6,7.5],[15,1.5,5]]);
assert.equal(aft.hits,4);assert.deepEqual(aft.wanted,[grid([15,1.5,5]).join(',')]);
const fwd=reachable([15,1.5,-3.5],[[15,1.5,5],[15,1.5,12.5],[15,6,12.5],[0,1.5,13]]);
assert.equal(fwd.hits,3);assert.deepEqual(fwd.wanted,[grid([0,1.5,13]).join(',')]);
assert.ok(blocked({x:0,y:4.22,z:19.5}),'solid deck between playable levels');
assert.ok(!blocked({x:0,y:4.22,z:29}),'open shaft between playable levels');
assert.ok(blocked({x:8,y:1.5,z:6}),'no invented connecting tunnel');
console.log('PASS: aft lower/upper circuit, forward cabin/cylinder circuit, isolated air chamber routing unchanged. Grid:',aft.count,fwd.count,'reachable samples');
