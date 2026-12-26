// Cetacean recordings are local, species-specific examples from NOAA (see assets/audio/CREDITS.md).
// All sound is optional; the game remains fully playable without Web Audio.
const recordings={whale:'humpback.mp3',dolphin:'bottlenose.mp3'};
export class MarineAcoustics {
 constructor(){this.enabled=true;this.ctx=null;this.buffers={};this.voice=null;this.event=null;this.nextCall=0;}
 unlock(){
  if(!this.enabled)return;
  try{
   if(!this.ctx){
    const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
    this.ctx=new Context();this.master=this.ctx.createGain();this.master.gain.value=.95;this.master.connect(this.ctx.destination);
    // Start decoding once, after the player's deliberate start/sound click.
    for(const [kind,file] of Object.entries(recordings))fetch(new URL('./assets/audio/'+file,import.meta.url)).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>this.ctx.decodeAudioData(b)).then(b=>{this.buffers[kind]=b;console.info('Marine audio ready',kind,Math.round(b.duration*10)/10)}).catch(()=>console.warn('Optional marine audio unavailable',kind));
   }
   if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
  }catch(_){/* no sound device or unsupported browser */}
 }
 setEnabled(enabled){this.enabled=enabled;if(enabled)this.unlock();else this.quiet();}
 quiet(){this.stopVoice();this.event=null;this.nextCall=0;}
 stopVoice(){
  const v=this.voice;if(!v||!this.ctx)return;
  this.voice=null;const t=this.ctx.currentTime;
  try{v.gain.gain.cancelScheduledValues(t);v.gain.gain.setTargetAtTime(0,t,.04);v.source.stop(t+.18)}catch(_){}
 }
 update(event,position,listener,forward,active){
  if(!active||!this.enabled||!event||!recordings[event.kind]||!position){this.quiet();return;}
  const ctx=this.ctx;if(!ctx||ctx.state!=='running')return;
  const t=ctx.currentTime;
  if(event!==this.event){this.stopVoice();this.event=event;this.nextCall=t;}
  const l=ctx.listener;
  if(l.positionX){l.positionX.setValueAtTime(listener.x,t);l.positionY.setValueAtTime(listener.y,t);l.positionZ.setValueAtTime(listener.z,t);l.forwardX.setValueAtTime(forward.x,t);l.forwardY.setValueAtTime(forward.y,t);l.forwardZ.setValueAtTime(forward.z,t);l.upX.setValueAtTime(0,t);l.upY.setValueAtTime(1,t);l.upZ.setValueAtTime(0,t);}
  else{l.setPosition(listener.x,listener.y,listener.z);l.setOrientation(forward.x,forward.y,forward.z,0,1,0);}
  if(!this.voice&&t>=this.nextCall&&this.buffers[event.kind]){
   const whale=event.kind==='whale', source=ctx.createBufferSource(),gain=ctx.createGain(),panner=ctx.createPanner(),filter=ctx.createBiquadFilter();
   source.buffer=this.buffers[event.kind];panner.panningModel='HRTF';panner.distanceModel='inverse';panner.refDistance=whale?24:10;panner.maxDistance=150;panner.rolloffFactor=whale?.65:.85;
   filter.type='lowpass';filter.frequency.value=whale?2800:11500;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(whale?.26:.60,t+(whale?.9:.15));
   source.connect(filter).connect(gain).connect(panner).connect(this.master);
   const voice={source,gain,panner,filter,whale};this.voice=voice;
   source.onended=()=>{try{source.disconnect();gain.disconnect();panner.disconnect();filter.disconnect()}catch(_){}if(this.voice===voice){this.voice=null;this.nextCall=ctx.currentTime+(whale?8:3.5);}};
   // Track the actual animal rather than a stereo soundtrack. Whales fade out on departure.
   source.start(t);console.info('Marine call playing',event.kind);
  }
  if(this.voice){
   const v=this.voice,p=v.panner,dist=Math.hypot(position.x-listener.x,position.y-listener.y,position.z-listener.z);
   if(p.positionX){p.positionX.setValueAtTime(position.x,t);p.positionY.setValueAtTime(position.y,t);p.positionZ.setValueAtTime(position.z,t);}else p.setPosition(position.x,position.y,position.z);
   v.filter.frequency.setTargetAtTime(v.whale?Math.max(620,3100-dist*38):Math.max(2500,12000-dist*130),t,.12);
  }
 }
}
