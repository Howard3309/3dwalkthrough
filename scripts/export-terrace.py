"""Bake the Serilingampally terrace into a small set of web draw batches.
Run from Blender with auto-execution disabled. See README for the packing command.
"""
import sys, struct, json
from collections import defaultdict
from pathlib import Path
import bpy
import numpy as np

target = Path(sys.argv[sys.argv.index('--')+1])
# Choose exactly one collection set. The other scenes repeat the pool, sky and lights.
# Camera-facing photo planes stay in the supplied stills and never enter the orbit.
scene = next(sc for sc in bpy.data.scenes if sc.name.startswith('03 '))
cams = sorted((o for o in scene.objects if o.type == 'CAMERA'),key=lambda o:o.name)
assert len(cams) == 15
from mathutils import Vector
def xyz(vec): return [round(float(n),5) for n in vec]
poses = [dict(id=o.name[:3],eye=xyz(o.matrix_world.translation),forward=xyz(o.matrix_world.to_quaternion()@Vector((0,0,-1)))) for o in cams]
(Path(__file__).resolve().parents[1]/'data/terrace-cameras.json').write_text(json.dumps(poses,indent=2)+'\n')
objects = [(c.name[:2], o) for c in scene.collection.children
           if c.name[:2] in '01 02 03 04 05 06 07 08 09 12 13'.split()
           for o in c.objects if o.type == 'MESH' and not o.hide_render
           and not o.name.startswith(('Roof structure', 'Building volume below terrace', 'Roof slab and fascia', 'Zoysia | clipped sod'))]
# Simplify one instance of each shared high-poly plant. Keep the original
# transforms of every specimen, prop, blade of equipment and piece of paving.
reps = {}
for section, ob in objects:
    if section == '09' and len(ob.data.polygons) > 210:
        key = ob.data.as_pointer()
        if key not in reps:
            reps[key] = ob
            mod = ob.modifiers.new('Web canopy', 'DECIMATE')
            mod.ratio = 0.115
assert sum(section=='13' for section,ob in objects)==7
dg = bpy.context.evaluated_depsgraph_get()
botany = {k:o.evaluated_get(dg).data for k,o in reps.items()}
parts = defaultdict(list)

def attribute(seq, attr, size, dtype):
    a = np.empty(len(seq)*size,dtype)
    seq.foreach_get(attr, a)
    return a.reshape((-1,size))

for section, ob in objects:
    mesh = botany.get(ob.data.as_pointer(), ob.data)
    mesh.calc_loop_triangles()
    xyz = attribute(mesh.vertices,'co',3,np.float32)
    mat = np.array(ob.matrix_world)
    world = xyz @ mat[:3,:3].T + mat[:3,3]
    if not len(world) or world[:,2].max() < -.28: continue
    # Blender east/north/up -> site west/up/north, in metres. The existing
    # building supplies the soffit, structure and Floor 11 under the roof.
    pts = np.stack((6.38629-world[:,0],world[:,2].clip(min=-.28)+.42,world[:,1]+13.0835),axis=1)
    tri = attribute(mesh.loop_triangles,'vertices',3,np.int32)
    slots = attribute(mesh.loop_triangles,'material_index',1,np.int32).reshape(-1)
    if np.linalg.det(mat[:3,:3]) < 0: tri = tri[:,::-1]
    for i in np.unique(slots):
        material = ob.material_slots[i].material if i < len(ob.material_slots) else None
        name = material.name if material else ''
        color = np.array(material.diffuse_color[:3] if material else [.53,.48,.4])
        faces = pts[tri[slots==i]]
        if name.startswith('Pool water'):
            which = 'Overflow' if 'overflow sheet' in ob.name else ('SplashPool' if 'Baby' in ob.name else 'SwimmingPool')
            faces = faces[faces[:,:,1].min(axis=1) > (.80 if which=='SplashPool' else .38)]
            color = np.array([.012,.29,.31] if which=='SwimmingPool' else [.055,.53,.54])
        elif name.startswith(('Low iron | gym','Pavilion skylight')):
            which = 'GymGlass'
            color = np.array([.36,.58,.59])
        elif name.startswith(('Clear low-iron','Lobby glass','Laminated clear','Entrance doors | laminated')): which = 'Balustrades'
        elif section == '13' or name.startswith('Gym framing'): which = 'GymFrame'
        elif section == '09': which = 'Planting'
        elif 'fine turf' in ob.name:
            which = 'RoofTurf'
            color = np.ones(3)
        elif section in ('06','07','08'): which = 'Furnishings'
        else: which = 'TerraceFabric'
        a,b,c = faces.transpose(1,0,2)
        n = np.cross(b-a,c-a)
        length = np.linalg.norm(n,axis=1)
        ok = (length>1.e-10) & (faces[:,:,1].max(axis=1)>.14001)
        if not np.any(ok): continue
        faces = faces[ok]
        n = n[ok]/length[ok,None]
        col = np.tile(color,(len(faces),1))
        if which == 'Planting':
            col *= (.86+.79*np.clip((faces[:,:,1].mean(axis=1)-.5)/2,0,1))[:,None]
        if which.endswith('Pool'):
            # Let fine highlights break up the regular wave grid at oblique angles.
            wave = faces.mean(axis=1)
            ripples = np.sin(wave[:,0]*7.4 + 3*np.sin(wave[:,2]*2)) * np.cos(wave[:,2]*9.7 + wave[:,0]*2)
            col *= (1+0.14*ripples)[:,None]
            col *= (1 + np.clip((n[:,0]+n[:,2]) * 1.7,-.12,.15))[:,None]
        parts[which].append((faces.reshape(-1,3),n.repeat(3,axis=0),col.repeat(3,axis=0)))

# No external texture requests. Store linear material swatches at vertices.
gl = dict(asset=dict(version='2.0',generator='Serilingampally terrace bake'),scene=0,
          scenes=[dict(nodes=[])],nodes=[],meshes=[],materials=[],accessors=[],bufferViews=[])
binary = bytearray()
def stream(a, is_color=False, position=False):
    a = np.asarray(a,dtype=np.uint8 if is_color else '<f4')
    loc = len(gl['bufferViews'])
    gl['bufferViews'].append(dict(buffer=0,byteOffset=len(binary),byteLength=a.nbytes,target=34962))
    binary.extend(a.tobytes())
    acc = dict(bufferView=loc,componentType=5121 if is_color else 5126,
               type='VEC'+str(a.shape[1]),count=len(a))
    if is_color: acc.update(normalized=True)
    if position: acc.update(min=a.min(axis=0).tolist(),max=a.max(axis=0).tolist())
    gl['accessors'].append(acc)
    return len(gl['accessors'])-1

for i,(name, group) in enumerate(sorted(parts.items())):
    v,n,c = (np.concatenate(items) for items in zip(*group))
    print(name, len(v)//3, v.min(axis=0).round(3), v.max(axis=0).round(3))
    rgba = np.c_[np.rint(np.clip(c,0,1)*255),np.full(len(c),255)]
    data = dict(POSITION=stream(v,position=True),NORMAL=stream(n),COLOR_0=stream(rgba,True))
    if name == 'RoofTurf':
        data['TEXCOORD_0'] = stream(v[:,[0,2]]*1.45)
    glass = name in ('Balustrades','GymGlass')
    wet = name.endswith('Pool')
    pbr = dict(baseColorFactor=[1,1,1,.18 if glass else 1],metallicFactor=.1 if wet else 0,
               roughnessFactor=.22 if wet or glass else .78)
    gl['materials'].append(dict(name=name,pbrMetallicRoughness=pbr,doubleSided=True,
                                alphaMode='BLEND' if glass else 'OPAQUE'))
    gl['meshes'].append(dict(name=name,primitives=[dict(attributes=data,material=i)]))
    gl['nodes'].append(dict(name=name,mesh=i))
    gl['scenes'][0]['nodes'].append(i)
gl['buffers']=[dict(byteLength=len(binary))]
s = json.dumps(gl,separators=(',',':')).encode()
s += b' '*(-len(s)%4)
target.write_bytes(struct.pack('<4sII', b'glTF',2,28+len(s)+len(binary)) +
                   struct.pack('<I4s',len(s),b'JSON')+s+
                   struct.pack('<I4s',len(binary),b'BIN\0')+binary)
