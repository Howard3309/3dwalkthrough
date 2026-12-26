"""Bake A2 / A4 cutaway and interior scenes into a small set of web draw batches.
Run from Blender with auto-execution disabled. See README for the packing command.
"""
import sys, struct, json
from collections import defaultdict
from pathlib import Path
import bpy
import numpy as np

target = Path(sys.argv[sys.argv.index('--')+1])
# Preserve the source's visible model; omit camera-only context and overhead objects.
objects = [(c.name[:2], o) for c in bpy.data.collections
           if c.name[:2] in '01 02 03 04 05 06 07 08 09 10 11 12 13 14 15 16 17 18 20 21 22'.split()
           for o in c.objects if o.type in ('MESH','CURVE') and not o.hide_render
           and not o.name.startswith(('Corridor floor','Corridor ceiling','Opposite wall','Opposite entrance'))]
dg = bpy.context.evaluated_depsgraph_get()
parts = defaultdict(list)
def attribute(seq, attr, size, dtype):
    a = np.empty(len(seq)*size,dtype)
    seq.foreach_get(attr, a)
    return a.reshape((-1,size))

for section, ob in objects:
    ev = ob.evaluated_get(dg)
    mesh = ev.to_mesh() if ob.type == 'CURVE' else ob.data
    if not mesh: continue
    mesh.calc_loop_triangles()
    xyz = attribute(mesh.vertices,'co',3,np.float32)
    mat = np.array(ob.matrix_world)
    world = xyz @ mat[:3,:3].T + mat[:3,3]
    if not len(world) or world[:,2].max() < -.25 or world[:,2].min() > 1.37:
        if ob.type == 'CURVE': ev.to_mesh_clear()
        continue
    # Plan axes: X west, Z north. Slab at Y=0; clip tall geometry for the cutaway.
    world[:,2] = np.minimum(world[:,2],1.36)
    pts = np.stack((-world[:,0],world[:,2],world[:,1]),axis=1)
    tri = attribute(mesh.loop_triangles,'vertices',3,np.int32)
    slots = attribute(mesh.loop_triangles,'material_index',1,np.int32).reshape(-1)
    if np.linalg.det(mat[:3,:3]) < 0: tri = tri[:,::-1]
    for i in np.unique(slots):
        material = ob.material_slots[i].material if i < len(ob.material_slots) else None
        name = material.name if material else ''
        color = np.array(material.diffuse_color[:3] if material else [.53,.48,.4])
        which = 'Glass' if name in ('Clear glass','Obscure glass','Sliding glass','Privacy glass','Smoked vitrines') else 'Interior'
        faces = pts[tri[slots==i]]
        a,b,c = faces.transpose(1,0,2)
        n = np.cross(b-a,c-a)
        length = np.linalg.norm(n,axis=1)
        ok = length>1.e-10
        if not np.any(ok): continue
        faces = faces[ok]
        n = n[ok]/length[ok,None]
        col = np.tile(color,(len(faces),1))
        parts[which].append((faces.reshape(-1,3),n.repeat(3,axis=0),col.repeat(3,axis=0)))
    if ob.type == 'CURVE': ev.to_mesh_clear()

# No external texture requests. Store linear material swatches at vertices.
gl = dict(asset=dict(version='2.0',generator='Serilingampally '+Path(bpy.data.filepath).stem+' section'),scene=0,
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
    glass = name == 'Glass'
    pbr = dict(baseColorFactor=[1,1,1,.22 if glass else 1],metallicFactor=0,
               roughnessFactor=.22 if glass else .78)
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
