# build_iteration13.py — v10 build: full anatomy with UV maps on every loft,
# procedural coat PBR (hair noise roughness/normal), nostril punctures.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, horse_lib as H
from mathutils import Vector

sc = H.new_scene()

body = H.build_body('Body', n=96, seg=36)
H.apply_body_sculpt(body)

head = H.build_head('Head', n=36, seg=48)
H.apply_head_sculpt(head)
H.carve_nostrils(head)
H.carve_mouth(head)
H.carve_eye_sockets(head)
eye_objs = []
for side in (1, -1):
    eye_objs += H.build_eye_assembly(side)
ears = H.build_ears()

legs, hooves = [], []
for nm, fn, side in (('FL', H.frontleg_chain, +1), ('FR', H.frontleg_chain, -1),
                     ('HL', H.hindleg_chain, +1), ('HR', H.hindleg_chain, -1)):
    legs.append(H.build_leg(f'Leg_{nm}', fn(side)))
    coronary = fn(side)[-1][0]
    toe = Vector((1, 0, 0)) if nm[0] == 'F' else Vector((0.55, 0, -0.84))
    hooves.append(H.build_hoof(f'Hoof_{nm}', coronary, toe))

mane = H.build_mane(n=56)
tail = H.build_tail(n=40)

# ---------------- materials ----------------
coat = H.coat_material()
base = (0.40, 0.215, 0.105)
H.paint_vertex_colors(body, base=base, kind='body')
H.paint_vertex_colors(head, base=base, kind='head')
for o in legs:
    H.paint_vertex_colors(o, base=base, kind='body')
body.data.materials.append(coat)
head.data.materials.append(coat)
for o in legs:
    o.data.materials.append(coat)
for o in ears:
    o.data.materials.clear()
    o.data.materials.append(coat)
    o.data.materials.append(H.make_pbr('EarInner', '#57443c', 0.75))
for o in hooves:
    o.data.materials.append(H.make_pbr('HoofMat', '#392b1e', 0.42))
mane.data.materials.append(H.make_pbr('ManeTail', '#1d120c', 0.46))
tail.data.materials.append(H.make_pbr('ManeTail', '#1d120c', 0.46))

gnd = H.ground_plane(sc)
cam, place, shot = H.setup_render_rig(sc)

views = {
    'left':   (Vector((-0.3, -4.2, 1.5)),  Vector((-0.2, 0, 0.85))),
    'right':  (Vector((-0.3, 4.2, 1.5)),   Vector((-0.2, 0, 0.85))),
    'front':  (Vector((4.4, 0.0, 1.2)),    Vector((0.3, 0, 1.1))),
    'rear':   (Vector((-4.2, 0.0, 1.5)),   Vector((-0.5, 0, 1.0))),
    'threeq': (Vector((3.2, -3.2, 1.8)),   Vector((-0.1, 0, 0.95))),
    'rthreeq':(Vector((-3.2, -3.2, 1.8)),  Vector((-0.4, 0, 0.95))),
    'head':   (Vector((2.15, -1.25, 1.9)), Vector((1.20, 0, 1.55))),
    'hoof':   (Vector((1.25, -0.9, 0.5)),  Vector((0.46, -0.16, 0.08))),
}
outdir = '/home/z/my-project/horse-project/screenshots'
if os.environ.get('SKIP_RENDERS'):
    print('renders skipped (SKIP_RENDERS)')
else:
    for view, (loc, tgt) in views.items():
        place(loc, tgt)
        shot(f'{outdir}/final_{view}.png')

bpy.ops.wm.save_as_mainfile(
    filepath='/home/z/my-project/horse-project/blender/horse.blend')
print('ITERATION13_DONE')
