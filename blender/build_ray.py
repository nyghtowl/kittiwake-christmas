"""Blender-authored smooth, undulating ray, stylized fictional wildlife."""
import bpy, math, random
from pathlib import Path
p=Path(__file__).resolve().parent.parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
random.seed(701)
def world(x,y,z):return (x,-z,y)
def mat(n,c):
    m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=.7;return m
top=mat('Slate blue dorsal',(.09,.18,.21));bottom=mat('Pale ventral',(.42,.46,.42));spot=mat('Ivory spots',(.63,.63,.53))
def surf(u,v,up,phase):
    # u -1 to 1 across wings, v 0 to 1 nose to rear. Swept, curved outline.
    a=abs(u);x=1.30*u;front=-.49+.69*a**1.2;back=.53-.36*a**1.35
    z=front+(back-front)*v
    mid=.015+.35*a**1.65*math.sin(phase-1.7*v-1.2*a) if phase is not None else .015
    thick=(.052*(1-a)**1.2+.007)*math.sin(math.pi*v)**.6
    y=mid+(thick if up else -thick*.7)
    return world(x,y,z)
# two wing surfaces with continuous torso, tail and spots following same animated pose
nx,nz=32,16
uvs=[(-1+2*i/nx,j/nz,up) for up in [True,False] for i in range(nx+1) for j in range(nz+1)]
verts=[surf(*v,None) for v in uvs];faces=[];mi=[];layer=(nx+1)*(nz+1)
for h in range(2):
    for i in range(nx):
        for j in range(nz):
            q=h*layer+i*(nz+1)+j;f=[q,q+nz+1,q+nz+2,q+1]
            if h==1:f.reverse()
            faces.append(f);mi.append(h)
for i in range(nx):
    for j in [0,nz]:
        q=i*(nz+1)+j;faces.append([q,q+nz+1,q+nz+1+layer,q+layer]);mi.append(1)
for i in [0,nx]:
    for j in range(nz):
        q=i*(nz+1)+j;faces.append([q,q+1,q+1+layer,q+layer]);mi.append(1)
# spots are tiny patches on the surface; phase follows wings exactly
for i in range(60):
    u=random.uniform(-.93,.93);v=random.uniform(.12,.84);r=random.uniform(.009,.024);q=len(uvs)
    uvs.append((u,v,True))
    for k in range(8):
        t=k*math.pi/4;uvs.append((max(-.99,min(.99,u+r*math.cos(t))),max(.02,min(.98,v+r*2*math.sin(t))),True))
    verts.extend([surf(*v0,None) for v0 in uvs[q:]])
    for k in range(8):faces.append([q,q+1+k,q+1+(k+1)%8]);mi.append(2)
# lift spot vertices slightly above the dorsal surface to avoid z-fighting
def locations(phase):
    out=[]
    for i,v in enumerate(uvs):
        x,y,z=surf(*v,phase)
        out.append((x,y,z+(.004 if i>=2*layer else 0)))
    return out
mesh=bpy.data.meshes.new('Continuous ray mesh');mesh.from_pydata(locations(None),[],faces);mesh.update();o=bpy.data.objects.new('Ray',mesh);bpy.context.collection.objects.link(o)
for m in [top,bottom,spot]:mesh.materials.append(m)
for f,m in zip(mesh.polygons,mi):f.material_index=m;f.use_smooth=True
o.shape_key_add(name='Basis')
keys=[]
for idx,phase in enumerate([0,math.pi/2,math.pi,math.pi*1.5]):
    k=o.shape_key_add(name=f'WingWave_{idx}')
    for v,c in zip(k.data,locations(phase)):v.co=c
    keys.append(k)
for frame in range(1,50,12):
    active=((frame-1)//12)%4
    for i,k in enumerate(keys):k.value=float(i==active);k.keyframe_insert(data_path='value',frame=frame)
# thin flexible whip-like tail, rear tip arcs naturally
def tailverts(phase):
    res=[]
    for i in range(21):
        t=i/20;z=.40+1.10*t;x=.12*t*t*math.sin(phase-2*t) if phase is not None else 0;y=.035*t*math.cos(phase-2*t) if phase is not None else 0;r=.031*(1-t)+.004
        for j in range(8):
            a=j*math.pi/4;res.append(world(x+r*math.cos(a),y+r*math.sin(a),z))
    return res
fs=[]
for i in range(20):
    for j in range(8):fs.append([i*8+j,i*8+(j+1)%8,(i+1)*8+(j+1)%8,(i+1)*8+j])
m=bpy.data.meshes.new('Tail');m.from_pydata(tailverts(None),[],fs);m.update();t=bpy.data.objects.new('Whip tail',m);bpy.context.collection.objects.link(t);m.materials.append(top)
for f in m.polygons:f.use_smooth=True
t.shape_key_add(name='Basis')
ks=[]
for i,ph in enumerate([0,math.pi/2,math.pi,math.pi*1.5]):
    k=t.shape_key_add(name=f'TailWave_{i}')
    for v,c in zip(k.data,tailverts(ph)):v.co=c
    ks.append(k)
for fr in range(1,50,12):
    active=((fr-1)//12)%4
    for i,k in enumerate(ks):k.value=float(i==active);k.keyframe_insert(data_path='value',frame=fr)
sc=bpy.context.scene;sc.frame_start=1;sc.frame_end=49;sc.render.fps=24;sc.frame_set(1)
for m in [top,bottom,spot]:m.use_backface_culling=False
bpy.ops.wm.save_as_mainfile(filepath=str(p/'blender'/'ray.blend'))
bpy.ops.export_scene.gltf(filepath=str(p/'models'/'ray.glb'),export_format='GLB',export_yup=True,export_animations=True)
