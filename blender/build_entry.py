"""Distinctive access bay, interpreted from the 9-18 and 30-42s interior frames.
Approximate dimensions preserve the game passage, not a navigation map."""
import bpy, math, random
from mathutils import Vector
from pathlib import Path
p=Path(__file__).resolve().parent.parent
random.seed(138)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def g(x,y,z):return (x,-z,y)
def mat(n,c):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*c,1);m.use_backface_culling=False;return m
steel=mat('Corroded entry steel',(.22,.30,.27));edgeMat=mat('Oxide entry welds',(.23,.13,.08));sediment=mat('Sediment fragments',(.25,.30,.25))
def assign(o,n,m):o.name=n;o.data.materials.append(m);return o
def cube(n,c,dim,m,angle=0,bevel=.03):
 bpy.ops.mesh.primitive_cube_add(size=1,location=g(*c));o=bpy.context.object;o.dimensions=(dim[0],dim[2],dim[1]);o.rotation_euler.z=-angle;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:
  q=o.modifiers.new('Worn plate edge','BEVEL');q.width=bevel;q.segments=2
 return assign(o,n,m)
def beam(n,a,b,w,deep,m):
 av,bv=Vector(g(*a)),Vector(g(*b));d=bv-av;bpy.ops.mesh.primitive_cube_add(size=1,location=(av+bv)/2);o=bpy.context.object;o.dimensions=(w,deep,d.length);o.rotation_euler=d.to_track_quat('Z','Y').to_euler();bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 q=o.modifiers.new('Chamfer','BEVEL');q.width=.018;q.segments=2
 return assign(o,n,m)
def pipe(n,a,b,r,m):
 av,bv=Vector(g(*a)),Vector(g(*b));d=bv-av;bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=r,depth=d.length,location=(av+bv)/2);o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
 for f in o.data.polygons:f.use_smooth=True
 return assign(o,n,m)
# Asymmetric opening inside the aft access: big square doorway and close curved steel.
for sign in [-1,1]:
 x=sign*2.75
 # inset side wall sections make the entry feel narrower without blocking the central path
 cube('LOW_EntryInset',(sign*3.25,.37,-4.65),(1.90,.74,3.7),steel,.02)
 cube('HIGH_EntryPlate',(sign*3.25,2.35,-4.65),(1.90,3.21,3.7),steel,.025)
 cube('HIGH_EntryJamb',(sign*2.25,2.02,-3.02),(.28,3.51,.34),edgeMat,.035)
 beam('HIGH_Gusset',(sign*2.25,2.77,-3.02),(sign*3.20,3.9,-3.02),.23,.28,steel)
 # two actual-looking transverse support members and reinforcing lengths
 beam('HIGH_Upright',(sign*2.23,.8,-5.7),(sign*2.23,3.54,-5.7),.19,.27,edgeMat)
 beam('HIGH_SlantBrace',(sign*2.23,2.1,-5.7),(sign*3.6,3.8,-6.5),.23,.23,steel)
 # broad base rib and flange
 cube('LOW_DoorSill',(sign*2.12,.14,-3.0),(.41,.28,.39),edgeMat)
cube('HIGH_HeavyThroughBeam',(0,3.58,-3.02),(4.75,.35,.42),steel,.04)
cube('HIGH_Flange',(0,3.39,-3.02),(4.77,.11,.63),edgeMat,.02)
# Offset cross-member and service pipe, inspired by bright cuts and rusty structural lines.
beam('HIGH_OffsetCrossBeam',(-2.14,3.5,-6.32),(2.18,3.83,-5.50),.19,.27,steel)
for z in [-5.65,-5.25,-4.85,-4.45]:
 pipe('HIGH_Handhold',(-2.12,1.03,z),(-2.12,1.42,z),.039,edgeMat)
# Curved rusty pipe near the left wall, with flanges and bolt heads (off swim line).
path=[(-2.21,.75,-1.8),(-2.25,.94,-2.1),(-2.25,1.38,-2.2),(-2.25,2.40,-2.2),(-2.56,2.83,-2.2),(-3.15,2.94,-2.2)]
for a,b in zip(path,path[1:]):pipe('HIGH_ServiceDuct',a,b,.16,steel)
for yy in [1.12,2.43]:
 pipe('HIGH_Flange',(-2.25,yy-.035,-2.2),(-2.25,yy+.035,-2.2),.23,edgeMat)
# Visible encrusting marine fragments clustered near base rib (no fauna identification).
for side in [-1,1]:
 for k in range(38):
  x=side*(2.2+random.random()*.27);y=.045+random.random()*.12;z=-6.55+random.random()*3.9
  bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.016+random.random()*.072,location=g(x,y,z));o=bpy.context.object;o.scale=(1.15,.6+random.random()*.7,.55);assign(o,'LOW_Biofouling',sediment)
# Retain editable geometry and then bake/bevel + batch by material & cutaway prefix.
bpy.ops.wm.save_as_mainfile(filepath=str(p/'blender'/'entry-details.blend'))
original=[o for o in bpy.context.scene.objects if o.type=='MESH'];deps=bpy.context.evaluated_depsgraph_get();groups={}
for o in original:
 mesh=bpy.data.meshes.new_from_object(o.evaluated_get(deps),depsgraph=deps);cl=bpy.data.objects.new(o.name+'_runtime',mesh);bpy.context.collection.objects.link(cl);cl.matrix_world=o.matrix_world.copy()
 uv=mesh.uv_layers.active or mesh.uv_layers.new(name='WreckUV')
 for poly in mesh.polygons:
  nor=o.matrix_world.to_3x3()@poly.normal;axis=max(range(3),key=lambda a:abs(nor[a]));dims=[a for a in range(3) if a!=axis]
  for li in poly.loop_indices:
   v=o.matrix_world@mesh.vertices[mesh.loops[li].vertex_index].co;uv.data[li].uv=(v[dims[0]]/1.1,v[dims[1]]/1.1)
 groups.setdefault((o.name.split('_')[0],o.data.materials[0].name),[]).append(cl)
for o in original:bpy.data.objects.remove(o,do_unlink=True)
for (zone,m),obs in groups.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in obs:o.select_set(True)
 bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();obs[0].name=zone+'_'+m
bpy.ops.export_scene.gltf(filepath=str(p/'models'/'entry-details.glb'),export_format='GLB',export_yup=True,export_animations=False)
