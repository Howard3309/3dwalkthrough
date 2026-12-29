"""Editable shared-sheet sections. One collection per hotspot. Coordinates in PDF points.
All heights and vehicle bodywork are presentation choices. The construction section is unknown."""
import bpy,bmesh,json,sys,math
from pathlib import Path
from functools import lru_cache
from mathutils import Vector
from math import sin,cos,atan2,hypot,pi
root=Path(__file__).resolve().parents[2]
data=json.loads((root/'data/parking-survey.json').read_text())
level=sys.argv[sys.argv.index('--')+1]
assert level in ('01','02')
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.name='Serilingampally | Basement '+level
scene['Plan']='SGA · Basement 01 & 02 · 18.08.2026'
scene['Count']='38 printed on sheet / 37 distinct bay symbols'
scene['Levels']='Shared sheet, local deck zero. Section heights, stair rises and ramp incline are illustrative.'
scene.unit_settings.system='METRIC'
scene.render.engine='CYCLES'
scene.cycles.samples=32
scene.cycles.use_denoising=False
scene.render.resolution_x=1780
scene.render.resolution_y=2048
scene.render.resolution_percentage=100
scene.world=bpy.data.worlds.new('Skylight')
scene.world.use_nodes=True
sky=scene.world.node_tree.nodes['Background']
sky.inputs['Color'].default_value=(.74,.81,.90,1)
sky.inputs['Strength'].default_value=.73
scene.view_settings.view_transform='AgX'
core=data['core']
S=data['scale']
ox,oy=data['origin']
def xy(x,y):return ((x-ox)*S,(oy-y)*S)
palette={'Concrete':'979995','Paved':'AAA9A2','Joint':'757671','Ramp':'686F70','Plinth':'676965','Tyre':'181C20','Dark':'343C41','Glass tint':'273A47','Windscreen':'344C5A','Chrome':'BBC5C7','Light':'F8F4DD','Rear':'CC3926','Stripe':'E1A248','Paint':'F8F8EE','Wall':'D6D4C9','Cap':'AAA492','Lift':'939FA1','Steel':'505B5C','Core':'DAD6CB','Shadow':'4E504F','Soft':'858683','Fascia':'686E6C','Mat':'7E827D','Ivory':'F2EDE2','Oyster':'C3BAAA','Graphite':'454D56','Marine':'25465A','Ruby':'92352F','Silver':'AFBCC2','Pearl':'E4E6E5','Pine':'344F4D'}
paints=['Ivory','Graphite','Silver','Marine','Oyster','Ruby','Pearl','Pine']
materials={}
for name,h in palette.items():
 m=bpy.data.materials.new(name);m.use_nodes=True
 c=tuple((int(h[i:i+2],16)/255)**2.2 for i in (0,2,4))
 m.diffuse_color=(*c,1)
 nt=m.node_tree;bs=nt.nodes['Principled BSDF']
 bs.inputs['Base Color'].default_value=(*c,1)
 bs.inputs['Metallic'].default_value=.72 if name in ['Chrome','Lift','Steel'] else .25 if name in paints else .04
 bs.inputs['Roughness'].default_value=.18 if name in ['Glass tint','Windscreen'] else .28 if name in paints or name=='Chrome' else .67
 if name in ('Concrete','Paved','Ramp','Wall'):
  tex=nt.nodes.new('ShaderNodeTexNoise');tex.location=(-620,180)
  tex.inputs['Scale'].default_value=82
  ramp=nt.nodes.new('ShaderNodeValToRGB');ramp.location=(-380,170)
  for i,e in enumerate(ramp.color_ramp.elements):e.color=(*[v*(.79+.41*i) for v in c],1)
  nt.links.new(tex.outputs['Fac'],ramp.inputs['Fac']);nt.links.new(ramp.outputs['Color'],bs.inputs['Base Color'])
 materials[name]=m
def zone(name):
 global col
 col=bpy.data.collections.new(name);scene.collection.children.link(col)
def obj(name,g,x=0,y=0,z=0):
 ob=bpy.data.objects.new(name,g);col.objects.link(ob);ob.location=(x,y,z)
 return ob
def mesh(name,verts,faces,mat):
 g=bpy.data.meshes.new(name);g.from_pydata(verts,[],faces);g.update()
 if mat:g.materials.append(materials[mat])
 return g
@lru_cache(None)
def shape(u,v,h,mat,b=0,segments=0):
 bm=bmesh.new()
 if segments:bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=segments,radius1=.5,radius2=.5,depth=1.)
 else:bmesh.ops.create_cube(bm,size=1.)
 bmesh.ops.scale(bm,vec=(u,v,h),verts=list(bm.verts))
 if b:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(b,min(u,v,h)*.43),segments=2,affect='EDGES',clamp_overlap=True)
 g=bpy.data.meshes.new(mat+' profile');bm.to_mesh(g);bm.free();g.update();g.materials.append(materials[mat])
 return g
def box(name,x,y,u,v,z,h,mat,b=0,a=0,n=0):
 assert min(u,v,h)>0,(name,u,v,z,h)
 o=obj(name,shape(round(u,5),round(v,5),round(h,5),mat,b,n),x,y,z+h/2)
 o.rotation_euler.z=a
 return o
def rect(name,x,y,X,Y,z,h,mat,b=0):
 return box(name,*xy((x+X)/2,(y+Y)/2),(X-x)*S,(Y-y)*S,z,h,mat,b)
def line(name,x,y,X,Y,z,h,mat,width=.085):
 return box(name,*xy((x+X)/2,(y+Y)/2),hypot(X-x,Y-y)*S,width,z,h,mat,0,atan2(y-Y,X-x))
def prism(name,points,z,h,mat):
 count=len(points)
 vs=[(*xy(x,y),z+q) for q in (0,h) for x,y in points]
 fs=[list(range(count))[::-1],list(range(count,count*2))]+[[j,(j+1)%count,count+(j+1)%count,count+j] for j in range(count)]
 return obj(name,mesh(name,vs,fs,mat))
zone('Structure')
outline=data['outline']
prism('Raft | plan boundary',outline,-.265,.265,'Concrete')
for j,a in enumerate(outline):
 b=outline[(j+1)%len(outline)];p,q=data['inner'][j],data['inner'][(j+1)%len(outline)]
 prism('Retaining wall %02d'%j,[a,b,q,p],0,.79,'Wall')
 prism('Retaining edge',[a,b,q,p],.79,.035,'Fascia')
for i,(x,y,X,Y) in enumerate(data['columns']):
 rect('Pier %02d'%(i+1),x,y,X,Y,0,1.51,'Wall',.014)
 rect('Pier foot',x-.025,y-.025,X+.025,Y+.025,0,.24,'Steel')
 rect('Amber band',x-.04,y-.04,X+.04,Y+.04,.27,.13,'Stripe')
 rect('Section edge',x,y,X,Y,1.51,.025,'Fascia')
for x,y,X,Y in data['unmarked']:
 # Retain just the two rectangular outlines without assigning a use or a bay.
 for a,b,c,d in [(x,y,X,y),(X,y,X,Y),(X,Y,x,Y),(x,Y,x,y)]:
  line('Undesignated outline',a,b,c,d,.003,.016,'Joint',.075)
# The dashed boundaries turn around the central island.
def dash(x,y,X,Y):
 count=math.ceil(hypot(X-x,Y-y)/9)
 for i in range(count):
  a,b=i/count,(i+.44)/count
  line('Aisle edge',x+(X-x)*a,y+(Y-y)*a,x+(X-x)*b,y+(Y-y)*b,.002,.006,'Paint',.048)
for pair in [(172.773,184,172.773,620),(216.65,241,216.65,606),(230,223,310,210),(216.65,241,220,230),(220,230,230,223),(216.65,606,228,622),(228,622,334,622),(334,622,343,610),(343,610,343,466),(343,466,335,451),(335,451,329,447),(329,447,304,447),(389.21,478.62,389.21,662)]:dash(*pair)
# Walls of the stair and lift lobby. Western doors and the elevator gaps stay open.
def wall(x,y,X,Y):
 rect('Core wall',x,y,X,Y,0,1.4,'Wall')
 rect('Wall head',x,y,X,Y,1.4,.028,'Steel')
for p in [(238.551,365.331,269.984,367.513),(238.551,367.513,240.733,407.753),(238.551,419.469,240.733,478.622),(238.551,478.622,269.984,480.805),(303.639,478.622,310.224,480.805),(301.456,430.419,303.639,457.411),(291.195,388.724,293.378,396.764)]:wall(*p)
for p in [(240.733,367.513,269.984,478.622),(269.984,388.724,291.195,396.764),(269.984,396.764,287.558,430.419),(269.984,430.419,301.456,457.411)]:rect('Lobby finish',*p,.0,.022,'Core')
rect('Core door',239.8,408.327,251.3,408.94,.02,1.23,'Lift')
for i,(x,y,X,Y) in enumerate(data['lifts']):
 zone('lift-'+str(i))
 for p in ([(x,y,X,367.513),(x,386.542,X,Y),(291.195,367.513,X,386.542),(x,367.513,272.205,371.992),(x,383.593,272.205,386.542)] if i==0 else [(x,y,272.205,Y),(301.456,y,X,Y),(272.205,478.622,301.456,Y),(272.205,y,280.973,459.593),(292.650,y,301.456,459.593)]):wall(*p)
 rect('Passenger cab' if i==0 else 'Service cab',*core['cabs'][i],.004,.066,'Mat')
 u,v,U,V=core['doors'][i]
 for j in range(2):
  if i==0:
   edge=v+j*(V-v)/2
   rect('Sliding leaf',(u+U)/2-.40,edge,(u+U)/2+.40,edge+(V-v)/2,0,1.35,'Lift')
  else:
   edge=u+j*(U-u)/2
   rect('Sliding leaf',edge,(v+V)/2-.40,edge+(U-u)/2,(v+V)/2+.40,0,1.35,'Lift')
 rect('Sill',u,v,U,V,1.34,.04,'Steel')
for south in (False,True):
 zone('steps-'+str(int(south)))
 if south:
  for p in [(238.551,534.368,272.205,536.55),(238.551,536.55,240.733,538.044),(238.551,546.81,240.733,594.862),(240.733,592.68,272.205,594.862),(269.984,536.55,272.205,592.68)]:wall(*p)
  rect('Stair door',239.81,538.42,248.08,538.92,0,1.23,'Lift')
  rect('Vestibule',240.73,536.55,269.98,554.66,0,.018,'Paved')
 else:
  for p in [(287.558,396.764,327.76,398.947),(325.577,398.947,327.76,428.198),(287.558,428.198,327.76,430.419)]:wall(*p)
 rect('Landing',*core['landings'][int(south)],0,.765,'Core')
 for run in (0,1):
  left,top,right,bottom=core['flights'][2*int(south)+run]
  for j in range(8):
   h=(j+1 if run==0 else 16-j)*.09
   if south:
    dy=(bottom-top)/8
    y=top+j*dy
    rect('South flight tread',left,y,right,y+dy,0,h,'Core')
    rect('Nosing',left,y,right,y+.28,h,.008,'Steel')
   else:
    dx=(right-left)/8
    x=left+j*dx
    rect('Central flight tread',x,top,x+dx,bottom,0,h,'Core')
    rect('Nosing',x,top,x+.28,bottom,h,.008,'Steel')
 rect('Balustrade spine',*core['spines'][int(south)],0,1.64,'Steel')
zone('ramp')
# Continuous ramp with opposite arrows as printed. No construction RL is asserted.
a,b,c,d=core['rampClear'][0]
mid=(a+c)*.5
slope=.80/((d-b)*S)
def grade(y):return .027+(d-y)*S*slope
def slopebox(name,x,y,X,Y,z,h,m):
 # Shear vertically so the top and underside both end on the drawing axes.
 ob=rect(name,x,y,X,Y,grade((y+Y)*.5)+z,h,m)
 ob.data=ob.data.copy()
 for v in ob.data.vertices:v.co.z+=v.co.y*slope
 ob.data.update()
slopebox('Two-way ramp',a,b,c,d,-.18,.18,'Ramp')
for x,X in [(330.019,a),(c,387.028),(395.796,398.017)]:rect('Ramp wall',x,b,X,d,0,1.04,'Wall')
rect('Return',387.028,397.76,395.796,d,0,1.04,'Wall')
for j in range(91):
 y=211+j*2.07
 slopebox('Grip strip',a,y,c,y+.16,0,.006,'Joint')
for j in range(19):
 y=b+j*10
 slopebox('Lane division',mid-.5,y,mid+.5,y+5.7,.01,.009,'Paint')
for x,y,k in [(345.065,238.83,1),(371.484,359.549,-1)]:
 slopebox('Direction shaft',x-.65,min(y+5*k,y+16*k),x+.65,max(y+5*k,y+16*k),.012,.012,'Paint')
 tri=prism('Traffic arrow',[(x,y),(x-4,y+6.1*k),(x+4,y+6.1*k)],.025,.015,'Paint')
 for v in tri.data.vertices:v.co.z+=grade(oy-v.co.y/S)
exec(compile((root/'scripts/blender13/vehicles.py').read_text(),'vehicles.py','exec'))
zone('Cameras and light')
def aim(o):o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
for name,pos,zoom in [('Plan',(0,0,79),64),('Section',(0,-52,52),51),('Diagonal',(-47,-45,65),79)]:
 camera=bpy.data.cameras.new(name);camera.type='ORTHO';camera.ortho_scale=zoom
 o=obj(name,camera,*pos);aim(o)
 if name=='Section':scene.camera=o
sun=bpy.data.lights.new('Soft sun','SUN');sun.energy=2.4;sun.angle=.28
aim(obj('Late daylight',sun,-13,-27,48))
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   view=area.spaces.active;view.overlay.show_overlays=False;view.shading.color_type='MATERIAL';view.shading.light='STUDIO';view.shading.show_cavity=True;view.shading.cavity_type='BOTH';view.region_3d.view_distance=60;view.region_3d.view_rotation=scene.camera.rotation_euler.to_quaternion()
scene['Mesh objects']=len([o for o in scene.objects if o.type=='MESH'])
print(scene.name,scene['Mesh objects'],'meshes',len(bpy.data.collections),'collections')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'incoming'/('Serilingampally-Basement-'+level+'.blend')),compress=True)
