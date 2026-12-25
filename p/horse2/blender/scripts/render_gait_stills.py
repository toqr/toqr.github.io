# render_gait_stills.py — iteration 14 verification renders: each gait at
# 4 cycle phases, standard left-side camera, plus a rear canter view.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, horse_lib as H
from mathutils import Vector

bpy.ops.wm.open_mainfile(
    filepath='/home/z/my-project/horse-project/blender/horse.blend')
sc = bpy.context.scene
sc.render.fps = 24
arm = bpy.data.objects['HorseRig']

# strip NLA mutes so frame_set plays actions
if arm.animation_data:
    for t in arm.animation_data.nla_tracks:
        t.mute = False

outdir = '/home/z/my-project/horse-project/screenshots'
os.makedirs(outdir, exist_ok=True)

# reuse the studio lighting from the build scene: it was saved in the file
cam = bpy.data.objects.get('Cam')
if not cam:
    cam_data = bpy.data.cameras.new('Cam')
    cam_data.lens = 55
    cam = bpy.data.objects.new('Cam', cam_data)
    sc.collection.objects.link(cam)
    sc.camera = cam
sc.render.resolution_x = 1100
sc.render.resolution_y = 800

def shot(fname):
    sc.render.filepath = f'{outdir}/{fname}'
    bpy.ops.render.render(write_still=True)

# play each gait at 4 phases (0, 25, 50, 75% through the cycle)
for gait, N in (('Walk', 29), ('Trot', 23), ('Canter', 25)):
    track = next(t for t in arm.animation_data.nla_tracks
                 if t.name == gait)
    for t2 in arm.animation_data.nla_tracks:
        t2.mute = (t2 is not track)
    for k, frac in enumerate((0.0, 0.25, 0.5, 0.75)):
        f = int(frac * (N - 1)) + 1
        sc.frame_set(f)
        # side view camera
        cam.location = Vector((-0.3, -4.2, 1.5))
        d = Vector((-0.2, 0, 0.85)) - cam.location
        cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        shot(f'gait_{gait.lower()}_{k * 25}.png')
    print(f'{gait} stills done')

# rear three-quarter at canter suspension for the lead visual
track = next(t for t in arm.animation_data.nla_tracks if t.name == 'Canter')
for t2 in arm.animation_data.nla_tracks:
    t2.mute = (t2 is not track)
sc.frame_set(int(0.97 * 24) + 1)
cam.location = Vector((-3.2, -3.2, 1.8))
d = Vector((-0.4, 0, 0.95)) - cam.location
cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
shot('gait_canter_suspension.png')
for t2 in arm.animation_data.nla_tracks:
    t2.mute = True
print('GAIT_STILLS_DONE')
