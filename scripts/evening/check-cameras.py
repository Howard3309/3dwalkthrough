"""Compare saved camera data and original objects. Run from the project root in Blender."""
from pathlib import Path
import json, array, hashlib
import bpy

def vectors(matrix):
    return [[round(x, 5) for x in row] for row in matrix]

def inventory(path):
    bpy.ops.wm.open_mainfile(filepath=str(Path(path).resolve()), load_ui=False, use_scripts=False)
    night = bpy.data.scenes["02 • Night"]
    morning=next(s for s in bpy.data.scenes if s.name.startswith('03'))
    bpy.context.window.scene = night
    night.frame_set(1)
    cameras = {}
    for mark in sorted(night.timeline_markers, key=lambda m: m.frame):
        day = next(m.camera for m in morning.timeline_markers if m.name==mark.name)
        def details(o):
            return dict(transform=vectors(o.matrix_world), lens=o.data.lens,
                        shift=[o.data.shift_x,o.data.shift_y], sensor=o.data.sensor_width,
                        sensor_fit=o.data.sensor_fit)
        assert details(day)==details(mark.camera), (mark.name,details(day),details(mark.camera))
        cameras[mark.name] = details(mark.camera)
    assert list(cameras)==[f"C{i:02d}" for i in range(1,16)]
    # Use the authored transforms, not matrix_world. Blender skips dependency
    # graph updates of viewport-hidden objects until the first render.
    def fingerprint(mesh):
        coords = array.array('f',[0.])*(3*len(mesh.vertices))
        indices = array.array('i',[0])*len(mesh.loops)
        faces = array.array('i',[0])*len(mesh.polygons)
        mesh.vertices.foreach_get("co",coords)
        mesh.loops.foreach_get("vertex_index",indices)
        mesh.polygons.foreach_get("material_index",faces)
        digest=hashlib.sha256(coords)
        digest.update(indices)
        digest.update(faces)
        return digest.hexdigest()
    stock = {o.name: (len(o.data.vertices),len(o.data.polygons),vectors(o.matrix_basis),
                      o.parent.name if o.parent else None, vectors(o.matrix_parent_inverse),fingerprint(o.data),
                      [slot.name for slot in o.material_slots], o.hide_render)
             for o in night.objects if o.type=='MESH'}
    print(path,len(stock),'meshes',len(cameras),'matched cameras')
    return cameras,stock

original, before = inventory("incoming/terrace_B_low_planting.blend")
staged,after = inventory("incoming/terrace-evening/Terrace-Evening.blend")
assert staged==original
changed = [(name, [i for i,v in enumerate(spec) if after[name][i]!=v]) for name,spec in before.items() if after[name]!=spec]
assert not changed, changed[:10]
assert all(bpy.data.images[name].packed_file for name in ('guests.png','pool.png'))
assert len([o for o in bpy.data.scenes['02 • Night'].objects if o.type=='MESH' and o.animation_data and o.name not in before])==8
print('Verified 8 new guest groups, 2 packed textures and 15 camera transforms. Original mesh counts, slots, visibility and placement match.')
Path("qa/step16/camera-check.json").write_text(json.dumps(dict(
    unchangedMeshObjects=len(before),additionalMeshObjects=len(after)-len(before),
    cameras=original),indent=2)+"\n")
