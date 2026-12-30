"""Stage and render the named cameras in the supplied Terrace B Night scene only."""
import bpy, bmesh, math, sys, os, json, argparse
from mathutils import Vector, Matrix
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from render import run
p=argparse.ArgumentParser()
p.add_argument('--samples',type=int,default=5)
p.add_argument('--shots',default='9,2,3,7,1,10,4,11,12,15,13,5,6,8,14')
p.add_argument('--out',default='preview/night')
p.add_argument('--save',action='store_true')
opt=p.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
dest=Path(opt.out).resolve()
dest.mkdir(exist_ok=True,parents=True)
scene=next(s for s in bpy.data.scenes if s.name.startswith("02") and 'Night' in s.name)
bpy.context.window.scene=scene
poses=json.loads(Path('data/terrace-cameras.json').read_text())
cameras={m.name:m.camera for m in scene.timeline_markers if m.camera}
assert len(cameras)==15
for pose in poses:
 cam=cameras[pose['id']]
 assert (cam.location-Vector(pose['eye'])).length<.001 and abs(cam.data.lens-24)<.001
 assert ((cam.matrix_world.to_quaternion()@Vector((0,0,-1)))-Vector(pose['forward'])).length<.001
scene.use_nodes=False
r=scene.render
r.use_compositing=False
r.engine='CYCLES'
r.resolution_x,r.resolution_y,r.resolution_percentage=2048,1152,100
r.use_persistent_data=True
r.image_settings.file_format='PNG'
r.image_settings.color_mode='RGB'
r.image_settings.color_depth='8'
r.image_settings.compression=12
c=scene.cycles
c.samples=opt.samples
c.max_bounces=6
c.diffuse_bounces=1
c.glossy_bounces=3
c.transmission_bounces=5
c.transparent_max_bounces=10
c.sample_clamp_indirect=1.5
c.sample_clamp_direct=8
c.use_adaptive_sampling=True
c.adaptive_threshold=.075
c.adaptive_min_samples=4
c.use_light_tree=True
scene.view_settings.exposure=.92
group=bpy.data.collections.new('21  |  Evening gathering')
scene.collection.children.link(group)
def obj(name,data,loc=(0,0,0)):
 o=bpy.data.objects.new(name,data)
 group.objects.link(o)
 o.location=loc
 return o
def material(name,col,strength=0):
 m=bpy.data.materials.new(name)
 m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=(*col,1)
 if strength:
  bs.inputs['Emission Color'].default_value=(*col,1)
  bs.inputs['Emission Strength'].default_value=strength
  m.cycles.emission_sampling='NONE'
 return m
def light(title,loc,power,radius,col=(1,.61,.33),area=False):
 d=bpy.data.lights.new(title,'AREA' if area else 'POINT')
 d.energy=power
 d.color=col
 d.specular_factor=.25
 if area:
  d.shape='DISK'
  d.size=radius
 else: d.shadow_soft_size=radius
 return obj(title,d,loc)
for o in scene.objects:
 if o.type=='LIGHT' and o.name.startswith('Pavilion'):o.data.energy*=2.1
for x,y,z,watts,size in [
 (-5.85,-26,2.96,87,4.3),(-5.85,-31.8,2.96,78,4.3),(-3.8,-20.4,2.96,74,3),
 (1.1,-27.6,5,113,6),(-1.1,-33.4,4,54,3.1),
 (15.7,-3.7,5,204,6),(-1.8,3.4,5.1,152,4),(-6.5,-4.6,4.85,112,5),
 (9,-2.3,4.9,125,5),(10.5,-27.4,3.5,130,3.2),(10.5,-32.1,4,103,3.6),
 (16.6,-25,6,249,7),(16.8,-30,5,140,5)]:
 lamp=light('Bounce', (x,y,z),watts,size,(1,.72,.46) if x>6 or y>-15 else (.89,.84,.76), True)
 lamp.visible_glossy=False
 lamp.visible_transmission=False
bronze=material('Dark bronze | cable',(.052,.033,.021))
gold=material('Warm clear bulb',(1,.48,.13),15)
opal=material('Amber lantern',(1,.47,.13),4)
silk=material('Lantern | shade',(1,.72,.40),1.45)
meshes={m:bmesh.new() for m in [bronze,gold,opal,silk]}
def rod(a,b,r,mat=bronze,segments=8):
 a,b=Vector(a),Vector(b)
 delta=b-a
 transform=Matrix.Translation((a+b)*.5) @ delta.to_track_quat('Z','Y').to_matrix().to_4x4()
 bmesh.ops.create_cone(meshes[mat],segments=segments,radius1=r,radius2=r,depth=delta.length,cap_ends=True,matrix=transform)
def bulb(point,r,mat=gold):
 bmesh.ops.create_icosphere(meshes[mat],subdivisions=2 if r<.05 else 3,radius=r,matrix=Matrix.Translation(point))
def festoon(knots,base):
 for x,y,h in knots:
  rod((x,y,base),(x,y,h+.045),.021)
  rod((x,y,base),(x,y,base+.045),.14)
 for a,b in zip(knots,knots[1:]):
  a,b=Vector(a),Vector(b)
  count=round((a-b).length/.54)
  def position(t):return a.lerp(b,t)-Vector((0,0,.36*4*t*(1-t)))
  for j in range(count):
   pos=position((j+.5)/count)
   rod(position(j/count),pos,.005)
   rod(pos,position((j+1)/count),.005)
   rod(pos,pos-Vector((0,0,.066)),.013)
   bulb(pos-Vector((0,0,.085)),.041)
   if j%4==1: light('Festival light',pos-Vector((0,0,.16)),4,.18)
festoon([(10.42,-6.59,3.14),(16.06,-6.59,3.31),(21.43,-6.59,3.10),(21.43,-1.03,3.2)],.152)
festoon([(-4.46,9.28,3.73),(-4.46,3.25,3.66),(-4.46,-1.84,3.87)],.914)
festoon([(-9.88,-1.3,2.92),(-9.88,-6.57,3.06),(-3.2,-6.57,3.25),(1.8,-6.57,3.07)],0)
festoon([(12.34,-34.28,3.33),(12.34,-29.74,3.49),(12.34,-24.81,3.34)],.152)
festoon([(13.32,-34.30,3.09),(17.6,-34.3,3.45),(21.83,-34.3,3.31),(21.83,-27.12,3.30),(21.83,-19.32,3.22)],0)
for x,y,z in [(-4.31,.04,.914),(-4.29,6.23,.914),(10.49,-.86,.152),(20.88,-1.43,.152),(-4.75,-2.96,0),(12.33,-29.85,.152),(12.34,-25.24,.152),(9.43,-34.21,.152),(19.22,-31.98,0),(17.4,-19.73,0),(15.8,-34.35,0),(4.18,-30.52,.02),(4.16,-32,.02),(4.19,-24.9,.02)]:
 for i,h in enumerate((.44,.252)):
  a=x-i*.31
  rod((a,y,z+.04),(a,y,z+h),.112 if not i else .084,silk,24)
  for level in [z+.025,z+h]:rod((a,y,level-.016),(a,y,level+.016),.123 if not i else .094,bronze,24)
 light('Portable lantern',(x-.13,y-.14,z+.48),6,.14)
for x,y,radius in [(2.42,6.53,.16),(3.01,6.72,.097),(5.6,4.7,.128),(9.7,7.2,.17),(10.35,7.03,.092),(13.5,1.32,.13),(17.07,7.59,.145),(18.5,4,.105),(18.85,4.16,.144),(7.21,1.53,.095)]:
 bulb((x,y,radius*.52),radius*.84,opal)
 light('Floating orb',(x,y,radius*1.46),2.6,radius)
for mat,bm in meshes.items():
 mesh=bpy.data.meshes.new(mat.name)
 bm.to_mesh(mesh);bm.free()
 mesh.materials.append(mat)
 obj(mat.name,mesh)
sheets=[bpy.data.images.load(str(Path('incoming/terrace-evening',f+'.png').resolve())) for f in ('guests','pool')]
for im in sheets:im.pack()
rects=[(16,8,575,639),(655,0,1248,630),(24,639,566,1254),(636,631,1254,1254),
 (0,0,651,522),(698,36,1254,522),(48,535,523,1254),(711,532,1190,1254)]
foot=material("Contact penumbra",(.008,.006,.004))
graph=foot.node_tree
coord=graph.nodes.new('ShaderNodeTexCoord')
dist=graph.nodes.new('ShaderNodeVectorMath')
dist.operation='DISTANCE'
dist.inputs[1].default_value=(.5,.5,.5)
graph.links.new(coord.outputs['UV'],dist.inputs[0])
falloff=graph.nodes.new('ShaderNodeMapRange')
falloff.inputs['From Max'].default_value=.5
falloff.inputs['To Min'].default_value=.67
falloff.inputs['To Max'].default_value=0
falloff.interpolation_type='SMOOTHSTEP'
graph.links.new(dist.outputs['Value'],falloff.inputs[0])
graph.links.new(falloff.outputs[0],graph.nodes.get('Principled BSDF').inputs['Alpha'])
def accent(o,x,dz,w):
 plane=bpy.data.meshes.new('Contact')
 plane.from_pydata([(-w,-.29,0),(w,-.29,0),(w,.29,0),(-w,.29,0)],[],[(0,1,2,3)])
 uv=plane.uv_layers.new()
 for i,(u,v) in enumerate(((0,0),(1,0),(1,1),(0,1))):uv.data[i].uv=(u,v)
 plane.materials.append(foot)
 shadow=obj('Contact',plane,(x,0,dz))
 shadow.parent=o
 shadow.visible_shadow=False
def guests(index,place,height,name):
 sheet=sheets[index//4]
 left,top,right,bottom=rects[index]
 m=bpy.data.materials.new(name)
 m.use_nodes=True
 m.cycles.emission_sampling='NONE'
 n=m.node_tree.nodes
 links=m.node_tree.links
 tex=n.new('ShaderNodeTexImage')
 tex.image=sheet
 tex.interpolation='Linear'
 bs=n.get('Principled BSDF')
 links.new(tex.outputs[0],bs.inputs['Base Color'])
 links.new(tex.outputs[0],bs.inputs['Emission Color'])
 links.new(tex.outputs[1],bs.inputs['Alpha'])
 bs.inputs['Emission Strength'].default_value=.41 if index in (4,5) else .33
 bs.inputs['Roughness'].default_value=.98
 bs.inputs['Specular IOR Level'].default_value=0
 wd=height*(right-left)/(bottom-top)
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata([(-wd/2,0,0),(wd/2,0,0),(wd/2,0,height),(-wd/2,0,height)],[],[(0,1,2,3)])
 uv=mesh.uv_layers.new()
 for i,(u,v) in enumerate(((left,bottom),(right,bottom),(right,top),(left,top))):uv.data[i].uv=(u/1254,1-v/1254)
 mesh.materials.append(m)
 o=obj(name,mesh,place)
 if index not in (4,5):
  footing={0:.914,3:.152,7:0}.get(index,.015)
  for x in {0:(-.53,0,.54),1:(-.23,.46),2:(-.28,.33),3:(-.62,-.01,.55),6:(-.34,.31),7:(-.23,.26)}[index]:
   accent(o,x,footing+.009-place[2],.48)
 for cid,camera in sorted(cameras.items()):
  vec=camera.location-o.location
  o.rotation_euler.z=math.atan2(vec.x,-vec.y)
  o.keyframe_insert(data_path='rotation_euler',index=2,frame=int(cid[1:]))
guests(4,(8.47,5.0,-.32),1.13,'Pool | friends')
guests(5,(13.13,4.52,-.26),.93,'Pool | pair')
guests(3,(13.41,-2.55,.14),1.83,'Deck | toast')
guests(0,(-2.24,2.93,.89),1.88,'Deck | conversation')
guests(7,(-3.72,-4.15,-.018),1.86,'Café | aperitif')
guests(1,(16.75,-27.54,-.02),2.04,'Lawn | dance')
guests(2,(14.12,-30.62,-.014),1.78,'Lawn | friends')
guests(6,(14.37,-23.10,-.022),1.85,'Lawn | couple')
if opt.save:
 scene.frame_set(1)
 scene.camera=cameras['C01']
 c.use_denoising=True
 c.samples=48
 r.filepath='//night/'
 bpy.ops.wm.save_as_mainfile(filepath=str(Path('incoming/terrace-evening/Terrace-Evening.blend').resolve()),compress=True,copy=True)
 c.samples=opt.samples
for frame in map(int,opt.shots.split(',')):
 key=f'C{frame:02}'
 out=dest/('B_'+key+'_night.png')
 if out.exists():continue
 scene.frame_set(frame)
 scene.camera=cameras[key]
 print('RENDERING',key,scene.camera.name,scene.camera.data.shift_y,flush=True)
 run(scene,out)
 print('FINISHED',out,flush=True)
