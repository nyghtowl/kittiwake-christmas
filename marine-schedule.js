// Encounter timing is a fictional game design, not wildlife sighting statistics.
export const WHALE_CHANCE=.005;
export const DOLPHIN_CHANCE=.045;
export function createMarineSchedule(random=Math.random){
 const between=(a,b)=>a+(b-a)*random();
 const e=[
  {kind:'ray-greeting',at:between(18,45),span:14},
  {kind:'ray-greeting',at:between(155,225),span:16},
  {kind:'ray-greeting',at:between(365,435),span:14},
  {kind:'pelagic',at:between(35,95),span:24},
  {kind:'pelagic',at:between(210,295),span:24},
  {kind:'pelagic',at:between(420,475),span:22}
 ];
 if(random()<.76)e.push({kind:'turtle',at:between(65,155),span:35});
 if(random()<.32)e.push({kind:'turtle',at:between(315,420),span:35});
 if(random()<.36)e.push({kind:'eagle',at:between(135,300),span:25});
 if(random()<.43)e.push({kind:'nurse',at:between(95,280),span:38});
 if(random()<.22)e.push({kind:'reef',at:between(225,465),span:27});
 if(random()<DOLPHIN_CHANCE)e.push({kind:'dolphin',at:between(90,420),span:21});
 if(random()<WHALE_CHANCE)e.push({kind:'whale',at:between(115,440),span:31});
 return e.map(x=>({...x,started:null,done:false})).sort((a,b)=>a.at-b.at);
}
