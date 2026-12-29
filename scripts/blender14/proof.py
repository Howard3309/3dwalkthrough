"""Run from an opened .blend. Measure native mesh extents, then render its registered plan."""
import bpy,json,math
from pathlib import Path
root=Path(bpy.data.filepath).parents[1]
qa=root/'qa/step14'
s=json.loads((root/'data/parking-survey.json').read_text())
ox,oy=s['origin']
k=s['scale']
scene=bpy.context.scene
common='Common' in bpy.data.filepath
name='ground' if common else Path(bpy.data.filepath).stem[-2:]
def measure(ob):
 verts=[ob.matrix_world@v.co for v in ob.data.vertices]
 return [min(v.x for v in verts),min(-v.y for v in verts),max(v.x for v in verts),max(-v.y for v in verts)]
def find(tag,prefix):
 return [measure(o) for o in bpy.data.collections[tag].objects if o.name.split('.')[0]==prefix]
def union(rows):
 assert rows
 return [min(r[0] for r in rows),min(r[1] for r in rows),max(r[2] for r in rows),max(r[3] for r in rows)]
def as_model(coords):return [(n-(ox,oy)[i%2])*k for i,n in enumerate(coords)]
marks={}
def check(key,actual,expected):
 err=max(abs(a-b) for a,b in zip(actual,expected))
 assert err<.0001,(key,err,actual,expected)
 marks[key]=[round(x,6) for x in actual]
for i in [0,1]:
 tag=['passenger-lift','service-lift'][i] if common else 'lift-'+str(i)
 cab='Lift cab' if common else ['Passenger cab','Service cab'][i]
 check(['Passenger lift','Service lift'][i],union(find(tag,cab)),as_model(s['core']['cabs'][i]))
 actual=union(find(tag,'Lift doors' if common else 'Sliding leaf'))
 ref=as_model(s['core']['doors'][i])
 # Measure the doorway centre line, jamb to jamb. Door leaf thickness is illustrative.
 for box in [actual,ref]:box[i]=box[i+2]=(box[i]+box[i+2])/2
 check(['West doors','North doors'][i],actual,ref)
 tag='stair-'+str(i+1) if common else 'steps-'+str(i)
 prefix=['Central','South'][i]
 check(prefix+' landing',union(find(tag,'Landing')),as_model(s['core']['landings'][i]))
 rows=find(tag,'Tread' if common else prefix+' flight tread')
 assert len(rows)==16
 for j in range(2):
  ref=as_model(s['core']['flights'][2*i+j])
  run=sorted([r for r in rows if abs(r[1-i]-ref[1-i])<.0001],key=lambda r:r[i])
  assert len(run)==8
  check(prefix+' flight '+str(j+1),union(run),ref)
  for n,r in enumerate(run):
   assert abs(r[i]-ref[i]-(ref[i+2]-ref[i])*n/8)<.0001
if common:
 exit=union(find('exit','Floor exit'));entry=union(find('entry','Floor entry'))
 assert abs(exit[2]-entry[0])<.0001
 clear=union([exit,entry])
else:
 clear=union(find('ramp','Two-way ramp'))
 assert sum(1 for c in bpy.data.collections if c.name.startswith('bay-'))==37
 for i,b in enumerate(s['bays']):
  check('Bay %02d'%(i+1),union(find('bay-'+str(i+1),'Bay')),as_model(b))
ref=as_model(s['core']['rampClear'][0])
if common:ref[3]=(593.16-790)*8/261.5
check('Ramp',clear,ref)
(qa/(name+'.json')).write_text(json.dumps(marks,indent=2)+'\n')
print('PASS native',name,len(marks),'measured extents',flush=True)
scene.camera=bpy.data.objects['Plan']
scene.camera.location=((49+206-ox)*k,(oy-126-278)*k,82)
scene.camera.rotation_euler=(0,0,0)
scene.camera.data.ortho_scale=k*556
scene.render.resolution_x=1236
scene.render.resolution_y=1668
scene.render.resolution_percentage=100
scene.cycles.samples=5
scene.cycles.max_bounces=2
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=94
scene.render.filepath=str(qa/('plan-'+name+'.jpg'))
bpy.ops.render.render(write_still=True)
