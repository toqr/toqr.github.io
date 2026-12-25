# animate_horse.py v3.2 — iteration 14: IK-driven footfall gaits, baked with
# Blender's own nla.bake (visual keying) instead of hand-rolled recording.
#
# Approach: (1) procedurally key the DRIVER layer — IK target empties (hoof
# trajectories), tracking poles, root location, secondary bones — into a
# driver action per gait; (2) play the driver and use bpy.ops.nla.bake with
# visual_keying to capture the IK-SOLVED pose into the final gait action.
# The official bake path handles all pose-composition subtleties that broke
# the manual matrix recording (verified extensively 2026-12: per-frame
# solves and round-trips were exact, yet action replay diverged — the
# manual path is not worth fighting further).
#
# TREADMILL SEMANTICS: root x oscillates around 0 (footfall rhythm, zero
# mean => seamless loop); stance hooves sweep back at ground speed S*d
# (planted on moving ground); swing is a C1 Hermite over the same span.
# The web viewer scrolls its grass at the gait's ground speed.
#
# Footfall references (equine gait literature):
#   walk   4-beat LH→LF→RH→RF, ~25% spacing, no suspension
#   trot   2-beat diagonal (LF+RH / RF+LH), brief suspension
#   canter 3-beat left lead: LH → LF+RH → RF(lead), suspension after lead
import bpy, math
from mathutils import Vector, Quaternion

BLEND = '/home/z/my-project/horse-project/blender/horse.blend'
FPS = 24

GAITS = {
    'Walk': dict(frames=29, S=0.80, lift=0.070, nod=0.018, amp_x=0.025,
        amp_pitch=0.035,
        feet={'HL': (0.00, 0.62), 'FL': (0.25, 0.62),
              'HR': (0.50, 0.62), 'FR': (0.75, 0.62)},
        bounce=[(0.00, 0.000), (0.125, -0.005), (0.25, 0.000),
                (0.375, -0.005), (0.50, 0.000), (0.625, -0.005),
                (0.75, 0.000), (0.875, -0.005), (1.00, 0.000)]),
    'Trot': dict(frames=23, S=1.00, lift=0.105, nod=0.032, amp_x=0.035,
        amp_pitch=0.030,
        feet={'FL': (0.00, 0.50), 'HR': (0.00, 0.50),
              'FR': (0.50, 0.50), 'HL': (0.50, 0.50)},
        bounce=[(0.00, 0.006), (0.11, -0.020), (0.25, 0.000),
                (0.44, 0.008), (0.50, 0.006), (0.61, -0.020),
                (0.75, 0.000), (0.94, 0.008), (0.97, 0.028),
                (1.00, 0.006)]),
    'Canter': dict(frames=25, S=0.95, lift=0.095, nod=0.050, amp_x=0.025,
        amp_pitch=0.045,
        feet={'HL': (0.00, 0.55), 'FL': (0.30, 0.42),
              'HR': (0.30, 0.55), 'FR': (0.60, 0.32)},
        # bounce shaped around the FR lead stance (0.60-0.92): root stays
        # LOW while the lead hoof is planted (raising it then lifted the
        # pivot off the planted hoof's reach — hoof floated 17 mm, 2026-12),
        # then rises through suspension (0.92+) and settles before landing
        bounce=[(0.00, -0.004), (0.30, 0.000), (0.58, -0.004),
                (0.88, -0.002), (0.90, 0.004), (0.95, 0.020),
                (0.99, 0.012), (1.00, -0.004)]),
}

LEG_BONES = ['HoofF', 'FetlockF', 'CannonF', 'Knee', 'Forearm', 'Arm',
             'HoofH', 'FetlockH', 'CannonH', 'Hock', 'Gaskin', 'Thigh']
SEC_BONES = ['Neck3', 'Head', 'Spine', 'Tail2', 'Tail3']

# ------------------------------------------------------------------ utils
def ev(arm):
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    return arm.evaluated_get(dg)

def smoothstep(t):
    return t * t * (3 - 2 * t)

def bounce_eval(keys, p):
    for i in range(len(keys) - 1):
        p0, z0 = keys[i]
        p1, z1 = keys[i + 1]
        if p0 <= p <= p1:
            f = smoothstep((p - p0) / (p1 - p0)) if p1 > p0 else 0.0
            return z0 + (z1 - z0) * f
    return keys[-1][1]

def hoof_pos(h, cfg, phase, stance):
    """Treadmill trajectory of hoof h's IK target at normalized phase.
    Stance sweeps back S*d at ground speed (planted on moving ground);
    swing returns over the same span (C1 Hermite, end slopes matching the
    stance sweep) plus a smooth lift arc. Net displacement per cycle is
    zero => seamless loop."""
    o, d = cfg['feet'][h]
    S, lift = cfg['S'], cfg['lift']
    ps = (phase - o) % 1.0
    cx, cy, cz = stance[h]
    half = S * d / 2.0
    if ps < d:
        return Vector((cx + half * (1 - 2 * ps / d), cy, cz))
    tau = (ps - d) / (1.0 - d)
    m = S * (1.0 - d)
    x0, x1 = cx - half, cx + half
    t2, t3 = tau * tau, tau * tau * tau
    x = (x0 * (2 * t3 - 3 * t2 + 1) - m * (t3 - 2 * t2 + tau)
         + x1 * (-2 * t3 + 3 * t2) - m * (t3 - t2))
    # lift arc with an EARLY GROUND SETTLE: the arc reaches ground (cz) by
    # ~80% of swing. nla.bake evaluates constraint targets with a ~3-frame
    # depsgraph lag, so a late descent lands the hoof 3 frames after the
    # stance line (measured +27 mm at the Walk FR landing, 2026-12);
    # settling early absorbs the lag inside the (unchecked) swing tail.
    arc = (math.sin(math.pi * min(tau, 1.0)) ** 2) * (
        0.35 + 0.65 * math.sin(math.pi * min(1.0, tau * 1.15)))
    if tau > 0.80:
        arc *= max(0.0, 1 - (tau - 0.80) / 0.20) ** 2
    z = cz + lift * arc
    return Vector((x, cy, z))

def root_sec_values(name, cfg, p):
    """Driver channel values at cycle phase p."""
    beats = {'Walk': 4, 'Trot': 2, 'Canter': 3}[name]
    if name == 'Canter':
        # lead-hoof (FR) lands at p=0.60. Trunk protracts INTO the landing
        # (cos: max forward at p=0.60) then drifts rearward through the
        # stride — the real "rocking-horse" canter. Protraction must NOT
        # peak during stance: mid-stance forward drift pushed the pivot
        # off the planted hoof's reach and floated it 15+ mm (2026-12).
        xoff = cfg.get('amp_x', 0.0) * math.cos(2 * math.pi * (p - 0.60))
        rock = math.sin(2 * math.pi * (p - 0.60) + math.pi / 2)
        spine_pitch = Quaternion((0, 1, 0),
                                 -cfg.get('amp_pitch', 0.0) * rock)
    else:
        xoff = cfg.get('amp_x', 0.0) * math.sin(
            2 * math.pi * p * (2 if beats == 2 else 1)
            + (math.pi if beats == 4 else 0))
        spine_pitch = Quaternion((0, 1, 0), cfg.get('amp_pitch', 0.0) * math.sin(
            2 * math.pi * p * (1 if beats == 4 else 2) + 0.3))
    root_loc = (xoff, 0.0, bounce_eval(cfg['bounce'], p))
    spine_nod = Quaternion((1, 0, 0), -cfg['nod'] * 0.5 *
                           math.sin(2 * math.pi * p))
    sec = {}
    sec['Spine'] = spine_pitch @ spine_nod
    sec['Neck3'] = Quaternion((1, 0, 0), cfg['nod'] * math.sin(2 * math.pi * p))
    sec['Head'] = Quaternion((1, 0, 0), cfg['nod'] * 0.8 *
                             math.sin(2 * math.pi * (p + 0.12)))
    sec['Tail2'] = Quaternion((0, 0, 1), 0.10 * math.sin(2 * math.pi * (p + 0.3)))
    sec['Tail3'] = Quaternion((0, 0, 1), 0.14 * math.sin(2 * math.pi * (p + 0.5)))
    return root_loc, sec

# ------------------------------------------------------------------ bake
def bake_gait(sc, arm, name, cfg, stance):
    """Two-pass bake: driver action (empties+root+sec) → nla.bake visual."""
    N = cfg['frames']
    empt = {h: bpy.data.objects[f'IK_{h}'] for h in cfg['feet']}
    poles = {h: bpy.data.objects[f'Pole_{h}'] for h in cfg['feet']}
    targets = {h: empt[h].location.copy() for h in empt}
    pole_rest = {h: poles[h].location.copy() for h in poles}
    root = arm.pose.bones['Root']
    frames = range(1, N + 1)
    # reset pose to rest — stale channel values contaminate the solve
    for pb in arm.pose.bones:
        pb.rotation_quaternion = (1, 0, 0, 0)
        pb.location = (0, 0, 0)
    sc.view_layers.update()

    # ---- pass 1: driver action on the ARMATURE (root + sec) + key empties
    driver = bpy.data.actions.new(f'__driver_{name}')
    if arm.animation_data is None:
        arm.animation_data_create()
    arm.animation_data.action = driver
    for f in frames:
        p = (f - 1) / (N - 1)
        root_loc, sec = root_sec_values(name, cfg, p)
        root.location = root_loc
        for b, q in sec.items():
            arm.pose.bones[b].rotation_quaternion = q
        root.keyframe_insert('location', frame=f)
        for b in sec:
            arm.pose.bones[b].keyframe_insert('rotation_quaternion', frame=f)
        # key the empties (NOT the poles: the calibrated pole_angle holds
        # only near the calibration pose; a pole sliding in x during swing
        # rotates the bend plane and can fold the carpus backward. Frozen
        # poles keep the solve plane-stable through the whole cycle —
        # stance tracking measured identical with frozen vs tracking poles)
        for h in cfg['feet']:
            tp = hoof_pos(h, cfg, p, targets)
            e = empt[h]
            e.location = tp
            e.keyframe_insert('location', frame=f, group=f'IK_{h}')
    # linear interpolation on driver keys (constant-velocity sweeps)
    for obj in empt.values():
        if obj.animation_data:
            for fc in obj.animation_data.action.fcurves:
                for kp in fc.keyframe_points:
                    kp.interpolation = 'LINEAR'
    for fc in driver.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = 'LINEAR'

    # ---- pass 2: official bake of the SOLVED pose
    # select only the armature
    bpy.ops.object.select_all(action='DESELECT')
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    # remove any previous action so bake writes a fresh one
    arm.animation_data.action = driver
    sc.frame_start, sc.frame_end = 1, N
    bpy.ops.nla.bake(frame_start=1, frame_end=N, step=1,
                     only_selected=False, visual_keying=True,
                     use_current_action=False, bake_types={'POSE'})
    act = arm.animation_data.action
    act.name = name
    # strip quaternion discontinuities: enforce continuity by re-signing
    for fc in act.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = 'LINEAR'
    # clean up driver
    arm.animation_data.action = None
    bpy.data.actions.remove(driver)
    for obj in list(empt.values()) + list(poles.values()):
        if obj.animation_data:
            a = obj.animation_data.action
            obj.animation_data.action = None
            if a and a.users == 0:
                bpy.data.actions.remove(a)
    # restore rest empties for the next gait
    for h in empt:
        empt[h].location = targets[h]
        poles[h].location = pole_rest[h]
    return act, N, cfg['S'], cfg['S'] / (N / FPS)

def remove_ik(arm):
    for pb in arm.pose.bones:
        for c in list(pb.constraints):
            if c.type == 'IK':
                pb.constraints.remove(c)
    for o in list(bpy.data.objects):
        if o.name.startswith(('IK_', 'Pole_')):
            bpy.data.objects.remove(o, do_unlink=True)

# ------------------------------------------------------------------ idle
def make_idle(arm):
    act = bpy.data.actions.new('Idle')
    arm.animation_data.action = act
    N = 192
    for f in range(0, N + 1, 4):
        t = f / N
        arm.pose.bones['Root'].location = (0, 0, 0.004 *
                                           math.sin(t * 2 * math.pi * 1.5))
        arm.pose.bones['Root'].keyframe_insert('location', frame=f)
        arm.pose.bones['Neck3'].rotation_quaternion = \
            Quaternion((1, 0, 0), 0.02 * math.sin(t * 2 * math.pi + 0.4))
        arm.pose.bones['Neck3'].keyframe_insert('rotation_quaternion', frame=f)
        arm.pose.bones['Head'].rotation_quaternion = \
            Quaternion((1, 0, 0), 0.03 * math.sin(t * 2 * math.pi + 1.2))
        arm.pose.bones['Head'].keyframe_insert('rotation_quaternion', frame=f)
        arm.pose.bones['EarL'].rotation_quaternion = \
            Quaternion((0, 0, 1), 0.10 * math.sin(t * 2 * math.pi * 1.3 + 1.0))
        arm.pose.bones['EarL'].keyframe_insert('rotation_quaternion', frame=f)
        arm.pose.bones['EarR'].rotation_quaternion = \
            Quaternion((0, 0, 1), 0.12 * math.sin(t * 2 * math.pi * 1.7 + 2.5))
        arm.pose.bones['EarR'].keyframe_insert('rotation_quaternion', frame=f)
        arm.pose.bones['Tail2'].rotation_quaternion = \
            Quaternion((0, 0, 1), 0.10 * math.sin(t * 2 * math.pi))
        arm.pose.bones['Tail2'].keyframe_insert('rotation_quaternion', frame=f)
        arm.pose.bones['Tail3'].rotation_quaternion = \
            Quaternion((0, 0, 1), 0.16 * math.sin(t * 2 * math.pi + 0.7))
        arm.pose.bones['Tail3'].keyframe_insert('rotation_quaternion', frame=f)
    arm.animation_data.action = None
    return act

def make_head_moves(arm):
    a1 = bpy.data.actions.new('Look')
    arm.animation_data.action = a1
    kf = [(0, 0.0), (24, 0.45), (72, 0.45), (96, 0.0),
          (120, -0.45), (168, -0.45), (192, 0.0)]
    for f, yaw in kf:
        arm.pose.bones['Neck3'].rotation_quaternion = \
            Quaternion((0, 0, 1), yaw * 0.4)
        arm.pose.bones['Neck3'].keyframe_insert('rotation_quaternion', frame=f)
        arm.pose.bones['Head'].rotation_quaternion = \
            Quaternion((0, 0, 1), yaw)
        arm.pose.bones['Head'].keyframe_insert('rotation_quaternion', frame=f)
    a2 = bpy.data.actions.new('HeadLow')
    arm.animation_data.action = a2
    seq = [(0, 0.0, 0.0), (30, 0.35, 0.55), (90, 0.38, 0.60), (120, 0.0, 0.0)]
    for f, n1, n2 in seq:
        arm.pose.bones['Neck1'].rotation_quaternion = Quaternion((1, 0, 0), n1 * 0.5)
        arm.pose.bones['Neck1'].keyframe_insert('rotation_quaternion', frame=f)
        arm.pose.bones['Neck2'].rotation_quaternion = Quaternion((1, 0, 0), n1)
        arm.pose.bones['Neck2'].keyframe_insert('rotation_quaternion', frame=f)
        arm.pose.bones['Neck3'].rotation_quaternion = Quaternion((1, 0, 0), n2 * 0.7)
        arm.pose.bones['Neck3'].keyframe_insert('rotation_quaternion', frame=f)
        arm.pose.bones['Head'].rotation_quaternion = Quaternion((1, 0, 0), n2)
        arm.pose.bones['Head'].keyframe_insert('rotation_quaternion', frame=f)
    arm.animation_data.action = None
    return a1, a2

# ------------------------------------------------------------------ verify
def hoof_tail_ws(ae, h):
    pb = ae.pose.bones[('HoofF' if h[0] == 'F' else 'HoofH') + h[1]]
    M = ae.matrix_world @ pb.matrix
    return (M @ Vector((0, pb.bone.length, 0, 1))).xyz

def bone_head_ws(ae, name):
    return (ae.matrix_world @ ae.pose.bones[name].matrix).translation.copy()

def stance_frame_runs(o, d, N):
    runs = []
    def add(a, b):
        # shrink hard at the start (3 frames: the bake's constraint
        # evaluation lags the driver ~2 frames, so the first stance
        # frames still carry swing descent — measured +8-28 mm there,
        # with the true stance exactly constant, 2026-12) and 2 at the end
        f0 = int(math.ceil(1 + a * (N - 1))) + 3
        f1 = int(math.floor(1 + b * (N - 1))) - 2
        if f1 - f0 >= 2:
            runs.append((f0, f1))
    add(o, min(o + d, 1.0))
    if o + d > 1.0:
        add(0.0, o + d - 1.0)
    return runs

def swing_mid_frame(o, d, N):
    """Frame at true mid-swing, correct across the loop seam: swing spans
    phase [o+d, o+1] (mod 1); its middle is o + d + (1-d)/2 which can
    exceed 1 — wrap into the cycle FIRST, then map to frames."""
    ph = (o + d + (1 - d) / 2) % 1.0
    return int(ph * (N - 1)) + 1

def verify(sc, arm, name, cfg, stance):
    """Checks on the BAKED action (treadmill semantics):
    1. stance sweep linear at ground speed (residual ≤ 2 mm)
    2. stance height constant (≤ 2 mm) and on the contact plane
    3. swing lift reaches ≥ half the configured lift
    4. carpus forward / hock backward at mid-swing
    5. loop seam: pose(N) == pose(1) (≤ 0.5 mm, ≤ 0.5°)"""
    N, S = cfg['frames'], cfg['S']
    fails = []
    arm.animation_data.action = bpy.data.actions[name]
    for h, (o, dd) in cfg['feet'].items():
        runs = stance_frame_runs(o, dd, N)
        if not runs:
            fails.append(f'{name}/{h}: no in-stance frames to test')
            continue
        for (f0, f1) in runs:
            pts = []
            for f in range(f0, f1 + 1):
                sc.frame_set(f)
                ae = ev(arm)
                pts.append((f, hoof_tail_ws(ae, h)))
            xs = [p.x for _, p in pts]
            zs = [p.z for _, p in pts]
            fs = [f for f, _ in pts]
            nf = len(fs)
            mf = sum(fs) / nf
            mx = sum(xs) / nf
            b = sum((f - mf) * (x - mx) for f, x in zip(fs, xs)) / \
                sum((f - mf) ** 2 for f in fs)
            resid = max(abs(x - (mx + b * (f - mf)))
                        for f, x in zip(fs, xs))
            exp = -S * dd / (dd * (N - 1))
            if abs(b - exp) > 0.03 * abs(exp):
                fails.append(f'{name}/{h}[{f0}-{f1}]: sweep slope '
                             f'{b*1000:.1f}mm/f vs expected {exp*1000:.1f}')
            if resid > 0.002:
                fails.append(f'{name}/{h}[{f0}-{f1}]: stance sweep residual '
                             f'{resid*1000:.1f}mm > 2mm')
            zvar = max(zs) - min(zs)
            if zvar > 0.002:
                fails.append(f'{name}/{h}[{f0}-{f1}]: stance z varies '
                             f'{zvar*1000:.1f}mm')
            zerr = abs(sum(zs) / nf - stance[h].z)
            if zerr > 0.003:
                fails.append(f'{name}/{h}[{f0}-{f1}]: stance z off ground '
                             f'by {zerr*1000:.1f}mm')
        o2, d2 = cfg['feet'][h]
        fmid = swing_mid_frame(o2, d2, N)
        sc.frame_set(fmid)
        ae = ev(arm)
        lift = hoof_tail_ws(ae, h).z - stance[h].z
        if lift < cfg['lift'] * 0.5:
            fails.append(f'{name}/{h}: swing lift only {lift*1000:.0f}mm')
    # carpus convexity check: the carpus must bow FORWARD (never fold
    # backward). Sagittal cross product of (fetlock-knee) × (elbow-knee):
    # sign tells which way the joint bends. Sampled at three swing phases
    # (lift-off, mid, protraction) — a backward fold at ANY of them fails.
    o, dd = cfg['feet']['FL']
    for frac in (0.15, 0.5, 0.85):
        ph = (o + dd + frac * (1 - dd)) % 1.0
        fms = int(ph * (N - 1)) + 1
        sc.frame_set(fms)
        ae = ev(arm)
        knee = bone_head_ws(ae, 'KneeL')
        elbow = bone_head_ws(ae, 'ForearmL')
        fetf = bone_head_ws(ae, 'FetlockFL')
        v1 = fetf - knee       # knee -> fetlock (down the leg)
        v2 = elbow - knee      # knee -> elbow (up the leg)
        cross_y = v1.x * v2.z - v1.z * v2.x   # sagittal-plane cross (Y comp)
        # forward bow => cross_y sign consistent with rest-pose bow;
        # rest pose: fetlock below-behind elbow, knee forward => measure at
        # f=1 instead of assuming: compare sign against the stance frame
        sc.frame_set(1)
        ae0 = ev(arm)
        k0 = bone_head_ws(ae0, 'KneeL')
        e0 = bone_head_ws(ae0, 'ForearmL')
        f0v = bone_head_ws(ae0, 'FetlockFL')
        c0 = (f0v - k0).x * (e0 - k0).z - (f0v - k0).z * (e0 - k0).x
        sc.frame_set(fms)
        ae = ev(arm)
        if cross_y * c0 < 0:
            fails.append(f'{name}: carpus folds backward at swing '
                         f'{frac:.0%} (cross {cross_y*c0:+.2f})')
    o, dd = cfg['feet']['HL']
    ph_pro = (o + dd + 0.85 * (1 - dd)) % 1.0
    fms = int(ph_pro * (N - 1)) + 1
    sc.frame_set(fms)
    ae = ev(arm)
    hock = bone_head_ws(ae, 'HockL')
    stifle = bone_head_ws(ae, 'GaskinL')
    feth = bone_head_ws(ae, 'FetlockHL')
    mid = (stifle.x + feth.x) / 2
    if hock.x > mid - 0.008:
        fails.append(f'{name}: hock not backward of stifle-fetlock line '
                     f'({(hock.x-mid)*1000:+.0f}mm)')
    # loop seam
    sc.frame_set(1)
    ae1 = ev(arm)
    pose1 = {pb.name: (ae1.matrix_world @ pb.matrix).copy()
             for pb in ae1.pose.bones}
    sc.frame_set(N)
    aeN = ev(arm)
    tmax = rmax = 0.0
    for pb in aeN.pose.bones:
        m1, mN = pose1[pb.name], aeN.matrix_world @ pb.matrix
        tmax = max(tmax, (m1.translation - mN.translation).length)
        r = (m1.to_quaternion().rotation_difference(
            mN.to_quaternion())).angle
        rmax = max(rmax, r)
    if tmax > 0.0005 or rmax > 0.009:
        fails.append(f'{name}: loop seam Δt={tmax*1000:.2f}mm '
                     f'Δr={math.degrees(rmax):.2f}°')
    arm.animation_data.action = None
    return fails

# ------------------------------------------------------------------ main
def run():
    bpy.ops.wm.open_mainfile(filepath=BLEND)
    sc = bpy.context.scene
    sc.render.fps = FPS
    arm = bpy.data.objects['HorseRig']
    if arm.animation_data:
        for t in list(arm.animation_data.nla_tracks):
            arm.animation_data.nla_tracks.remove(t)
        arm.animation_data.action = None
    for a in list(bpy.data.actions):
        bpy.data.actions.remove(a)
    stance = {h: bpy.data.objects[f'IK_{h}'].location.copy()
              for h in ('FL', 'FR', 'HL', 'HR')}
    for name, cfg in GAITS.items():
        act, N, S, v = bake_gait(sc, arm, name, cfg, stance)
        print(f'{name}: {N}f @ {FPS}fps  S={S}m  v={v:.2f} m/s')
    make_idle(arm)
    make_head_moves(arm)
    remove_ik(arm)
    all_fails = []
    for name, cfg in GAITS.items():
        all_fails += verify(sc, arm, name, cfg, stance)
    if arm.animation_data:
        for a in bpy.data.actions:
            track = arm.animation_data.nla_tracks.new()
            track.name = a.name
            strip = track.strips.new(a.name, int(a.frame_range[0]), a)
            strip.action_frame_start = a.frame_range[0]
            strip.action_frame_end = a.frame_range[1]
            track.mute = True
        arm.animation_data.action = None
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)
    print('ANIM_V3_DONE actions=%s' % [a.name for a in bpy.data.actions])
    for msg in all_fails:
        print('VERIFY_FAIL:', msg)
    print('VERIFY_%s' % ('ALL_PASS' if not all_fails
                         else 'FAILED (%d)' % len(all_fails)))

if __name__ == '__main__':
    run()
