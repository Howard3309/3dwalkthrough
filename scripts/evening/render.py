"""Cycles batch with optional external Intel OIDN for Debian Blender."""
import bpy, os, tempfile, array, subprocess
from pathlib import Path

def run(scene, output):
    r=scene.render
    r.filepath=str(output)
    if not os.environ.get('OIDN_BRIDGE'):
        scene.cycles.use_denoising=True
        scene.cycles.denoiser='OPENIMAGEDENOISE'
        bpy.ops.render.render(write_still=True,scene=scene.name)
        return
    scene.cycles.use_denoising=False
    r.use_compositing=scene.use_nodes=True
    scene.view_layers[0].cycles.denoising_store_passes=True
    tree=scene.node_tree
    tree.nodes.clear()
    layers=tree.nodes.new('CompositorNodeRLayers')
    layers.scene=scene
    layers.layer=scene.view_layers[0].name
    with tempfile.TemporaryDirectory() as tmp:
        outs=tree.nodes.new('CompositorNodeOutputFile')
        outs.base_path=tmp
        outs.format.file_format='OPEN_EXR'
        outs.format.color_mode='RGB'
        outs.format.color_depth='16'
        outs.format.exr_codec='NONE'
        outs.file_slots.clear()
        names={'color':'Image','albedo':'Denoising Albedo','normal':'Denoising Normal'}
        for key,name in names.items():
            tree.links.new(layers.outputs[name],outs.file_slots.new(key))
        tree.links.new(layers.outputs['Image'],tree.nodes.new('CompositorNodeComposite').inputs[0])
        bpy.ops.render.render(write_still=False,scene=scene.name)
        w,h=r.resolution_x,r.resolution_y
        loaded=[]
        with tempfile.TemporaryFile() as fin,tempfile.TemporaryFile() as fout:
            buf=array.array('f',[0])*(w*h*4)
            for key in names:
                im=bpy.data.images.load(str(next(Path(tmp).glob(key+'*.exr'))),check_existing=False)
                assert tuple(im.size)==(w,h) and len(im.pixels)==len(buf)
                loaded.append(im)
                im.pixels.foreach_get(buf)
                fin.write(buf)
            fin.seek(0)
            subprocess.run([os.environ['OIDN_BRIDGE'],str(w),str(h)],stdin=fin,stdout=fout,check=True)
            fout.seek(0)
            assert fout.readinto(buf)==4*len(buf)
            loaded[0].pixels.foreach_set(buf)
            loaded[0].save_render(str(output),scene=scene)
        for im in loaded: bpy.data.images.remove(im)
