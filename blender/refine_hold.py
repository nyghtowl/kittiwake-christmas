"""Remodel the hold as distinct spaces based on panoramic references.
Keeps centerline traversable, not an accurate survey or real dive route."""
import bpy, math, random
from pathlib import Path
from mathutils import Vector
p=Path(__file__).resolve().parent.parent
random.seed(489)
def g(x,y,z):return (x,-z,y)
steel=bpy.data.materials.get('Corroded olive steel');rib=bpy.data.materials.get('Thick welded ribs');rust=bpy.data.materials.get('Oxide and marine growth');dark=bpy.data.materials.get('Dark interior steel');blue=bpy.data.materials.get('Water beyond openings')
def assign(o,n,m):o.name=n;o.data.materials.append(m);return o
def cube(n,c,dim,m,bevel=.03):
 bpy.ops.mesh.primitive_cube_add(size=1,location=g(*c));o=bpy.context.object;o.dimensions=(dim[0],dim[2],dim[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:q=o.modifiers.new('Worn edge','BEVEL');q.width=bevel;q.segments=3
 return assign(o,n,m)
def beam(n,a,b,w,d,m):
 av,bv=Vector(g(*a)),Vector(g(*b));delta=bv-av;bpy.ops.mesh.primitive_cube_add(size=1,location=(av+bv)/2);o=bpy.context.object;o.dimensions=(w,d,delta.length);o.rotation_euler=delta.to_track_quat('Z','Y').to_euler();bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 q=o.modifiers.new('Worn edge','BEVEL');q.width=.02;q.segments=2;return assign(o,n,m)
def pipe(n,a,b,r,m):
 av,bv=Vector(g(*a)),Vector(g(*b));delta=bv-av;bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=r,depth=delta.length,location=(av+bv)/2);o=bpy.context.object;o.rotation_euler=delta.to_track_quat('Z','Y').to_euler()
 for f in o.data.polygons:f.use_smooth=True
 return assign(o,n,m)
# Replace repeated identical bulkheads. Aft access has offset rectangular aperture;
# illuminated bay opens wider, dark machinery has smaller passages, far bay opens up.
prefix=('LOW_BulkheadFoot','HIGH_Bulkhead','LOW_DoorFoot','HIGH_DoorJamb','HIGH_DoorBrace','HIGH_Header','HIGH_DoorHeader')
for o in list(bpy.context.scene.objects):
 if o.name.startswith(prefix):bpy.data.objects.remove(o,do_unlink=True)
for z,center,width,height in [(-7.36,0,3.3,3.65),(.16,-.5,3.5,3.38),(8.1,.35,3.45,3.08),(17.0,-.35,3.25,3.15),(25.5,.50,3.95,3.6),(31.45,0,3.55,3.6)]:
 L=center-width/2;R=center+width/2
 for side,lo,hi in [(-1,-4.4,L),(1,R,4.4)]:
  cx=(lo+hi)/2;ww=hi-lo
  cube('LOW_BulkheadBase',(cx,.39,z),(ww,.78,.29),steel)
  cube('HIGH_BulkheadPlate',(cx,(.78+height)/2,z),(ww,height-.78,.28),steel)
  x=L if side<0 else R
  cube('LOW_RaisedJambFoot',(x,.36,z),(.18,.72,.42),rib,.025)
  cube('HIGH_WornJamb',(x,(height+.72)/2,z),(.18,height-.72,.46),rib,.035)
  beam('HIGH_BulkheadKnee',(x,2.30,z),(x+side*.77,height+.21,z),.17,.29,rust)
  # visible plate seam around doorway; rivet clusters / crust near edge
  for y in [1.05,1.50,1.95,2.4,2.85]:
   cube('HIGH_WeldPlate',(x+side*.16,y,z-.16),(.085,.19,.05),rust,.014)
 cube('HIGH_DeepHeader',(center,(height+4.22)/2,z),(width+.18,4.22-height,.38),steel)
 cube('HIGH_HeaderFlange',(center,height,z),(width+.22,.12,.58),rib)
# Dark passage is dark: no fake blue windows, no generic continuous skylight.
for o in list(bpy.context.scene.objects):
 z=-o.location.y
 if 16.8<z<25.4 and o.name.startswith('HIGH_WaterBeyond'):
  bpy.data.objects.remove(o,do_unlink=True)
for z in [18,21,24]:
 for side in [-1,1]:
  cube('HIGH_DarkSidePlate',(side*4.40,1.84,z),(.23,2.0,1.75),steel)
 cube('HIGH_DarkCeiling',(0,4.14,z),(5.2,.23,2.89),steel)
# Open light-well bay 30-42s and 68-78s: interrupted overhead roof, asymmetrical grated
# framed apertures, large beams with open voids and a partial side opening.
for o in list(bpy.context.scene.objects):
 z=-o.location.y
 if 2.7<z<7.4 and o.name.startswith(('HIGH_CeilingCenter','HIGH_CeilingWing','HIGH_WaterBeyond')):
  bpy.data.objects.remove(o,do_unlink=True)
for x in [-3.55,3.55]:
 cube('HIGH_LightwellEdge',(x,4.05,5.3),(1.42,.19,4.9),steel)
beam('HIGH_LightwellBeam',(-3.2,4.0,3.2),(3.4,4.25,4.0),.24,.33,rib)
beam('HIGH_LightwellBeam',(-3.0,4.2,6.6),(3.0,4.0,6.35),.26,.36,rib)
beam('HIGH_LightwellCross',(-1.8,4.15,3.4),(1.25,4.11,6.7),.18,.31,rust)
# Light aperture plane sits beyond the open structure and is lit by rendering.
cube('HIGH_WaterBeyond',(0,5.55,5.3),(5.4,.025,4.95),blue,0)
# Raised flank ledges and crossed diagonal brackets. Keep all playable clearance at center.
for side in [-1,1]:
 for z in [3.25,6.35,12.5,20.8,27.5]:
  cube('LOW_DeckLedge',(side*3.7,.10,z),(.92,.18,1.85),steel,.035)
  beam('HIGH_SideBrace',(side*4.15,.82,z-1.0),(side*4.15,3.4,z+1.0),.19,.22,rib)
# Machinery silhouettes: bent ducts and circular flanges near walls.
for side in [-1,1]:
 for z in [11.0,14.9,20.2]:
  x=side*3.52
  pts=[(x,.28,z-.8),(x,.72,z-.8),(x,1.85,z-.8),(x,2.4,z-.45),(x,2.4,z+.35),(side*4.10,2.9,z+.70)]
  for a,b in zip(pts,pts[1:]):pipe('HIGH_HeavyDuct',a,b,.17,steel)
  pipe('HIGH_DuctFlange',(x,1.41,z-.8),(x,1.49,z-.8),.252,rust)
  pipe('LOW_DuctBase',(x,.24,z-.8),(x,.40,z-.8),.24,rib)
# Irregular encrustation along seams, plates and open frames. 3D low profile, batched
# as a small mesh in the runtime instead of just texture noise.
v=[];faces=[]
for n in range(500):
 z=random.choice([.16,8.1,17.,25.5])+random.uniform(-.12,.12)
 x=random.choice([-1,1])*random.uniform(1.55,2.55)
 y=random.uniform(.13,3.1);r=random.uniform(.012,.061)
 vx=len(v);pts=[(x-r,y-r*.6,z),(x+r,y-r*.52,z),(x+r*.5,y+r*.65,z),(x-r*.5,y+r*.70,z),(x,y,z-r*.78)]
 v.extend([g(*q) for q in pts]);faces.extend([(vx,vx+1,vx+4),(vx+1,vx+2,vx+4),(vx+2,vx+3,vx+4),(vx+3,vx,vx+4),(vx,vx+3,vx+2,vx+1)])
mesh=bpy.data.meshes.new('Encrusted edges');mesh.from_pydata(v,[],faces);mesh.update();o=bpy.data.objects.new('HIGH_MarineCrust',mesh);bpy.context.collection.objects.link(o);mesh.materials.append(rust)
# Edit file is separate from earlier .blend. Optimize script can now batch by original names.
for o in bpy.context.scene.objects:
 if o.type=='MESH':o.data.use_auto_smooth=True
bpy.ops.wm.save_as_mainfile(filepath=str(p/'blender'/'hold-refined.blend'))
