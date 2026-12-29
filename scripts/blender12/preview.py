"""Smoke-test a saved native model and make a small Cycles proof."""
import bpy
from pathlib import Path
s=bpy.context.scene
file=Path(bpy.data.filepath)
assert len([o for o in s.objects if o.type=='CAMERA'])==3
meshes=[o for o in s.objects if o.type=='MESH']
assert len(meshes)>1400 and all(o.data.materials for o in meshes)
assert all(not lib for lib in bpy.data.libraries)
s.render.resolution_percentage=50
s.cycles.samples=6
s.cycles.max_bounces=3
s.render.image_settings.file_format='JPEG'
s.render.image_settings.quality=92
s.render.filepath=str(file.parent.parent / "qa" / "step12" / (file.stem+"-cycles.jpg"))
bpy.ops.render.render(write_still=True)
print("REOPEN",file.name,len(meshes),"mesh objects",len(bpy.data.collections),"collections",s.camera.name)
