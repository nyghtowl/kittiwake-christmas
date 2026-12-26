# Original Blender model sources
The Python scripts here produce the original meshes and animations used by the immersive 3D game. The ship's interior and transitions are approximate interpretations of the creator's dive footage, not a measured survey. No raw video, identifiable diver frames, or third-party reference mesh are included. The scripts reuse included game material maps or generate new procedural textures.

Run with Blender 3.1.2 from this repository (in this order):

    blender -b --factory-startup --python blender/build_assets.py
    blender -b blender/hold-interior.blend --python blender/refine_hold.py
    blender -b blender/hold-refined.blend --python blender/optimize_hold.py
    blender -b --factory-startup --python blender/build_pbr.py
    blender -b --factory-startup --python blender/build_ray.py
    blender -b --factory-startup --python blender/build_diver.py
    blender -b --factory-startup --python blender/build_entry.py
    blender -b --factory-startup --python blender/build_fish.py
    blender -b --factory-startup --python blender/build_winch.py
    blender -b --factory-startup --python blender/build_tree.py

Keep generated working .blend files locally. Checked-in GLB runtime assets are bundled for static browser playback without Blender. Three.js and its supplementary loaders/render passes are under the existing MIT license in vendor/THREE-LICENSE.txt.
