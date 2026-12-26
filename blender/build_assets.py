"""Original geometry interpreted from local Kittiwake inside footage, not a measured wreck survey."""
import bpy, math, random, os, sys
from mathutils import Vector
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
random.seed(22)
def clear():
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def game(x,y,z): return (x,-z,y)
def mat(name,color,texture=None,rough=.92,metal=.1,emit=0):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*color,1);bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
    if emit: bs.inputs['Emission'].default_value=(*color,1);bs.inputs['Emission Strength'].default_value=emit
    if texture:
        i=m.node_tree.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(str(ROOT/'assets'/texture),check_existing=True);i.image.pack();m.node_tree.links.new(i.outputs['Color'],bs.inputs['Base Color'])
    return m
def assign(o,n,m):
    o.name=n;o.data.materials.append(m);return o
def box(n,p,s,m,bev=.024,rotate=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=game(*p));o=bpy.context.object;o.dimensions=(s[0],s[2],s[1]);o.rotation_euler.z=-rotate
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:
        q=o.modifiers.new('Rounded worn steel edge','BEVEL');q.width=bev;q.segments=2
        q=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return assign(o,n,m)
def line(n,a,b,r,m,vertices=12):
    av,bv=Vector(game(*a)),Vector(game(*b));d=bv-av
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=d.length,location=(av+bv)*.5)
    o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return assign(o,n,m)
def beam(n,a,b,w,d,m):
    av,bv=Vector(game(*a)),Vector(game(*b));delta=bv-av
    bpy.ops.mesh.primitive_cube_add(size=1,location=(av+bv)*.5);o=bpy.context.object;o.dimensions=(w,d,delta.length);o.rotation_euler=delta.to_track_quat('Z','Y').to_euler()
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    q=o.modifiers.new('Rounded edge','BEVEL');q.width=.014;q.segments=2
    return assign(o,n,m)
def export(name):
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'blender'/f'{name}.blend'))
    bpy.ops.export_scene.gltf(filepath=str(ROOT/'models'/f'{name}.glb'),export_format='GLB',export_apply=False,export_yup=True,export_animations=True)
clear()
steel=mat('Corroded olive steel',(.19,.26,.22),'aged-steel.jpg')
floor=mat('Sediment on deck',(.28,.33,.28),'deck.jpg')
rib=mat('Thick welded ribs',(.27,.33,.28),'hull.jpg')
rust=mat('Oxide and marine growth',(.20,.12,.065),'aged-steel.jpg')
dark=mat('Dark interior steel',(.065,.10,.096))
blue=mat('Water beyond openings',(.008,.23,.38),emit=.5)
# Longitudinal coordinates match the existing playable hold. Low shell is always shown;
# overhead apertures and upper walls are hidden in the existing cutaway mode.
box('LOW_Deck',(0,-.11,12),(8.84,.20,39),floor,.035)
for z in range(-7,32,2):
    box('LOW_Seam',(0,.005,z),(8.74,.009,.025),dark,0)
for side in [-1,1]:
    x=side*4.42
    for z in [-6,-3,0,3,6,9,12,15,18,21,24,27,30]:
        # Steel side panels with genuine square/rectangular aperture and deep jamb.
        box('LOW_Sill',(x,.43,z),(.19,.86,2.94),steel)
        box('HIGH_Lintel',(x,3.25,z),(.22,1.15,2.94),steel)
        for dz in [-1.08,1.08]:
            box('HIGH_Jamb',(x,1.86,z+dz),(.22,2.0,.75),steel)
            box('HIGH_Doubler',(x-side*.14,1.87,z+dz*.73),(.15,2.13,.16),rib)
        box('HIGH_WaterBeyond',(x+side*.60,1.84,z),(.01,1.9,1.54),blue,0)
        for y in [.85,2.82]:
            box('HIGH_WindowFrame' if y>1 else 'LOW_WindowFrame',(x-side*.13,y,z),(.15,.14,1.48),rib)
        # irregular corrosion ledges; away from traversable center
        for k in range(3):
            box('LOW_Sediment',(x-side*(.18+random.random()*.10),.10+random.random()*.08,z+random.uniform(-1.2,1.2)),(.20,.08+random.random()*.1,.25+random.random()*.3),rust,.014)
    # longitudinal stiffeners, visible in footage between horizontal cross-braces
    for y in [1.05,2.9]:
        box('HIGH_Stiffener',(side*4.17,y,12),(.12,.14,38.5),rib)
# Real cross-section repeated as plates; upper sections use flat transverse crossbeams
# and squared-off overhead openings rather than a uniform cylindrical tunnel.
for z in [-6.6,-3.8,-1.1,1.7,4.5,7.2,10,12.8,15.5,18.2,21,23.8,26.5,29.3]:
    for side in [-1,1]:
        path=[(side*4.28,.12,z),(side*4.18,2.38,z),(side*3.68,3.30,z),(side*2.65,4.05,z)]
        for j in range(len(path)-1):
            beam('LOW_Stanchion' if j==0 else 'HIGH_TransverseRib',path[j],path[j+1],.14,.24,rib)
        beam('HIGH_Knee',(side*4.12,2.5,z),(side*2.83,3.98,z),.13,.22,rust)
    beam('HIGH_IBeam',(-2.66,4.06,z),(2.66,4.06,z),.20,.31,rib)
    box('HIGH_IBeamFlange',(0,3.91,z),(5.34,.09,.52),rib)
    box('HIGH_IBeamFlange',(0,4.23,z),(5.34,.09,.52),rib)
# overhead deck plate: open light wells at specific bays, rimmed and crossed by girders
for z in range(-6,32,3):
    for side in [-1,1]:
        box('HIGH_CeilingWing',(side*3.43,3.95,z),(1.77,.18,2.93),steel,.018)
    # offsets chosen to reproduce the sequence of skylight rectangles seen in the edit
    if z in [-6,0,9,18,27]:
        box('HIGH_OpeningLip',(0,4.18,z-1.15),(5.15,.18,.30),rib)
        box('HIGH_OpeningLip',(0,4.18,z+1.15),(5.15,.18,.30),rib)
        for x in [-2.38,2.38]:
            box('HIGH_OpeningEdge',(x,4.18,z),(.25,.20,2.0),rib)
        box('HIGH_WaterBeyond',(0,5.10,z),(4.48,.02,2.21),blue,0)
    else:
        box('HIGH_CeilingCenter',(0,4.23,z),(5.14,.19,2.94),steel)
# bulkheads with actual open center passage; keep original collision corridor
for z in [-7.36,.16,8.1,17.,25.5,31.45]:
    for side in [-1,1]:
        x=side*3.13
        box('LOW_BulkheadFoot',(x,.43,z),(2.5,.86,.22),steel)
        box('HIGH_Bulkhead',(x,2.39,z),(2.5,3.10,.22),steel)
        box('LOW_DoorFoot',(side*1.86,.45,z),(.18,.90,.36),rust)
        box('HIGH_DoorJamb',(side*1.86,2.11,z),(.21,3.10,.36),rib)
        # triangular reinforcement at both edges of door
        beam('HIGH_DoorBrace',(side*2.02,2.9,z),(side*2.80,3.65,z),.14,.30,rust)
    box('HIGH_Header',(0,3.92,z),(3.60,.55,.35),steel)
    box('HIGH_DoorHeader',(0,3.69,z),(3.78,.14,.42),rib)
# wall-hugging steel ladders, piping, support landings, all outside center swim line
for z in [-3.2,5.5,15.8,23.2]:
    x=-3.82
    for dz in [-.29,.29]: line('HIGH_LadderRail',(x,.10,z+dz),(x,3.62,z+dz),.043,rib)
    for k in range(10):line('HIGH_LadderRung',(x,.33+k*.31,z-.29),(x,.33+k*.31,z+.29),.035,rust)
for side in [-1,1]:
    for z in [-4.7,3.2,10.5,19.0,26.7]:
        for y in [.29,.49]:
            line('LOW_Pipe',(side*3.62,y,z-.75),(side*3.62,y,z+.75),.10,rust)
        line('HIGH_ServicePipe',(side*4.01,2.95,z-1.1),(side*4.01,2.95,z+1.1),.08,rust)
# Export with geometry grouped into two renderable collections. Export meshes using
# glTF's two-sided default; materials and UVs survive. Keep individually named parts
# in the .blend for later adjustments to dimensions and evidence.
for m in [steel,floor,rib,rust,dark,blue]:
    m.use_backface_culling=False
export('hold-interior')
# Continuous animated octopus: one connected/tapered skin mesh for each arm, rather
# than visible spheres. Each arm has 2 curled morph targets, offset phases.
clear()
skin=mat('Camouflaged octopus skin',(.21,.29,.22),rough=.82,metal=0)
eye=mat('Amber eye',(.50,.28,.065),rough=.43,metal=0)
pupil=mat('Dark pupil',(.012,.016,.012),rough=.38,metal=0)
def ball(n,p,scale,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,location=game(*p));o=bpy.context.object;o.scale=(scale[0],scale[2],scale[1]);assign(o,n,m)
    for f in o.data.polygons:f.use_smooth=True
    return o
head=ball('Mantle',(0,.165,0),(.19,.17,.20),skin)
for s in [-1,1]:
    ball('Eye',(s*.092,.205,-.145),(.047,.046,.038),eye)
    ball('Pupil',(s*.092,.205,-.177),(.030,.012,.010),pupil)
def arm_mesh(j,pose):
    verts=[]; phase=j*math.pi/4
    for k in range(13):
        t=k/12; r=.105+t*.48; angle=phase+.22*math.sin(t*2.2+j*.47)+pose*.28*math.sin(t*math.pi)
        y=.065+.028*math.sin(t*4+j)+pose*.10*t*t; rr=.065*(1-t)**.80+.007
        for h in range(8):
            a=h*2*math.pi/8
            verts.append(game(math.cos(angle)*r+math.sin(angle)*rr*math.cos(a),y+rr*.72*math.sin(a),math.sin(angle)*r-math.cos(angle)*rr*math.cos(a)))
    return verts
for j in range(8):
    faces=[];n=8
    for k in range(12):
        for h in range(n):faces.append((k*n+h,k*n+(h+1)%n,(k+1)*n+(h+1)%n,(k+1)*n+h))
    faces.extend([tuple(range(7,-1,-1)),tuple(range(96,104))])
    mesh=bpy.data.meshes.new('TaperedArmMesh');mesh.from_pydata(arm_mesh(j,0),[],faces);mesh.update();o=bpy.data.objects.new(f'Arm_{j+1}',mesh);bpy.context.collection.objects.link(o);assign(o,f'Arm_{j+1}',skin)
    for f in mesh.polygons:f.use_smooth=True
    o.shape_key_add(name='Basis');up=o.shape_key_add(name='Curl');down=o.shape_key_add(name='Relax')
    for key,pose in [(up,1),(down,-1)]:
        for v,p in zip(key.data,arm_mesh(j,pose)):v.co=p
    for frame in [1,13,25,37,49,61,73]:
        v=math.sin((frame-1)/72*2*math.pi+j*.67)
        up.value=max(0,v);down.value=max(0,-v)
        up.keyframe_insert(data_path='value',frame=frame);down.keyframe_insert(data_path='value',frame=frame)
for frame in [1,19,37,55,73]:
    head.scale.z=.17*(1+.065*math.sin((frame-1)/72*2*math.pi));head.keyframe_insert(data_path='scale',frame=frame)
scene=bpy.context.scene;scene.frame_start=1;scene.frame_end=73;scene.render.fps=24;scene.frame_set(1)
export('octopus')
