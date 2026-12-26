"""Original, editable interior inspired by continuous Kittiwake footage.
Coordinates are game units, not surveyed measurements. Generate one mesh and the
same collision bounds used in WebGL. Blender 3.1+; no reference pixels exported."""
import bpy, math, random, json
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parent.parent
random.seed(20241219)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def g(x,y,z): return (x,-z,y)
def mat(n,c,metal=.36):
 m=bpy.data.materials.new(n); m.diffuse_color=(*c,1);m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*c,1);bs.inputs['Roughness'].default_value=.88;bs.inputs['Metallic'].default_value=metal
 return m
steel=mat('Corroded steel',(.23,.31,.27));deck=mat('Sediment deck',(.33,.38,.32),.1);rib=mat('Thick welded ribs',(.26,.36,.32));rust=mat('Oxide welds',(.27,.15,.08));dark=mat('Dark steel',(.08,.12,.10));water=mat('Water beyond openings',(.009,.28,.44),0); copper=mat('Oxide bronze',(.32,.23,.12))
colliders=[]; lamps=[]; objects=[]
def add_box(n,c,d,m,solid=True,high=True,bevel=.025):
 if min(d)<=0:return
 bpy.ops.mesh.primitive_cube_add(size=1,location=g(*c));o=bpy.context.object;o.name=('HIGH_' if high else 'LOW_')+n;o.dimensions=(d[0],d[2],d[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:
  mod=o.modifiers.new('Worn steel edge','BEVEL');mod.width=min(bevel,min(d)*.3);mod.segments=2
 o.data.materials.append(m);objects.append(o)
 if solid:colliders.append([round(x,4) for x in (*c,*d)])
 return o
def line(n,a,b,r,m,high=True,vertices=12):
 va,vb=Vector(g(*a)),Vector(g(*b));d=vb-va
 bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=d.length,location=(va+vb)*.5);o=bpy.context.object;o.name=('HIGH_' if high else 'LOW_')+n;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();o.data.materials.append(m);objects.append(o)
 for f in o.data.polygons:f.use_smooth=True
 return o
def beam(n,a,b,w,d,m,high=True):
 va,vb=Vector(g(*a)),Vector(g(*b));dv=vb-va
 bpy.ops.mesh.primitive_cube_add(size=1,location=(va+vb)*.5);o=bpy.context.object;o.name=('HIGH_' if high else 'LOW_')+n;o.rotation_euler=dv.to_track_quat('Z','Y').to_euler();o.dimensions=(w,d,dv.length);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);mod=o.modifiers.new('Worn edges','BEVEL');mod.width=.02;mod.segments=2;o.data.materials.append(m);objects.append(o)
 return o
def ring(n,center,r,th,axis,m,high=True):
 bpy.ops.mesh.primitive_torus_add(major_segments=32,minor_segments=8,location=g(*center),major_radius=r,minor_radius=th)
 o=bpy.context.object;o.name=('HIGH_' if high else 'LOW_')+n
 # Blender Z is game Y. Game Z ring normal uses Blender Y; game X uses X.
 if axis=='z': o.rotation_euler.x=math.pi/2
 elif axis=='x':o.rotation_euler.y=math.pi/2
 o.data.materials.append(m);objects.append(o)
 for p in o.data.polygons:p.use_smooth=True
 return o
def panel_x(x,y0,y1,z0,z1,windows):
 """Solid wall with actual aperture split into rectangles."""
 cuts={z0,z1}
 for a,b,lo,hi in windows:cuts|={a,b}
 cuts=sorted(cuts)
 for a,b in zip(cuts,cuts[1:]):
  mid=(a+b)/2;hit=next(((lo,hi) for left,right,lo,hi in windows if left<mid<right),None)
  spans=[(y0,y1)] if hit is None else [(y0,hit[0]),(hit[1],y1)]
  for lo,hi in spans:add_box('SidePlate',(x,(lo+hi)/2,mid),(.17,hi-lo,b-a),steel,True,True)
  if hit:
   lo,hi=hit
   add_box('BlueWindow',(x+math.copysign(.6,x if abs(x)<6 else x-15),(lo+hi)/2,mid),(.02,hi-lo,b-a),water,False)
   for yy in (lo,hi):add_box('WindowSill',(x,yy,mid),(.31,.11,b-a+.12),rib,False)
   for zz in (a,b):add_box('DeepWindowJamb',(x,(lo+hi)/2,zz),(.31,hi-lo,.13),rib,False)
   lamps.append([x-math.copysign(.6,x if abs(x)<6 else x-15),(lo+hi)/2,mid,7])
def bulkhead(z,x0,x1,y0,y1,c,w,h,sill=.18):
 L,R=c-w/2,c+w/2;lo=y0+sill;hi=min(y1-.18,lo+h)
 for a,b in ((x0,L),(R,x1)):
  add_box('Bulkhead',( (a+b)/2,(y0+y1)/2,z),(b-a,y1-y0,.23),steel)
 add_box('RaisedSill',(c,(y0+lo)/2,z),(w,lo-y0,.3),rib,True,False)
 add_box('DeepHeader',(c,(hi+y1)/2,z),(w,y1-hi,.28),steel)
 for x in (L,R):add_box('HeavyJamb',(x,(lo+hi)/2,z),(.15,hi-lo,.38),rib,False)
 for yy in (lo,hi):add_box('WornDoorEdge',(c,yy,z),(w+.15,.10,.42),rust,False)
 for sign,x in ((-1,L),(1,R)):beam('WeldedKnee',(x,hi-.45,z),(x+sign*.65,hi+.21,z),.14,.2,rib)
def deck_with_holes(y,x0,x1,z0,z1,holes,high):
 # rectangular plate bands; actual traversable holes. No visual-only teleport through levels.
 cuts=sorted({z0,z1,*[p for h in holes for p in h[2:]]})
 for a,b in zip(cuts,cuts[1:]):
  z=(a+b)/2
  hole=next((h for h in holes if h[2]<z<h[3]),None)
  spans=[(x0,x1)] if hole is None else [(x0,hole[0]),(hole[1],x1)]
  for l,r in spans:add_box('DeckPlate',((l+r)/2,y,z),(r-l,.18,b-a),deck,True,high)
 for a,b,c,d in holes:
  for x in (a,b):add_box('Rim',(x,y,c+(d-c)/2),(.13,.25,d-c),rib,False,high)
  for z in (c,d):add_box('Rim',((a+b)/2,y,z),(b-a,.25,.13),rib,False,high)
  # ladder near the side of the shaft
  for xx in (b-.48,b-.12):line('LadderRail',(xx,y-3.5,c+.18),(xx,y+1.0,c+.18),.042,rust)
  for yy in [y-3.35+i*.36 for i in range(11)]:line('LadderRung',(b-.48,yy,c+.18),(b-.12,yy,c+.18),.028,rib)
def rail(x,y,z0,z1):
 for z in [z0+i*.85 for i in range(int((z1-z0)/.85)+1)]:
  line('RailPost',(x,y,z),(x,y+.85,z),.031,rust)
 for yy in (y+.42,y+.84):line('Rail',(x,yy,z0),(x,yy,z1),.037,rib)
# Aft entry at 05:40. Lower deck has smaller, offset square openings and isolated light.
add_box('LowerDeck',(0,-.11,12),(8.8,.22,39),deck,True,False)
lower_windows={-1:[(-5.8,-4.0,1.0,3.0),(2.5,4.1,1.25,2.8),(6,7.2,1.1,2.6),(22.0,23.4,1.5,2.8),(27.1,29.2,1.0,3.0)],1:[(-2.5,-.9,1.1,2.8),(4.6,6.8,1.4,3.2),(8.9,10.2,1.45,2.9),(14.5,15.6,1.45,2.65),(25.8,27.9,.8,3.1)]}
for side in (-1,1):
 panel_x(side*4.4,0,4.25,-7.5,31.5,lower_windows[side])
 for z in [-6.4,-3.3,-.6,2.3,5.2,8.2,11.2,14.2,17.2,20.2,23.2,26.2,29.2]:
  beam('Rib',(side*4.17,.18,z),(side*4.02,2.20,z),.16,.23,rib)
  beam('CurvedKnee',(side*4.02,2.20,z),(side*3.05,4.12,z),.17,.29,rib)
 for y in (.65,2.85):line('ServiceLine',(side*4.13,y,-6.8),(side*4.13,y,30.8),.06,rust)
for z,c,w,h,s in [(-7.42,0,2.7,2.7,.25),(-2.8,.0,2.7,2.9,.28),(.2,-.48,3.15,2.8,.25),(8.1,.45,2.9,2.65,.2),(17,-.48,2.55,2.7,.28),(25.5,.6,3.1,2.95,.2),(31.42,0,.1,.1,.05)]:
 bulkhead(z,-4.4,4.4,0,4.25,c,w,h,s)
# Hatch entry ceiling, broad open well and lower mechanical deck.
deck_with_holes(4.22,-4.4,4.4,-7.5,31.5,[(-1.45,1.45,-7,-4.3),(-1.4,1.4,3.2,6.0),(-1.15,1.8,10.7,14.7),(-1.65,1.65,27.1,30.9)],True)
# Big round-ended tanks on one side, punched plates on the other, railings and platform.
for z in [10.5,12.85,15.1]:
 line('HorizontalTank',(-3.2,1.3,z-.93),(-3.2,1.3,z+.93),.87,dark,False,30)
 for zz in [z-.94,z+.94]:ring('TankFlange',(-3.2,1.3,zz),.84,.13,'z',rust,False)
 colliders.append([-3.2,1.3,z,1.75,1.75,1.85])
for z in [10.9,12.6,14.3]:
 add_box('PunchedDeckPanel',(3.30,.48,z),(1.48,.30,1.60),steel,True,False)
 for x in (2.92,3.65):
  for zz in (z-.42,z+.42):ring('RoundAccessPlate',(x,.66,zz),.21,.04,'y',rust,False)
# Offset catwalk along the actual machinery; leave wide center swim line.
add_box('SideCatwalk',(2.95,2.97,12.8),(1.6,.15,6.6),steel,True)
rail(2.05,3.03,9.55,16.05)
for z in (10.3,15.3):beam('CatwalkSupport',(2.85,.15,z),(2.85,2.9,z),.14,.20,rib)
# Dark service room 08:40–10:05; real curved shell, ducts and narrow railings.
for x in (-3.05,3.05):
 for z in (19.0,22.1):
  line('BandedServiceTank',(x,.20,z),(x,2.35,z),.62,steel,False,24)
  for y in (.36,1.55,2.30):ring('TankBand',(x,y,z),.63,.055,'y',rust,False)
  colliders.append([x,1.25,z,1.25,2.15,1.25])
  line('BentPipe',(x,2.35,z),(x,3.52,z),.11,rust);line('BentPipe',(x,3.52,z),(x*.75,3.52,z+1),.11,rust)
rail(-2.18,.18,18,24.5);rail(2.18,.18,18,24.5)
# Bright machinery room 10:40–11:30: square equipment beds, wheels, frame.
for x in (-3.12,3.12):
 add_box('EquipmentBed',(x,.36,28.3),(1.45,.72,4.1),steel,True,False)
 for z in (27.2,28.45,29.6):ring('MachineryBoltPlate',(x,.79,z),.35,.065,'y',rust,False)
 for z in (26.5,30.2):beam('Upright',(x,.74,z),(x,3.85,z),.17,.24,rib)
# Upper return: a second distinct playable tier, not another horizontal tube.
for side in (-1,1):
 panel_x(side*4.4,4.3,8.25,6.05,31.5,[(7.0,9.0,5.1,7.35),(15.7,16.75,5.7,7.0),(26.8,28.7,5.0,7.1)] if side<0 else [(9.5,10.7,5.15,6.7),(29.1,30.7,5.25,7.65)])
 for z in [7.2,10.2,13.2,16.2,19.2,22.2,25.2,28.2,30.5]:
  beam('UpperRib',(side*4.17,4.42,z),(side*3.6,7.95,z),.18,.21,rib)
for z,c,w,h in [(6.08,0,.1,.1),(12.1,-.65,2.45,2.55),(20.3,.75,2.45,2.65),(25.7,-.45,3.1,2.8),(31.42,0,.1,.1)]:
 bulkhead(z,-4.4,4.4,4.31,8.25,c,w,h,.25)
deck_with_holes(8.26,-4.4,4.4,6.05,31.5,[(-1.4,1.4,6.3,9.05),(-1.2,1.4,27.1,30.)],True)
# Narrow side passage with an alternate opening, based on 12:10–17:10.
add_box('Partition',(0.85,6.20,17.2),(.17,3.65,4.9),steel)
# Doors at each end let divers actually circle the partition.
for z in (15.4,18.9):beam('PartitionBrace',(.85,4.47,z),(.85,7.91,z),.14,.22,rib)
for z in (21.3,22.1,23.0,23.9):
 for x in (-3.85,3.85):line('OverheadConduit',(x,7.7,z),(x*.55,7.7,z),.07,rust)
# Rectangular ladders and rails visible in full footage.
rail(-1.78,4.35,27.25,30.55);rail(1.8,4.35,27.25,30.55)
for z in (7.3,9.3,26.1,30.8):line('UpperCrossbar',(-4.1,7.93,z),(4.1,7.93,z),.09,rib)
# Separate forward interior circuit (006 28:20 through 007 01:05).
# It is intentionally not linked to the aft route internally: the intervening space
# was traversed outside and no direct interior connection is verified.
X=15.0;L=11.2;R=18.8
add_box('ForwardDeck',(X,-.1,4.9),(7.6,.2,18.8),deck,True,False)
for side,x in ((-1,L),(1,R)):
 panel_x(x,0,3.65,-4.5,10.6,[( -3.1,-1.6,.85,2.8),(1.2,2.7,1.05,2.9),(5.6,7.2,.95,2.85),(8.1,9.3,1.25,2.9)])
 for z in (-3.8,-1.0,1.9,4.6,7.2,9.7):
  beam('CabinRib',(x-side*.18,.15,z),(x-side*.38,3.5,z),.13,.22,rib)
 for z in (-.4,4.2,8.1):
  ring('RoundPorthole',(x-side*.2,2.52,z),.23,.055,'x',rust)
for z,c,w,h in [(-4.42,X,2.8,2.75),(2.6,X-.48,2.65,2.7),(7.5,X+.6,2.55,2.6),(10.58,X,2.45,2.6)]:
 bulkhead(z,L,R,0,3.65,c,w,h,.22)
deck_with_holes(3.65,L,R,-4.5,10.6,[(X-.9,X+.9,8.4,10.)],True)
# Curved compartment full of round portholes and a raised cut-out workbench.
for z in (3.45,4.55,5.65):
 add_box('BenchFrame',(X-2.50,.82,z),(1.40,.16,1.05),steel,True,False)
 add_box('BenchBack',(X-3.14,.46,z),(.11,.85,1.05),rib,True,False)
 for zz in (z-.45,z+.45):add_box('BenchLeg',(X-1.9,.40,zz),(.12,.8,.12),rib,False,False)
# The exit cylinder has a genuinely open top, steel petals/slots, side entrance,
# conical transition and round radial ribs. No water surface or air pocket.
cz=12.6;radius=2.25
def shell_between(y0,y1,r0,r1,lo,hi,m,n='FunnelShell'):
 # steel segment with two radii and double-sided material.
 count=max(2,int((hi-lo)*16))
 vs=[];fs=[]
 for i in range(count+1):
  a=lo+(hi-lo)*i/count
  for yy,rr in ((y0,r0),(y1,r1)):vs.append(g(X+math.cos(a)*rr,yy,cz+math.sin(a)*rr))
 for i in range(count):fs.append((2*i,2*i+1,2*i+3,2*i+2))
 mesh=bpy.data.meshes.new(n);mesh.from_pydata(vs,[],fs);mesh.update();o=bpy.data.objects.new('HIGH_'+n,mesh);bpy.context.collection.objects.link(o);mesh.materials.append(m);objects.append(o)
# Side doorway faces negative Z; leave gap lower than 2.7.
shell_between(0,2.72,radius,radius,-.95,math.pi+ .95,steel)
shell_between(2.72,4.4,radius,radius,0,2*math.pi,steel)
shell_between(4.4,5.8,radius,1.72,0,2*math.pi,steel)
# Slot band in the top: 12 steel strips with genuine blue gaps.
for i in range(12):
 a=i*2*math.pi/12
 shell_between(5.8,6.75,1.72,1.53,a,a+.30,steel,'RimSlat')
 line('RadialBrace',(X+math.cos(a)*2.22,4.35,cz+math.sin(a)*2.22),(X+math.cos(a)*1.72,5.8,cz+math.sin(a)*1.72),.06,rib)
for y,r in [(2.75,2.25),(4.4,2.25),(5.8,1.72),(6.75,1.53)]:ring('CircularFunnelRim',(X,y,cz),r,.09,'y',rib)
lamps.extend([[X,6.30,cz,16],[0,7.8,28.8,24],[0,7.85,7.6,25],[0,3.9,4.65,18]])
# Subtle raised marine encrustation embedded into the cylinder wall, not
# floating particles or pointed triangles. The majority is still PBR texture.
for m,n in [(rust,'OxideCluster'),(steel,'MarineCluster')]:
 vv=[];ff=[]
 for k in range(270):
  a=random.uniform(0,math.tau);y=random.uniform(.45,5.72)
  if y<2.72 and math.sin(a)<-.80:continue
  r=2.25 if y<4.4 else 2.25-(y-4.4)*(2.25-1.72)/1.4
  sz=random.uniform(.015,.053);h=random.uniform(.009,.024);b=len(vv)
  for j in range(8):
   t=j*math.tau/8;aa=a+math.cos(t)*sz/r;yy=y+math.sin(t)*sz*.8
   rr=r+.014
   vv.append(g(X+math.cos(aa)*rr,yy,cz+math.sin(aa)*rr))
  for j in range(8):
   t=j*math.tau/8;aa=a+math.cos(t)*sz*.58/r;yy=y+math.sin(t)*sz*.51
   rr=r-h*.8
   vv.append(g(X+math.cos(aa)*rr,yy,cz+math.sin(aa)*rr))
  vv.append(g(X+math.cos(a)*(r-h),y,cz+math.sin(a)*(r-h)))
  for j in range(8):
   j1=(j+1)%8;ff.extend([(b+j,b+j1,b+8+j1,b+8+j),(b+8+j,b+8+j1,b+16)])
 mesh=bpy.data.meshes.new(n);mesh.from_pydata(vv,[],ff);mesh.update();o=bpy.data.objects.new('HIGH_'+n,mesh);bpy.context.collection.objects.link(o);mesh.materials.append(m);objects.append(o)
 for poly in mesh.polygons:poly.use_smooth=True
# Export material batches. All beams/railings and original geometry are editable.
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender'/'full-interior.blend'))
deps=bpy.context.evaluated_depsgraph_get();groups={}
for o in objects:
 mesh=bpy.data.meshes.new_from_object(o.evaluated_get(deps),depsgraph=deps)
 cl=bpy.data.objects.new(o.name+'_runtime',mesh);bpy.context.collection.objects.link(cl);cl.matrix_world=o.matrix_world.copy()
 uv=mesh.uv_layers.active or mesh.uv_layers.new(name='WreckUV')
 for poly in mesh.polygons:
  nor=o.matrix_world.to_3x3()@poly.normal;axis=max(range(3),key=lambda a:abs(nor[a]));dims=[a for a in range(3) if a!=axis]
  for li in poly.loop_indices:
   v=o.matrix_world@mesh.vertices[mesh.loops[li].vertex_index].co
   uv.data[li].uv=(v[dims[0]]/1.15,v[dims[1]]/1.15)
 groups.setdefault((o.name.split('_')[0],o.data.materials[0].name),[]).append(cl)
for o in objects:bpy.data.objects.remove(o,do_unlink=True)
for (kind,m),obs in groups.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in obs:o.select_set(True)
 bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();obs[0].name=kind+'_'+m
bpy.ops.export_scene.gltf(filepath=str(root/'models'/'full-interior.glb'),export_format='GLB',export_yup=True,export_animations=False)
(root/'interior-layout.js').write_text('// Generated from build_full_interior.py. Illustrative not surveyed.\nexport const solids='+json.dumps(colliders,separators=(',',':'))+';\nexport const lamps='+json.dumps(lamps,separators=(',',':'))+';\n')
print('Full interior: ',len(colliders),'colliders,',len(groups),'batches')
