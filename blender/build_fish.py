"""Small original reef fish: tapered body, forked caudal fin and flexible swimming morph."""
import bpy,math
from pathlib import Path
p=Path(__file__).resolve().parent.parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def g(x,y,z):return (x,-z,y)
def mat(n,c):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True;q=m.node_tree.nodes.get('Principled BSDF');q.inputs['Base Color'].default_value=(*c,1);q.inputs['Roughness'].default_value=.55;q.inputs['Metallic'].default_value=.18;m.use_backface_culling=False;return m
bodymat=mat('Reef fish body',(.24,.46,.52));finmat=mat('Reef fish fin',(.19,.33,.36));eyemat=mat('Eye',(.025,.028,.03));gillmat=mat('Gill stripe',(.09,.16,.16))
# Body cross sections in swim axis, fish nose toward negative Z.
stations=[(-.20,.006,.009),(-.17,.037,.047),(-.12,.062,.082),(-.03,.076,.104),(.07,.060,.091),(.15,.033,.050),(.20,.012,.019)]
verts=[];faces=[];inds=[]
for z,w,h in stations:
 for i in range(16):
  a=i*math.pi/8;verts.append((w*math.cos(a),h*math.sin(a),z))
for j in range(len(stations)-1):
 for i in range(16):faces.append([j*16+i,j*16+(i+1)%16,(j+1)*16+(i+1)%16,(j+1)*16+i]);inds.append(0)
faces.append(list(range(16)));inds.append(0);faces.append(list(range((len(stations)-1)*16,len(stations)*16))[::-1]);inds.append(0)
def addpoly(coords):
 n=len(verts);verts.extend(coords);faces.append(list(range(n,n+len(coords))));inds.append(1)
# swept dorsal, ventral, pectorals and distinctly forked tail
addpoly([(0,.075,-.10),(0,.151,-.045),(0,.128,.045),(0,.055,.15)])
addpoly([(0,-.055,.015),(0,-.111,.08),(0,-.064,.16)])
for side in [-1,1]:addpoly([(side*.053,.005,-.065),(side*.118,-.035,.06),(side*.060,-.024,.085)])
addpoly([(0,.016,.19),(0,.107,.31),(0,.025,.27),(0,0,.23),(0,-.025,.27),(0,-.101,.31),(0,-.015,.19)])
def pos(phase):
 out=[]
 for x,y,z in verts:
  t=max(0,(z+.09)/.40);shift=phase*.064*t*t
  out.append(g(x+shift,y,z))
 return out
mesh=bpy.data.meshes.new('FlexibleFish');mesh.from_pydata(pos(0),[],faces);mesh.update()
o=bpy.data.objects.new('Reef fish',mesh);bpy.context.collection.objects.link(o);mesh.materials.append(bodymat);mesh.materials.append(finmat)
for f,index in zip(mesh.polygons,inds):f.material_index=index;f.use_smooth=index==0
o.shape_key_add(name='Basis');keys=[]
for label,phase in [('Swim left',1),('Swim right',-1)]:
 k=o.shape_key_add(name=label)
 for v,c in zip(k.data,pos(phase)):v.co=c
 keys.append(k)
for fr in [1,7,13,19,25]:
 v=math.sin(2*math.pi*(fr-1)/24)
 for j,k in enumerate(keys):k.value=max(0,v if j==0 else -v);k.keyframe_insert(data_path='value',frame=fr)
for side in [-1,1]:
 bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,location=g(side*.044,.025,-.142));a=bpy.context.object;a.name='Eye';a.scale=(.012,.012,.012);a.data.materials.append(eyemat)
 # slender gill groove, near head
 bpy.ops.mesh.primitive_cube_add(size=1,location=g(side*.060,0,-.086));a=bpy.context.object;a.name='Gill';a.dimensions=(.008,.010,.075);a.rotation_euler.x=.28;a.data.materials.append(gillmat)
sc=bpy.context.scene;sc.frame_start=1;sc.frame_end=25;sc.render.fps=24;sc.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(p/'blender'/'reef-fish.blend'))
bpy.ops.export_scene.gltf(filepath=str(p/'models'/'reef-fish.glb'),export_format='GLB',export_yup=True,export_animations=True)
