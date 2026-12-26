"""Original smooth animated creatures, not footage/specimen scans.
Green-turtle-like, silver jack, humpback-like whale, southern stingray-like."""
import bpy,math,random
from pathlib import Path
from mathutils import Vector
P=Path(__file__).resolve().parent.parent;random.seed(481)
def clear():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def g(x,y,z):return (x,-z,y)
def mat(n,c,rough=.54,metal=.03):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*c,1);bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal;m.use_backface_culling=False;return m
def mesh(n,verts,faces,mats,indices=None):
 m=bpy.data.meshes.new(n);m.from_pydata([g(*p) for p in verts],[],faces);m.update()
 o=bpy.data.objects.new(n,m);bpy.context.collection.objects.link(o)
 for b in mats:m.materials.append(b)
 for i,f in enumerate(m.polygons):f.use_smooth=True;f.material_index=indices[i] if indices else 0
 return o
def ellipsoid(n,center,radii,m):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,location=g(*center))
 o=bpy.context.object;o.name=n;o.scale=(radii[0],radii[2],radii[1]);o.data.materials.append(m)
 for f in o.data.polygons:f.use_smooth=True
 return o
def skin(n,rows,mats,sides=32):
 # Stations along the swimming axis; smooth varying section and countershading.
 verts=[];faces=[];mi=[]
 for z,x,y,cy in rows:
  for j in range(sides):
   a=j*math.tau/sides;verts.append((x*math.cos(a),cy+y*math.sin(a),z))
 for i in range(len(rows)-1):
  for j in range(sides):
   faces.append((i*sides+j,i*sides+(j+1)%sides,(i+1)*sides+(j+1)%sides,(i+1)*sides+j));mi.append(1 if math.sin((j+.5)*math.tau/sides)<-.28 else 0)
 faces.extend([tuple(range(sides))[::-1],tuple(range((len(rows)-1)*sides,len(rows)*sides))]);mi.extend([0,0])
 return mesh(n,verts,faces,mats,mi),verts
def morph(o,verts,fn,period):
 # Two-sided continuous deformation of tails/fins with sinusoidal interpolation.
 o.shape_key_add(name='Basis');ks=[]
 for k,phase in enumerate([1,-1]):
  sk=o.shape_key_add(name='Swim_'+str(k))
  for v,p in zip(sk.data,verts):v.co=g(*fn(p,phase))
  ks.append(sk)
 frames=list(range(1,period+2,max(1,period//12)))+[period+1]
 for f in sorted(set(frames)):
  a=math.sin(math.tau*(f-1)/period)
  for k,sk in enumerate(ks):sk.value=max(0,a if k==0 else -a);sk.keyframe_insert(data_path='value',frame=f)
def patchfin(n,points,m,axis='y',th=.012):
 # Thick tapered smooth fin outline, with central surface and rounded edge.
 c=tuple(sum(p[k] for p in points)/len(points) for k in range(3))
 ai={'x':0,'y':1,'z':2}[axis]
 vv=[];ff=[]
 for sign in [1,-1]:
  for p in [c]+points:
   q=list(p);q[ai]+=sign*th*(1 if p is c else .20);vv.append(q)
 k=len(points)+1
 for j in range(len(points)):
  a=1+j;b=1+(j+1)%len(points);ff.extend([(0,a,b),(k,k+b,k+a),(a,k+a,k+b,b)])
 return mesh(n,vv,ff,[m]),vv
def tube(n,points,radii,material,nseg=10):
 # Small edge/stiffener curve with changing radius.
 verts=[];faces=[]
 for k,(x,y,z) in enumerate(points):
  a=Vector(points[min(k+1,len(points)-1)])-Vector(points[max(k-1,0)])
  if a.length<1e-7:a=Vector((0,0,1))
  a.normalize();b=a.cross(Vector((0,1,0)))
  if b.length<1e-5:b=a.cross(Vector((1,0,0)))
  b.normalize();c=a.cross(b)
  for j in range(nseg):
   t=j*math.tau/nseg
   p=Vector((x,y,z))+radii[k]*(math.cos(t)*b+math.sin(t)*c);verts.append(tuple(p))
 for k in range(len(points)-1):
  for j in range(nseg):faces.append((k*nseg+j,k*nseg+(j+1)%nseg,(k+1)*nseg+(j+1)%nseg,(k+1)*nseg+j))
 return mesh(n,verts,faces,[material])
def export(name,period):
 sc=bpy.context.scene;sc.frame_start=1;sc.frame_end=period+1;sc.render.fps=24;sc.frame_set(1)
 bpy.ops.wm.save_as_mainfile(filepath=str(P/'blender'/f'{name}.blend'))
 bpy.ops.export_scene.gltf(filepath=str(P/'models'/f'{name}.glb'),export_format='GLB',export_yup=True,export_animations=True)
# Turtle: shell with individually colored scute plates, carapace rim, plastron, head and paddles.
clear();olive=mat('Olive brown shell',(.18,.19,.065),.65);gold=mat('Subtle amber shell seam',(.37,.30,.115),.68);belly=mat('Cream plastron',(.46,.44,.23),.7);skinmat=mat('Mottled olive skin',(.23,.30,.145),.72);scale=mat('Dark olive scales',(.09,.14,.065),.74);eye=mat('Deep glossy eye',(.013,.018,.012),.18);edge=mat('Carapace edge',(.25,.22,.075),.63)
scutes=[mat('Scute '+str(i),(.14+.035*i,.17+.020*i,.057+.011*i),.65) for i in range(5)]
# Curved shell, with radial and concentric scute color variation.
N,M=64,22;verts=[];faces=[];mi=[]
def shellpt(a,t):
 return (.48*math.cos(a)*math.sin(t),.057+.27*math.cos(t),.67*math.sin(a)*math.sin(t))
for j in range(M+1):
 t=(j/M)*math.pi/2
 for i in range(N):verts.append(shellpt(i*math.tau/N,t))
for j in range(M):
 for i in range(N):
  q=j*N+i;faces.append((q,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
  # irregular tones give natural overlapping shell plates without a texture scan
  sect=int((i+2*(j//6))/(N/12))%12;band=j//6
  mi.append((sect*7+band*3)%5)
mesh('Carapace dome',verts,faces,scutes,mi)
ellipsoid('Plastron',(0,.015,0),(.47,.115,.655),belly)
# segmented carapace seam lines curved on top plus edge rim
for a in [i*math.tau/12 for i in range(12)]:
 pts=[shellpt(a,t*math.pi/2/12) for t in range(4,13)]
 tube('Scute radial joint',[(x,y+.003,z) for x,y,z in pts],[.006]*len(pts),edge,8)
for t in [math.pi*.19,math.pi*.36,math.pi*.497]:
 pts=[shellpt(i*math.tau/64,t) for i in range(65)]
 tube('Shell contour',[(x,y+.002,z) for x,y,z in pts],[.008 if t<1.5 else .018]*len(pts),gold,8)
ellipsoid('Neck',(0,.025,-.68),(.12,.12,.22),skinmat)
ellipsoid('Head',(0,.08,-.88),(.145,.135,.23),skinmat)
ellipsoid('Turtle beak',(0,.015,-1.02),(.12,.045,.11),belly)
for s in (-1,1):
 ellipsoid('Eye',(s*.125,.119,-.945),(.025,.027,.029),eye)
 for j in range(6):
  ellipsoid('Head scale',(s*(.115+random.random()*.012),.035+random.random()*.115,-.78-random.random()*.12),(.009,.015,.02),scale)
for side in (-1,1):
 for front in (True,False):
  if front:
   pts=[(side*x,y,z) for x,y,z in [(.28,.018,-.38),(.52,.02,-.49),(.78,.05,-.43),(1.03,.03,-.19),(1.15,-.015,.18),(1.04,-.04,.28),(.82,-.025,.16),(.54,.005,-.12),(.36,.012,-.16)]]
  else:
   pts=[(side*x,y,z) for x,y,z in [(.31,.01,.38),(.49,.02,.43),(.65,.02,.63),(.63,0,.80),(.49,-.018,.77),(.32,0,.57)]]
  o,v=patchfin('Front flipper' if front else 'Rear flipper',pts,skinmat,th=.035 if front else .023)
  morph(o,v,lambda p,a:(p[0],p[1]+a*(.34 if front else .095)*max(0,(abs(p[0])-.29)/(.86 if front else .38))**1.45,p[2]+a*.055*max(0,abs(p[0])-.29)),72)
ellipsoid('Small tail',(0,-.015,.66),(.05,.055,.13),skinmat)
export('sea-turtle',72)
# Pelagic jack-style fish, silver flank, countershading, long forked tail and gill plates.
clear();dorsal=mat('Steel blue back',(.095,.27,.32),.34,.16);silver=mat('Silver flank',(.42,.53,.51),.30,.26);fin=mat('Slate translucent fin',(.15,.27,.27),.48,.04);eye=mat('Eye',(.012,.018,.021),.16);gill=mat('Gill line',(.075,.15,.16),.67)
rows=[(-.50,.012,.02,0),(-.44,.06,.076,0),(-.34,.108,.13,0),(-.19,.14,.178,0),(0,.148,.18,0),(.18,.112,.134,0),(.36,.06,.07,0),(.48,.025,.029,0),(.54,.016,.02,0)]
o,v=skin('Streamlined jack body',rows,[dorsal,silver],36)
sway=lambda p,a:(p[0]+a*.12*max(0,(p[2]+.12)/.92)**1.8,p[1],p[2])
morph(o,v,sway,24)
for name,pts in [('Forked tail',[(0,.026,.50),(0,.26,.82),(0,.08,.70),(0,0,.61),(0,-.09,.70),(0,-.25,.82),(0,-.023,.50)]),('Swept dorsal',[(0,.16,-.18),(0,.33,-.06),(0,.25,.12),(0,.10,.38)]),('Anal fin',[(0,-.10,.08),(0,-.19,.23),(0,-.064,.39)])]:
 o,v=patchfin(name,pts,fin,axis='x',th=.012);morph(o,v,sway,24)
for side in (-1,1):
 o,v=patchfin('Pectoral fin',[(side*.105,.01,-.27),(side*.245,-.052,-.02),(side*.16,-.09,.13),(side*.10,-.055,.06)],fin,th=.012);morph(o,v,sway,24)
 ellipsoid('Glossy eye',(side*.074,.035,-.385),(.019,.023,.023),eye)
 pts=[(side*(.12-.02*abs(t)),.105*t,-.24-.044*(1-t*t)) for t in [i/5-1 for i in range(11)]]
 tube('Gill groove',pts,[.004]*len(pts),gill,6)
export('pelagic-jack',24)
# Long-finned whale silhouette: robust tapered body, tubercled head and split flukes.
clear();whaleBack=mat('Blue grey whale',(.045,.09,.12),.73);whaleWhite=mat('Pale throat and flippers',(.26,.34,.36),.77);fin=mat('Dark flukes',(.035,.075,.105),.7);eye=mat('Eye',(.008,.012,.016),.38)
rows=[(-3.75,.12,.15,.08),(-3.56,.44,.43,.07),(-3.18,.70,.69,.04),(-2.54,.86,.84,0),(-1.58,.92,.92,-.035),(-.5,.87,.88,0),(.65,.66,.68,.02),(1.7,.43,.43,.06),(2.65,.23,.23,.07),(3.35,.13,.14,.04),(3.75,.08,.09,.02)]
o,v=skin('Whale body',rows,[whaleBack,whaleWhite],44)
swim=lambda p,a:(p[0],p[1]+a*.42*max(0,(p[2]+.45)/4.5)**1.65,p[2])
morph(o,v,swim,96)
o,v=patchfin('Broad split flukes',[(-.07,0,3.46),(-1.05,.05,3.5),(-1.87,.08,4.0),(-1.66,.03,4.35),(-.84,0,4.18),(0,-.01,3.87),(.84,0,4.18),(1.66,.03,4.35),(1.87,.08,4.0),(1.05,.05,3.5),(.07,0,3.46)],fin,th=.10);morph(o,v,swim,96)
o,v=patchfin('Small swept dorsal',[(0,.64,.43),(0,1.02,1.2),(0,.75,1.50),(0,.47,1.95)],fin,axis='x',th=.085);morph(o,v,swim,96)
for s in (-1,1):
 o,v=patchfin('Long pectoral',[(s*.69,-.15,-2.18),(s*1.30,-.27,-1.72),(s*2.38,-.39,-.68),(s*2.65,-.48,-.13),(s*2.48,-.49,.19),(s*1.49,-.42,-.34),(s*.72,-.26,-1.00)],whaleWhite,th=.085)
 morph(o,v,lambda p,a:(p[0],p[1]+a*.27*max(0,(abs(p[0])-.7)/2)**1.5,p[2]),96)
 ellipsoid('Small eye',(s*.69,.07,-3.13),(.044,.046,.055),eye)
 # raised longitudinal throat pleats
 for i in range(5):
  x=s*(.10+i*.11);pts=[(x,-.28-j*.052,-3.12+j*.21) for j in range(9)];tube('Throat groove',pts,[.024]*len(pts),whaleBack,8)
 for j in range(5):
  ellipsoid('Rostrum tubercle',(s*(.16+j*.10),.44+j*.017,-3.35+j*.08),(.07,.055,.09),whaleBack)
export('rare-whale',96)
# Stingray: rounded diamond-shaped disc with eyes/spiracles, a long tapered whip.
clear();top=mat('Sand olive dorsal',(.18,.23,.16),.74);bottom=mat('Pale Ray belly',(.44,.44,.30),.75);edge=mat('Ray subtle mottling',(.24,.25,.16),.74);black=mat('Ray eye',(.015,.025,.018),.3)
N,M=48,22;verts=[];face=[];mi=[];params=[]
def rpos(u,v,up,a):
 q=abs(u);x=1.13*u;front=-.68+.73*q**1.45;back=.70-.69*q**1.38
 z=front+(back-front)*v;y=.018+a*.23*q**1.55*math.sin(math.pi*(v+.18))
 th=(.058*(1-q)**1.35+.011)*math.sin(math.pi*v)**.66
 return x,y+(th if up else -.6*th),z
for up in (True,False):
 for i in range(N+1):
  for j in range(M+1):
   p=(-1+2*i/N,j/M,up);params.append(p);verts.append(rpos(*p,0))
S=(N+1)*(M+1)
for up in range(2):
 for i in range(N):
  for j in range(M):
   x=up*S+i*(M+1)+j; f=(x,x+M+1,x+M+2,x+1)
   face.append(f if up==0 else f[::-1]);mi.append(1 if up else (2 if (i//4+j//5)%13==0 else 0))
for i in range(N):
 for j in [0,M]:
  x=i*(M+1)+j;face.append((x,x+M+1,x+M+1+S,x+S));mi.append(1)
o=mesh('Stingray disc',verts,face,[top,bottom,edge],mi)
o.shape_key_add(name='Basis');ks=[]
for a in (1,-1):
 k=o.shape_key_add(name='DiscWave'+str(a))
 for v,p in zip(k.data,params):v.co=g(*rpos(*p,a))
 ks.append(k)
for f in range(1,61,5):
 a=math.sin(math.tau*(f-1)/60)
 for i,k in enumerate(ks):k.value=max(0,a if i==0 else -a);k.keyframe_insert(data_path='value',frame=f)
for s in (-1,1):
 ellipsoid('Raised eye',(s*.15,.066,-.24),(.052,.036,.043),top);ellipsoid('Eye',(s*.166,.087,-.258),(.022,.016,.019),black);ellipsoid('Spiracle',(s*.16,.067,-.14),(.032,.014,.043),edge)
pts=[(0,0,.5+i*.07) for i in range(27)];tail=tube('Thin whip tail',pts,[.027-(.022*i/26) for i in range(27)],top,10)
# Tail geometry uses the coordinates already converted by tube; convert back.
tv=[(v.co.x,v.co.z,-v.co.y) for v in tail.data.vertices];morph(tail,tv,lambda p,a:(p[0]+a*.12*max(0,(p[2]-.5)/1.82)**2,p[1],p[2]),60)
export('stingray',60)
