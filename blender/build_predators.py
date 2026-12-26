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

# Bottlenose-style dolphin: melon, distinct narrow rostrum, swept dorsal and horizontal flukes.
clear();back=mat('Slate dolphin back',(.13,.22,.26),.46);white=mat('Pale dolphin underside',(.43,.51,.49),.52);fin=mat('Slate dolphin fins',(.105,.18,.22),.5);eye=mat('Dark eye',(.007,.012,.015),.23)
rows=[(-1.46,.035,.035,-.075),(-1.36,.115,.065,-.07),(-1.18,.145,.095,-.06),(-1.04,.215,.21,.015),(-.88,.31,.30,.07),(-.59,.36,.34,.015),(-.20,.38,.34,0),(.20,.32,.29,0),(.58,.23,.22,-.01),(.91,.14,.13,0),(1.18,.075,.071,0),(1.39,.05,.045,0)]
o,v=skin('Dolphin body',rows,[back,white],48)
swim=lambda p,a:(p[0],p[1]+a*.20*max(0,(p[2]-.05)/1.5)**1.55,p[2])
morph(o,v,swim,37)
o,v=patchfin('Dolphin fluke',[(-.04,0,1.24),(-.42,0,1.23),(-.60,0,1.54),(-.39,0,1.68),(0,0,1.49),(.39,0,1.68),(.60,0,1.54),(.42,0,1.23),(.04,0,1.24)],fin,th=.055);morph(o,v,swim,37)
o,v=patchfin('Curved dorsal',[(0,.29,-.40),(0,.61,-.03),(0,.68,.19),(0,.43,.14),(0,.24,.44)],fin,axis='x',th=.045);morph(o,v,swim,37)
for side in (-1,1):
 o,v=patchfin('Dolphin flipper',[(side*.24,-.13,-.73),(side*.58,-.26,-.39),(side*.72,-.29,.04),(side*.63,-.32,.16),(side*.35,-.20,-.02)],fin,th=.045)
 morph(o,v,lambda p,a:(p[0],p[1]+a*.12*max(0,(abs(p[0])-.25)/.47),p[2]),37)
 ellipsoid('Eye',(side*.223,.04,-1.04),(.029,.028,.034),eye)
 tube('Mouth line',[(side*.09,-.11,-1.39),(side*.15,-.135,-1.18),(side*.22,-.12,-1.04),(side*.24,-.10,-.95)],[.012]*4,fin,8)
ellipsoid('Blowhole',(0,.30,-.77),(.08,.015,.065),fin)
export('bottlenose-dolphin',37)

# Two distinct sharks. Nurse shark is broad-headed and bottom-cruising;
# Caribbean reef shark has pointed snout, classic swept dorsal and crescent tail.
for nurse in [False,True]:
 clear();name='nurse-shark' if nurse else 'reef-shark'
 back=mat('Warm sand brown' if nurse else 'Cool slate grey',(.25,.235,.16) if nurse else (.13,.24,.27),.61)
 white=mat('Pale shark belly',(.42,.40,.30) if nurse else (.44,.51,.48),.57)
 fin=mat('Shark fin',(.20,.19,.13) if nurse else (.10,.19,.21),.57)
 eye=mat('Glossy eye',(.008,.014,.016),.22)
 rows=([(-1.30,.19,.11,-.03),(-1.22,.27,.16,0),(-.95,.33,.22,0),(-.58,.36,.27,0),(-.20,.31,.26,0),(.20,.25,.21,0),(.68,.15,.13,0),(1.03,.085,.08,0),(1.27,.055,.05,0)] if nurse else
 [(-1.46,.025,.018,-.04),(-1.30,.16,.085,-.025),(-1.12,.23,.145,0),(-.77,.29,.23,0),(-.35,.32,.29,0),(.08,.29,.26,0),(.43,.23,.20,0),(.84,.13,.12,0),(1.17,.075,.07,0),(1.40,.045,.045,0)])
 o,v=skin('Shark body',rows,[back,white],48)
 swim=lambda p,a:(p[0]+a*(.27 if nurse else .22)*max(0,(p[2]+.15)/1.8)**1.6,p[1],p[2])
 morph(o,v,swim,45)
 o,v=patchfin('Heterocercal tail',[(0,.04,1.20),(0,.45 if nurse else .70,1.65),(0,.29 if nurse else .48,1.85),(0,.03,1.55),(0,-.28 if nurse else -.48,1.82),(0,-.09,1.28)],fin,axis='x',th=.04);morph(o,v,swim,45)
 for name2,pts in [('Dorsal fin',[(0,.22,-.31 if not nurse else .16),(0,.68 if not nurse else .44,.05 if not nurse else .42),(0,.47 if not nurse else .35,.19 if not nurse else .53),(0,.18,.52 if not nurse else .78)]),('Second dorsal',[(0,.1,.74),(0,.31 if nurse else .22,.97),(0,.12,1.19)])]:
  o,v=patchfin(name2,pts,fin,axis='x',th=.035);morph(o,v,swim,45)
 for side in (-1,1):
  o,v=patchfin('Pectoral fin',[(side*.22,-.09,-.72),(side*.73,-.19,-.26),(side*.81,-.21,.06),(side*.53,-.18,.03),(side*.25,-.12,-.28)],fin,th=.035);morph(o,v,swim,45)
  o,v=patchfin('Pelvic fin',[(side*.17,-.11,.35),(side*.39,-.17,.60),(side*.20,-.12,.82)],fin,th=.024);morph(o,v,swim,45)
  ellipsoid('Eye',(side*(.267 if nurse else .217),.052,-1.07),(.028,.024,.028),eye)
  for j in range(5):
   z=-.82+j*.062; tube('Gill slit',[(side*.273,.12,z),(side*.296,.025,z-.01),(side*.271,-.105,z+.025)],[.012,.009,.008],fin,8)
  if nurse: tube('Nasal barbel',[(side*.105,-.11,-1.24),(side*.12,-.18,-1.29),(side*.14,-.21,-1.25)],[.024,.017,.008],back,9)
 export(name,45)
