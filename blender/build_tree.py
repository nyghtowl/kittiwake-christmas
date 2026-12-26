"""Miniature fictional Christmas tree with dense branches and needle sprigs."""
import bpy,math,random
from mathutils import Vector
from pathlib import Path
p=Path(__file__).resolve().parent.parent
random.seed(111)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def g(x,y,z):return(x,-z,y)
def mat(n,c):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True;q=m.node_tree.nodes.get('Principled BSDF');q.inputs['Base Color'].default_value=(*c,1);q.inputs['Roughness'].default_value=.85;m.use_backface_culling=False;return m
wood=mat('Worn wood',(.12,.10,.065));greens=[mat('Needles shade '+str(i),c) for i,c in enumerate([(.026,.105,.063),(.042,.18,.095),(.055,.25,.13),(.076,.32,.15)])]
def cyl(n,a,b,r,m):
 av,bv=Vector(g(*a)),Vector(g(*b));d=bv-av;bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=r,depth=d.length,location=(av+bv)/2);o=bpy.context.object;o.name=n;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.data.materials.append(m);return o
cyl('Trunk',(0,.02,0),(0,2.46,0),.052,wood)
cyl('Stand',(0,0,0),(0,.11,0),.23,wood)
verts=[];faces=[];inds=[]
# Branch sprays aligned outward, each with many tiny leaf triangles, low-cost merged mesh.
for tier in range(19):
 y=.28+tier*.112;radius=1.0*(1-y/2.57)**.83+.035;n=max(5,int(16*(1-y/2.70)))
 for b in range(n):
  a=(b/n)*math.pi*2+tier*.64+random.uniform(-.11,.11)
  tip=(radius*math.cos(a),y+random.uniform(.035,.12),radius*math.sin(a))
  for k in range(11):
   t=(k+1)/12;cx=tip[0]*t;cz=tip[2]*t;cy=y+(tip[1]-y)*t
   for j in range(7):
    phi=a+random.choice([-1,1])*random.uniform(.6,2.0);l=(.05+random.random()*.13)*(1-t*.5)
    tx=cx+math.cos(phi)*l;tz=cz+math.sin(phi)*l;ty=cy+random.uniform(-.035,.075)
    q=len(verts);w=.010+random.random()*.012
    verts.extend([g(cx-w*math.sin(phi),cy,cz+w*math.cos(phi)),g(cx+w*math.sin(phi),cy+.002,cz-w*math.cos(phi)),g(tx,ty,tz)])
    faces.append((q,q+1,q+2));inds.append(random.randrange(4))
m=bpy.data.meshes.new('Merged needle sprigs');m.from_pydata(verts,[],faces);m.update();o=bpy.data.objects.new('Needle sprigs',m);bpy.context.collection.objects.link(o)
for mat0 in greens:m.materials.append(mat0)
for f,i in zip(m.polygons,inds):f.material_index=i
bpy.ops.wm.save_as_mainfile(filepath=str(p/'blender'/'holiday-tree.blend'))
bpy.ops.export_scene.gltf(filepath=str(p/'models'/'holiday-tree.glb'),export_format='GLB',export_yup=True,export_animations=False)
