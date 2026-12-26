// Arcade game state, not a representation of breathing gas or real dive planning.
export const AIR_SECONDS = 20 * 60;
export const CHALLENGE_SECONDS = 10 * 60;
export const SIMULATED_SECONDS = 60 * 60;
export const diveDuration=mode=>mode==='challenge'?CHALLENGE_SECONDS:AIR_SECONDS;
export const simulatedRemaining=state=>state.remaining/state.initial*SIMULATED_SECONDS;
export const SURFACE_Y = 20.8;
export function newDive(seconds = AIR_SECONDS) {
 return {remaining: seconds, initial: seconds, status:'active'};
}
export function advanceDive(state, elapsed, {surfaced=false, complete=false}={}) {
 if(state.status!=='active')return state;
 const remaining=Math.max(0,state.remaining-Math.max(0,elapsed));
 // A finish counts only if the clock still has time (no zero-air grace period).
 const status=remaining<=0?'expired':complete?'complete':surfaced?'surfaced':'active';
 return {...state,remaining,status};
}
export const airTime=seconds=>{
 const n=Math.max(0,Math.ceil(seconds));
 return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
};
