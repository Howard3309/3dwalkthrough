"""Create an orthographic fallback of the exact Blender roof. Run via Blender -b."""
import bpy
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'public/terrace'
for col in bpy.data.collections:
    if col.name[:2] in ('10','12','20'): col.hide_render=True
for ob in bpy.data.objects:
    if ob.name.startswith(('Roof structure','Building volume below terrace','Roof slab and fascia')): ob.hide_render=True
for mode in ('day','night'):
    sc=next(sc for sc in bpy.data.scenes if sc.name.startswith('01 ' if mode=='day' else '02 '))
    camera=bpy.data.cameras.new('Orthographic review')
    camera.type='ORTHO'
    camera.ortho_scale=48
    ob=bpy.data.objects.new('Above roof',camera)
    sc.collection.objects.link(ob)
    ob.location=(6.38629,-12.30,65)
    ob.rotation_euler=(0,0,0)
    sc.timeline_markers.clear()  # Remove the animation camera bindings in this in-memory copy.
    sc.camera=ob
    sc.render.engine='CYCLES'
    sc.cycles.device='CPU'
    sc.cycles.samples=18
    sc.cycles.max_bounces=6
    sc.cycles.use_denoising=False
    sc.use_nodes=False
    sc.render.use_border=False
    sc.render.film_transparent=True
    sc.render.resolution_x=1536
    sc.render.resolution_y=2048
    sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='WEBP'
    sc.render.image_settings.color_mode='RGBA'
    sc.render.image_settings.quality=92
    folder=out/mode
    folder.mkdir(exist_ok=True,parents=True)
    if __import__("os").environ.get("PLAN_PROOF"):
        sc.cycles.samples=1
        sc.render.resolution_percentage=16
        folder=Path("/tmp")
    sc.render.filepath=str(folder/'cutout.webp')
    bpy.ops.render.render(scene=sc.name, write_still=True)
    if __import__("os").environ.get("PLAN_PROOF"): break
