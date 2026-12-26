"""Original stylized-realistic scuba diver model, articulated via Blender keyframes.
Approximate gear, not a representation of a specific person's likeness."""
import bpy,math
from pathlib import Path
from mathutils import Vector
p=Path(__file__).resolve().parent.parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def g(x,y,z):return (x,-z,y)
def mat(n,c,rough=.75,metal=0):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True;q=m.node_tree.nodes.get('Principled BSDF');q.inputs['Base Color'].default_value=(*c,1);q.inputs['Roughness'].default_value=rough;q.inputs['Metallic'].default_value=metal;return m
suit=mat('Neoprene blueblack',(.027,.044,.052));panel=mat('Neoprene seams',(.06,.09,.10));rubber=mat('Harness rubber',(.012,.019,.02));accent=mat('Mask and BCD accent',(.84,.56,.035),.46);glass=mat('Diving lens',(.035,.13,.15),.16,.25);alum=mat('Brushed aluminum cylinder',(.35,.39,.38),.34,.7);hand=mat('Hands',(.31,.24,.18));black=mat('Regulator and fittings',(.023,.026,.027),.4);fin=mat('Fin blade',(.16,.19,.20),.62)
def put(o,n,m,par=None):
 o.name=n
 if o.type=='MESH':
  o.data.materials.append(m)
  for f in o.data.polygons:f.use_smooth=True
 if par: o.parent=par; o.matrix_parent_inverse=par.matrix_world.inverted()
 return o
def ball(n,pos,scale,m,par=None,res=24):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=res,ring_count=16,location=g(*pos));o=bpy.context.object;o.scale=(scale[0],scale[2],scale[1]);return put(o,n,m,par)
def rod(n,a,b,r1,r2,m,par=None):
 av,bv=Vector(g(*a)),Vector(g(*b));d=bv-av
 bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=r1,radius2=r2,depth=d.length,location=(av+bv)/2);o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return put(o,n,m,par)
def box(n,pos,dim,m,bevel=.02,par=None):
 bpy.ops.mesh.primitive_cube_add(size=1,location=g(*pos));o=bpy.context.object;o.dimensions=(dim[0],dim[2],dim[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:
  q=o.modifiers.new('Soft edge','BEVEL');q.width=bevel;q.segments=3
  bpy.ops.object.modifier_apply(modifier=q.name)
 return put(o,n,m,par)
def hose(n,coords,r,m,par=None):
 cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.resolution_u=10;cu.bevel_depth=r;cu.bevel_resolution=3
 spl=cu.splines.new('BEZIER');spl.bezier_points.add(len(coords)-1)
 for b,pt in zip(spl.bezier_points,coords):b.co=g(*pt);b.handle_left_type=b.handle_right_type='AUTO'
 o=bpy.data.objects.new(n,cu);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o=bpy.context.object
 return put(o,n,m,par)
def empty(name,pos,par=None):
 o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);o.location=g(*pos);bpy.context.view_layer.update()
 if par:o.parent=par;o.matrix_parent_inverse=par.matrix_world.inverted()
 return o
root=empty('DiverRoot',(0,0,0))
ball('Torso',(0,0,.015),(.235,.157,.335),suit,root)
ball('Hips',(0,-.01,.33),(.182,.13,.16),suit,root)
ball('Hood',(0,.015,-.43),(.137,.151,.145),suit,root)
ball('Face',(0,.012,-.54),(.112,.114,.055),hand,root)
box('Mask skirt',(0,.050,-.585),(.264,.15,.052),rubber,.032,root)
for sx in [-1,1]:
 box('Lens frame',(sx*.062,.055,-.615),(.124,.119,.032),accent,.027,root)
 box('Lens',(sx*.062,.055,-.636),(.099,.089,.018),glass,.019,root)
box('Mask bridge',(0,.055,-.619),(.033,.07,.033),rubber,.008,root)
ball('Regulator',(0,-.062,-.624),(.073,.058,.045),black,root)
rod('Regulator face',(0,-.06,-.651),(0,-.06,-.672),.043,.043,alum,root)
# Harness and buoyancy compensator with orange trim available to the buddy.
for sx in [-1,1]:
 ball('BCD bladder',(sx*.185,.068,.025),(.091,.133,.279),rubber,root)
 box('BCD accent panel',(sx*.214,.116,.0),(.072,.067,.31),accent,.02,root)
 box('Shoulder strap',(sx*.12,-.103,-.14),(.052,.045,.27),black,.012,root)
 box('Waist pocket',(sx*.17,-.05,.10),(.098,.115,.20),black,.02,root)
box('Harness waist buckle',(0,-.151,.12),(.115,.038,.084),alum,.01,root)
# Single aluminum tank with rounded shoulder, valve and two tank bands.
rod('Tank main',(0,.23,-.25),(0,.23,.37),.111,.111,alum,root)
ball('Tank shoulder',(0,.23,-.25),(.111,.111,.064),alum,root)
ball('Tank heel',(0,.23,.37),(.109,.112,.05),rubber,root)
rod('Valve',(0,.23,-.29),(0,.23,-.37),.038,.03,alum,root)
for z in [-.10,.19]:rod('Tank band',(0,.23,z-.034),(0,.23,z+.034),.115,.115,black,root)
hose('Primary hose',[(.04,.23,-.35),(.25,.19,-.38),(.32,.01,-.36),(.16,-.068,-.58),(.065,-.06,-.625)],.022,rubber,root)
hose('Inflator', [(-.09,.23,-.32),(-.24,.19,-.16),(-.29,.08,-.02),(-.22,-.03,-.23)],.027,rubber,root)
# Articulated arms, fins and knees. Limbs are shaped, not primitive piles.
for sx in [-1,1]:
 a=(sx*.207,.0,-.15);b=(sx*.316,-.06,-.34);c=(sx*.212,-.075,-.55)
 ball('Shoulder',a,(.083,.080,.082),suit,root)
 rod('Upper arm',a,b,.078,.060,suit,root);ball('Elbow',b,(.061,.062,.062),panel,root)
 rod('Forearm',b,c,.063,.042,suit,root);ball('Glove',c,(.047,.041,.073),black,root)
 if sx==1:box('Dive computer',(sx*.223,-.025,-.49),(.058,.028,.08),alum,.009,root)
for idx,sx in enumerate([-1,1]):
 hip=(sx*.106,-.025,.29);knee=(sx*.145,-.045,.65);ankle=(sx*.16,-.04,.91)
 a=empty(f'Hip_{idx}',hip,root)
 rod('Thigh',hip,knee,.088,.063,suit,a);ball('Knee joint',knee,(.065,.062,.065),panel,a)
 b=empty(f'Knee_{idx}',knee,a)
 rod('Calf',knee,ankle,.064,.045,suit,b);ball('Boot',ankle,(.055,.050,.108),black,b)
 c=empty(f'Ankle_{idx}',ankle,b)
 # broad, slightly curved fin has a rounded foot pocket and raised longitudinal rails
 box('Fin pocket',(sx*.16,-.037,.98),(.125,.080,.18),rubber,.018,c)
 vs=[(sx*.16-.065,-.026,.99),(sx*.16+.065,-.026,.99),(sx*.16+.113,-.013,1.23),(sx*.16+.10,.015,1.36),(sx*.16-.10,.015,1.36),(sx*.16-.113,-.013,1.23)]
 mesh=bpy.data.meshes.new('Fin web');mesh.from_pydata([g(*v) for v in vs],[],[tuple(range(6))]);mesh.update();o=bpy.data.objects.new('Flexible fin',mesh);bpy.context.collection.objects.link(o);o.data.materials.append(fin);o.parent=c;o.matrix_parent_inverse=c.matrix_world.inverted();bpy.context.view_layer.objects.active=o;o.select_set(True)
 mod=o.modifiers.new('Blade thickness','SOLIDIFY');mod.thickness=.018
 mod=o.modifiers.new('Edge shaping','BEVEL');mod.width=.010;mod.segments=3
 for off in [-.075,.075]:rod('Fin rail',(sx*.16+off*.5,-.015,1.03),(sx*.16+off,.028,1.32),.012,.009,accent,c)
 for frame in range(1,49,6):
  q=2*math.pi*(frame-1)/48+idx*math.pi
  a.rotation_euler.x=.25*math.sin(q);b.rotation_euler.x=.09+.24*math.sin(q-.55);c.rotation_euler.x=-.18*math.sin(q-.6)
  for e in [a,b,c]:e.keyframe_insert(data_path='rotation_euler',frame=frame)
 for e in [a,b,c]:
  e.rotation_euler.x=e.animation_data.action.fcurves[0].evaluate(1) if False else 0
# Last frame equals first to avoid a snap.
for o in bpy.data.objects:
 if o.animation_data and o.animation_data.action:
  for fc in o.animation_data.action.fcurves:
   val=fc.evaluate(1);fc.keyframe_points.insert(49,val)
sc=bpy.context.scene;sc.frame_start=1;sc.frame_end=49;sc.render.fps=24;sc.frame_set(1)
# Preserve editable leg hierarchy and animation, apply fin geometry only.
for m in bpy.data.materials:m.use_backface_culling=False
bpy.ops.wm.save_as_mainfile(filepath=str(p/'blender'/'diver.blend'))
bpy.ops.export_scene.gltf(filepath=str(p/'models'/'diver.glb'),export_format='GLB',export_yup=True,export_animations=True,export_apply=True)
