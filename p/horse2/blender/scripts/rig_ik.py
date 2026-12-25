# rig_ik.py — iteration 14, stage 2 (v2): hoof IK with calibrated poles.
# Front chain (chain_count=6 from HoofF): Hoof,Fetlock,Cannon,Knee,Forearm,Arm
#   → pivot = head of Arm (point of shoulder); carpus must flex FORWARD.
# Hind chain (chain_count=6 from HoofH): Hoof,Fetlock,Cannon,Hock,Gaskin,Thigh
#   → pivot = head of Thigh (hip); hock must flex BACKWARD (apex points back).
# Targets sit at the hoof bone TAIL (use_tail=True) minus 4 mm stance
# compression, keeping the chain just off the fully-stretched singularity.
# Pole angles are calibrated empirically per leg by sweeping 64 angles and
# reading the POSED (evaluated depsgraph) joint positions.
from mathutils import Vector
import bpy, math

BLEND = '/home/z/my-project/horse-project/blender/horse.blend'

def ev(arm):
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    return arm.evaluated_get(dg)

def head_rest(arm, name):
    b = arm.pose.bones[name].bone
    return (arm.matrix_world @ b.matrix_local).translation.copy()

def tail_rest(arm, name):
    b = arm.pose.bones[name].bone
    return (arm.matrix_world @ b.matrix_local
            @ Vector((0, b.length, 0, 1))).xyz.copy()

def head_now(arm, name):
    a = ev(arm)
    return (a.matrix_world @ a.pose.bones[name].matrix).translation.copy()

def tail_now(arm, name):
    a = ev(arm)
    b = a.pose.bones[name].bone
    return (a.matrix_world @ a.pose.bones[name].matrix
            @ Vector((0, b.length, 0, 1))).xyz.copy()

def make_empty(sc, name, loc):
    o = bpy.data.objects.new(name, None)
    o.empty_display_type = 'PLAIN_AXES'
    o.empty_display_size = 0.05
    o.location = loc
    sc.collection.objects.link(o)
    return o

def add_leg_ik(sc, arm, side, front):
    tag = ('F' if front else 'H') + side
    hoof = ('HoofF' if front else 'HoofH') + side
    joint = ('Knee' if front else 'Hock') + side
    # idempotent: strip old IK constraints and their empties
    pb = arm.pose.bones[hoof]
    for c in list(pb.constraints):
        if c.type == 'IK':
            pb.constraints.remove(c)
    for n in (f'IK_{tag}', f'Pole_{tag}'):
        o = bpy.data.objects.get(n)
        if o:
            bpy.data.objects.remove(o, do_unlink=True)

    stance = tail_rest(arm, hoof) - Vector((0, 0, 0.004))
    target = make_empty(sc, f'IK_{tag}', stance)
    j_rest = head_rest(arm, joint)
    if front:
        # pole forward of the carpus, at carpus height — strong forward bias
        pole = make_empty(sc, f'Pole_{tag}',
                          Vector((stance.x + 0.42, stance.y, j_rest.z + 0.05)))
        flex = Vector((0.30, 0, 0.35))
    else:
        pole = make_empty(sc, f'Pole_{tag}',
                          Vector((stance.x - 0.50, stance.y, j_rest.z)))
        flex = Vector((-0.35, 0, 0.35))

    con = pb.constraints.new('IK')
    con.target = target
    # chain_count=6 both ends (pivot = Arm/Thigh heads). Tried 4 for front:
    # the elbow→hoof rest line is nearly straight, calibration measured ZERO
    # flex and the solve lost the workspace — reverted (2026-12).
    con.chain_count = 6
    con.use_tail = True
    con.use_stretch = False
    con.pole_target = pole

    target.location = stance + flex
    best = None
    for k in range(64):
        ang = k / 64 * 2 * math.pi
        con.pole_angle = ang
        jx = head_now(arm, joint).x
        score = (jx - j_rest.x) if front else (j_rest.x - jx)
        if best is None or score > best[0]:
            best = (score, ang)
    con.pole_angle = best[1]
    # verify flexion direction at the chosen angle
    flex_disp = (head_now(arm, joint).x - j_rest.x) if front \
        else (j_rest.x - head_now(arm, joint).x)
    # restore, measure return error
    target.location = stance
    err = (tail_now(arm, hoof) - stance).length
    ok = flex_disp > 0.02 and err < 0.004
    print(f'{tag}: pole_angle={best[1]:+.3f} flex={flex_disp:+.3f}m '
          f'return_err={err * 1000:.1f}mm {"PASS" if ok else "FAIL"}')
    return ok

def run():
    bpy.ops.wm.open_mainfile(filepath=BLEND)
    sc = bpy.context.scene
    arm = bpy.data.objects['HorseRig']
    # reset the whole pose to rest FIRST — makes this stage idempotent even
    # if the .blend was saved mid-animation with baked pose values
    for pb in arm.pose.bones:
        pb.rotation_mode = 'QUATERNION'
        pb.rotation_quaternion = (1, 0, 0, 0)
        pb.location = (0, 0, 0)
    sc.view_layers.update()
    results = []
    for front in (True, False):
        for side in ('L', 'R'):
            results.append(add_leg_ik(sc, arm, side, front))
    # diagnostic: drop the chain hard and confirm the joint bulges the right way
    for tag, side, front in (('FL', 'L', True), ('HL', 'L', False)):
        hoof = ('HoofF' if front else 'HoofH') + side
        joint = ('Knee' if front else 'Hock') + side
        tgt = bpy.data.objects[f'IK_{tag}']
        stance = tgt.location.copy()
        tgt.location = stance + Vector((0 if front else -0.1, 0, 0.32))
        a = ev(arm)
        jd = (a.matrix_world @ a.pose.bones[joint].matrix).translation \
             - head_rest(arm, joint)
        print(f'diag {tag}: joint moved ({jd.x:+.3f},{jd.y:+.3f},{jd.z:+.3f}) '
              f'-> {"fwd OK" if front and jd.x > 0 else "back OK" if not front and jd.x < 0 else "WRONG"}')
        tgt.location = stance
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)
    print('RIG_IK_DONE all_pass=%s' % all(results))

if __name__ == '__main__':
    run()
