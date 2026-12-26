"""Join evaluated parts by cutaway visibility/material to lower draw calls, preserving editable source."""
import bpy
from pathlib import Path
p=Path(__file__).resolve().parent.parent
bpy.ops.object.select_all(action='DESELECT')
orig=[o for o in bpy.context.scene.objects if o.type=='MESH']
for o in orig:
    o.data.use_auto_smooth=True
deps=bpy.context.evaluated_depsgraph_get()
groups={}
for o in orig:
    mesh=bpy.data.meshes.new_from_object(o.evaluated_get(deps),depsgraph=deps)
    clone=bpy.data.objects.new(o.name+'_runtime',mesh);bpy.context.collection.objects.link(clone)
    clone.matrix_world=o.matrix_world.copy()
    # World-space, meter-scaled planar UVs prevent giant stretched images.
    uv=mesh.uv_layers.active or mesh.uv_layers.new(name='WreckUV')
    for poly in mesh.polygons:
        normal=o.matrix_world.to_3x3() @ poly.normal
        axis=max(range(3),key=lambda a:abs(normal[a]))
        dims=[a for a in range(3) if a!=axis]
        for li in poly.loop_indices:
            v=o.matrix_world @ mesh.vertices[mesh.loops[li].vertex_index].co
            uv.data[li].uv=(v[dims[0]]/1.25,v[dims[1]]/1.25)
    groups.setdefault((o.name.split('_')[0],o.data.materials[0].name),[]).append(clone)
for o in orig:bpy.data.objects.remove(o,do_unlink=True)
for (kind,m),obs in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]
    bpy.ops.object.join()
    obs[0].name=kind+'_'+m.replace(' ','_')
print('Batch count:',len(groups))
bpy.ops.export_scene.gltf(filepath=str(p/'models'/'hold-interior-runtime.glb'),export_format='GLB',export_yup=True,export_animations=False)
