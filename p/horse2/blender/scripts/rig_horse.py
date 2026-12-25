# rig_horse.py — build armature + analytic skin weights (v2).
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, horse_lib as H
from mathutils import Vector

def bone_chains():
    B = []
    B.append(('Root',        Vector((-0.45, 0, 1.15)), Vector((-0.10, 0, 1.15))))
    B.append(('Spine',       Vector((-0.45, 0, 1.30)), Vector(( 0.05, 0, 1.30))))
    B.append(('Neck1',       Vector(( 0.42, 0, 1.44)), Vector(( 0.66, 0, 1.53))))
    B.append(('Neck2',       Vector(( 0.66, 0, 1.53)), Vector(( 0.90, 0, 1.60))))
    B.append(('Neck3',       Vector(( 0.90, 0, 1.60)), Vector(( 1.18, 0, 1.68))))
    P, F, S, U = H.POLL, H.HEAD_F, H.HEAD_S, H.HEAD_U
    B.append(('Head',        P, P + F * 0.30))
    B.append(('Jaw',         P + F * 0.12 - U * 0.02,
                            P + F * 0.52 - U * 0.055))
    for sd, tag in ((+1, 'L'), (-1, 'R')):
        eb = P + S * (0.040 * sd) + U * 0.042 - F * 0.02
        B.append((f'Ear{tag}', eb,
                  eb + (U * 0.90 + S * 0.14 * sd - F * 0.05).normalized() * 0.150))
        ch = H.frontleg_chain(sd)
        B.append((f'Shoulder{tag}',  ch[0][0], ch[1][0]))
        B.append((f'Arm{tag}',       ch[1][0], ch[2][0]))
        B.append((f'Forearm{tag}',   ch[2][0], ch[4][0]))
        B.append((f'Knee{tag}',      ch[4][0], ch[5][0]))
        B.append((f'CannonF{tag}',   ch[5][0], ch[6][0]))
        B.append((f'FetlockF{tag}',  ch[6][0], ch[7][0]))
        B.append((f'HoofF{tag}',     ch[7][0], ch[8][0]))
        hh = H.hindleg_chain(sd)
        B.append((f'Hip{tag}',       hh[0][0], hh[1][0]))
        B.append((f'Thigh{tag}',     hh[1][0], hh[2][0]))
        B.append((f'Stifle{tag}',    hh[2][0], hh[3][0]))
        B.append((f'Gaskin{tag}',   hh[3][0], hh[4][0]))
        B.append((f'Hock{tag}',      hh[4][0], hh[5][0]))
        B.append((f'CannonH{tag}',   hh[5][0], hh[6][0]))
        B.append((f'FetlockH{tag}',  hh[6][0], hh[7][0]))
        B.append((f'HoofH{tag}',     hh[7][0], hh[8][0]))
    B.append(('Tail1', Vector((-1.24, 0, 1.35)), Vector((-1.38, 0, 1.26))))
    B.append(('Tail2', Vector((-1.38, 0, 1.26)), Vector((-1.50, 0, 1.10))))
    B.append(('Tail3', Vector((-1.50, 0, 1.10)), Vector((-1.58, 0, 0.90))))
    return B

def build_armature():
    chains = bone_chains()
    arm_data = bpy.data.armatures.new('HorseRig')
    arm_obj = bpy.data.objects.new('HorseRig', arm_data)
    bpy.context.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_data.edit_bones
    created = {}
    for name, head, tail in chains:
        b = eb.new(name)
        b.head, b.tail = head, tail
        b.use_connect = False
        created[name] = b
    def par(child, parent, conn=False):
        created[child].parent = created[parent]
        if conn:
            created[child].use_connect = True
    par('Spine', 'Root')
    par('Neck1', 'Spine', conn=True)
    par('Neck2', 'Neck1', conn=True)
    par('Neck3', 'Neck2', conn=True)
    par('Head', 'Neck3', conn=True)
    par('Jaw', 'Head')
    for tag in ('L', 'R'):
        par(f'Ear{tag}', 'Head')
        par(f'Shoulder{tag}', 'Spine')
        par(f'Arm{tag}', f'Shoulder{tag}', conn=True)
        par(f'Forearm{tag}', f'Arm{tag}', conn=True)
        par(f'Knee{tag}', f'Forearm{tag}', conn=True)
        par(f'CannonF{tag}', f'Knee{tag}', conn=True)
        par(f'FetlockF{tag}', f'CannonF{tag}', conn=True)
        par(f'HoofF{tag}', f'FetlockF{tag}', conn=True)
        par(f'Hip{tag}', 'Root')
        par(f'Thigh{tag}', f'Hip{tag}', conn=True)
        par(f'Stifle{tag}', f'Thigh{tag}', conn=True)
        par(f'Gaskin{tag}', f'Stifle{tag}', conn=True)
        par(f'Hock{tag}', f'Gaskin{tag}', conn=True)
        par(f'CannonH{tag}', f'Hock{tag}', conn=True)
        par(f'FetlockH{tag}', f'CannonH{tag}', conn=True)
        par(f'HoofH{tag}', f'FetlockH{tag}', conn=True)
    par('Tail1', 'Root')
    par('Tail2', 'Tail1', conn=True)
    par('Tail3', 'Tail2', conn=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    return arm_obj, {n: (h, t) for n, h, t in chains}

def nearest_bone_weights(chains_map, co, bone_radius=0.16):
    best = {}
    for name, (h, t) in chains_map.items():
        d = t - h
        dd = d.dot(d)
        if dd < 1e-9:
            dist = (co - h).length
        else:
            s = max(0.0, min(1.0, (co - h).dot(d) / dd))
            dist = (co - (h + d * s)).length
        w = max(0.0, 1.0 - dist / bone_radius) ** 2
        if w > 1e-4:
            best[name] = w
    total = sum(best.values())
    if total < 1e-4:
        return {}
    return {k: v / total for k, v in best.items()}

RIG_CHAINS = {}

def rig_passport(obj):
    n = obj.name
    if n == 'Body':
        return lambda b: (b in ('Root', 'Spine', 'Neck1', 'Neck2', 'Neck3',
                                'Head', 'Jaw') or
                           b.startswith(('Ear', 'Shoulder', 'Arm', 'Hip',
                                         'Thigh', 'Stifle', 'Tail')))
    if n == 'Head':
        return lambda b: b in ('Neck2', 'Neck3', 'Head', 'Jaw') or b.startswith('Ear')
    if n.startswith('Leg_FL'):
        return lambda b: b.endswith('L') and (b.startswith(('Shoulder', 'Arm', 'Forearm', 'Knee', 'CannonF', 'FetlockF', 'HoofF')) or b == 'Root')
    if n.startswith('Leg_FR'):
        return lambda b: b.endswith('R') and (b.startswith(('Shoulder', 'Arm', 'Forearm', 'Knee', 'CannonF', 'FetlockF', 'HoofF')) or b == 'Root')
    if n.startswith('Leg_HL'):
        return lambda b: b.endswith('L') and (b.startswith(('Hip', 'Thigh', 'Stifle', 'Gaskin', 'Hock', 'CannonH', 'FetlockH', 'HoofH')) or b == 'Root')
    if n.startswith('Leg_HR'):
        return lambda b: b.endswith('R') and (b.startswith(('Hip', 'Thigh', 'Stifle', 'Gaskin', 'Hock', 'CannonH', 'FetlockH', 'HoofH')) or b == 'Root')
    if n.startswith('Hoof_F'):
        tag = 'L' if n.endswith('L') else 'R'
        return lambda b: b in (f'HoofF{tag}', f'FetlockF{tag}', f'CannonF{tag}')
    if n.startswith('Hoof_H'):
        tag = 'L' if n.endswith('L') else 'R'
        return lambda b: b in (f'HoofH{tag}', f'FetlockH{tag}', f'CannonH{tag}')
    if n == 'Mane':
        return lambda b: b in ('Neck1', 'Neck2', 'Neck3', 'Head')
    if n == 'Tail':
        return lambda b: b.startswith('Tail')
    if n.startswith('Eye') or n.startswith('Iris') or n.startswith('Lids'):
        return lambda b: b == 'Head'
    if n.startswith('Ear'):
        tag = 'L' if 'L' in n else 'R'
        return lambda b: b == f'Ear{tag}' or b == 'Head'
    return None

def assign_group_weights(obj, group_filter, radius=0.16, power=2):
    chains_map = RIG_CHAINS
    mw = obj.matrix_world
    if obj.name == 'Mane':
        xs = [(0.42, 'Neck1'), (0.70, 'Neck2'), (0.95, 'Neck3'), (1.20, 'Head')]
        def mane_w(x):
            w = {}
            for xi, bone in xs:
                w[bone] = max(0.0, 1.0 - abs(x - xi) / 0.30)
            tot = sum(w.values())
            return {b: v / tot for b, v in w.items() if v > 0} if tot > 0 else {}
        for v in obj.data.vertices:
            co = mw @ v.co
            wts = mane_w(co.x)
            for bone, w in wts.items():
                gi = obj.vertex_groups.find(bone)
                if gi < 0:
                    gi = obj.vertex_groups.new(name=bone).index
                obj.vertex_groups[gi].add([v.index], w, 'ADD')
        return
    for v in obj.data.vertices:
        co = mw @ v.co
        wts = nearest_bone_weights(chains_map, co, radius)
        wts = {b: w for b, w in wts.items() if group_filter(b)}
        if not wts:
            continue
        for bone, w in wts.items():
            gi = obj.vertex_groups.find(bone)
            if gi < 0:
                gi = obj.vertex_groups.new(name=bone).index
            obj.vertex_groups[gi].add([v.index], w, 'REPLACE')

def skin_all(arm_obj):
    chains_map = {}
    for b in arm_obj.data.bones:
        chains_map[b.name] = (arm_obj.matrix_world @ b.head_local,
                              arm_obj.matrix_world @ b.tail_local)
    global RIG_CHAINS
    RIG_CHAINS = chains_map
    targets = [o for o in bpy.data.objects
               if o.type == 'MESH' and rig_passport(o) and o.name != 'Ground']
    for o in targets:
        mod = o.modifiers.new('Armature', 'ARMATURE')
        mod.object = arm_obj
        assign_group_weights(o, rig_passport(o))

# ===================================================================
if __name__ == '__main__':
    blend = '/home/z/my-project/horse-project/blender/horse.blend'
    bpy.ops.wm.open_mainfile(filepath=blend)   # fresh state, always
    arm, chains = build_armature()
    RIG_CHAINS.update(chains)
    skin_all(arm)
    bpy.ops.wm.save_as_mainfile(filepath=blend)
    print('RIG_DONE bones=%d' % len(arm.data.bones))
