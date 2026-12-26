import * as T from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { EffectComposer } from './vendor/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/postprocessing/RenderPass.js';
import { SSAOPass } from './vendor/postprocessing/SSAOPass.js';
import { UnrealBloomPass } from './vendor/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from './vendor/postprocessing/ShaderPass.js';
import { OutputPass } from './vendor/postprocessing/OutputPass.js';
const assetLoader=new GLTFLoader();
let blendHold=null,blendHoldHigh=[],blendMixers=[];
// Analytics loads separately so a blocked or failed analytics.js can never stop the game.
let analyticsEvent=()=>{},playingTick=()=>{};import('./analytics.js').then(m=>{analyticsEvent=n=>{try{m.event(n)}catch(_){}};playingTick=(t,p)=>{try{m.playingTick(t,p)}catch(_){}}}).catch(()=>{});
const $=id=>document.getElementById(id), V=(x,y,z)=>new T.Vector3(x,y,z), canvas=$('world');
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const cameraBlockers=[];const cameraRay=new T.Raycaster();const scene=new T.Scene(); scene.background=new T.Color(0x287d9b);scene.fog=new T.FogExp2(0x247b94,.029);
const cam=new T.PerspectiveCamera(56,1,.08,220),ship=new T.Group();scene.add(ship);
// Optional desktop rendering pipeline. Direct WebGL remains the mobile/basic fallback.
const composer=new EffectComposer(renderer);
const mainPass=new RenderPass(scene,cam);composer.addPass(mainPass);
const aoPass=new SSAOPass(scene,cam,innerWidth,innerHeight,16);
aoPass.kernelRadius=10;aoPass.minDistance=.0015;aoPass.maxDistance=.08;composer.addPass(aoPass);
const bloomPass=new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.38,.38,.95);composer.addPass(bloomPass);
const gradePass=new ShaderPass({uniforms:{tDiffuse:{value:null},grade:{value:0.0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D tDiffuse;uniform float grade;varying vec2 vUv;void main(){vec4 c=texture2D(tDiffuse,vUv);float v=1.-smoothstep(.28,.82,length((vUv-.5)*vec2(1.15,.95)));vec3 tint=mix(vec3(.97,1.01,1.03),vec3(1.02,1.035,1.025),grade);c.rgb*=tint*mix(.77,1.,v);gl_FragColor=c;}'});
composer.addPass(gradePass);composer.addPass(new OutputPass());let premiumGraphics=false;
function renderDive(dt=0){if(premiumGraphics){aoPass.enabled=zone==='hold'&&first;gradePass.uniforms.grade.value=zone==='hold'?1.:0.;aoPass.ssaoMaterial.uniforms.cameraProjectionMatrix.value.copy(cam.projectionMatrix);aoPass.ssaoMaterial.uniforms.cameraInverseProjectionMatrix.value.copy(cam.projectionMatrixInverse);composer.render(dt);}else renderer.render(scene,cam);}

const loader=new T.TextureLoader();
function tex(file,x=1,y=1,color=true){let t=loader.load('./assets/'+file+'.jpg'); t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.set(x,y);t.anisotropy=4;return t}
const pbrCache=new Map();
function pbrTex(kind,role){let key=kind+'-'+role;if(!pbrCache.has(key)){let t=loader.load('./assets/pbr/'+key+'.png');t.colorSpace=role==='albedo'?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;pbrCache.set(key,t);}return pbrCache.get(key);}
function applyPBR(m,kind,tint=0xffffff){m.map=pbrTex(kind,'albedo');m.color.setHex(tint);m.bumpMap=null;m.normalMap=pbrTex(kind,'normal');m.normalScale.set(.75,.75);m.roughnessMap=pbrTex(kind,'roughness');m.roughness=.93;m.metalness=kind==='deck'?.06:.20;m.needsUpdate=true;return m;}
function mat(c,map=null,bump=null,scale=.09){return new T.MeshStandardMaterial({color:c,map,roughness:.95,metalness:.02,bumpMap:bump,bumpScale:scale,side:T.DoubleSide})}
const deckMat=mat(0xe0ddd0,tex('deck-atlas'),tex('deck-atlas-bump',1,1,false),.12);
const metal=mat(0x8e9d87,tex('aged-steel',1.6,1.6),tex('aged-steel-bump',1.6,1.6,false),.13);
const hull=mat(0xa7b2a8,tex('hull',2,1),tex('hull-bump',2,1,false),.13);
const seam=mat(0x5d6357),rim=mat(0x97a08a,tex('deck',1,1),tex('deck-bump',1,1,false),.08),dark=mat(0x173437),rust=mat(0x785a43,tex('aged-steel',1,1),tex('aged-steel-bump',1,1,false)),rubber=mat(0x233e47);
const sand=mat(0xc5d6bb,tex('sand',14,14),tex('sand-bump',14,14,false),.10),reef=mat(0x698d72,tex('reef',1,1),tex('reef-bump',1,1,false),.25);
const hemi=new T.HemisphereLight(0xb7effa,0x477b69,3.2),sun=new T.DirectionalLight(0xbbe9e7,3.1);sun.position.set(-13,25,15);scene.add(hemi,sun);
const spot=new T.SpotLight(0xbcefff,45,16,.36,.72,1.8);scene.add(spot,spot.target);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);spot.shadow.camera.near=.16;spot.shadow.camera.far=16;spot.shadow.bias=-.00015;spot.shadow.normalBias=.025;spot.shadow.radius=3;
function obj(g,m,p=V(0,0,0),parent=ship){let o=new T.Mesh(g,m);o.position.copy(p);parent.add(o);return o}
function box(w,h,d,x,y,z,m=metal,parent=ship){return obj(new T.BoxGeometry(w,h,d),m,V(x,y,z),parent)}
function cylinder(a,b,h,x,y,z,m=metal,parent=ship,n=14){return obj(new T.CylinderGeometry(a,b,h,n),m,V(x,y,z),parent)}
function sphere(r,x,y,z,m=metal,parent=ship,n=1){return obj(new T.IcosahedronGeometry(r,n),m,V(x,y,z),parent)}
function pipe(a,b,rad=.045,m=rim,parent=ship){let p=V(...a),q=V(...b),d=q.clone().sub(p);let o=cylinder(rad,rad,d.length(),...p.add(q).multiplyScalar(.5).toArray(),m,parent,9);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
function tube(points,r=.06,m=metal,parent=ship){return obj(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),26,r,8,false),m,V(0,0,0),parent)}
let seed=927;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function pointList(a,b,n){let p=[];for(let i=0;i<n;i++)p.push(a.map((x,k)=>x+(b[k]-x)*i/(n-1)));return p}
// Deck outline traced in 34 s panorama, intersected with plane fitted by static
// stereo features at 34 and 40 s. Positive local z is the low edge of the deck.
const filmedTrace=[[-8.68,1.65],[-7.73,.20],[-6.45,-1.60],[-4.87,-2.80],[-2.76,-3.13],[-.57,-3.62],[1.03,-4.35],[2.63,-4.76],[6.7,-4.45],[9.0,-5.18],[12.2,-6.0],[15.4,-6.95],[18.1,-7.45],[20.1,-6.88],[21.0,-5.7],[21.2,-4.35],[20.0,-2.3],[17.35,-1.25],[14.0,-.42],[10.4,.65],[6.99,1.54],[3.72,1.93],[2.7,2.11],[1.29,2.32],[.4,2.30],[-.71,2.29],[-2.15,2.27],[-4.9,2.25],[-7.3,2.03]];
// Rounded opening's photographed top ring projected separately, at assumed .4 height.
// The footage covers the aft working section. Complete the vessel silhouette with
// an original approximate bow-to-stern loft, preserving the traced aft edge.
// Longitudinal centreline follows the tilted wreck, not a modern upright ship.
// Original continuous hull redrawn using publicly visible wreck silhouette and published
// length:beam ratio (251.4 ft x 42 ft). Not extracted from someone else's mesh.
// Stations are local metres, positive x stern, positive z low side of the listed wreck.
const stations=[[-54.5,.18],[-53.3,1.55],[-51.4,3.20],[-48.2,4.80],[-43.6,5.82],[-38,6.32],[-28,6.42],[-16,6.42],[-4,6.40],[7,6.35],[13,6.17],[17,5.75],[20,4.10],[21.7,2.05],[22.0,.14]];
const hullCenter=x=>-.24*x+.7;
const trace=[...stations.map(([x,b])=>[x,hullCenter(x)-b]),...stations.slice().reverse().map(([x,b])=>[x,hullCenter(x)+b])];
const hatchBow=[[-41.8,9.8],[-40.1,9.4],[-39.8,10.75],[-41.5,11.15]];
const hatch=[[-.72,-.96],[.35,-1.49],[.51,-1.38],[.64,-.51],[.54,-.36],[-.45,.13],[-.60,.03],[-.75,-.80]];
const hatch2=[[9.05,-2.42],[10.68,-2.88],[11.05,-1.79],[9.43,-1.31]];
const hatch3=[[17.05,-5.05],[18.13,-5.25],[18.45,-4.0],[17.38,-3.79]];
function path2(a){let p=new T.Path();p.moveTo(a[0][0],-a[0][1]);for(let q of a.slice(1))p.lineTo(q[0],-q[1]);p.closePath();return p}
function shape2(a,holes=[]){let s=new T.Shape();s.moveTo(a[0][0],-a[0][1]);for(let q of a.slice(1))s.lineTo(q[0],-q[1]);s.closePath();for(let h of holes)s.holes.push(path2(h));return s}
function deckSurface(a,holes,y,m){let g=new T.ShapeGeometry(shape2(a,holes));let pos=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)+10)/20,(pos.getY(i)+5)/13);uv.needsUpdate=true;let o=obj(g,m,V(0,y,0));o.rotation.x=-Math.PI/2;cameraBlockers.push(o);return o}
deckSurface(trace,[hatch,hatch2,hatch3,hatchBow],0,deckMat);deckSurface(trace,[hatch,hatch2,hatch3,hatchBow],-.12,hull);
// Real hull surface: continuous tapered sidewall, not a decorative flat image.
function loft(rings,m){let verts=[],uv=[],ix=[],n=rings[0].length;for(let j=0;j<rings.length;j++)for(let i=0;i<n;i++){verts.push(...rings[j][i]);uv.push(i/n,j/(rings.length-1))}for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){let a=j*n+i,b=j*n+(i+1)%n,c=b+n,d=a+n;ix.push(a,b,c,a,c,d)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();let o=obj(g,m);cameraBlockers.push(o);return o}
// Deep hull, bilge and rounded tapered keel. Stern and bow taper below their main deck.
const rings=[[0,1],[-.55,1.01],[-2.6,.96],[-4.1,.76],[-5.2,.33]].map(([y,k])=>trace.map(([x,z])=>[x+(Math.abs(y)*.055)*(-10-x),y,hullCenter(x)+(z-hullCenter(x))*k]));
loft(rings,hull);deckSurface(trace.map(([x,z])=>[x+.286*(-10-x),hullCenter(x)+(z-hullCenter(x))*.33]),[],-5.2,hull);
// Low lip, taller far bulwark with real openings and mooring posts.
function edge(a,b,y0,y1,m=rim){let dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);let o=box(len,y1-y0,.11,(a[0]+b[0])/2,(y0+y1)/2,(a[1]+b[1])/2,m);o.rotation.y=-Math.atan2(dz,dx);return o}
for(let i=0;i<trace.length;i++){let a=trace[i],b=trace[(i+1)%trace.length];edge(a,b,-.02,.15,rim);if(i<25){ // interrupted plate with rounded scuppers
 let dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),s=new T.Shape();s.moveTo(0,0);s.lineTo(l,0);s.lineTo(l,.69);s.lineTo(0,.69);s.closePath();
 if(l>1){let h=new T.Path();h.absellipse(l*.56,.34,.14,.105,0,Math.PI*2,true);s.holes.push(h)}
 let g=new T.ExtrudeGeometry(s,{depth:.10,bevelEnabled:false});let m=obj(g,hull,V(a[0],.13,a[1]));m.rotation.y=-Math.atan2(dz,dx)
 pipe([a[0],.85,a[1]],[b[0],.85,b[1]],.05,rim);
 }}
// The real wreck has rows of round/rectangular portholes, a longitudinal strake
// and side plating, all modeled here in original geometry. These are silhouette details;
// no navigable real-life openings are implied.
for(let side of [-1,1]){
  const sideZ=(x)=>hullCenter(x)+side*6.35;
  for(let x=-37.5;x<=14;x+=5.6){
    let z=sideZ(x),p=new T.Group();ship.add(p);p.position.set(x,-.86,z+side*.035);p.rotation.y=side<0?Math.PI:0;
    obj(new T.CircleGeometry(.23,22),dark,V(0,0,.025),p);
    obj(new T.TorusGeometry(.25,.052,8,24),rim,V(0,0,.045),p);
  }
  for(let x=-33;x<=13;x+=8.4){let z=sideZ(x)*1;let o=box(.84,.65,.06,x,-1.7,z-side*.15,dark);o.rotation.y=.235}
  tube([[-41,-2.7,sideZ(-41)-side*.50],[-30,-2.85,sideZ(-30)-side*.20],[-12,-2.85,sideZ(-12)-side*.17],[2,-2.85,sideZ(2)-side*.17],[14,-2.65,sideZ(14)-side*.6]],.16,rim);
  for(let x=-36;x<16;x+=6.8)pipe([x,-.35,sideZ(x)],[x+.27,-2.20,sideZ(x)-side*.12],.035,seam);
}
// Rounded bow shoulder, the anchor hawse and a small stern name panel, with no invented lettering.
for(let side of [-1,1]){
  const z=hullCenter(-50)+side*3.5;
  let o=obj(new T.TorusGeometry(.39,.09,10,28),rust,V(-50.2,-.9,z));o.rotation.y=side<0?Math.PI:0;
}
// Curved open hatch: metal coaming and dark shaft with walls, physically penetrable threshold.
loft([hatch.map(([x,z])=>[x,0,z]),hatch.map(([x,z])=>[x,.38,z])],rust);
loft([hatch.map(([x,z])=>[x,-1.65,z]),hatch.map(([x,z])=>[x,0,z])],dark);
deckSurface(hatch,[],-1.65,dark);
for(let i=0;i<hatch.length;i++){let a=hatch[i],b=hatch[(i+1)%hatch.length];pipe([a[0],.39,a[1]],[b[0],.39,b[1]],.055,rim)}
for(let j=0;j<5;j++)pipe([-.48,-.17-j*.28,-.13],[.14,-.17-j*.28,-.42],.038,rim);
// Actual winch location/axis from deck plane: three squat rope drums and brake wheels.
let winch=new T.Group();ship.add(winch);winch.position.set(-3.15,.0,-.42);winch.rotation.y=-.45;
box(2.15,.16,1.24,0,.08,0,rust,winch);
for(let j=0;j<3;j++){let x=-.69+j*.69;let barrel=cylinder(.35,.35,.59,x,.43,0,metal,winch,20);barrel.rotation.z=Math.PI/2;
 for(let a of [-.31,.31]){let d=cylinder(.53,.53,.085,x+a,.43,0,rim,winch,24);d.rotation.z=Math.PI/2}
 for(let k=0;k<7;k++){let ring=obj(new T.TorusGeometry(.365,.035,6,24),rust,V(x-.24+k*.08,.43,0),winch);ring.rotation.y=Math.PI/2}
}
pipe([-1.2,.43,0],[1.4,.43,0],.1,rust,winch);
function wheel(x,y,z,parent){let t=obj(new T.TorusGeometry(.25,.035,7,22),rim,V(x,y,z),parent);t.rotation.x=-.3;for(let n=0;n<4;n++){let a=n*Math.PI/2;pipe([x,y,z],[x+.23*Math.cos(a),y+.23*Math.sin(a),z],.025,rim,parent)}pipe([x,y-.28,z],[x,.12,z],.06,rust,parent)}
wheel(1.11,.73,.51,winch);wheel(.45,.7,.54,winch);
assetLoader.load('./models/winch.glb',data=>{
 const old=[...winch.children];for(const child of old)child.visible=false;
 winch.add(data.scene);data.scene.traverse(o=>{if(o.isMesh){const n=o.material.name||'';applyPBR(o.material,'steel',n.includes('oxide')?0xbb997b:n.includes('cable')?0x63746f:0xd4e0d7);o.receiveShadow=true;}});
 console.info('Detailed Blender deck winch loaded');
},undefined,e=>console.warn('Winch fallback',e));

// Near pair of large mooring bitts plus taller far capstan.
function bitt(x,z,r=.23,h=.43){cylinder(r*.72,r*.93,h,x,h/2,z,metal);cylinder(r,r,.09,x,h+.02,z,rim)}
bitt(1.36,2.04,.29,.42);bitt(2.23,2.0,.24,.37);bitt(.34,-3.55,.17,.58);bitt(.74,-3.7,.17,.58);
cylinder(.29,.45,.65,1.9,.35,-1.34,rust);cylinder(.46,.42,.08,1.9,.71,-1.34,rim);
// Open circular funnel immediately aft of the main cabin. Unlike the capped
// air chamber farther aft, this one has an unobstructed top and a lower shaft.
// Original ring-shell geometry follows the visible post-sinking reference.
const funnelX=-12.2,funnelZ=hullCenter(funnelX),funnelR=1.85,funnelH=5.15;
const tower=Array.from({length:32},(_,i)=>{let a=i*Math.PI*2/32;return [funnelX+funnelR*Math.cos(a),funnelZ+funnelR*Math.sin(a)]});
const funnelGroup=new T.Group();ship.add(funnelGroup);funnelGroup.position.set(funnelX,0,funnelZ);
let shell=obj(new T.CylinderGeometry(funnelR,1.62,3.65,48,1,true),hull,V(0,1.825,0),funnelGroup);cameraBlockers.push(shell);
let upper=obj(new T.CylinderGeometry(funnelR*1.12,funnelR,1.50,48,1,true),metal,V(0,4.40,0),funnelGroup);cameraBlockers.push(upper);
for(let [y,r] of [[.10,1.62],[2.02,1.75],[3.68,1.85],[5.16,2.07]]){let o=obj(new T.TorusGeometry(r,.078,10,48),rim,V(0,y,0),funnelGroup);o.rotation.x=Math.PI/2}
let funnelFloor=cylinder(1.58,1.58,.10,0,.05,0,dark,funnelGroup,48);
for(let y=.32;y<4.7;y+=.42)pipe([-.34,y,1.45],[.34,y,1.45],.047,rust,funnelGroup);
for(let x of [-.37,.37])pipe([x,.15,1.46],[x,5.07,1.46],.045,rust,funnelGroup);
// Platform and companionway wrapping the base of the funnel, with step railings.
const platform=[[-14.6,funnelZ-2.35],[-9.65,funnelZ-2.35],[-9.45,funnelZ+2.35],[-14.6,funnelZ+2.35]];
const collar=deckSurface(platform,[tower],1.85,metal);
for(let i=0;i<platform.length;i++){let a=platform[i],b=platform[(i+1)%platform.length];pipe([a[0],2.56,a[1]],[b[0],2.56,b[1]],.055,rim);for(let p of pointList(a,b,5))pipe([p[0],1.85,p[1]],[p[0],2.56,p[1]],.041,rim)}
for(let z of [-1,1])for(let j=0;j<7;j++)box(.72,.12,.29,-9.56+j*.23,.12+j*.24,funnelZ+z*2.1,rim);
// Narrow closed vessel adjacent to funnel, distinct from the rounded side-entry
// air-chamber vignette. The exact historical purpose is not assigned from visuals alone.
let smallTank=new T.Group();ship.add(smallTank);smallTank.position.set(-10.15,.3,funnelZ+3.5);smallTank.rotation.z=.18;
const narrowMat=mat(0xbac1ad,tex('deck',1,1),tex('deck-bump',1,1,false),.09);
cylinder(.62,.62,4.10,0,2.05,0,narrowMat,smallTank,32);
for(let y of [.45,2.08,3.6]){let o=obj(new T.TorusGeometry(.64,.045,7,32),rust,V(0,y,0),smallTank);o.rotation.x=Math.PI/2}
for(let y of [0,4.1]){let cap=sphere(.62,0,y,0,narrowMat,smallTank,2);cap.scale.y=.25}
for(let z of [-1.0,1.0])pipe([-13.0,.1,funnelZ+z],[-11.9,1.82,funnelZ+z],.055,rust);
for(let k=0;k<12;k++){let x=-5.2+rand()*9.3,z=-1.4+rand()*2.4;if(Math.abs(x)<1.1)continue;tube([[x-.12,.04,z],[x,.15,z],[x+.12,.04,z]],.025,rust)}
// Worn surfaces and small coral-encrusted fragments.
const corals=[mat(0xc9a879),mat(0x9a8058),mat(0x658c80),mat(0xc18b6d),mat(0x5d786c)];
for(let i=0;i<155;i++){let ix=Math.floor(rand()*trace.length),a=trace[ix],b=trace[(ix+1)%trace.length],t=rand(),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;let o=sphere(.035+rand()*.095,x,.10+rand()*.055,z,corals[i%corals.length],ship,0);o.scale.set(1,1+rand()*1.2,.8)}

// SECOND WORKING DECK · the rail-guarded rectangular hatch, capstan and arched recovery gear
// in Outside 47–61 s. Distances from the first deck are approximate (edited cut).
function opening(poly,hasGuard=false){
 loft([poly.map(([x,z])=>[x,0,z]),poly.map(([x,z])=>[x,.22,z])],rust);
 loft([poly.map(([x,z])=>[x,-1.6,z]),poly.map(([x,z])=>[x,0,z])],dark);
 deckSurface(poly,[],-1.6,dark);
 for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length];pipe([a[0],.24,a[1]],[b[0],.24,b[1]],.065,rim);
 if(hasGuard){pipe([a[0]-.04,.01,a[1]],[a[0]-.04,.65,a[1]],.065,rim);pipe([a[0]-.04,.65,a[1]],[b[0]-.04,.65,b[1]],.057,rim);}}
}
opening(hatch2,true);opening(hatch3,false);opening(hatchBow,true);
for(let j=0;j<6;j++)pipe([9.22,-j*.26,-1.68],[10.1,-j*.26,-1.98],.033,rim);
cylinder(.36,.52,.84,8.82,.42,-3.45,rust);cylinder(.43,.52,.13,8.82,.87,-3.45,rim);
bitt(11.0,-5.05,.20,.52);bitt(11.5,-5.18,.20,.52);
const archPts=[[12.5,0,-7.15],[13.0,2.8,-6.65],[13.45,5.75,-5.8],[14.1,6.1,-3.1],[13.85,5.75,-.45],[13.4,2.8,.15],[12.8,0,.72]];
for(let j=0;j<archPts.length-1;j++)pipe(archPts[j],archPts[j+1],.15,metal);
const archRear=archPts.map(([x,y,z])=>[x+1.95,y,z-.6]);
for(let j=0;j<archRear.length-1;j++)pipe(archRear[j],archRear[j+1],.17,hull);
pipe([13.45,5.75,-5.8],[8.1,.18,-6.6],.13,rust);pipe([13.85,5.75,-.45],[8.1,.16,2.0],.13,rust);
pipe([14.1,6.1,-3.1],[14.1,2.0,-3.1],.045,rust);
let pulley=obj(new T.TorusGeometry(.28,.07,10,24),rust,V(14.1,1.90,-3.1));pulley.rotation.y=Math.PI/2;

for(let j=2;j<6;j++)pipe(archPts[j],[archPts[j][0]+1.95,archPts[j][1],archPts[j][2]-.6],.105,rust);
for(const [x,z] of [[14.6,-5.95],[14.75,-.42],[16.55,-6.55],[16.7,-1.02]])box(.52,.15,.46,x,.075,z,rust);
for(let i=0;i<24;i++){let x=11.8+i*.25,z=-5.1-i*.05+.10*Math.sin(i*.9);let l=obj(new T.TorusGeometry(.13,.032,6,16),rust,V(x,.11,z));l.rotation.set(i%2?Math.PI/2:0,0,i*.3)}
for(let x of [9.3,11.34,13.2,18.8]){tube([[x-.27,.05,-1.2-(x-7)*.30],[x,.22,-1.3-(x-7)*.30],[x+.25,.06,-1.2-(x-7)*.30]],.043,rust)}
// Forward half: tapering bow, raised foredeck fittings, central multi-level
// bridge, open wheelhouse, stack, rail walks and ladders. Approximate geometry,
// based on the vessel's historical profile and dive-operator description.
function rail(poly,y,parent=ship){for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length];for(let h of [.4,.84])pipe([a[0],y+h,a[1]],[b[0],y+h,b[1]],.048,rim,parent);for(let p of pointList(a,b,Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.2))))pipe([p[0],y,p[1]],[p[0],y+.84,p[1]],.045,rim,parent)}}
const midFoot=[[-38.4,3.5],[-36.9,2.1],[-30,1.45],[-22,-.5],[-16.0,-.9],[-15.4,7.7],[-20.6,9.5],[-31,11.5],[-36.9,12.2],[-38.4,10.5]];
const bridgeFoot=[[-37.1,3.7],[-35.9,2.8],[-30,1.8],[-22.0,.05],[-16.4,.2],[-16.4,7.6],[-22.6,8.85],[-30.9,11.0],[-35.9,11.3],[-37.1,10.25]];
const upperFoot=[[-35.5,4.1],[-33.8,3.4],[-30.0,2.6],[-23.6,.95],[-20.8,1.2],[-20.5,7.9],[-26.0,9.2],[-32.3,10.3],[-35.5,9.9]];
const midBlocks=[{poly:midFoot,lo:0,hi:2.7},{poly:bridgeFoot,lo:2.7,hi:5.35},{poly:upperFoot,lo:5.35,hi:7.65}];
function cabin(poly,bottom,top,windows=false){
  const roof=deckSurface(poly,[],top,metal);
  for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
  if(!windows){ // broad window/door rhythm seen in current wreck profile
   edge(a,b,bottom,bottom+.48,hull);edge(a,b,top-.42,top,hull);let count=Math.max(1,Math.round(L/2.2));for(let j=0;j<=count;j++){let t=j/count;let px=a[0]+t*dx,pz=a[1]+t*dz;box(.34,top-bottom-.67,.23,px,(top+bottom)/2,pz,hull)}
   continue}
  edge(a,b,bottom,bottom+.62,hull);edge(a,b,top-.34,top,hull);
  let count=Math.max(1,Math.round(L/1.14));
  for(let j=0;j<=count;j++){let t=j/count,x=a[0]+t*dx,z=a[1]+t*dz;box(.12,top-bottom-.89,.12,x,(top+bottom+.28)/2,z,rim)}
  for(let j=0;j<count;j++){let u=j/count+.028,v=(j+1)/count-.028;let c=[a[0]+u*dx,a[1]+u*dz],d=[a[0]+v*dx,a[1]+v*dz];edge(c,d,bottom+.62,bottom+.70,rim)}
  }return roof;}
cabin(midFoot,0,2.7);rail(midFoot,2.7);const bridgeRoof=cabin(bridgeFoot,2.7,5.35,true);rail(bridgeFoot,5.35);const upperRoof=cabin(upperFoot,5.35,7.65,true);rail(upperFoot,7.65);upperRoof.material=metal.clone();upperRoof.material.transparent=true;upperRoof.material.opacity=.58;
// Shortened mast and radar support retained at front of the superstructure.
pipe([-29.8,7.65,5.4],[-29.8,8.95,5.4],.12,rust);
pipe([-29.8,8.52,4.2],[-29.8,8.52,6.6],.085,rim);
pipe([-29.8,8.88,4.9],[-29.8,8.88,5.9],.055,rim);
// Side passage steps and deck fittings.
for(let [x,z] of [[-17,6.25],[-24,1.7],[-10.1,2.8]])for(let i=0;i<10;i++)box(.72,.12,.24,x, .14+i*.25,z+.19*i,rust);
for(let [x,z] of [[-46.5,11.5],[-43.8,8.9],[-41.8,13.3],[-39.0,9.6],[-11.7,3.1]])bitt(x,z,.27,.55);
for(let j=0;j<2;j++){let z=10.15+j*1.25;cylinder(.48,.57,.52,-43,.26,z,rust);cylinder(.64,.64,.13,-43,.57,z,rim)}
for(let i=0;i<27;i++){let x=-49.6+i*.27,z=12.3-(x+49.6)*.18;let l=obj(new T.TorusGeometry(.13,.032,6,16),rust,V(x,.14,z));l.rotation.set(i%2?Math.PI/2:0,0,.2)}
// Bow anchor outlines on the tapered hull.
for(let z of [10.8,13.7]){let a=[-49.0,-.3,z],b=[-47.8,-1.65,z];pipe(a,b,.115,rust);tube([[-48.7,-1.06,z],[-47.8,-1.72,z],[-47.5,-1.5,z]],.13,rust)}
// Wheel and binnacle are rendered inside the open upper bridge.
let bridgeWheel=new T.Group();ship.add(bridgeWheel);bridgeWheel.position.set(-33.1,6.35,6.2);bridgeWheel.rotation.y=Math.PI/2;
let wheelRing=obj(new T.TorusGeometry(.44,.058,8,26),rim,V(0,0,0),bridgeWheel);
for(let i=0;i<8;i++){let a=i*Math.PI/4;pipe([0,0,0],[Math.cos(a)*.48,Math.sin(a)*.48,0],.037,rust,bridgeWheel)}
pipe([0,-.12,0],[0,-.92,0],.10,rust,bridgeWheel);
cylinder(.27,.34,.8,-32.4,5.75,6.4,rim);sphere(.25,-32.4,6.2,6.4,dark,ship,1);
// AIR-POCKET CHAMBER: a distinct capped side-entry vessel, not the open funnel.
// observed in Air Pocket – Wide 2–10 s and again at 54–66 s. The large side cutout
// opens into a curved, dark chamber. This is original geometry approximating the
// recorded feature; its precise location and dimensions are not surveyed.
const bellX=9.8,bellZ=hullCenter(bellX)+4.20,bellR=1.42,bellH=5.15,bellY=.12;
const bellGroup=new T.Group();ship.add(bellGroup);bellGroup.position.set(bellX,bellY,bellZ);
const bellShell=new T.Group();bellGroup.add(bellShell);
const bellSteel=mat(0xe6dfc1,tex('deck',2,2),tex('deck-bump',2,2,false),.12);bellSteel.side=T.FrontSide;bellSteel.emissive.set(0x47594b);bellSteel.emissiveIntensity=.14;
const bellInner=mat(0x7b8a78,tex('aged-steel',2,2),tex('aged-steel-bump',2,2,false),.14);const bellWallInside=bellInner.clone();bellWallInside.side=T.BackSide;applyPBR(bellWallInside,'steel',0xb6c5bb);
function bellBand(y0,y1,openDoor=false){let v=[],uv=[],ix=[],n=72;for(let i=0;i<n;i++){let a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,mid=(a+b)/2;
 if(openDoor&&Math.abs(mid-Math.PI/2)<.60)continue;
 let k=v.length/3;for(let [ang,y] of [[a,y0],[b,y0],[b,y1],[a,y1]]){v.push(bellR*Math.cos(ang),y,bellR*Math.sin(ang));uv.push(ang/(Math.PI*2),y/bellH)}ix.push(k,k+2,k+1,k,k+3,k+2)
 }let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();let m=obj(g,bellSteel,V(0,0,0),bellShell);obj(g,bellWallInside,V(0,0,0),bellShell);cameraBlockers.push(m);}
bellBand(0,1.02);bellBand(1.02,2.88,true);bellBand(2.88,bellH);
const dome=obj(new T.SphereGeometry(bellR,48,20,0,Math.PI*2,0,Math.PI/2),bellSteel,V(0,bellH,0),bellShell);dome.scale.y=.36;let innerDome=obj(dome.geometry,bellWallInside,dome.position.clone(),bellShell);innerDome.scale.y=.36;cameraBlockers.push(dome);
let base=cylinder(bellR,bellR,.14,0,.08,0,bellInner,bellGroup,40);
for(let y of [.14,2.91,4.2,5.10]){let r=obj(new T.TorusGeometry(bellR,.052,8,72),rim,V(0,y,0),bellShell);r.rotation.x=Math.PI/2}
const edgeA=Math.PI/2-.60,edgeB=Math.PI/2+.60;
for(let a of [edgeA,edgeB])pipe([bellR*Math.cos(a),1.02,bellR*Math.sin(a)],[bellR*Math.cos(a),2.88,bellR*Math.sin(a)],.075,rust,bellShell);
for(let y of [1.02,2.88])tube(Array.from({length:10},(_,i)=>{let a=edgeA+(edgeB-edgeA)*i/9;return [bellR*Math.cos(a),y,bellR*Math.sin(a)]}),.074,rust,bellShell);
// Narrow exterior handholds and ladder rungs visible along one side.
for(let y=.8;y<5.0;y+=.55)tube([[-1.22,y,.4],[-1.58,y,.45],[-1.58,y,.80],[-1.13,y,.84]],.045,rust,bellShell);
for(let side of [-1,1])pipe([side*.50,.25,1.46],[side*.50,.91,1.46],.05,rust,bellShell);
let lowerPort=obj(new T.TorusGeometry(.27,.075,10,28),rust,V(.25,.60,1.39),bellShell);
let lowerPortDark=obj(new T.CircleGeometry(.23,28),dark,V(.25,.60,1.43),bellShell);
// Recessed cyan porthole on the upper curved wall, also visible inside.
let bellPortFrame=obj(new T.TorusGeometry(.28,.065,10,32),rim,V(-.72,3.92,-1.23),bellShell);bellPortFrame.rotation.y=.53;
let bellPort=obj(new T.CircleGeometry(.23,32),new T.MeshBasicMaterial({color:0x43d7ef,side:T.DoubleSide}),V(-.70,3.92,-1.19),bellGroup);bellPort.rotation.y=.53;
let bellLamp=new T.PointLight(0x5bddef,7,6,1.5);bellLamp.position.set(-.64,3.9,-1.10);bellGroup.add(bellLamp);
let bellDoorLight=new T.PointLight(0x64d9e7,14,7,1.6);bellDoorLight.position.set(0,1.9,1.15);bellGroup.add(bellDoorLight);
// Align fitted deck orientation with a world-space horizontal seabed.
const upLocal=V(-.23239049,.60956531,-.75790817).normalize();ship.quaternion.setFromUnitVectors(upLocal,V(0,1,0));ship.position.set(0,6.35,0);ship.updateMatrixWorld(true);
const wpos=(x,y,z)=>ship.localToWorld(V(x,y,z));const lpos=p=>ship.worldToLocal(p.clone());
const funnelPos=(x,y,z)=>wpos(funnelX+x,y,funnelZ+z);
const funnelLocal=p=>lpos(p).sub(V(funnelX,0,funnelZ));
const funnelMouth=funnelPos(0,5.7,0),funnelApproach=funnelMouth.clone().add(V(1.5,1.6,2.8));
const bellPos=(x,y,z)=>wpos(bellX+x,bellY+y,bellZ+z);
const bellLocal=p=>{let q=lpos(p);return q.sub(V(bellX,bellY,bellZ))};
const bellExit=bellPos(0,1.95,1.78),bellInside=bellPos(0,1.95,.68),bellWaterY=bellPos(0,3.40,0).y;const bellOutDir=bellExit.clone().sub(bellInside);bellOutDir.y=0;bellOutDir.normalize();const bellViewSpawn=bellExit.clone().addScaledVector(bellOutDir,4.0).add(V(0,.4,0));const bellReturn=bellExit.clone().addScaledVector(bellOutDir,1.25).add(V(0,.25,0));bellReturn.y=Math.max(.85,bellReturn.y);
// The surface of trapped water is horizontal in world space even though the cylinder is tilted.
const bellSurfacePts=[];for(let i=0;i<72;i++){let a=i/72*Math.PI*2,x=bellR*.96*Math.cos(a),z=bellR*.96*Math.sin(a),y=(bellWaterY-bellPos(0,0,0).y-upLocal.x*x-upLocal.z*z)/upLocal.y;bellSurfacePts.push([x,y,z])}
let bellSurfaceGeo=new T.BufferGeometry(),bv=[0,3.4,0],bu=[.5,.5],bi=[];for(let [x,y,z] of bellSurfacePts){bv.push(x,y,z);bu.push(x/(bellR*2)+.5,z/(bellR*2)+.5)}for(let i=0;i<72;i++)bi.push(0,i+1,(i+1)%72+1);bellSurfaceGeo.setAttribute('position',new T.Float32BufferAttribute(bv,3));bellSurfaceGeo.setAttribute('uv',new T.Float32BufferAttribute(bu,2));bellSurfaceGeo.setIndex(bi);bellSurfaceGeo.computeVertexNormals();

let plane=obj(new T.PlaneGeometry(280,220,30,24),sand,V(0,-.1,0),scene);plane.rotation.x=-Math.PI/2;{let pts=plane.geometry.attributes.position;for(let i=0;i<pts.count;i++){const x=pts.getX(i),z=pts.getY(i);pts.setZ(i,.048*Math.sin(x*.38+Math.sin(z*.45)*1.6)+.030*Math.sin(z*.51+x*.17));}pts.needsUpdate=true;plane.geometry.computeVertexNormals();}
for(let i=0;i<53;i++){let x=(rand()-.5)*120,z=(rand()-.5)*80;if(Math.abs(z)<16&&x>-60&&x<27)continue;let r=.5+rand()*2.0,s=sphere(r,x,r*.32,z,reef,scene,1);s.scale.set(1.5,.58,1.1);s.rotation.set(rand(),rand()*6,rand())}

// Rocky reef rising close beside the wreck, as visible in the contemporary mapped scene.
for(let j=0;j<26;j++){let x=-44+j*2.55,z=hullCenter(x)-9.0-(j%3)*1.25;let pp=wpos(x,0,z);pp.y=1.2;let r=2.1+rand()*1.5,rock=sphere(r,pp.x,pp.y,pp.z,reef,scene,2);rock.scale.set(.88+rand()*.4,.68+rand()*.32,1.1);rock.rotation.set(rand(),rand()*6,rand())}
const fans=[];
for(const [x,z] of [[-10,3],[-11,1],[-9.9,4.7],[9.6,6.7],[9.2,5.7],[10.4,4.4],[-6.6,-7.1],[6.8,-8.2]]){
 let r=.65+rand()*.38;let base=sphere(r,x,r*.28,z,reef,scene,1);base.scale.set(1.3,.65,.9);
 let fan=new T.Group();scene.add(fan);fan.position.set(x,r*.65,z);fan.rotation.y=rand()*Math.PI;
 let m=mat(rand()>.5?0xa990a8:0x9eaf84);const n=8;
 for(let j=0;j<n;j++){let a=(j/(n-1)-.5)*1.65, height=.75+rand()*.4;let xx=Math.sin(a)*height,yy=Math.cos(a)*height;pipe([0,0,0],[xx*.55,yy*.55,0],.014,m,fan);pipe([xx*.55,yy*.55,0],[xx,yy,0],.013,m,fan);
 for(let k=0;k<3;k++){let t=.36+k*.18, x1=xx*t,y1=yy*t;pipe([x1,y1,0],[x1+.15*Math.sign(a||1),y1+.16,.03],.009,m,fan);}}
 fans.push({fan,phase:rand()*6});
}
 // Water caustics are actual animated shader bands, not video playback.
const marineUniform={clock:{value:0},center:{value:V(0,0,0)},look:{value:V(0,0,-1)},torch:{value:1},radius:{value:20},pixel:{value:Math.min(devicePixelRatio,1.65)}};
const marineGeometry=new T.BufferGeometry(),marinePositions=[],marineSizes=[];
for(let i=0;i<860;i++){marinePositions.push((rand()-.5)*20,(rand()-.5)*20,(rand()-.5)*20);marineSizes.push(.5+rand()*1.5);}
marineGeometry.setAttribute('position',new T.Float32BufferAttribute(marinePositions,3));marineGeometry.setAttribute('size',new T.Float32BufferAttribute(marineSizes,1));
const marineMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:marineUniform,vertexShader:
'attribute float size; uniform float clock;uniform vec3 center,look; uniform float torch,radius,pixel; varying float alpha;void main(){vec3 p=position+vec3(.09*clock,.06*clock,.04*clock);p=mod(p-center+radius*.5,radius)-radius*.5+center;vec3 delta=p-center;float d=length(delta);float lit=pow(max(0.,dot(normalize(delta+vec3(.0001)),look)),18.)*torch;vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(size*5.0/max(.4,-mv.z),.55,4.)*pixel;alpha=(.20+.44*lit)*smoothstep(.22,1.0,d)*(1.-smoothstep(6.,10.,d));}',fragmentShader:
'varying float alpha;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.61,.83,.83,alpha*(1.-smoothstep(.05,.5,r)));}'});
const marineSnow=new T.Points(marineGeometry,marineMat);marineSnow.frustumCulled=false;scene.add(marineSnow);
let waterUniform={time:{value:0}};
const waveSurfaceMat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:waterUniform,
vertexShader:'varying vec3 w;uniform float time;void main(){vec3 p=position;p.z+=.10*sin(p.x*.25+time*.8)+.07*sin(p.y*.37-time*.7);w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
fragmentShader:'uniform float time; varying vec3 w;void main(){float a=sin(.80*w.x+sin(w.z*.9+time*.8)*1.6+time*.25);float b=sin(.96*w.z+sin(w.x*.66-time*.6)*1.7);float c=pow(1.-abs((a+b)*.5),10.);float s=exp(-.0025*dot(w.xz-vec2(-13.,15.),w.xz-vec2(-13.,15.)));vec3 color=mix(vec3(.025,.24,.32),vec3(.15,.57,.64),.24+s*.48);color+=vec3(.22,.53,.57)*c*.45;gl_FragColor=vec4(color,.77);}'});
const waveSurface=obj(new T.PlaneGeometry(210,180,50,44),waveSurfaceMat,V(0,20.8,0),scene);waveSurface.rotation.x=-Math.PI/2;
function addCaustics(m){m.onBeforeCompile=shader=>{
  shader.uniforms.diveClock=waterUniform.time;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vDiveWorld;').replace('#include <begin_vertex>','#include <begin_vertex>\nvDiveWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float diveClock; varying vec3 vDiveWorld;').replace('#include <color_fragment>','#include <color_fragment>\nfloat p1=sin(vDiveWorld.x*1.8+sin(vDiveWorld.z*2.2+diveClock*.6)*1.7);float p2=sin(vDiveWorld.z*2.0+sin(vDiveWorld.x*1.5-diveClock*.5)*1.6);float glow=pow(1.-abs((p1+p2)*.5),12.) * smoothstep(0.,18.,vDiveWorld.y+5.);diffuseColor.rgb*=1.+glow*.30;');
 };m.customProgramCacheKey=()=> 'wreck_underwater_caustic_v1';m.needsUpdate=true;
}
for(const m of [deckMat,metal,hull,rim,sand])addCaustics(m);
let caustic=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:waterUniform,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v; uniform float time;void main(){vec2 p=v*42.;float a=sin(p.x+sin(p.y*.68+time*.66)*2.);float b=sin(p.y*.8+sin(p.x*.61-time*.53)*1.8);float h=pow(1.-min(1.,abs((a+b)*.5)),16.);gl_FragColor=vec4(.2,.7,.64,h*.11);}'});let floorfx=obj(new T.PlaneGeometry(230,180),caustic,V(0,.01,0),scene);floorfx.rotation.x=-Math.PI/2;
const bellWaterMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:waterUniform,
vertexShader:'varying vec2 v;varying vec3 w;void main(){v=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'varying vec2 v;varying vec3 w;uniform float time;void main(){vec2 p=w.xz;float a=p.x*12.+p.y*5.+time*1.6;float b=p.y*14.-p.x*4.+time*1.27;float c=p.x*25.+p.y*21.-time*2.3;float d=p.x*40.-p.y*32.+time*3.1;vec3 n=normalize(vec3(.15*cos(a)+.09*cos(b)+.027*cos(c)+.020*cos(d),1.,.07*cos(a)+.16*cos(b)+.022*cos(c)-.025*cos(d)));vec3 eye=normalize(cameraPosition-w);float fresnel=pow(1.-abs(dot(n,eye)),3.);vec3 r=reflect(-normalize(vec3(.28,.88,.39)),n);float glint=pow(max(0.,dot(r,eye)),28.);float wav=.5+.5*sin(a+sin(b)*.7);float shine=smoothstep(.80,.99,wav)*.17;vec3 col=mix(vec3(.006,.065,.075),vec3(.08,.40,.53),.28+fresnel*.54);col+=vec3(.32,.74,.84)*(glint*.85+shine);gl_FragColor=vec4(col,.47+.32*fresnel+.17*glint);}'});
const bellWater=obj(bellSurfaceGeo,bellWaterMat,V(0,0,0),bellGroup);
const bellWaterline=tube([...bellSurfacePts,bellSurfacePts[0]],.012,new T.MeshBasicMaterial({color:0x37d5db,transparent:true,opacity:.16}),bellGroup);

// Soft sun rays in the water.
let beamMat=new T.MeshBasicMaterial({color:0xbceefa,transparent:true,opacity:.018,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
for(let i=0;i<6;i++){let o=obj(new T.ConeGeometry(2.7+rand()*2,22,12,1,true),beamMat,V(-9+i*3.1,12,-4+rand()*6),scene);o.rotation.z=.19+rand()*.13;o.rotation.x=.1}

// INTERIOR HOLD · reconstructed as a second playable vignette from Inside 20–33 s:
// curved transverse ribs, square openings of bright blue water, dark steel and two bays.
// Transition deliberately stands in for the unverified exact route between footage cuts.
const hold=new T.Group();hold.position.set(220,3,0);hold.rotation.z=-.68;scene.add(hold);hold.updateMatrixWorld(true);
const holdMat=mat(0x516a69,tex('aged-steel',2,2),tex('aged-steel-bump',2,2,false),.12),holdFloor=mat(0x83928a,tex('deck',2,2),tex('deck-bump',2,2,false),.08),holdRib=mat(0x7d9b83,tex('hull',2,1),tex('hull-bump',2,1,false),.12);
box(9,.16,39,0,-.12,12,holdFloor,hold);
const roofParts=new T.Group();hold.add(roofParts);const wallsUpper=new T.Group();hold.add(wallsUpper);
for(let side of [-1,1]){
 for(let z of [-6,-3,0,3,6,9,12,15,18,21,24,27,30]){
  // hull panels and rectangular access opening; light can shine through.
  let h=.75;box(.16,h,2.91,side*4.42,h/2,z,holdMat,hold);
  box(.16,1.05,2.91,side*4.42,3.02,z,holdMat,wallsUpper);
  for(let zz of [z-1.03,z+1.03])box(.16,1.77,.85,side*4.42,1.65,zz,holdMat,wallsUpper);
  for(let y of [.74,2.56])pipe([side*4.35,y,z-1.44],[side*4.35,y,z+1.44],.075,holdRib,y>1?wallsUpper:hold);
 }
}
for(let z of [-6.7,-4,-1.4,1.4,4,6.7,9.4,12,14.7,17.3,20,22.7,25.4,28,30.7]){for(let side of [-1,1])tube([[side*4.38,.14,z],[side*4.27,1.8,z],[side*4.20,2.5,z],[side*3.76,3.24,z]],.12,holdRib,hold);
 tube([[-4.38,.14,z],[-4.27,2.45,z],[-3.2,4.3,z],[0,5.0,z],[3.2,4.3,z],[4.27,2.45,z],[4.38,.14,z]],.13,holdRib,roofParts);
 for(let x of [-3.55,3.55])pipe([x,.15,z],[Math.sign(x)*4.26,2.1,z],.068,rust,hold);
}
// Simple curved low-poly roof, invisible in overview to keep the diver readable.
const archCross=[[-4.4,2.8],[-3.9,3.9],[-2.8,4.65],[0,5.1],[2.8,4.65],[3.9,3.9],[4.4,2.8]];
for(let i=0;i<archCross.length-1;i++){let a=archCross[i],b=archCross[i+1],w=Math.hypot(b[0]-a[0],b[1]-a[1]);let o=box(w,.12,39,(a[0]+b[0])/2,(a[1]+b[1])/2,12,holdMat,roofParts);o.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0])}
// split bulkhead with wide rectangular opening; a second compartment is traversable
for(let z of [-7.36,.16,8.1,17.0,25.5,31.45]){for(let x of [-3.15,3.15]){box(2.5,.9,.18,x,.45,z,holdMat,hold);box(2.5,3,.18,x,2.4,z,holdMat,wallsUpper);}
 box(3.8,.60,.18,0,3.60,z,holdMat,roofParts);
 for(let x of [-1.91,1.91])pipe([x,.1,z],[x,3.32,z],.09,rim,hold)}
for(let z of [-4.7,3.2,10.5,19.0])for(let j=0;j<3;j++){let o=cylinder(.19,.19,1.7,-3.45+j*.42,.32,z,rust,hold,12);o.rotation.x=Math.PI/2}
// Turquoise water seen through the openings; the blue patches align behind the physical steel cutouts.
for(let side of [-1,1]){let m=new T.MeshBasicMaterial({color:0x397c9a,side:T.DoubleSide});for(let z of [-6,-3,0,3,6,9,12,15,18,21,24,27,30]){let o=obj(new T.PlaneGeometry(1.35,1.85),m,V(side*4.57,1.65,z),hold);o.rotation.y=Math.PI/2;wallsUpper.add(o);}}
// Blender-exported replacement shell with overhead openings and real depth.
const fallbackHoldPieces=[...hold.children.filter(o=>o!==roofParts&&o!==wallsUpper),...roofParts.children,...wallsUpper.children];
assetLoader.load('./models/hold-interior-runtime.glb',data=>{
  blendHold=data.scene;blendHold.name='Blender hold';hold.add(blendHold);
  blendHold.traverse(o=>{if(o.name.startsWith('HIGH_'))blendHoldHigh.push(o);if(o.isMesh){const m=o.material;m.side=T.DoubleSide;o.castShadow=true;o.receiveShadow=true;const name=m.name||'';if(name.includes('Corroded')||name.includes('Oxide')||name.includes('Thick welded')||name.includes('Sediment'))applyPBR(m,name.includes('Sediment')?'deck':'steel',name.includes('Oxide')?0xb89b86:name.includes('Thick')?0xb4c2be:0xffffff);if(name.includes('Water beyond')){m.emissive.setHex(0x60bfff);m.emissiveIntensity=1.7;}}});
  for(const o of fallbackHoldPieces)o.removeFromParent();
  console.info('Blender hold loaded',blendHoldHigh.length);
},undefined,e=>console.warn('Blender hold unavailable; retaining original model',e));
let entryDetailLoaded=false;
assetLoader.load('./models/entry-details.glb',data=>{
 hold.add(data.scene);
 data.scene.traverse(o=>{if(o.name.startsWith('HIGH_'))blendHoldHigh.push(o);if(o.isMesh){o.castShadow=true;o.receiveShadow=true;applyPBR(o.material,o.material.name.includes('Sediment')?'deck':'steel',o.material.name.includes('Oxide')?0xc9ad91:0xffffff);}});
 entryDetailLoaded=true;console.info('Footage-inspired entry details loaded');
},undefined,e=>console.warn('Entry detail fallback',e));

 // light through cutouts
for(let [x,z] of [[-4.1,-3.1],[4.1,3.1],[-4.1,6.0],[4.1,11.5],[-4.1,15],[4.1,21.6],[-4.1,28.5]]){let m=new T.MeshBasicMaterial({color:0x62d5ed,transparent:true,opacity:.026,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});let b=obj(new T.ConeGeometry(1.4,5,16,1,true),m,V(x*.62,2.1,z),hold);b.rotation.z=x<0?-1.25:1.25;let light=new T.PointLight(0x74d8e9,13,8,1.6);light.position.set(x,2.3,z);hold.add(light)}
applyPBR(holdMat,'steel');applyPBR(holdFloor,'deck');applyPBR(holdRib,'steel',0xc0c9bb);const shaftUniform={clock:waterUniform.time};
const shaftMat=new T.ShaderMaterial({uniforms:shaftUniform,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
vertexShader:'varying vec2 vUv; varying vec3 vN,vEye;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vEye=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
fragmentShader:'uniform float clock;varying vec2 vUv;varying vec3 vN,vEye;void main(){float edge=pow(abs(dot(normalize(vN),normalize(vEye))),.6);float h=smoothstep(0.,.19,vUv.y)*(1.-smoothstep(.82,1.,vUv.y));float motion=.78+.22*sin(vUv.x*26.+clock*.45+vUv.y*6.);gl_FragColor=vec4(.18,.68,.89,.09*edge*h*motion);}'});
const skyShafts=[];for(const z of [-6,5.3,9,27]){
 const shaft=obj(new T.ConeGeometry(1.50,3.85,32,1,true),shaftMat,V(0,2.02,z),hold);
 shaft.rotation.z=.12;skyShafts.push(shaft);
 const lamp=new T.SpotLight(0x69d6ff,z===9?10:36,8,.38,.86,1.2);hold.add(lamp,lamp.target);lamp.position.set(0,4.78,z);lamp.target.position.set(-.6,.15,z+.3);
}
const holdLight=new T.PointLight(0x97e5ed,9,10,1.5);holdLight.position.set(0,3.2,.4);hold.add(holdLight);
const interiorFill=new T.HemisphereLight(0xd0f0f1,0x6e8d83,2.5);scene.add(interiorFill);
for(let z of [10,18,27]){let light=new T.PointLight(0x9cebf1,z===18?2:9,9,1.6);light.position.set(0,3.0,z);hold.add(light)}
// Original playable machinery bay: curved pipes, engine blocks and gauges.
for(let side of [-1,1]){let x=side*2.75;box(1.9,.30,4.8,x,.17,13,holdRib,hold);box(1.55,1.0,3.3,x,.82,13.0,metal,hold);
 for(let j=0;j<4;j++){let zz=11.85+j*.73;cylinder(.36,.42,.72,x,1.56,zz,rust,hold,16);cylinder(.42,.42,.09,x,1.97,zz,rim,hold,16);pipe([x-side*.07,1.9,zz],[side*3.8,2.55,zz],.09,rust,hold)}
 tube([[x,1.3,10],[x,2.4,10.6],[x,2.5,15.2],[side*3.5,1.4,15.6]],.15,holdRib,hold);
 for(let j=0;j<3;j++){let zz=19.2+j*.75;let tank=cylinder(.50,.50,2.3,side*3.1,1.2,zz,holdRib,hold,20);cylinder(.16,.18,.15,side*3.1,2.43,zz,rust,hold)}
}
for(let z of [10,15.6,19.0,24.5]){let y=3.18;pipe([-4.2,y,z],[4.2,y,z],.085,rust,roofParts)}
let gauge=new T.Group();hold.add(gauge);gauge.position.set(2.75,1.45,13.0);let face=cylinder(.29,.29,.095,0,0,0,rim,gauge,20);face.rotation.x=Math.PI/2;let bezel=obj(new T.TorusGeometry(.29,.035,8,22),rim,V(0,0,.05),gauge);pipe([0,0,.06],[.16,.11,.06],.025,dark,gauge);
// The far bay is a lightwell, not a second air pocket. User's actual air-pocket
// scene remains exclusively in the capped side-entry cylinder.
const endMat=new T.MeshStandardMaterial({color:0x2b4b47,roughness:.9,side:T.DoubleSide});applyPBR(endMat,'steel');
for(const side of [-1,1])box(1.15,2.9,.25,side*1.65,1.67,31.27,endMat,hold);
box(2.18,.56,.25,0,3.39,31.27,endMat,hold);box(2.18,.65,.25,0,.32,31.27,endMat,hold);
box(2.10,2.05,.02,0,1.70,31.50,new T.MeshBasicMaterial({color:0x39b2d1,side:T.DoubleSide}),hold);
let endLight=new T.PointLight(0x67d8fc,19,7,1.6);endLight.position.set(0,2.0,30.7);hold.add(endLight);
hold.traverse(o=>{if(o.isMesh && !o.material.transparent && o.material.type==='MeshStandardMaterial'){o.castShadow=true;o.receiveShadow=true;}});const holdPos=(x,y,z)=>hold.localToWorld(V(x,y,z));

// Visible scuba character with articulated fins, animated bubbles.
let diver=new T.Group(),body=new T.Group();scene.add(diver);diver.add(body);
const suit=mat(0x254f66),suit2=mat(0x182e40),mask=mat(0xf5c96b),glass=mat(0x6bcbdf),tank=mat(0xafc9c6),skin=mat(0xd8ae84),fin=mat(0xdd9a54);
let torso=sphere(.35,0,0,0,suit,body,2);torso.scale.set(.67,.65,1.25);
let head=sphere(.22,0,.04,-.48,skin,body,2);head.scale.set(.87,1,1);let hood=sphere(.228,0,.06,-.45,suit2,body,2);hood.scale.set(.86,1,.9);box(.31,.16,.095,0,.065,-.65,mask,body);box(.25,.11,.105,0,.065,-.70,glass,body);
for(let side of [-1,1]){let t=cylinder(.105,.105,.68,side*.13,.27,.05,tank,body,14);t.rotation.x=Math.PI/2;let cap=sphere(.106,side*.13,.27,-.29,tank,body,1);pipe([side*.26,.02,-.23],[side*.36,-.08,-.50],.075,suit,body);pipe([side*.36,-.08,-.50],[side*.23,-.09,-.66],.06,suit2,body);sphere(.065,side*.23,-.09,-.66,skin,body,1);}
const legs=[];
for(let side of [-1,1]){let leg=new T.Group();body.add(leg);leg.position.set(side*.14,-.02,.24);pipe([0,0,0],[side*.04,-.04,.39],.10,suit,leg);let ankle=new T.Group();leg.add(ankle);ankle.position.set(side*.04,-.04,.37);pipe([0,0,0],[side*.02,0,.25],.07,suit2,ankle);let flipper=box(.23,.044,.39,side*.035,.01,.39,fin,ankle);flipper.rotation.y=side*.17;legs.push({leg,ankle})}

// An orange-trimmed fictional dive partner echoes the guide seen in the source.
// No real person's likeness; it is a small animated silhouette within the hold.
const buddy=diver.clone(true);hold.add(buddy);buddy.visible=false;
buddy.scale.setScalar(.83);const buddyBody=buddy.children[0],buddyLegs=legs.map(({leg,ankle})=>{
  const l=buddyBody.children[body.children.indexOf(leg)];return {leg:l,ankle:l.children[leg.children.indexOf(ankle)]};
});
const buddyOrange=mat(0xa64912),buddyDark=mat(0x12242b),buddyTank=mat(0x6a7473);
buddyBody.traverse(o=>{if(o.isMesh && o.material===mask)o.material=buddyDark;if(o.isMesh && o.material===fin)o.material=buddyDark;if(o.isMesh && o.material===tank)o.material=buddyTank;if(o.isMesh && o.material===suit)o.material=buddyDark});
for(const side of [-1,1]){let vest=sphere(.20,side*.21,.18,-.02,buddyOrange,buddyBody,2);vest.scale.set(.54,.76,1.45);}
const buddyTorch=new T.SpotLight(0xffd4a1,9,9,.33,.6,1.4);hold.add(buddyTorch,buddyTorch.target);
const buddyBubbles=[];for(let i=0;i<10;i++){let b=sphere(.022+(i%3)*.006,0,0,0,new T.MeshBasicMaterial({color:0xc0ebf8,transparent:true,opacity:.32}),hold,1);buddyBubbles.push({b,offset:i*.23})}
let buddyActive=false;
let diverAssetMix=null,buddyAssetMix=null,diverAsset=null,buddyAsset=null;
assetLoader.load('./models/diver.glb',data=>{
  const make=(source,who)=>{const model=source.clone(true);model.traverse(o=>{if(o.isMesh){o.material=o.material.clone();if(who==='buddy'&&o.material.name.includes('Mask and BCD'))o.material.color.setHex(0xe45a20);o.castShadow=false;o.receiveShadow=true;}});return model;};
  diverAsset=make(data.scene,'player');buddyAsset=make(data.scene,'buddy');
  diver.add(diverAsset);buddy.add(buddyAsset);body.visible=false;buddyBody.visible=false;
  const play=model=>{const m=new T.AnimationMixer(model);for(const c of data.animations)m.clipAction(c).play();return m;};
  diverAssetMix=play(diverAsset);buddyAssetMix=play(buddyAsset);
  console.info('Blender diver loaded',data.animations.length);
},undefined,e=>console.warn('Blender diver unavailable; retaining original avatar',e));

const bubbles=[];const bubbleMat=new T.MeshBasicMaterial({color:0xbeeffd,transparent:true,opacity:.61});for(let i=0;i<24;i++){let o=sphere(.02+rand()*.028,0,0,0,bubbleMat,scene,1);bubbles.push({o,age:rand()*4,off:rand()})}
// Fish swim on independent paths. Fan tails actually articulate.
const fish=[];const fishColors=[0x5ea9b8,0xf0bb68,0x9dc6ab,0xa6acdc,0x7ea3ce];
for(let i=0;i<48;i++){let f=new T.Group();scene.add(f);let m=mat(fishColors[i%5]),o=sphere(.18,0,0,0,m,f,1);o.scale.set(.54,.64,1.22);let tail=new T.Group();f.add(tail);tail.position.z=.20;let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,.13,.16,0,-.13,.16],3));g.computeVertexNormals();obj(g,m,V(0,0,0),tail);for(let s of [-1,1]){sphere(.021,s*.08,.025,-.13,dark,f,0)}fish.push({f,tail,a:rand()*6.28,r:2.0+rand()*6,y:2+rand()*5,spd:.17+rand()*.26,school:i%5})}
const schoolMixers=[];
assetLoader.load('./models/reef-fish.glb',data=>{
 fish.forEach((f,i)=>{const model=data.scene.clone(true);model.traverse(o=>{if(o.isMesh){o.material=o.material.clone();if(o.material.name.includes('Reef fish body'))o.material.color.setHex(fishColors[i%5]);if(o.material.name.includes('Reef fish fin'))o.material.color.setHex(fishColors[i%5]).multiplyScalar(.62);}});
  for(const child of f.f.children)child.visible=false;f.f.add(model);const mix=new T.AnimationMixer(model);for(const clip of data.animations){const a=mix.clipAction(clip).play();a.time=(i*.17)%clip.duration;a.timeScale=.9+i%5*.10;}schoolMixers.push(mix);
 });console.info('Blender reef fish loaded',data.animations.length);
},undefined,e=>console.warn('Reef fish fallback',e));
const octos=[];
function octo(p,color){const g=new T.Group();scene.add(g);g.position.copy(p);let m=mat(color),head=sphere(.20,0,.16,0,m,g,2);head.scale.set(.9,1.14,.9);for(let s of [-1,1]){let eye=sphere(.055,s*.09,.21,-.15,mat(0xf4cc83),g,1);sphere(.026,s*.09,.21,-.195,dark,g,1)}
let arms=[];for(let j=0;j<8;j++){let chain=new T.Group();g.add(chain);let segs=[];for(let k=0;k<5;k++){let o=sphere(.075*(1-k*.12),0,0,0,m,chain,1);o.scale.set(1,.64,1.27);segs.push(o)}arms.push(segs)}octos.push({g,arms,head});return g}
const sandOctoAnchor=wpos(5,0,hullCenter(5)+8.2);sandOctoAnchor.y=.29;const oct1=octo(wpos(-4.18,.24,.67),0x657667),oct2=octo(sandOctoAnchor,0x7b9384);
// Both animals hide behind physical geometry. Near the hiding spot a curious octopus
// emerges slightly when you illuminate the shelter; no map pin shows beforehand.
let shelter1=new T.Group();ship.add(shelter1);shelter1.position.set(-4.36,0,.85);
for(let [x,y,z,r] of [[-.3,.19,.17,.36],[.28,.16,.14,.30],[0,.38,.04,.41]]){let o=sphere(r,x,y,z,reef,shelter1,1);o.scale.set(1.1,.62,1.0)}
for(let [x,y,z,r] of [[-.27,.28,.48,.55],[.59,.24,.34,.48],[.14,.64,.32,.61]]){let o=sphere(r,x+sandOctoAnchor.x,y,z+sandOctoAnchor.z,reef,scene,1);o.scale.set(1.2,.65,.85)}
const octBase=[oct1.position.clone(),oct2.position.clone()];let revealed=[false,false];
// Original Blender morph-target animation; keep each creature's position and reveal logic.
assetLoader.load('./models/octopus.glb',data=>{
    for(const [index,o] of octos.entries()){
      const previous=[...o.g.children], model=data.scene.clone(true);
      model.traverse(m=>{if(m.isMesh){m.material=m.material.clone();if(m.material.name.includes('Camouflaged'))m.material.color.multiplyScalar(index?.85:1.0);}});
      for(const child of previous)child.visible=false;
      o.g.add(model);
      const mixer=new T.AnimationMixer(model);
      for(const clip of data.animations){let action=mixer.clipAction(clip);action.play();action.time=index*.43;}
      blendMixers.push(mixer);
    }
    console.info('Blender octopus loaded',data.animations.length);
},undefined,e=>console.warn('Blender octopus unavailable; retaining original model',e));


const cameraObj=new T.Group();scene.add(cameraObj);cameraObj.position.copy(wpos(1.18,.23,-.65));box(.22,.14,.10,0,0,0,dark,cameraObj);let lens=cylinder(.061,.061,.10,0,0,-.08,glass,cameraObj,12);lens.rotation.x=Math.PI/2;box(.075,.025,.035,.065,.085,0,mask,cameraObj);

// Holiday expedition: recover three ornaments and restore the little tree's light.
// Each is a physical object. Labels stay hidden until you are close enough to spot them.
const red=mat(0xb84c48),green=mat(0x407b59),gold=mat(0xf3bd63),white=mat(0xf9ead2);
const lightMats=[0xffda73,0xe96961,0x6bd9b3,0x9bcffa].map(c=>new T.MeshBasicMaterial({color:c}));
const holidayBulbs=[];
function garland(points,parent=ship){tube(points,.014,green,parent);let curve=new T.CatmullRomCurve3(points.map(v=>V(...v)));for(let i=0;i<16;i++){let p=curve.getPoint(i/15);let b=sphere(.035,p.x,p.y-.027,p.z,lightMats[i%4],parent,1);holidayBulbs.push(b)}}
garland(archPts.map(([x,y,z])=>[x-.09,y+.12,z]));
garland(Array.from({length:16},(_,i)=>{let a=i*2*Math.PI/15;return [funnelX+1.93*Math.cos(a),3.8,funnelZ+1.93*Math.sin(a)]}));
// Christmas lights draped along railings, with wreaths, ribbons and a bow star.
function drape(a,b,y,parent=ship){let pts=[];for(let i=0;i<=14;i++){let t=i/14;pts.push([a[0]+(b[0]-a[0])*t,y-.18*Math.sin(Math.PI*t*3),a[1]+(b[1]-a[1])*t])}garland(pts,parent)}
for(let i=0;i<bridgeFoot.length;i++)drape(bridgeFoot[i],bridgeFoot[(i+1)%bridgeFoot.length],5.93);
for(let i=0;i<upperFoot.length;i++)drape(upperFoot[i],upperFoot[(i+1)%upperFoot.length],8.14);
drape([-51.2,14.3],[-40,14.5],.82);drape([-48.0,6.8],[-36,2.1],.82);
drape([9.0,-5.18],[15.4,-6.95],.82);
for(let z of [-4,3.6,12.4,21.6])garland([[-3.6,3.15,z],[-2.0,2.95,z],[-.2,3.20,z],[1.5,2.95,z],[3.6,3.15,z]],hold);
function wreath(x,y,z,size,parent,rot=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=rot;obj(new T.TorusGeometry(size,.095,9,32),green,V(0,0,0),g);for(let i=0;i<16;i++){let a=i*Math.PI/8;sphere(.08,Math.cos(a)*size,Math.sin(a)*size,.06,(i%3===0?gold:red),g,1)}let b1=sphere(.16,-.11,-size,.12,red,g,1);b1.scale.set(1.1,.65,.53);let b2=sphere(.16,.11,-size,.12,red,g,1);b2.scale.set(1.1,.65,.53);return g}
wreath(0,3.25,1.49,.46,bellGroup);wreath(-31.4,6.5,8.25,.48,ship);wreath(0,1.6,7.9,.48,hold);
let bellLights=[];for(let i=0;i<=24;i++){let a=i/24*Math.PI*2;bellLights.push([1.45*Math.cos(a),4.7-.15*Math.sin(3*a),1.45*Math.sin(a)])}garland(bellLights,bellGroup);
let innerLights=[];for(let i=0;i<=16;i++){let a=i/16*Math.PI*2;innerLights.push([1.29*Math.cos(a),4.15-.15*Math.sin(3*a),1.29*Math.sin(a)])}garland(innerLights,bellGroup);
function candy(x,y,z,parent,rot=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=rot;let pts=[[0,0,0],[0,.4,0],[0,.65,0],[.12,.81,0],[.28,.78,0],[.34,.62,0]];let c=new T.CatmullRomCurve3(pts.map(a=>V(...a)));for(let j=0;j<18;j++){let a=c.getPoint(j/18),b=c.getPoint((j+1)/18);pipe(a.toArray(),b.toArray(),.056,j%2?white:red,g)}}
candy(-44.2,.10,10.0,ship);candy(-42.5,.10,11.2,ship,Math.PI);candy(12.2,.01,-4.2,ship);candy(3.5,.14,4.1,hold);

// Optional little Santa cover on the diver's tank, not an invented wreck feature.
let capHat=new T.Group();body.add(capHat);capHat.position.set(.13,.27,.32);let hat=cylinder(0,.14,.24,0,.08,0,red,capHat,16);hat.rotation.x=.52;cylinder(.15,.15,.045,0,-.04,0,white,capHat,16);sphere(.050,0,.23,.06,white,capHat,1);
function ornament(p,type,col){let g=new T.Group();scene.add(g);g.position.copy(p);let m=mat(col);if(type==='star'){const sh=new T.Shape();for(let i=0;i<10;i++){let a=Math.PI/2+i*Math.PI/5,r=i%2?.09:.21,xx=Math.cos(a)*r,yy=Math.sin(a)*r;i?sh.lineTo(xx,yy):sh.moveTo(xx,yy)}sh.closePath();obj(new T.ExtrudeGeometry(sh,{depth:.045,bevelEnabled:true,bevelThickness:.013,bevelSize:.013,bevelSegments:1}),m,V(0,0,0),g)}
 else{box(.26,.26,.26,0,0,0,m,g);box(.062,.275,.275,0,0,0,gold,g);box(.275,.275,.062,0,0,0,gold,g);for(let side of [-1,1]){let ring=obj(new T.TorusGeometry(.061,.014,6,14),gold,V(side*.06,.16,0),g);ring.rotation.y=side*.4}}
 return g}
const gifts=[ornament(wpos(-6.2,.27,1.49),'box',0xa73943),ornament(wpos(12.4,.27,-5.6),'box',0x579f81),ornament(holdPos(1.75,.51,-4.21),'star',0xffbc51)];
const giftBase=gifts.map(g=>g.position.clone());
let bowStar=ornament(wpos(-48.0,1.25,12.0),'star',0xffd559);bowStar.scale.setScalar(2.6);
let bowGift=ornament(wpos(-43.4,.35,11.3),'box',0xb84c48);bowGift.scale.setScalar(1.9);
let rescueGift=ornament(wpos(13.0,.32,-3.8),'box',0x539a78);rescueGift.scale.setScalar(1.7);
let jingle=new T.Group();bellGroup.add(jingle);jingle.position.set(-.55,3.88,-.55);let bellCharm=cylinder(.11,.215,.28,0,.06,0,gold,jingle,16);cylinder(.23,.23,.05,0,-.095,0,gold,jingle,16);sphere(.067,0,-.135,0,red,jingle,1);let bow=sphere(.10,0,.25,0,red,jingle,1);bow.scale.set(1.6,.6,.65);
const jinglePos=bellPos(-.55,3.72,-.55);

// An electric (fictional) Christmas tree in the far hold.
let tree=new T.Group();hold.add(tree);tree.position.set(-2.74,.05,5.42);
cylinder(.15,.23,.42,0,.21,0,mat(0x845841),tree);
for(let i=0;i<4;i++)cylinder(0,1.0-i*.2,.78,0,.65+i*.48,0,mat([0x285b4a,0x31684f,0x347b5e,0x43826b][i]),tree,12);
const fallbackTree=[...tree.children];
assetLoader.load('./models/holiday-tree.glb',data=>{for(const o of fallbackTree)o.visible=false;tree.add(data.scene);data.scene.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});console.info('Blender holiday tree loaded');},undefined,e=>console.warn('Tree fallback',e));

const treeLights=[];const darkBulb=mat(0x6d7260);
for(let i=0;i<22;i++){let h=.55+(i/22)*1.75,a=i*2.43,r=.95-h*.30;treeLights.push(sphere(.035,Math.cos(a)*r,h,Math.sin(a)*r,darkBulb,tree,1))}
let topper=new T.Group();tree.add(topper);topper.position.set(0,2.45,0);const topStar=ornament(V(0,0,0),'star',0xffde7b);scene.remove(topStar);topper.add(topStar);topStar.visible=false;
let treeGlow=new T.PointLight(0xffc75c,0,6,1.8);treeGlow.position.set(-2.74,1.8,5.4);hold.add(treeGlow);
let treeLit=false;
function lightTree(on){treeLit=on;topStar.visible=on;treeGlow.intensity=on?18:0;treeLights.forEach((b,i)=>b.material=on?lightMats[i%4]:darkBulb)}
// A freely swimming stylized spotted eagle ray, a fun non-objective encounter.
const ray=new T.Group();scene.add(ray);const rayMat=mat(0x738e9e);let rayBody=sphere(.31,0,0,0,rayMat,ray,1);rayBody.scale.set(.67,.24,1.38);let wings=[];
for(let side of [-1,1]){let wing=new T.Group();ray.add(wing);let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([0,0,-.28,side*1.30,0,.12,0,0,.44,0,0,-.28,0,0,.44,side*.48,0,.18],3));geo.computeVertexNormals();obj(geo,rayMat,V(0,0,0),wing);for(let j=0;j<7;j++){let dot=sphere(.027,side*(.12+j*.12),.019,.065+Math.sin(j*2)*.055,white,wing,0);dot.scale.y=.25}wings.push({wing,side})}
tube([[0,0,.36],[0,.025,.72],[0,.07,1.15],[.04,0,1.65]],.022,rayMat,ray);
assetLoader.load('./models/ray.glb',data=>{
 const old=[...ray.children];for(const child of old)child.visible=false;
 ray.add(data.scene);data.scene.traverse(o=>{if(o.isMesh){o.material.side=T.DoubleSide;}});
 const mixer=new T.AnimationMixer(data.scene);
 for(const clip of data.animations)mixer.clipAction(clip).play();
 blendMixers.push(mixer);console.info('Blender ray loaded',data.animations.length);
},undefined,e=>console.warn('Blender ray unavailable; retaining original model',e));


const tasks=[
 {title:'The rescue winch',icon:'⚙',p:wpos(-3.15,1.05,-.42),detail:'Three corroded drums and brake wheels, matched to the working deck in the footage.'},
 {title:'The open hatch',icon:'▢',p:wpos(-.06,1,-.69),detail:'The rounded rectangular coaming and opening are based on the filmed hatch.'},
 {title:'Reef octopus',icon:'✿',p:oct1.position,hidden:true,oct:0,hint:'Look under the craggy shelter next to the winch. Use your dive light.',detail:'A curious octopus emerges from its rocky hiding place.'},
 {title:'Sand octopus',icon:'✿',p:oct2.position,hidden:true,oct:1,hint:'Look underneath the overhanging rock in the sand, near the lower side of the wreck.',detail:'You found the second camouflaged octopus!'},
 {title:'Lost dive camera',icon:'▣',p:cameraObj.position,detail:'You recovered the fictional dive camera. Nice find!'},
 {title:'Rescue frame',icon:'⚓',p:wpos(15.5,1.2,-3.1),detail:'The arched recovery frame is based on the next section of the exterior footage.'},
 {title:'Ribbed hold',icon:'▥',p:holdPos(0,1.2,-3.0),zone:'hold',detail:'Curved transverse steel ribs and light cutouts, inspired by the actual interior dive.'},
 {title:'Crimson parcel',icon:'🎁',p:gifts[0].position,hidden:true,holiday:true,hint:'A ruby-colored parcel was wedged near the curved outer edge of the first working deck.',detail:'One ornament recovered: the crimson parcel.'},
 {title:'Green parcel',icon:'🎁',p:gifts[1].position,hidden:true,holiday:true,hint:'Look beside the high bulwark and chain on the rescue deck.',detail:'Second ornament recovered: the green parcel.'},
 {title:'Missing star',icon:'★',p:gifts[2].position,hidden:true,holiday:true,zone:'hold',hint:'Go below through the rail-guarded hatch. Search among the pipes in the dark hold.',detail:'The missing Christmas star! Bring it to the little tree.'},
 {title:'Light the tree',icon:'✦',p:holdPos(-2.74,1.2,5.0),holiday:true,zone:'hold',detail:'The tree lights up. Merry Christmas from the Kittiwake!'},
 {title:'Bow anchor chain',icon:'⚓',p:wpos(-43,1.1,10.8),detail:'From bow to stern: the forward deck is an approximate recreation of the rescue ship.'},
 {title:'Bridge wheel',icon:'☸',p:wpos(-33.1,6.7,6.2),detail:'The open bridge and wheelhouse mark the forward superstructure.'},
 {title:'Engine bay',icon:'⚙',p:holdPos(0,1.6,13),zone:'hold',detail:'Pipes, engine blocks and pressure gauges fill the machinery bay.'},
 {title:'Air pocket',icon:'◉',p:bellPos(0,3.35,0),zone:'bell',surface:true,detail:'You reached the trapped waterline in the enclosed chamber. Exact chamber placement is an artistic approximation.'},
 {title:'Enclosed air chamber',icon:'◉',p:bellExit,detail:'An original side-entry chamber inspired by the Air Pocket footage; distinct from the open funnel.'},
 {title:'Christmas bell',icon:'♫',p:jinglePos,zone:'bell',holiday:true,hidden:true,hint:'Enter the enclosed air chamber and look just above the turquoise waterline. Follow the warm glint.',detail:'You found the little Christmas bell inside the enclosed air chamber!'},
 {title:'Open funnel',icon:'◎',p:funnelMouth,detail:'This separate open-topped circular structure stands immediately aft of the central superstructure. Descend inside, or use R near its rim.'}
];
let found=new Set(),selected=0,playing=false,first=false,trim=false,light=true,zone='deck',journal='dive',fullMap=false;
const entries=[
 {name:'Aft hatch',poly:hatch,deck:wpos(-.06,.8,-.69),inside:holdPos(0,1.4,-6.1),yaw:Math.PI},
 {name:'Guarded rescue hatch',poly:hatch2,deck:wpos(10.05,.8,-2.08),inside:holdPos(0,1.4,2.0),yaw:Math.PI},
 {name:'Stern hatch',poly:hatch3,deck:wpos(17.7,.8,-4.5),inside:holdPos(0,1.4,10.0),yaw:Math.PI},
 {name:'Forward hatch',poly:hatchBow,deck:wpos(-40.8,.8,10.25),inside:holdPos(0,1.4,21.0),yaw:Math.PI},
 {name:'Open funnel',deck:funnelMouth,inside:holdPos(0,1.4,12.2),yaw:Math.PI,funnel:true},
 {name:'Enclosed air chamber',bell:true,deck:bellExit,inside:bellInside}];
const funnelEntry=entries.find(e=>e.funnel),bellEntry=entries[entries.length-1];function nearbyEntry(){if(zone==='bell')return bellEntry;return entries.filter(e=>zone==='deck'||!e.bell).sort((a,b)=>(zone==='deck'?player.distanceTo(a.deck):player.distanceTo(a.inside))-(zone==='deck'?player.distanceTo(b.deck):player.distanceTo(b.inside)))[0]}
function entryTarget(entry=nearbyEntry()){return zone==='deck'?entry.deck:entry.inside}
const shipCenter=wpos(-16,0,hullCenter(-16));
const mapStops=[
 {label:'Bow',p:wpos(-45,3.0,9.5),target:wpos(-43,1,10.8)},
 {label:'Bridge',p:wpos(-31.8,6.5,5.1),target:wpos(-33.1,6.7,6.2)},
 {label:'Aft deck',p:wpos(.35,3.7,4.5),target:wpos(-.06,.8,-.69)},
 {label:'Rescue frame',p:wpos(12,3.2,-2.6),target:wpos(15.5,1.2,-3.1)},
 {label:'Open funnel',p:funnelApproach,target:funnelMouth},
 {label:'Air chamber',p:bellViewSpawn,target:bellPos(0,2.8,0)}];
for(let stop of mapStops){let b=document.createElement('button');b.className='mapStop';b.textContent='Dive at '+stop.label;b.onclick=()=>{if(!fullMap)return;player.copy(stop.p);vel.set(0,0,0);oldY=player.y;fullMap=false;first=stop.label==='Air chamber'||stop.label==='Open funnel';$('view').textContent=first?'Overview':'Diver view';pointToward(stop.target);cam.position.copy(player).add(V(0,7,7));notice(stop.label+' · explore at your own pace');canvas.focus()};$('mapStops').append(b)}

const portalPin=document.createElement('button');portalPin.className='pin portalPin';portalPin.textContent='↧';portalPin.setAttribute('aria-label','Enter or exit hold');portalPin.onclick=()=>transition();$('markerLayer').append(portalPin);const spawn=wpos(-13.5,10.4,17.4);let player=spawn.clone(),yaw=0,pitch=-.28,vel=V(0,0,0),orbit=0,camDist=12.7;
function which(t){return t.zone||'deck'}
function isAvailable(t){return which(t)===zone && (!t.surface||player.y>=bellWaterY-.20) && (!t.hidden || (t.oct!==undefined?revealed[t.oct]:t.p.distanceTo(player)<2.65))}
function notice(s){$('status').textContent=s;$('status').classList.add('show');clearTimeout(notice.t);notice.t=setTimeout(()=>$('status').classList.remove('show'),3300)}
function aim(i){fullMap=false;selected=i;let t=tasks[i];if(which(t)!==zone){let entry=zone==='bell'?bellEntry:zone==='deck'&&which(t)==='bell'?bellEntry:zone==='deck'?entries.filter(e=>!e.bell).sort((a,b)=>a.inside.distanceTo(t.p)-b.inside.distanceTo(t.p))[0]:entries.filter(e=>!e.bell).sort((a,b)=>a.deck.distanceTo(which(t)==='bell'?bellExit:t.p)-b.deck.distanceTo(which(t)==='bell'?bellExit:t.p))[0];pointToward(entryTarget(entry));notice('Swim to '+entry.name+'; press R when close.');return}
 if(t.hidden&&!found.has(i)&&!isAvailable(t)){notice(t.hint);return}pointToward(t.p);$('hint').textContent=t.title+' · swim closer';notice('Swim toward '+t.title)}
function pointToward(p){let d=p.clone().sub(player);yaw=Math.atan2(-d.x,-d.z);pitch=Math.max(-.7,Math.min(.7,Math.asin(d.normalize().y)))}
function updateJournal(){for(const t of tasks)t.button.style.display=!!t.holiday===(journal==='holiday')?'block':'none';$('diveTab').classList.toggle('selected',journal==='dive');$('holidayTab').classList.toggle('selected',journal==='holiday');let d=tasks.filter(t=>!t.holiday).length,h=tasks.length-d;let df=[...found].filter(i=>!tasks[i].holiday).length,hf=found.size-df;$('count').textContent=df+' / '+d;$('giftCount').textContent=hf+' / '+h;$('hearts').textContent='◆'.repeat(df)+'◇'.repeat(d-df)}
$('diveTab').onclick=()=>{journal='dive';updateJournal()};$('holidayTab').onclick=()=>{journal='holiday';updateJournal()};
for(let i=0;i<tasks.length;i++){let d=tasks[i];d.button=document.createElement('button');d.button.className='goal';d.button.innerHTML='<span class="icon">'+d.icon+'</span>'+d.title;d.button.onclick=()=>aim(i);$('goalList').append(d.button);d.pin=document.createElement('button');d.pin.className='pin';d.pin.textContent=d.icon;d.pin.title=d.title;d.pin.setAttribute('aria-label',d.title);d.pin.onclick=()=>{if(player.distanceTo(d.p)<2.0&&isAvailable(d))discover(i);else aim(i)};$('markerLayer').append(d.pin)}
function chime(){try{let ctx=chime.ctx||(chime.ctx=new (window.AudioContext||window.webkitAudioContext)());ctx.resume();let t=ctx.currentTime;for(let [i,f] of [523.25,659.25,783.99].entries()){let o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t+i*.075);g.gain.linearRampToValueAtTime(.055,t+i*.075+.035);g.gain.exponentialRampToValueAtTime(.001,t+i*.075+.4);o.connect(g).connect(ctx.destination);o.start(t+i*.075);o.stop(t+i*.075+.42)}}catch(e){}}
function discover(i){let t=tasks[i];if(found.has(i)||!isAvailable(t))return;
 if(i===10&&![7,8,9].every(j=>found.has(j))){notice('Recover the two parcels and the missing star before lighting the tree.');journal='holiday';updateJournal();return}
 found.add(i);if(t.oct===0)analyticsEvent('reef_octopus_found');if(t.oct===1)analyticsEvent('sand_octopus_found');if(t.surface)analyticsEvent('air_pocket_reached');if(tasks.every((task,index)=>!task.holiday||found.has(index)))analyticsEvent('holiday_complete');if(i===4)cameraObj.visible=false;if(i>=7&&i<=9)gifts[i-7].visible=false;if(i===10)lightTree(true);if(i===16){jingle.visible=false;chime()}
 t.button.classList.add('found');t.pin.classList.add('got');t.pin.textContent='✓';updateJournal();notice(t.detail);if(t.holiday)chime();
 if(found.size===tasks.length){analyticsEvent('game_complete');setTimeout(()=>{$('done').classList.remove('hidden');playing=false},900);}
}
function nearest(){let a=tasks.map((t,i)=>({i,d:t.p.distanceTo(player)})).filter(t=>!found.has(t.i)&&isAvailable(tasks[t.i])).sort((a,b)=>a.d-b.d);return a[0]}
function inspect(){if(!playing)return;let n=nearest();if(!n||n.d>2.0){notice('Swim closer and look for movement or a little glint.');return}discover(n.i)}
let entryCooldown=0;
function transition(entry=nearbyEntry(),auto=false){if(!playing)return;if(!entries.includes(entry))entry=nearbyEntry();let target=entryTarget(entry);if(!auto&&player.distanceTo(target)>2.5){fullMap=false;pointToward(target);notice('Swim close to '+entry.name+' first.');return}zone=zone==='deck'?(entry.bell?'bell':'hold'):'deck';fullMap=false;first=zone==='bell'||zone==='hold';$('view').textContent=first?'Overview':'Diver view';player.copy(zone!=='deck'?entry.inside:entry.bell?bellReturn:entry.funnel?funnelMouth.clone().add(V(0,.45,0)):entry.deck.clone().add(V(0,1.3,0)));oldY=player.y;vel.set(0,0,0);yaw=zone==='hold'?entry.yaw:0;pitch=-.12;if(zone==='bell'){pointToward(bellPos(0,3.0,-.30));pitch=Math.min(.45,pitch)}camDist=zone==='hold'?6.6:zone==='bell'?4.2:12.7;cam.position.copy(player).add(V(0,6,-3));entryCooldown=2;
 if(zone==='hold')analyticsEvent('inside_wreck');if(zone==='bell')analyticsEvent('air_chamber_entered');
 notice(zone==='hold'?'Inside! Look for light through overhead openings. Toggle Overview for a cutaway.':zone==='bell'?'Inside the enclosed air chamber! Rise toward the rippling waterline. R returns through its side opening.':'Back outside through '+entry.name+'.');canvas.focus();
}
$('zone').onclick=()=>transition();$('path').onclick=()=>{fullMap=false;pointToward(entryTarget());notice('Follow the teal hatch marker. Rise or sink to match it; press R when close.')};
$('map').onclick=()=>{if(zone!=='deck'){first=false;$('view').textContent='Diver view';camDist=zone==='bell'?4.2:10;notice('Cutaway view: explore the chamber.');return}fullMap=!fullMap;first=false;$('view').textContent='Diver view';notice(fullMap?'Whole ship · choose a dive location or swim back to your diver.':'Back to your diver.');canvas.focus()};

function pointIn(p,poly){let x=p.x,z=p.z,c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if(((a[1]>z)!=(b[1]>z))&&(x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]))c=!c}return c}
function collision(p){if(zone==='bell'){let q=bellLocal(p);if(q.y<.30||q.y>bellH+.13||Math.hypot(q.x,q.z)>bellR-.17)return true;return false}if(zone==='hold'){let q=hold.worldToLocal(p.clone());if(entryDetailLoaded&&q.z>-6.65&&q.z<-2.77&&Math.abs(q.x)>1.95)return true;if(q.x<-4.05||q.x>4.05||q.y<.30||q.y>3.75||q.z<-7.12||q.z>31.12)return true;if([[.16,-.5,3.5],[8.1,.35,3.45],[17.0,-.35,3.25],[25.5,.50,3.95]].some(([z,c,w])=>Math.abs(q.z-z)<.28&&Math.abs(q.x-c)>w/2-.23))return true;if(q.y<2.25&&q.z>10.45&&q.z<15.55&&Math.abs(q.x)>1.75)return true;if(q.y<2.65&&q.z>18.4&&q.z<21.4&&Math.abs(q.x)>2.45)return true;return false}if(p.y<.32||p.y>17.3||Math.abs(p.x)>78||Math.abs(p.z)>52)return true;const q=lpos(p);const bc=bellLocal(p);if(bc.y>.02&&bc.y<bellH+.35&&Math.hypot(bc.x,bc.z)<bellR+.1&&!(Math.abs(bc.x)<.78&&bc.z>bellR-.26&&bc.y>1.1&&bc.y<2.8))return true;if(q.y<.19&&q.y>-4.8&&pointIn(q,trace)&&!((entries.some(e=>e.poly&&pointIn(q,e.poly)))&&q.y>-1.36))return true;let fq=funnelLocal(p),fr=Math.hypot(fq.x,fq.z);if(fq.y>-.1&&fq.y<5.15&&fr>1.41&&fr<2.13)return true;if(q.y>-.1&&q.y<2.85&&pointIn(q,midFoot))return true;if([2.7,5.35,7.65].some((y,i)=>Math.abs(q.y-y)<.16&&pointIn(q,[midFoot,bridgeFoot,upperFoot][i])))return true;if(q.y>-.06&&q.y<.82&&Math.abs(q.x+3.15)<1.14&&Math.abs(q.z+.42)<.72)return true;if(q.y<.87&&q.y>0&&Math.hypot(q.x-1.9,q.z+1.34)<.43)return true;return false}
function start(){zone='deck';journal='dive';first=false;fullMap=false;camDist=9.2;player.copy(spawn);oldY=player.y;cam.position.copy(player).add(V(3,6,9));vel.set(0,0,0);found.clear();cameraObj.visible=true;jingle.visible=true;gifts.forEach(g=>g.visible=true);revealed=[false,false];lightTree(false);$('section').textContent='Grand Cayman · aft working deck';$('zone').textContent='Enter hold · R';$('view').textContent='Diver view';for(let d of tasks){d.button.classList.remove('found');d.pin.classList.remove('got');d.pin.textContent=d.icon}updateJournal();$('intro').classList.add('hidden');$('done').classList.add('hidden');playing=true;pointToward(wpos(-32.0,4.0,7.4));canvas.focus()}
$('start').onclick=()=>{start();analyticsEvent('dive_start')};$('reset').onclick=()=>{start();analyticsEvent('dive_start');analyticsEvent('dive_restart')};$('keep').onclick=()=>{$('done').classList.add('hidden');playing=true;canvas.focus()};$('inspect').onclick=inspect;
$('view').onclick=()=>{fullMap=false;first=!first;$('view').textContent=first?'Overview':'Diver view';notice(first?'First-person dive':'Follow your diver');canvas.focus()};
$('photo').onclick=()=>{renderDive();canvas.toBlob(blob=>{if(!blob){notice('Photo unavailable');return;}const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Kittiwake-dive-'+Date.now()+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);notice('Photo saved without the HUD.');},'image/png');};$('cleanView').onclick=()=>{const on=document.body.classList.toggle('clean-view');$('cleanView').textContent=on?'Show HUD':'Clean view';canvas.focus()};$('light').classList.toggle('active',light);$('light').onclick=()=>{light=!light;$('light').classList.toggle('active',light);canvas.focus()};
function toggleTrim(){trim=!trim;$('trim').classList.toggle('active',trim);$('trim').textContent=trim?'Trim on · C':'Trim · C';canvas.focus()}
$('trim').onclick=toggleTrim;let keys=new Set();
window.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.repeat)return;if(e.code==='KeyH')$('cleanView').click();if(e.code==='KeyE')inspect();if(e.code==='KeyC')toggleTrim();if(e.code==='KeyV')$('view').click();if(e.code==='KeyF')aim(selected);if(e.code==='KeyR')transition()});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());
let drag=null;canvas.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,e.pointerId];canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!drag||drag[2]!==e.pointerId)return;yaw-=(e.clientX-drag[0])*.004;pitch=Math.max(-1.0,Math.min(1.0,pitch-(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY,e.pointerId]});for(let n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,()=>drag=null);
canvas.addEventListener('wheel',e=>{e.preventDefault();camDist=Math.max(3.8,Math.min(zone==='hold'?12:30,camDist+e.deltaY*.012))},{passive:false});
let joy={x:0,y:0},rise=false,sink=false;function joyMove(e){let b=$('joy').getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,len=Math.hypot(x,y);if(len>32){x*=32/len;y*=32/len}joy={x:x/32,y:y/32};$('knob').style.transform='translate('+x+'px,'+y+'px)'}
$('joy').onpointerdown=e=>{$('joy').setPointerCapture(e.pointerId);joyMove(e)};$('joy').onpointermove=e=>{if($('joy').hasPointerCapture(e.pointerId))joyMove(e)};for(let n of ['pointerup','pointercancel','lostpointercapture'])$('joy').addEventListener(n,()=>{joy={x:0,y:0};$('knob').style.transform='' });
for(let [id,set] of [['rise',v=>rise=v],['sink',v=>sink=v]]){let e=$(id);e.onpointerdown=a=>{e.setPointerCapture(a.pointerId);set(true)};for(let n of ['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,()=>set(false))}
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();joy={x:0,y:0};rise=sink=false}});
let qualityMode=0;
function renderQuality(){const mobile=innerWidth<800||matchMedia('(pointer: coarse)').matches;const high=qualityMode===1||(qualityMode===0&&!mobile);const basic=qualityMode===2;renderer.setPixelRatio(Math.min(devicePixelRatio,high?1.65:basic?1:1.25));renderer.shadowMap.enabled=!basic;premiumGraphics=high&&!basic;composer.setPixelRatio(Math.min(devicePixelRatio,1.25));marineGeometry.setDrawRange(0,basic?220:high?860:480);$('quality').textContent=qualityMode===1?'Quality: high':qualityMode===2?'Quality: basic':'Quality: auto';}
$('quality').onclick=()=>{qualityMode=(qualityMode+1)%3;renderQuality();resize();canvas.focus();};
function resize(){renderQuality();renderer.setSize(innerWidth,innerHeight,false);composer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}window.addEventListener('resize',resize);resize();
let time=0,last=performance.now(),oldY=player.y,rate=0,warnTimer=0;
function update(now){requestAnimationFrame(update);playingTick(now,playing);let dt=Math.min(.04,(now-last)/1000);last=now;time+=dt;waterUniform.time.value=time;for(let x of fans)x.fan.rotation.z=.06*Math.sin(time*1.1+x.phase);
hold.visible=zone==='hold';ship.visible=zone!=='hold';waveSurface.visible=zone==='deck';bellShell.visible=zone!=='bell'||first;bellWater.visible=zone==='bell';bellWaterline.visible=zone==='bell';bellLamp.visible=zone==='bell';bellDoorLight.visible=zone==='bell';bowStar.visible=bowGift.visible=rescueGift.visible=zone==='deck';roofParts.visible=zone==='hold'&&first;wallsUpper.visible=zone==='hold'&&first;for(const o of blendHoldHigh)o.visible=zone==='hold'&&first;for(const shaft of skyShafts)shaft.visible=zone==='hold'&&first;for(const mixer of blendMixers)mixer.update(dt);interiorFill.visible=zone==='hold';interiorFill.intensity=.27;hemi.intensity=zone==='hold'?.68:zone==='bell'?.48:3.2;sun.intensity=zone==='hold'?.13:zone==='bell'?.17:3.1;renderer.toneMappingExposure=zone==='hold'?1.16:1.13;scene.fog.density=zone==='hold'?.024:zone==='bell'?.015:fullMap?.004:.020;scene.background.set(zone==='hold'?0x102e3c:zone==='bell'?0x102a32:0x317e9b);scene.fog.color.set(zone==='hold'?0x102e3c:zone==='bell'?0x102a32:0x317e9b);entryCooldown=Math.max(0,entryCooldown-dt); // cutaway view in overview, full curved ribs in diver view
for(let i=0;i<2;i++){let o=[oct1,oct2][i],d=player.distanceTo(octBase[i]);if(zone==='deck'&&d<2.35&&light)revealed[i]=true;let target=octBase[i].clone().add(i===0?V(-.32,.06,.16):V(.01,.05,-.45));o.position.lerp(revealed[i]?target:octBase[i],dt*2.1);o.visible=revealed[i];}
for(let i=0;i<gifts.length;i++){let o=gifts[i];o.visible=!found.has(i+7)&&(i===2?zone==='hold':zone==='deck');o.rotation.y+=dt*.30;o.position.y=giftBase[i].y+Math.sin(time*1.75+i)*.026;}
holidayBulbs.forEach((b,i)=>b.scale.setScalar(.92+.15*Math.sin(time*3+i*.66)));bowStar.rotation.y=time*.26;jingle.rotation.z=.10*Math.sin(time*1.9);jingle.visible=zone==='bell'&&!found.has(16)&&player.distanceTo(jinglePos)<1.65;
ray.visible=zone==='deck';let a=time*.13;ray.position.set(7+Math.cos(a)*12,5.0+Math.sin(a*.9)*1.3,Math.sin(a)*9);ray.rotation.y=Math.atan2(Math.sin(a),-Math.cos(a));for(let {wing,side} of wings)wing.rotation.z=side*Math.sin(time*2.7)*.27;
let loc=lpos(player);upperRoof.visible=!(zone==='deck'&&!first&&!fullMap&&loc.y>5.35&&loc.y<7.8&&pointIn(loc,upperFoot));bridgeRoof.visible=!(zone==='deck'&&!first&&!fullMap&&loc.y>2.7&&loc.y<5.5&&pointIn(loc,bridgeFoot));$('goals').classList.toggle('hidden',fullMap);let roomZ=player.z-hold.position.z,nearestHatch=nearbyEntry(),nearestDist=player.distanceTo(entryTarget(nearestHatch));
$('section').textContent=zone==='bell'?'Enclosed air chamber · '+(player.y>bellWaterY?'above the waterline':'below the waterline'):zone==='hold'?'Below deck · '+(roomZ>25.5?'lightwell bay':roomZ>17?'dark machinery passage':roomZ>8?'engine bay':roomZ>0?'open lightwell':'ribbed access bay'):(loc.x<-38?'Grand Cayman · bow':loc.x<-15?'Grand Cayman · bridge & midship':loc.x<-8?'Grand Cayman · open funnel':loc.x>6.5?'Grand Cayman · rescue deck':'Grand Cayman · aft working deck');$('depth').style.display=zone!=='deck'?'none':'flex';let can=nearestDist<2.5;$('zone').classList.toggle('active',can);$('zone').textContent=can?(zone==='deck'?'Enter '+nearestHatch.name+' · R':'Exit '+nearestHatch.name+' · R'):(zone==='deck'?'Hatch ':'Exit ')+Math.round(nearestDist)+'m '+(entryTarget(nearestHatch).y-player.y>1?'▲':entryTarget(nearestHatch).y-player.y<-1?'▼':'')+' · R';$('map').classList.toggle('active',fullMap);$('mapStops').classList.toggle('hidden',!fullMap);
if(playing){yaw+=((keys.has('ArrowLeft')?1:0)-(keys.has('ArrowRight')?1:0))*dt*1.5;pitch=Math.max(-1,Math.min(1,pitch+((keys.has('ArrowUp')?1:0)-(keys.has('ArrowDown')?1:0))*dt));
let forward=V(-Math.sin(yaw),0,-Math.cos(yaw)),right=V(Math.cos(yaw),0,-Math.sin(yaw));let f=(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0)-joy.y,r=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0)+joy.x,u=(keys.has('Space')||rise?1:0)-(keys.has('ShiftLeft')||keys.has('ShiftRight')||sink?1:0);let wanted=forward.multiplyScalar(f).addScaledVector(right,r).add(V(0,u*.72,0));if(wanted.length()>1)wanted.normalize();if(wanted.length()>.15)fullMap=false;wanted.multiplyScalar(trim?1.2:3.75);vel.lerp(wanted,1-Math.exp(-dt*5.5));for(let k of ['x','y','z']){let next=player.clone();next[k]+=vel[k]*dt;if(!collision(next))player.copy(next);else vel[k]=0}
if(zone==='deck'&&entryCooldown===0){let local=lpos(player),bc=bellLocal(player);if(Math.abs(bc.x)<.74&&bc.z<bellR+.31&&bc.z>bellR-.28&&bc.y>1.13&&bc.y<2.78&&f>0)transition(bellEntry,true);
else if(u<0){let fq=funnelLocal(player);if(fq.y<2.25&&fq.y>-.1&&Math.hypot(fq.x,fq.z)<1.36){transition(funnelEntry,true)}else{let entered=entries.filter(e=>e.poly).find(e=>{let center=lpos(e.deck);return local.y<.58&&local.y>-.95&&(pointIn(local,e.poly)||Math.hypot(local.x-center.x,local.z-center.z)<.71)});if(entered)transition(entered,true)}}}
else if(zone==='bell'&&entryCooldown===0){let bc=bellLocal(player),q=bellLocal(player.clone().add(vel.clone().multiplyScalar(.25)));if(Math.abs(bc.x)<.74&&bc.z>bellR-.28&&bc.y>1.1&&bc.y<2.8&&q.z>bc.z+.08)transition(bellEntry,true)}
if(zone==='bell'&&oldY<bellWaterY&&player.y>=bellWaterY){analyticsEvent('air_pocket_reached');pitch=-.12;notice('Above the shimmering waterline. Look around!')}let actual=(player.y-oldY)/Math.max(dt,.001);oldY=player.y;rate=T.MathUtils.lerp(rate,actual,dt*5);if(Math.abs(rate)>1.15)warnTimer+=dt;else warnTimer=Math.max(0,warnTimer-dt*2);let warn=warnTimer>.35;$('depth').classList.toggle('warn',warn);$('rate').textContent=warn?(rate>0?'▲ Rising too fast':'▼ Descending too fast'):'● Steady';$('depthVal').textContent=(21-player.y).toFixed(1)+' m';let n=nearest();$('inspect').textContent=n&&n.d<=2?'Inspect '+tasks[n.i].title+' · E':'Inspect · E';$('hint').textContent=n&&n.d<=2?'Close enough to inspect.':(zone==='bell'?'Rise toward the shimmering waterline. R exits at the opening.':zone==='hold'?'Swim through the open bulkheads; R exits by a teal marker.':'Swim toward a landmark or use a journal clue.');
}
diver.position.copy(player);diver.rotation.y=yaw;body.rotation.x=.07*Math.sin(time*2.2);let pace=vel.length();if(diverAssetMix){diverAssetMix.update(dt*(.38+Math.min(1.3,pace*.28)));diverAsset.rotation.x=-.025*Math.sin(time*1.8);}
if(zone==='hold'&&playing){
  let q=hold.worldToLocal(player.clone()),sz=-Math.cos(yaw)>=0?1:-1;
  let target=V(.72+.35*Math.sin(time*.45),1.55+.16*Math.sin(time*1.1),T.MathUtils.clamp(q.z+sz*5.6,-5.8,29.2));
  if(!buddyActive){buddy.position.copy(target);buddyActive=true;}
  else buddy.position.lerp(target,1-Math.exp(-dt*(buddy.position.distanceTo(q)<4.0?9:2.2)));
  buddy.visible=buddy.position.distanceTo(q)>2.8;buddy.rotation.y=sz===1?Math.PI:0;buddy.rotation.z=sz===1?hold.rotation.z:-hold.rotation.z;
  buddyBody.rotation.x=.04*Math.sin(time*1.7);if(buddyAssetMix){buddyAssetMix.update(dt*.93);buddyAsset.rotation.x=.028*Math.sin(time*1.8);}
  buddyLegs.forEach(({leg,ankle},i)=>{let s=Math.sin(time*3.6+i*Math.PI);leg.rotation.x=.27*s;ankle.rotation.x=-.21*s;});
  buddyTorch.visible=buddy.visible;buddyTorch.position.copy(buddy.position).add(V(.25,-.09,-sz*.2));buddyTorch.target.position.copy(buddy.position).add(V(.25,-.48,sz*5));
  for(let {b,offset} of buddyBubbles){let age=(time*.8+offset)%2.2;b.visible=first&&buddy.visible;b.position.copy(buddy.position).add(V(.035*Math.sin(age*3+offset),.2+age*.7,sz*(.48-age*.08)).applyAxisAngle(V(0,0,1),-hold.rotation.z));b.scale.setScalar(.6+age*.23);}
}else{buddy.visible=false;buddyTorch.visible=false;buddyActive=false;for(let {b} of buddyBubbles)b.visible=false;}

legs.forEach(({leg,ankle},i)=>{let s=Math.sin(time*(2.6+pace*.85)+i*Math.PI);leg.rotation.x=s*(.13+pace*.14);ankle.rotation.x=-s*.28});diver.visible=!first;
let dir=V(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));marineUniform.clock.value=time;marineUniform.center.value.copy(player);marineUniform.look.value.copy(dir);marineUniform.torch.value=light?1:0;marineSnow.visible=playing&&!fullMap;
if(fullMap&&zone==='deck'){let desired=shipCenter.clone().add(V(3,64,-72));cam.position.lerp(desired,.12);cam.lookAt(shipCenter);cam.fov=59}else if(first){cam.position.copy(player).add(V(.012*Math.sin(time*1.8),.05+.022*Math.sin(time*2.4),0));cam.lookAt(cam.position.clone().add(dir));cam.rotateZ(.007*Math.sin(time*1.8));cam.fov=75}else{let offset=V(Math.sin(yaw)*camDist*(zone!=='deck'?.32:.65),camDist*(zone!=='deck'?1.03:.26-pitch*.18),Math.cos(yaw)*camDist*(zone!=='deck'?.32:.65));let desire=player.clone().add(offset);if(zone==='deck'){for(let j=0;j<3;j++){let delta=desire.clone().sub(player),length=delta.length();cameraRay.set(player,delta.normalize());cameraRay.far=length-.18;let hit=cameraRay.intersectObjects(cameraBlockers.filter(o=>o.visible),false)[0];if(!hit)break;if(j<2)desire.y+=4.8;else desire=player.clone().addScaledVector(delta,Math.max(1.2,hit.distance-.30));}}cam.position.lerp(desire,.15);if(zone==='deck'){let v=cam.position.clone().sub(player),len=v.length();cameraRay.set(player,v.normalize());cameraRay.far=len-.12;if(cameraRay.intersectObjects(cameraBlockers.filter(o=>o.visible),false).length)cam.position.copy(desire)}cam.lookAt(player.clone().addScaledVector(V(-Math.sin(yaw),0,-Math.cos(yaw)),zone==='bell'?.4:zone==='hold'?1.30:3.15));cam.fov=59}cam.updateProjectionMatrix();spot.position.copy(player);spot.target.position.copy(player).addScaledVector(dir,7);spot.intensity=light?(zone==='hold'?100:zone==='bell'?24:28):0;
for(const b of bubbles){b.age+=dt;if(b.age>3.2)b.age=0;b.o.position.copy(diver.position).add(V(Math.sin(b.age*2+b.off*12)*.15,b.age*.82+.25,Math.cos(b.age*1.8+b.off*12)*.13));b.o.scale.setScalar(.6+b.age*.35)}
if(zone==='deck')for(const mixer of schoolMixers)mixer.update(dt);for(const f of fish){f.f.visible=zone==='deck';let a=f.a+time*f.spd,cx=[-5,9,16,-25,-44][f.school],cz=[3,3,-4,8,12][f.school];f.f.position.set(cx+Math.cos(a)*f.r,f.y+Math.sin(a*2)*.5,cz+Math.sin(a)*f.r*.7);f.f.rotation.y=Math.atan2(-Math.sin(a),Math.cos(a)) + Math.PI;f.tail.rotation.y=Math.sin(time*8+f.a)*.5;f.f.rotation.z=.10*Math.sin(a*2+f.a);f.f.rotation.x=.045*Math.sin(a*3)}
for(let o of octos){o.head.scale.y=1.09+.065*Math.sin(time*2);for(let j=0;j<8;j++)for(let k=0;k<5;k++){let a=j*Math.PI/4+Math.sin(time*1.9+j*.8+k*.6)*.17,r=.13+k*.09;let seg=o.arms[j][k];seg.position.set(Math.cos(a)*r,.055+.032*Math.sin(time*2+j+k),Math.sin(a)*r);seg.rotation.y=-a+Math.PI/2}}
for(let i=0;i<tasks.length;i++){let t=tasks[i];let p=t.p.clone().add(V(0,.4,0)).project(cam);let screenX=(p.x*.5+.5)*innerWidth,screenY=(-p.y*.5+.5)*innerHeight;let blocked=screenX<(innerWidth<700?156:260)&&screenY>100&&screenY<(innerWidth<700?270:450);let visible=playing&&!!t.holiday===(journal==='holiday')&&which(t)===zone&&!blocked&&p.z>-1&&p.z<1&&Math.abs(p.x)<.95&&Math.abs(p.y)<.89&&t.p.distanceTo(cam.position)<30;t.pin.style.display=visible&&!fullMap&&(!t.hidden||(t.oct!==undefined?revealed[t.oct]&&t.p.distanceTo(player)<2.4:t.p.distanceTo(player)<2.65))&&!((t.hidden||i===4)&&found.has(i))?'grid':'none';t.pin.style.left=(p.x*.5+.5)*innerWidth+'px';t.pin.style.top=(-p.y*.5+.5)*innerHeight+'px'}
let pp=entryTarget().clone().add(V(0,.5,0)).project(cam);portalPin.style.display=playing&&!fullMap&&pp.z>-1&&pp.z<1&&Math.abs(pp.x)<.92&&Math.abs(pp.y)<.86?'grid':'none';portalPin.style.left=(pp.x*.5+.5)*innerWidth+'px';portalPin.style.top=(-pp.y*.5+.5)*innerHeight+'px';portalPin.textContent=zone==='deck'?'↧':'↥';renderDive(dt);
}
cam.position.copy(spawn).add(V(3,5,7));pointToward(wpos(-32.0,4.0,7.4));requestAnimationFrame(update);
