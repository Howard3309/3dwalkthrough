"""Rebuild editable apartment and common sections. Plan coordinates increase east and south.
All object heights are visual section choices, independent of surveyed plan dimensions."""
import bpy, bmesh, sys, json, math, random
from mathutils import Vector
from math import sin,cos,pi,radians
from pathlib import Path
from functools import lru_cache
here=Path(__file__).resolve().parent
root=here.parent.parent
data=json.loads((here/'layout.json').read_text())
kind=sys.argv[sys.argv.index('--')+1]
common=kind=="Ground"
compact=kind=="Cutaway"
random.seed(904)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.render.engine='CYCLES'
scene.cycles.samples=24
scene.cycles.use_denoising=False
scene.render.resolution_x=1800
scene.render.resolution_y=1500 if not common else 1950
scene.render.resolution_percentage=100
scene.world=bpy.data.worlds.new('Hyderabad daylight')
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.75,.82,.96,1)
scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.65
scene.view_settings.view_transform='AgX'
colors=dict(stone='DECDB5',linen='E8DCC8',boucle='FAF1DF',pillow='FFFAF2',wool='C2AF99',honey='B88253',smoke='69594E',walnut='815039',teak='A16B47',oak='B98A68',clay='C46644',umber='623E2F',sage='94967B',gold='CCA163',bronze='77563B',glass='99C8C8',white='F3EBDD',edge='947968',tile='B8AB98',marble='E4D8C7',black='3B3734',joint='A59A89',rubber='292B2B',porcelain='FAFAF4',ceramic='F9E6CD',water='69A7A5',shell='BCAC96',flute='DCDBCF',metal='808B89',quartz='D4C1A3',fern='44623A',leaf='709142',lime='9CA953',soil='493A2C',lawn='7D974B',moss='547939',asphalt='595956',paint='ECE6D7',red='B7523B',sea='416A69',felt='386757',blue='34596A',steel='575254',greige='D5C8B9',carpet='BDAF9E',light='FFDF98',chalk='CBBCA9')
mats={}
for n,h in colors.items():
 m=bpy.data.materials.new(n.title());m.use_nodes=True
 rgb=[(int(h[i:i+2],16)/255)**2.2 for i in (0,2,4)]
 m.diffuse_color=(*rgb,.26 if n=='glass' else 1)
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb,1)
 p.inputs['Roughness'].default_value=.23 if n in ['gold','black','marble','greige','glass','porcelain'] else .58
 if n in ('gold','bronze','metal','steel'):p.inputs['Metallic'].default_value=.77
 if n=='glass':p.inputs['Alpha'].default_value=.23
 if n=='light':
  p.inputs['Emission Color'].default_value=(*rgb,1);p.inputs['Emission Strength'].default_value=2.1
 if n in ('marble','black','greige','walnut','oak','teak','wool','carpet','lawn','stone'):
  nt=m.node_tree; n1=nt.nodes.new("ShaderNodeTexNoise");n1.location=(-680,200)
  n1.inputs["Scale"].default_value=6 if n in ('black','marble','greige') else 35
  ramp=nt.nodes.new("ShaderNodeValToRGB");ramp.location=(-435,170)
  for i,k in enumerate([.76,1.25 if n!='black' else 4]):
   e=ramp.color_ramp.elements[i];e.color=(*[v*k for v in rgb],1);e.position=(.62+i*.03) if n in ('black','marble','greige') else .21+i*.6
  nt.links.new(n1.outputs['Fac'],ramp.inputs[0]);nt.links.new(ramp.outputs[0],p.inputs['Base Color'])
 mats[n]=m
# A1 trace on the 814px page crop of full.pdf. Exact outer extents from the project scale.
sx,sy=(data['scale'],)*2 if common else (data['f']['width']/791,data['f']['depth']/873)
cx,cy=data['origin'] if common else (408.5,453.5)
def XY(x,y):return ((x-cx)*sx,(cy-y)*sy)
collections={}
def zone(z):
 global col
 if z not in collections:
  c=bpy.data.collections.new(z);scene.collection.children.link(c);collections[z]=c
 col=collections[z]
zone('Architecture')
@lru_cache(None)
def primitive(t,w,d,h,material,b,v):
 bm=bmesh.new()
 if t=='box':bmesh.ops.create_cube(bm,size=1)
 if t=='cyl':bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=v,radius1=.5,radius2=.5,depth=1)
 if t=='ball':bmesh.ops.create_icosphere(bm,subdivisions=v,radius=.5)
 bmesh.ops.scale(bm,vec=(w,d,h),verts=list(bm.verts))
 if b:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(b,min(w,d,h)*.44),segments=2,affect='EDGES',clamp_overlap=True)
 me=bpy.data.meshes.new(material+' '+t)
 bm.to_mesh(me);bm.free();me.update();me.materials.append(mats[material])
 return me
def part(n,x,y,w,d,z,h,m='stone',b=0,a=0,t='box',v=16):
 if min(w,d,h)<=0:raise ValueError((n,w,d,h))
 ob=bpy.data.objects.new(n,primitive(t,round(w*sx,5),round(d*sy,5),h,m,b,v))
 col.objects.link(ob);ob.location=(*XY(x,y),floor+z+h/2);ob.rotation_euler.z=-radians(a);return ob
def rect(n,x,y,X,Y,z,h,m='stone',b=0):return part(n,(x+X)/2,(y+Y)/2,X-x,Y-y,z,h,m,b)
def disc(n,x,y,w,d,z,h,m='walnut',v=20):return part(n,x,y,w,d,z,h,m,0,0,'cyl',v)
def ball(n,x,y,w,d,z,h,m='leaf',a=0,v=2):return part(n,x,y,w,d,z,h,m,0,a,'ball',v)
def poly(n,pts,z,h,m):
 vs=[(*XY(*p),floor+z+u) for u in (0,h) for p in pts];l=len(pts)
 fs=[list(range(l)),list(range(l,2*l))[::-1]]+[[i,i+l,(i+1)%l+l,(i+1)%l] for i in range(l)]
 mesh=bpy.data.meshes.new(n);mesh.from_pydata(vs,[],fs);mesh.materials.append(mats[m]);mesh.update()
 obj=bpy.data.objects.new(n,mesh);col.objects.link(obj);return obj
def wall(axis,p,q,r,openings=(),t=None):
 t=t or (.135/sx)
 top=1.03 if compact else 1.36
 vert=axis=='V'
 def strip(n,x,y,z,h,m,width=t,b=.004):
  if y>x:part(n,p if vert else (x+y)/2,(x+y)/2 if vert else p,width if vert else y-x,y-x if vert else width,z,h,m,b)
 def solid(x,y):
  strip('Wall',x,y,0,top,'white');strip('Section cap',x,y,top,.018,'smoke',t+.07)
  strip('Skirting',x,y,0,.087,'edge',t+.55)
 for a,b,what in sorted(openings):
  a=max(q,a);b=min(b,r);solid(q,a)
  if what=='w' or what=='s':
   lo=.04 if what=='s' else .59
   if lo>.1:strip('Sill',a,b,0,lo,'stone')
   strip('Glass',a,b,lo,top-lo,'glass',1)
   for j in range(3 if b-a>1.6/sx else 2):
    mid=a+(b-a)*j/(2 if b-a>1.6/sx else 1)
    strip('Mullion',mid-.85,mid+.85,lo,top-lo,'bronze',2.35)
   strip('Bronze rail',a,b,top,.023,'bronze',2.35)
  elif what=='d':
   strip('Threshold',a,b,.001,.018,'gold',t)
   for j in [a,b]:strip('Jamb',j-.65,j+.65,0,top,'walnut',t+.15)
  q=b
 solid(q,r)
def plant(x,y,r=17,z=0,tree=False):
 h=r*sx
 disc('Planter',x,y,r*1.08,r*1.08,z,h*.95,'clay',14)
 disc('Potting mix',x,y,r*.98,r*.98,z+h*.94,.016,'soil',14)
 if tree:
  disc('Trunk',x,y,5,5,z,1.36,'walnut',8)
  for i in range(14):
   a=2*pi*i/14;R=random.uniform(.21,.72)*r
   ball('Crown',x+cos(a)*R,y+sin(a)*R,r*.96,r*.86,z+random.uniform(.88,1.6),.86,random.choice(['fern','leaf','lime','moss']),i*31)
 for i in range(16):
  a=i*2.4;k=.34 if i>8 else .58
  ob=ball('Leaf',x+cos(a)*r*k,y+sin(a)*r*k,r*1.1,r*.48,z+h*(.92+.036*i),.046,random.choice(['fern','leaf','lime']),math.degrees(a),1)
  ob.rotation_euler.y=-.37-(i>8)*.5
def chair(x,y,a=0,r=10,m='linen',lounge=False):
 # Seat back lies north before rotation.
 def local(n,u,v,w,d,z,h,c,b=0):
  t=radians(a);return part(n,x+u*cos(t)-v*sin(t),y+u*sin(t)+v*cos(t),w,d,z,h,c,b,a)
 for u in (-.63,.63):
  for v in (-.62,.62):local('Leg',u*r,v*r,1.65,1.65,0,.43,'walnut')
 local('Seat frame',0,0,r*1.86,r*1.82,.37,.081,'walnut',.021)
 local('Upholstery',0,0,r*1.85,r*1.8,.44,.11 if not lounge else .17,m,.049)
 local('Back',0,-.86*r,r*1.88,.32*r,.45,.46,'teak',.046)
 local('Back cushion',0,-.68*r,r*1.65,.27*r,.535,.34,m,.037)
 if lounge:
  for u in (-.9,.9):local('Arm',u*r,0,r*.3,1.8*r,.42,.31,'honey',.051)
def sofa(x,y,w,d,back='N',count=3):
 vertical=back in 'EW'; sign=-1 if back in 'NW' else 1
 def f(n,a,b,A,B,z,h,m,bev=0):
  return part(n,x+(b*sign if vertical else a),y+(a if vertical else b*sign),B if vertical else A,A if vertical else B,z,h,m,bev)
 f('Sofa base',0,0,w,d,.091,.28,'walnut',.052)
 for i in (-1,1):f('Rolled arm',i*(w*.5-3),0,6,d,.24,.43,'boucle',.052)
 for j in range(count):
  q=(w-13)/count;u=(j-(count-1)/2)*q
  f('Cushion',u,-d*.07,q-.31,d*.8,.32,.2,'boucle',.067)
  f('Sofa back',u,d*.365,q,d*.27,.32,.52,'linen',.084)
  if j in (0,count-1):
   ob=f('Accent cushion',u,.12*d,d*.4,d*.23,.49,.26,'clay' if j==0 else 'sage',.08);ob.rotation_euler.z=.31
def rug(x,y,w,d):
 part('Woven border',x,y,w,d,.008,.016,'wool')
 part('Wool inset',x,y,w-4,d-4,.024,.008,'linen')
def join(x,y,X,Y,h=1.13,m='walnut'):
 rect('Joinery',x,y,X,Y,0,h,m,.014)
 v=Y-y>X-x;l=Y-y if v else X-x
 for i in range(1,round(l*sx/.52)):
  s=i*l/round(l*sx/.52)
  part('Bronze joint',(x+X)/2 if v else x+s,y+s if v else (y+Y)/2,X-x if v else .65,.65 if v else Y-y,h,.007,'gold')
 if not compact:
  for i in range(0,int(l),2):
   part('Timber flute',(x+X)/2 if v else x+i,y+i if v else (y+Y)/2,X-x if v else .4,.4 if v else Y-y,h+.008,.008,'teak')
def low(x,y,w,d):
 part('Coffee plinth',x,y,w*.74,d*.78,.035,.275,'walnut',.045)
 part('Stone top',x,y,w,d,.31,.063,'stone',.024)
 disc('Brass tray',x+w*.18,y,d*.62,d*.62,.373,.02,'gold')
 plant(x+w*.18,y,d*.21,.39)
def wc(x,y,a=0):
 t=radians(a)
 disc('Ceramic WC',x,y, .41/sx,.55/sx,0,.41,'porcelain')
 disc('Seat',x,y,.278/sx,.365/sx,.409,.018,'tile')
 part('Cistern',x+sin(t)*.255/sx,y-cos(t)*.255/sx,.4/sx,.15/sx,0,.73,'porcelain',.04,a)
def basin(x,y,d=1):
 part('Vanity',x,y,.62/sx*d,.43/sy,0,.8,'walnut',.016)
 part('Ceramic sink',x,y,.597/sx*d,.424/sy,.8,.105,'porcelain',.04)
 part('Inset',x,y,.48/sx*d,.31/sy,.905,.009,'stone',.01)
 disc('Tap',x,y-.18/sy,1.8,1.8,.91,.17,'gold',10)
def counter(x,y,X,Y):
 rect('Cabinet',x,y,X,Y,.025,.81,'walnut',.016);rect('Worktop',x-.5,y-.5,X+.5,Y+.5,.835,.064,'marble',.018)
def hob(x,y):
 part('Cooktop',x,y,.51/sx,.82/sy,.9,.024,'rubber',.008)
 for i in [-1,1]:
  for j in [-1,1]:disc('Hob ring',x+i*.123/sx,y+j*.184/sy,.17/sx,.17/sy,.924,.014,'metal')
def sink(x,y):
 part('Sink rim',x,y,.56/sx,.365/sx,.9,.015,'metal');part('Bowl',x,y,.49/sx,.308/sx,.915,.008,'steel')
 disc('Faucet',x,y+.213/sx,1.8,1.8,.91,.22,'gold')
def dining(x,y):
 disc('Pedestal',x,y,18,18,0,.73,'bronze')
 disc('Round banquet table',x,y,49,49,.73,.065,'linen',36)
 disc('Centre piece',x,y,7,7,.795,.184,'gold',12)
 for i in range(8):
  a=pi*i/4;c,s=cos(a),sin(a)
  chair(x+34*c,y+34*s,i*45+90,8,'linen')
  if not compact:
   disc('Charger',x+18*c,y+18*s,9,9,.795,.015,'gold',12)
   disc('Plate',x+18*c,y+18*s,8,8,.81,.02,'porcelain',12)
def aim(o,target):
 o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def finish():
 zone('Cameras and daylight')
 for name,pos in [('Axonometric',(0,-42,42)),('Plan',(0,0,66)),('South-west',(-40,-40,56))]:
  cam=bpy.data.cameras.new(name);cam.type='ORTHO';cam.ortho_scale=(58 if common else 21) if name!='Plan' else (66 if common else 22)
  ob=bpy.data.objects.new(name,cam);col.objects.link(ob);ob.location=pos;aim(ob,(0,0,0))
  if name=='Axonometric':scene.camera=ob
 sun=bpy.data.lights.new('Soft daylight','SUN');sun.energy=2.1;sun.angle=.26
 ob=bpy.data.objects.new('Afternoon',sun);col.objects.link(ob);ob.location=(-16,-24,38);aim(ob,(0,0,0))
 for screen in bpy.data.screens:
  for area in screen.areas:
   if area.type=='VIEW_3D':
    space=area.spaces.active;space.overlay.show_overlays=False;space.shading.color_type='MATERIAL';space.shading.light='STUDIO';space.shading.show_cavity=True;space.shading.cavity_type='BOTH';space.region_3d.view_distance=63 if common else 22;space.region_3d.view_rotation=scene.camera.rotation_euler.to_quaternion()
 scene['Plan']=('common.pdf' if common else 'full.pdf / A1')+' | Sheet north +Y | cutaway for presentation'
 scene['Part count']=len(bpy.data.objects)
 name='Serilingampally-Common' if common else 'Flat-A1-'+kind
 bpy.ops.wm.save_as_mainfile(filepath=str(root/'incoming'/(name+'.blend')),compress=True)
 print('Wrote',name,len(bpy.data.objects))
floor=0
exec(compile((here/('common.py' if common else 'a1.py')).read_text(),kind,'exec'))
finish()
