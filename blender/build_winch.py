"""Original detailed winch, based on the three squat drums and brake wheels in
the Kittiwake exterior footage. Export coordinates match existing deck mount."""
import bpy,math,random
from pathlib import Path
from mathutils import Vector
p=Path(__file__).resolve().parent.parent
random.seed(317)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def g(x,y,z):return(x,-z,y)
def mat(n,c):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True;q=m.node_tree.nodes.get('Principled BSDF');q.inputs['Base Color'].default_value=(*c,1);q.inputs['Roughness'].default_value=.88;q.inputs['Metallic'].default_value=.3;m.use_backface_culling=False;return m
metal=mat('Winch steel',(.25,.33,.29));oxide=mat('Winch oxide',(.28,.18,.12));rope=mat('Winch cable',(.085,.09,.075));trim=mat('Winch flanges',(.31,.37,.32))
def put(o,n,m):o.name=n;o.data.materials.append(m);return o
def cube(n,pos,dim,m,bev=.025):
 bpy.ops.mesh.primitive_cube_add(size=1,location=g(*pos));o=bpy.context.object;o.dimensions=(dim[0],dim[2],dim[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bev:q=o.modifiers.new('Rounded casting','BEVEL');q.width=bev;q.segments=3
 return put(o,n,m)
def cyl(n,a,b,r,m,vertices=32):
 av,bv=Vector(g(*a)),Vector(g(*b));d=bv-av;bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=d.length,location=(av+bv)/2);o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
 for f in o.data.polygons:f.use_smooth=True
 return put(o,n,m)
def torus(n,pos,r,minor,axis,m):
 bpy.ops.mesh.primitive_torus_add(major_segments=40,minor_segments=10,location=g(*pos),major_radius=r,minor_radius=minor);o=bpy.context.object;o.rotation_euler=Vector(g(*axis)).to_track_quat('Z','Y').to_euler()
 for f in o.data.polygons:f.use_smooth=True
 return put(o,n,m)
def curve(n,pts,r,m):
 data=bpy.data.curves.new(n,'CURVE');data.dimensions='3D';data.bevel_depth=r;data.bevel_resolution=2;data.resolution_u=1;sp=data.splines.new('POLY');sp.points.add(len(pts)-1)
 for pp,pos in zip(sp.points,pts):pp.co=(*g(*pos),1)
 o=bpy.data.objects.new(n,data);bpy.context.collection.objects.link(o);o.data.materials.append(m)
 # evaluated curve converted to mesh for export
 return o
cube('Foundation base',(0,.075,0),(2.32,.15,1.30),oxide)
for x in [-1.03,1.03]:
 cube('Bearing pedestal',(x,.32,0),(.25,.55,.93),metal,.06)
 cyl('Bearing cap',(x-.155,.48,0),(x+.155,.48,0),.275,trim)
 for z in [-.45,.45]:
  for dx in [-.075,.075]:cyl('Hex fastener',(x+dx,.15,z),(x+dx,.205,z),.052,oxide,6)
cyl('Central axle',(-1.24,.47,0),(1.24,.47,0),.090,metal)
# Three cable drums with real multi-turn helical cables, brake flanges and bolt rings.
for j,x in enumerate([-.72,0,.72]):
 cyl('Drum', (x-.27,.47,0),(x+.27,.47,0),.32,metal)
 for s in [-1,1]:
  fx=x+s*.295
  cyl('Flange',(fx-.042,.47,0),(fx+.042,.47,0),.49,trim,48)
  torus('Flange ridge',(fx+s*.045,.47,0),.45,.026,(1,0,0),oxide)
  for k in range(12):
   a=k*math.pi/6;yy=.47+.405*math.cos(a);zz=.405*math.sin(a)
   cyl('Flange bolt',(fx+s*.045,yy,zz),(fx+s*.074,yy,zz),.025,oxide,6)
 # 7 wraps of steel cable curve
 for layer in range(2):
  pts=[]
  for k in range(7*32+1):
   t=k/(7*32);theta=t*7*2*math.pi;rad=.327+layer*.028
   pts.append((x-.24+.48*t,.47+rad*math.cos(theta),rad*math.sin(theta)))
  curve('Wound cable',pts,.017,rope)
# large closed handwheel(s), spokes, center housing, handle extensions.
for x,y,z in [(.46,.70,.55),(1.08,.75,.55)]:
 torus('Brake wheel',(x,y,z),.242,.028,(0,0,1),trim)
 cyl('Brake wheel hub',(x,y,z-.05),(x,y,z+.05),.062,oxide)
 for k in range(5):
  a=k*2*math.pi/5;cyl('Wheel spoke',(x,y,z),(x+.224*math.cos(a),y+.224*math.sin(a),z),.024,metal,12)
 cyl('Brake support',(x,.17,z),(x,y-.22,z),.053,oxide)
# cable lengths on deck adjacent to drums
curve('Loose cable',[(-.86,.12,.44),(-.52,.10,.65),(-.15,.11,.75),(.28,.09,.66),(.65,.11,.90)],.024,rope)
# Clustered pitting around casting and foundation, mostly tiny.
v=[];fs=[]
for k in range(100):
 x=random.uniform(-1.1,1.1);z=random.choice([-1,1])*random.uniform(.53,.61);y=random.uniform(.13,.20);r=random.uniform(.012,.038);o=len(v)
 v.extend([g(x-r,y,z-r),g(x+r,y,z-r),g(x+r,y,z+r),g(x-r,y,z+r),g(x,y+r,z)])
 fs.extend([(o,o+1,o+4),(o+1,o+2,o+4),(o+2,o+3,o+4),(o+3,o,o+4)])
m=bpy.data.meshes.new('Casting crust');m.from_pydata(v,[],fs);m.update();o=bpy.data.objects.new('Casting crust',m);bpy.context.collection.objects.link(o);m.materials.append(oxide)
bpy.ops.wm.save_as_mainfile(filepath=str(p/'blender'/'winch.blend'))
orig=[o for o in bpy.context.scene.objects if o.type in ('MESH','CURVE')];deps=bpy.context.evaluated_depsgraph_get();groups={}
for o in orig:
 m=bpy.data.meshes.new_from_object(o.evaluated_get(deps),depsgraph=deps);cl=bpy.data.objects.new('runtime',m);bpy.context.collection.objects.link(cl);cl.matrix_world=o.matrix_world.copy()
 uv=m.uv_layers.active or m.uv_layers.new(name='WreckUV')
 for poly in m.polygons:
  nor=o.matrix_world.to_3x3()@poly.normal;axis=max(range(3),key=lambda a:abs(nor[a]));dims=[a for a in range(3) if a!=axis]
  for li in poly.loop_indices:
   c=o.matrix_world@m.vertices[m.loops[li].vertex_index].co;uv.data[li].uv=(c[dims[0]]/.55,c[dims[1]]/.55)
 groups.setdefault(o.data.materials[0].name,[]).append(cl)
for o in orig:bpy.data.objects.remove(o,do_unlink=True)
for name,obs in groups.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in obs:o.select_set(True)
 bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();obs[0].name=name
bpy.ops.export_scene.gltf(filepath=str(p/'models'/'winch.glb'),export_format='GLB',export_yup=True,export_animations=False)
