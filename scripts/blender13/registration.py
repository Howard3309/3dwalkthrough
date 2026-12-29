"""Use the same crop, east/north axes and scale for both Blender plan views and the drawing."""
from pathlib import Path
import json
root=Path(__file__).resolve().parents[2]
qa=root/'qa/step13'
qa.mkdir(parents=True,exist_ok=True)
x,y,w,h=49,126,412,556
try:
 import bpy
except ImportError:
 import fitz
 doc=fitz.open(root/'incoming/drawings/basement.pdf')
 doc[0].get_pixmap(matrix=fitz.Matrix(3,3),clip=fitz.Rect(x,y,x+w,y+h)).save(qa/'architect.png')
else:
 survey=json.loads((root/'data/parking-survey.json').read_text())
 ox,oy=survey['origin']
 k=survey['scale']
 scene=bpy.context.scene
 scene.camera=bpy.data.objects['Plan']
 scene.camera.location=((x+w/2-ox)*k,(oy-y-h/2)*k,82)
 scene.camera.rotation_euler=(0,0,0)
 scene.camera.data.ortho_scale=k*h
 scene.render.resolution_x=w*3
 scene.render.resolution_y=h*3
 scene.render.resolution_percentage=100
 scene.cycles.samples=5
 scene.cycles.max_bounces=2
 scene.render.image_settings.file_format='JPEG'
 scene.render.image_settings.quality=94
 scene.render.filepath=str(qa/('plan'+scene.name[-2:]+'.jpg'))
 bpy.ops.render.render(write_still=True)
