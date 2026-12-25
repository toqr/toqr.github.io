# export_glb.py — production GLB export (v2, for Blender 4.2).
import sys, os
import bpy

OUT = '/home/z/my-project/horse-project/models/horse.glb'

def export():
    blend = '/home/z/my-project/horse-project/blender/horse.blend'
    bpy.ops.wm.open_mainfile(filepath=blend)
    sc = bpy.context.scene

    # keep only the horse: remove scene extras
    for o in list(bpy.data.objects):
        if o.name in ('Ground', 'Cam', 'Key', 'SkyFill'):
            bpy.data.objects.remove(o, do_unlink=True)

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=OUT,
        export_format='GLB',
        export_yup=True,
        export_apply=True,
        export_animations=True,
        export_animation_mode='NLA_TRACKS',
        export_optimize_animation_size=True,
        export_skins=True,
        export_extras=False,
        export_cameras=False,
        export_lights=False,
        export_materials='EXPORT',
        export_texcoords=True,
        export_normals=True,
        export_morph=True,
        export_image_format='AUTO',
        export_jpeg_quality=85,
    )
    print('EXPORT_DONE %s %.2f MB' % (OUT, os.path.getsize(OUT) / 1e6))

if __name__ == '__main__':
    export()
