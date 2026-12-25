# horse_lib.py — anatomically-parameterized horse construction library (v10)
# Units: metres. World: X forward (nose +X), Y left(+) / right(-), Z up.
# Adult saddle horse ≈1.55 m at withers, ground z=0.
#
# Core technique: loft along station tables. Each station gives a
# cross-section as 6 radial control values (θ=0 top, 90° left, 180° bottom,
# 270° right; mirrored to 12). Stations are Catmull-Rom interpolated and
# angles are periodic-CR resampled to the final radial resolution, giving
# dense ring topology that follows anatomy — ideal for skinning.
import bpy, bmesh, math, random
from mathutils import Vector

BLENDER = '/home/z/my-project/scripts/tools/blender-4.2.23-linux-x64/blender'

# ---------------------------------------------------------------- utilities
def new_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = 48
    sc.cycles.use_denoising = True
    sc.unit_settings.system = 'METRIC'
    return sc

def hex2rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i+2], 16)/255 for i in (0, 2, 4))

def smooth(obj):
    for p in obj.data.polygons: p.use_smooth = True

def catmull(p0, p1, p2, p3, t):
    t2, t3 = t * t, t * t * t
    return (2 * p1 + (-p0 + p2) * t +
            (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
            (-p0 + 3 * p1 - 3 * p2 + p3) * t3) * 0.5

def periodic_catmull(vals, t):
    n = len(vals)
    i = int(t) % n
    f = t - int(t)
    return catmull(vals[(i - 1) % n], vals[i], vals[(i + 1) % n],
                   vals[(i + 2) % n], f)

def radii12(r6):
    return [r6[0], r6[1], r6[2], r6[3], r6[4], r6[5],
            r6[5], r6[4], r6[3], r6[2], r6[1], r6[0]]

def ring_points(center, r12, seg, e1, e2):
    pts = []
    for i in range(seg):
        a = i / seg * 2 * math.pi
        r = periodic_catmull(list(r12), a / (2 * math.pi) * 12)
        pts.append(center + e1 * (r * math.sin(a)) + e2 * (r * math.cos(a)))
    return pts

def loft(name, rings_pts, cap_start=True, cap_end=True):
    bm = bmesh.new()
    loops = [[bm.verts.new(p) for p in ring] for ring in rings_pts]
    nseg = len(rings_pts[0])
    for i in range(len(loops) - 1):
        for j in range(nseg):
            a, b = loops[i][j], loops[i][(j + 1) % nseg]
            c, d = loops[i + 1][j], loops[i + 1][(j + 1) % nseg]
            bm.faces.new((a, b, d, c))
    if cap_start:
        bm.faces.new(loops[0])
    if cap_end:
        bm.faces.new(loops[-1])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    obj = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(obj)
    smooth(obj)
    return obj

# ---------------------------------------------------------------- UV
def make_loft_uv(obj, n_rings, seg, u_seams=4):
    """Parameterization-aligned UVs for lofted tubes: u = angle/seams,
    v = ring index. Face(i,j) connects ring i to i+1 at angle j; u split
    into u_seams vertical strips keeps texel density uniform."""
    me = obj.data
    me.uv_layers.new(name='UVMap')
    uv = me.uv_layers.active
    nq = n_rings - 1
    for i in range(nq):
        for j in range(seg):
            fi = i * seg + j
            if fi >= len(me.polygons):
                continue
            poly = me.polygons[fi]
            strip = j // (seg // u_seams)
            local = (j % (seg // u_seams)) / max(1, seg // u_seams)
            u0 = strip / u_seams + local * (1.0 / u_seams)
            u1 = strip / u_seams + local * (1.0 / u_seams) + 1.0 / seg
            v0 = i / nq
            v1 = (i + 1) / nq
            corners = [me.loops[li] for li in poly.loop_indices]
            uvs = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
            for k, loop in enumerate(corners):
                if k < 4:
                    uv.data[loop.index].uv = uvs[k]
    return obj

# ---------------------------------------------------------------- BODY
# Unified body+neck station chain: (x, z_center, (top,30,60,90,120,150)).
BODY_STATIONS = [
    (-1.28, 1.36, (0.058, 0.062, 0.064, 0.066, 0.064, 0.060)),  # tail root cap
    (-1.16, 1.37, (0.080, 0.095, 0.105, 0.112, 0.112, 0.105)),  # dock
    (-1.00, 1.28, (0.170, 0.160, 0.150, 0.160, 0.185, 0.210)),  # buttock round
    (-0.82, 1.17, (0.310, 0.268, 0.233, 0.210, 0.248, 0.298)),  # croup
    (-0.60, 1.14, (0.320, 0.275, 0.240, 0.210, 0.260, 0.315)),  # hip/flank
    (-0.32, 1.13, (0.320, 0.275, 0.240, 0.210, 0.260, 0.320)),  # last rib
    (-0.10, 1.125,(0.315, 0.275, 0.240, 0.210, 0.260, 0.320)),  # midbarrel
    ( 0.10, 1.13, (0.325, 0.280, 0.245, 0.215, 0.265, 0.325)),  # girth (deepest)
    ( 0.30, 1.21, (0.300, 0.260, 0.225, 0.190, 0.235, 0.290)),  # chest
    ( 0.46, 1.345,(0.235, 0.155, 0.130, 0.125, 0.135, 0.155)),  # WITHERS ridge
    ( 0.60, 1.44, (0.150, 0.128, 0.116, 0.110, 0.105, 0.100)),  # neck low
    ( 0.76, 1.53, (0.118, 0.108, 0.098, 0.096, 0.094, 0.092)),  # neck mid
    ( 0.94, 1.60, (0.092, 0.086, 0.080, 0.078, 0.076, 0.074)),  # neck upper
    ( 1.08, 1.65, (0.062, 0.058, 0.054, 0.052, 0.050, 0.048)),  # near poll
    ( 1.22, 1.70, (0.048, 0.046, 0.044, 0.042, 0.040, 0.038)),  # poll
    ( 1.27, 1.695,(0.020, 0.020, 0.020, 0.020, 0.020, 0.020)),  # tip in head
]

def build_body(name='Body', n=90, seg=36):
    stations = sorted(BODY_STATIONS, key=lambda s: s[0])
    us = [s[0] for s in stations]

    def path_z(uu):
        jj = 0
        while jj < len(us) - 2 and us[jj + 1] < uu:
            jj += 1
        ff = min(1.0, max(0.0, (uu - us[jj]) / ((us[jj + 1] - us[jj]) or 1.0)))
        a, b = max(0, jj - 1), jj
        c, d = min(len(us) - 1, jj + 1), min(len(us) - 1, jj + 2)
        return catmull(stations[a][1], stations[b][1],
                       stations[c][1], stations[d][1], ff)

    rings = []
    for k in range(n):
        u = us[0] + (us[-1] - us[0]) * k / (n - 1)
        j = 0
        while j < len(us) - 2 and us[j + 1] < u:
            j += 1
        f = min(1.0, max(0.0, (u - us[j]) / ((us[j + 1] - us[j]) or 1.0)))
        i0, i1 = max(0, j - 1), j
        i2, i3 = min(len(us) - 1, j + 1), min(len(us) - 1, j + 2)
        z = catmull(stations[i0][1], stations[i1][1],
                    stations[i2][1], stations[i3][1], f)
        r6 = tuple(catmull(stations[i0][2][r], stations[i1][2][r],
                           stations[i2][2][r], stations[i3][2][r], f)
                   for r in range(6))
        du = (us[-1] - us[0]) / (n - 1)
        tangent = Vector((1.0, 0.0,
                          (path_z(u + du) - path_z(u - du)) / (2 * du)
                          )).normalized()
        e1 = Vector((0, 1, 0))
        e2 = tangent.cross(e1).normalized()
        c = Vector((u, 0.0, z))
        rings.append(ring_points(c, radii12(r6), seg, e1, e2))
    obj = loft(name, rings, cap_start=True, cap_end=True)
    make_loft_uv(obj, n, seg)
    return obj

# ---------------------------------------------------------------- HEAD
POLL = Vector((1.22, 0.0, 1.70))
HEAD_F = Vector((0.819, 0.0, -0.574)).normalized()   # 35° below horizontal
HEAD_U = Vector((0.574, 0.0, 0.819)).normalized()
HEAD_S = Vector((0.0, 1.0, 0))
HEAD_LEN = 0.50

HEAD_STATIONS = [
    (-0.06, (0.050, 0.052, 0.052, 0.050, 0.046, 0.044)),   # occiput
    ( 0.10, (0.056, 0.060, 0.058, 0.055, 0.050, 0.048)),   # forehead
    ( 0.24, (0.046, 0.054, 0.062, 0.062, 0.058, 0.060)),   # brow / orbits
    ( 0.40, (0.040, 0.050, 0.062, 0.070, 0.072, 0.075)),   # cheekbone/jowl
    ( 0.58, (0.032, 0.038, 0.046, 0.052, 0.056, 0.060)),   # midface
    ( 0.74, (0.028, 0.033, 0.039, 0.043, 0.046, 0.048)),   # pre-muzzle
    ( 0.90, (0.027, 0.032, 0.037, 0.040, 0.042, 0.044)),   # muzzle/lips
    ( 1.00, (0.023, 0.026, 0.029, 0.031, 0.032, 0.032)),   # lip end
]

def build_head(name='Head', n=36, seg=48):
    dense = []
    us = [s[0] for s in HEAD_STATIONS]
    for k in range(n):
        t = us[0] + (us[-1] - us[0]) * k / (n - 1)
        j = 0
        while j < len(us) - 2 and us[j + 1] < t:
            j += 1
        f = (t - us[j]) / ((us[j + 1] - us[j]) or 1.0)
        i0, i1 = (max(0, j - 1), j)
        i2, i3 = (min(len(us) - 1, j + 1), min(len(us) - 1, j + 2))
        r6 = tuple(catmull(HEAD_STATIONS[i0][1][r], HEAD_STATIONS[i1][1][r],
                           HEAD_STATIONS[i2][1][r], HEAD_STATIONS[i3][1][r], f)
                   for r in range(6))
        c = POLL + HEAD_F * (HEAD_LEN * t)
        dense.append(ring_points(c, radii12(r6), seg, HEAD_S, HEAD_U))
    head = loft(name, dense, cap_start=True, cap_end=True)
    make_loft_uv(head, n, seg)
    return head

def head_local(t, up=0.0, side=0.0):
    return POLL + HEAD_F * (HEAD_LEN * t) + HEAD_S * side + HEAD_U * up

# ------------------------------------------------------------ sculpting
def bump(obj, center, radius, amp, direction, power=2.0, axis_span=None):
    me = obj.data
    d_local = direction.copy()
    ax_idx = {'x': 0, 'y': 1, 'z': 2}.get(axis_span[0], None) if axis_span else None
    span = axis_span[1] if axis_span else None
    for v in me.vertices:
        d = v.co - center
        if ax_idx is not None and abs(d[ax_idx]) > span:
            continue
        r = d.length
        if r < radius:
            f = math.cos(r / radius * math.pi / 2) ** power
            v.co += d_local * (amp * f)
    me.update()

def carve_ellipse(obj, center, normal, rx, ry, depth, e_side, e_up, power=1.2):
    me = obj.data
    for v in me.vertices:
        d = v.co - center
        u = d.dot(e_side) / rx
        w = d.dot(e_up) / ry
        rr = u * u + w * w
        if rr < 1.0:
            f = (1 - rr) ** power
            v.co += (-normal) * (depth * f)
    me.update()

def apply_body_sculpt(body):
    # WITHERS: pronounced blade along the back at x≈0.46
    bump(body, Vector((0.46, 0, 1.60)), 0.14, 0.045, Vector((0, 0, 1)),
         power=1.5, axis_span=('y', 0.06))
    bump(body, Vector((0.52, 0, 1.58)), 0.11, 0.020, Vector((0, 0, 1)),
         power=1.5, axis_span=('y', 0.05))
    for s in (1, -1):
        bump(body, Vector((0.34, 0.115 * s, 1.32)), 0.16, 0.030,
             Vector((0.14, 0.46 * s, 0.14)).normalized(), power=1.6)
    for s in (1, -1):
        bump(body, Vector((-0.72, 0.155 * s, 1.12)), 0.19, 0.038,
             Vector((-0.12, 0.34 * s, 0.08)).normalized(), power=1.6)
    for s in (1, -1):
        bump(body, Vector((-0.82, 0.165 * s, 0.95)), 0.17, 0.030,
             Vector((-0.05, 0.30 * s, 0.0)).normalized(), power=1.7)
    for s in (1, -1):
        bump(body, Vector((-0.42, 0.235 * s, 0.98)), 0.11, -0.012,
             Vector((0, 0.30 * s, 0)).normalized(), power=2.0)
    for s in (1, -1):
        bump(body, Vector((-0.30, 0.155 * s, 0.90)), 0.13, 0.016,
             Vector((0.10, 0.22 * s, 0)).normalized(), power=1.8)
    for s in (1, -1):
        bump(body, Vector((-0.15, 0.26 * s, 1.05)), 0.35, 0.020,
             Vector((0, 1 * s, 0.1)).normalized(), power=2.2)

def apply_head_sculpt(head):
    for s in (1, -1):
        bump(head, head_local(0.20, 0.058, 0.048 * s), 0.036, 0.007,
             (HEAD_U + HEAD_S * 0.25 * s).normalized(), power=2.0)
    for s in (1, -1):
        bump(head, head_local(0.36, -0.022, 0.055 * s), 0.030, 0.006,
             HEAD_S * s, power=2.0)
    for s in (1, -1):
        bump(head, head_local(0.38, -0.052, 0.042 * s), 0.052, 0.013,
             (HEAD_S * s - HEAD_U * 0.25).normalized(), power=2.0)
    for s in (1, -1):
        bump(head, head_local(0.30, -0.062, 0.038 * s), 0.045, 0.010,
             (HEAD_S * s * 0.6 - HEAD_U * 0.5).normalized(), power=2.0)
    bump(head, head_local(0.97, -0.026, 0.0), 0.024, 0.006,
         (-HEAD_U + HEAD_F * 0.5).normalized(), power=2.0)
    bump(head, head_local(0.55, 0.030, 0.0), 0.05, 0.004, HEAD_U,
         power=1.6, axis_span=('y', 0.018))
    for s in (1, -1):
        bump(head, head_local(0.88, -0.002, 0.030 * s), 0.030, 0.007,
             (HEAD_S * s - HEAD_U * 0.1).normalized(), power=1.8)
    for s in (1, -1):
        bump(head, head_local(0.28, 0.020, 0.020 * s), 0.032, -0.005,
             HEAD_U, power=2.0)

def carve_nostrils(head):
    """Nostril openings: inward dent PLUS a small through-hole pushed deep
    so lifted light reveals a true opening (iteration-15 fix)."""
    for s in (1, -1):
        c = head_local(0.885, 0.008, 0.0285 * s)
        e_side = (HEAD_S * s - HEAD_F * 0.25).normalized()
        e_up = HEAD_U
        carve_ellipse(head, c, HEAD_F * -0.35 + HEAD_U * -0.85,
                      0.017, 0.026, 0.020, e_side, e_up)
        pit = c + HEAD_U * -0.010 - HEAD_F * 0.004 + e_side * 0.006
        for v in head.data.vertices:
            d = v.co - pit
            if d.length < 0.010:
                f = math.cos(d.length / 0.010 * math.pi / 2) ** 1.2
                v.co += (HEAD_F * -0.30 + HEAD_U * -0.55).normalized() * (0.014 * f)
        head.data.update()

def carve_mouth(head):
    c = head_local(0.955, -0.006, 0.0)
    e_side = HEAD_S
    e_up = (HEAD_F * 0.35 + HEAD_U * 0.93).normalized()
    carve_ellipse(head, c, -HEAD_U, 0.040, 0.012, 0.007, e_side, e_up)

def carve_eye_sockets(head):
    for s in (1, -1):
        c, gaze = eye_center(s)
        carve_ellipse(head, c, gaze, 0.040, 0.036, 0.016, HEAD_S * s, HEAD_U)
        bump(head, c + HEAD_U * 0.036 - HEAD_F * 0.012, 0.032, 0.007,
             (HEAD_U + HEAD_S * 0.2 * s).normalized(), power=1.8)

# ---------------------------------------------------------------- EYES
def eye_center(side):
    return (POLL + HEAD_F * (HEAD_LEN * 0.24) + HEAD_S * (0.049 * side)
            + HEAD_U * 0.012,
            (HEAD_F * 0.55 + HEAD_S * 0.75 * side + HEAD_U * 0.36
             ).normalized())

def build_eye_assembly(side):
    objs = []
    c, gaze = eye_center(side)
    rg = 0.0265
    globe = add_uv_sphere(f'Eye_{"L" if side > 0 else "R"}',
                          c - gaze * 0.010, rg, 20, 14)
    globe.data.materials.append(make_pbr('EyeDark', '#0f0c0a', 0.35))
    objs.append(globe)
    iris = add_uv_sphere(f'Iris_{"L" if side > 0 else "R"}',
                         c + gaze * 0.0135, 0.0125, 16, 10)
    iris.data.materials.append(make_pbr('Iris', '#4a3618', 0.32))
    objs.append(iris)
    bm = bmesh.new()
    seg = 28
    w, h_up, h_dn = 0.0215, 0.0128, 0.0102
    tilt = math.radians(18) * side
    lat = HEAD_S * side
    e_side = (lat - gaze * gaze.dot(lat)).normalized()
    e_up = (gaze.cross(e_side)).normalized() * -1
    margin, mid, rim = [], [], []
    for i in range(seg):
        a = i / seg * 2 * math.pi
        x = math.cos(a) * w
        y = math.sin(a) * (h_up if math.sin(a) >= 0 else -h_dn)
        xr = x * math.cos(tilt) - y * math.sin(tilt)
        yr = x * math.sin(tilt) + y * math.cos(tilt)
        xh, yh = xr / rg, yr / rg
        zf = math.sqrt(max(0.02, 1 - min(0.985, xh * xh + yh * yh)))
        dirv = (gaze * zf + e_side * xh + e_up * yh).normalized()
        margin.append(bm.verts.new(c + dirv * (rg - 0.0004)))
        mid.append(bm.verts.new(c + dirv * (rg + 0.0022)))
        rim.append(bm.verts.new(c + dirv * (rg + 0.0085) - gaze * 0.0048))
    for i in range(seg):
        j = (i + 1) % seg
        bm.faces.new((margin[i], margin[j], mid[j], mid[i]))
        bm.faces.new((mid[i], mid[j], rim[j], rim[i]))
    me = bpy.data.meshes.new(f'Lids_{"L" if side > 0 else "R"}')
    bm.to_mesh(me); bm.free()
    lids = bpy.data.objects.new(me.name, me)
    bpy.context.collection.objects.link(lids)
    smooth(lids)
    lids.data.materials.append(make_pbr('LidSkin', '#3a2014', 0.58))
    objs.append(lids)
    return objs

# ---------------------------------------------------------------- EARS
def r_outer_at(t):
    return 0.044 * (1 - min(1.0, max(0.0, t))) ** 1.05 + 0.0045

def build_ear(name, base, axis, length=0.150):
    bm = bmesh.new()
    seg = 18
    rows = 9
    ref = Vector((0, 0, 1)) if abs(axis.z) < 0.9 else Vector((1, 0, 0))
    e1 = axis.cross(ref).normalized()
    e2 = axis.cross(e1).normalized()
    outer, inner = [], []
    for k in range(rows + 1):
        t = k / rows
        r = 0.044 * (1 - t) ** 1.05 + 0.0045
        C = base + axis * (length * t) + e1 * (0.020 * t * t) \
            - axis * (0.010 * t * t)
        ov, iv = [], []
        for i in range(seg):
            a = i / seg * 2 * math.pi
            ro = r * (1.30 if math.cos(a) > 0 else 0.88)
            v = C + e1 * (ro * math.sin(a) * 0.74) + \
                e2 * (ro * math.cos(a) * 0.9 - 0.012)
            ov.append(bm.verts.new(v))
            ri = r * (1.12 if math.cos(a) > 0 else 0.80)
            w = C + e1 * (ri * math.sin(a) * 0.74) + \
                e2 * (ri * math.cos(a) * 0.9 + 0.004)
            iv.append(bm.verts.new(w - axis * 0.004))
        outer.append(ov)
        inner.append(iv)
    for i in range(rows):
        for j in range(seg):
            jn = (j + 1) % seg
            bm.faces.new((outer[i][j], outer[i][jn],
                          outer[i + 1][jn], outer[i + 1][j]))
            bm.faces.new((inner[i][j], inner[i + 1][j],
                          inner[i + 1][jn], inner[i][jn]))
    for i in (0, rows):
        for j in range(seg):
            jn = (j + 1) % seg
            bm.faces.new((outer[i][j], inner[i][j], inner[i][jn], outer[i][jn]))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    smooth(o)
    o.data.materials.append(make_pbr('EarCoat', '#3f2317', 0.60))
    o.data.materials.append(make_pbr('EarInner', '#57443c', 0.75))
    bm2 = bmesh.new()
    bm2.from_mesh(o.data)
    for f in bm2.faces:
        cen = f.calc_center_median()
        rel = cen - base
        along = rel.dot(axis)
        radial = rel - axis * along
        f.material_index = 0 if radial.length > r_outer_at(along / length) * 0.92 else 1
    bm2.to_mesh(o.data)
    bm2.free()
    return o

def build_ears():
    objs = []
    for side in (1, -1):
        base = POLL + Vector((-0.038, 0.040 * side, 0.042)) - HEAD_F * 0.02
        axis = (Vector((0, 0, 1)) * 0.90 +
                Vector((0, 1, 0)) * 0.14 * side +
                Vector((-1, 0, 0)) * 0.05).normalized()
        objs.append(build_ear(f'Ear_{"L" if side > 0 else "R"}', base, axis))
    return objs

# ---------------------------------------------------------------- HAIR
def crest_line():
    pts = []
    zone = [s for s in sorted(BODY_STATIONS, key=lambda s: s[0])
            if 0.45 <= s[0] <= 1.22]
    us = [s[0] for s in zone]
    for i in range(26):
        u = 0.48 + (1.22 - 0.48) * i / 25
        j = 0
        while j < len(us) - 2 and us[j + 1] < u:
            j += 1
        f = (u - us[j]) / ((us[j + 1] - us[j]) or 1.0)
        i0, i1 = (max(0, j - 1), j)
        i2, i3 = (min(len(us) - 1, j + 1), min(len(us) - 1, j + 2))
        z = catmull(zone[i0][1], zone[i1][1], zone[i2][1], zone[i3][1], f)
        rt = catmull(zone[i0][2][0], zone[i1][2][0], zone[i2][2][0],
                     zone[i3][2][0], f)
        pts.append(Vector((u, 0.0, z + rt * 0.96)))
    return pts

def build_mane(n=56, name='Mane'):
    crest = crest_line()
    rng = random.Random(7)
    strands = []
    for i in range(n):
        t = i / (n - 1) * (len(crest) - 1)
        k = min(int(t), len(crest) - 2)
        c = crest[k].lerp(crest[k + 1], t - k)
        c += Vector((rng.uniform(-0.012, 0.012), rng.uniform(-0.004, 0.020),
                     rng.uniform(-0.006, 0.008)))
        ln = rng.uniform(0.26, 0.44) * (0.82 + 0.18 * math.sin(i / n * math.pi))
        w0 = rng.uniform(0.013, 0.021)
        strands.append(hair_ribbon(f'M{i:03d}', c, ln, w0, rng,
                                   hang=Vector((-0.12, -0.95, -0.30))))
    for i in range(9):
        c = POLL + Vector((-0.01, rng.uniform(-0.02, 0.02), 0.045)) \
            + HEAD_F * rng.uniform(0.0, 0.02)
        strands.append(hair_ribbon(f'F{i:02d}', c, rng.uniform(0.14, 0.22),
                                   0.011, rng, hang=HEAD_F + Vector((0, 0, -0.5))))
    return merge_objects(strands, name)

def build_tail(n=40, name='Tail'):
    dock = Vector((-1.24, 0.0, 1.35))
    rng = random.Random(11)
    strands = []
    for i in range(n):
        base = dock + Vector((rng.uniform(-0.015, 0.01),
                              rng.uniform(-0.030, 0.030),
                              rng.uniform(-0.02, 0.0)))
        ln = rng.uniform(0.55, 0.92)
        w0 = rng.uniform(0.010, 0.016)
        hd = Vector((-0.55 - rng.uniform(0, 0.25),
                     rng.uniform(-0.06, 0.06), -1.0)).normalized()
        strands.append(hair_ribbon(f'T{i:03d}', base, ln, w0, rng, hang=hd))
    return merge_objects(strands, name)

def hair_ribbon(name, root, length, width0, rng, hang):
    bm = bmesh.new()
    segs = 7
    hang = hang.normalized()
    side = Vector((1, 0, 0)).cross(hang)
    if side.length < 1e-4:
        side = Vector((0, 0, 1))
    side = side.normalized()
    phase = rng.uniform(0, 2 * math.pi)
    amp = rng.uniform(0.012, 0.045)
    rows = []
    for k in range(segs + 1):
        t = k / segs
        w = width0 * (1 - 0.78 * t ** 1.4)
        pt = root + hang * (length * t) + \
            side * (amp * math.sin(phase + t * 5.2) * t) + \
            Vector((0, 0, -0.05 * t * t))
        rows.append((bm.verts.new(pt + side * (w / 2)),
                     bm.verts.new(pt - side * (w / 2))))
    for k in range(segs):
        a1, a2 = rows[k]; b1, b2 = rows[k + 1]
        bm.faces.new((a1, a2, b2, b1))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    smooth(o)
    return o

def merge_objects(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    obj = bpy.context.active_object
    obj.name = name
    return obj

# ---------------------------------------------------------------- LEGS
def frontleg_chain(side):
    y = 0.145 * side
    # vertical forelimb conformation (plumb line from point of shoulder
    # falls through knee and hoof): elbow under the shoulder point, hoof at
    # x=0.38 — gives 4.4% IK slack AND a reachable gait workspace
    return [
        (Vector((0.30, y * 1.02, 1.28)), 0.150),   # flares into shoulder mass
        (Vector((0.32, y * 1.00, 1.02)), 0.118),   # pivot (point of shoulder)
        (Vector((0.24, y * 0.96, 0.76)), 0.066),   # elbow (under pivot, back)
        (Vector((0.30, y * 0.92, 0.56)), 0.052),   # forearm (angles forward)
        (Vector((0.335, y * 0.86, 0.44)), 0.046),  # knee (carpus, forward)
        (Vector((0.34, y * 0.79, 0.27)), 0.029),   # cannon (vertical)
        (Vector((0.34, y * 0.76, 0.135)), 0.033), # fetlock
        (Vector((0.36, y * 0.71, 0.082)), 0.025), # pastern ~50°
        (Vector((0.38, y * 0.68, 0.052)), 0.029), # coronary band
    ]

def hindleg_chain(side):
    y = 0.150 * side
    return [
        (Vector((-0.88, y * 1.08, 1.22)), 0.165),  # flares into croup
        (Vector((-0.76, y * 1.05, 1.00)), 0.128),  # thigh
        (Vector((-0.52, y * 0.98, 0.78)), 0.084),  # stifle (forward)
        (Vector((-0.70, y * 0.93, 0.56)), 0.066),  # gaskin
        (Vector((-0.92, y * 0.88, 0.42)), 0.058),  # hock (points back)
        (Vector((-0.86, y * 0.80, 0.26)), 0.031),  # cannon near vertical
        (Vector((-0.83, y * 0.77, 0.135)), 0.033), # fetlock
        (Vector((-0.815, y * 0.72, 0.082)), 0.025),# pastern
        (Vector((-0.80, y * 0.69, 0.052)), 0.029), # coronary band
    ]

def build_leg(name, chain, seg=20):
    pts, radii = [c for c, r in chain], [r for c, r in chain]
    dense_pts, dense_radii = [], []
    n = len(pts)
    for i in range(n - 1):
        for k in range(6):
            f = k / 6
            p0 = pts[max(0, i - 1)]; p1 = pts[i]
            p2 = pts[i + 1]; p3 = pts[min(n - 1, i + 2)]
            dense_pts.append(Vector((
                catmull(p0.x, p1.x, p2.x, p3.x, f),
                catmull(p0.y, p1.y, p2.y, p3.y, f),
                catmull(p0.z, p1.z, p2.z, p3.z, f))))
            dense_radii.append(catmull(radii[max(0, i - 1)], radii[i],
                                       radii[i + 1], radii[min(n - 1, i + 2)], f))
    m0 = len(dense_radii)
    for _ in range(2):
        dense_radii = [0.25 * dense_radii[max(0, i - 1)] +
                       0.50 * dense_radii[i] +
                       0.25 * dense_radii[min(m0 - 1, i + 1)]
                       for i in range(m0)]
    rings = []
    m = len(dense_pts)
    for i, (c, r) in enumerate(zip(dense_pts, dense_radii)):
        t = (dense_pts[min(i + 1, m - 1)] - dense_pts[max(i - 1, 0)]).normalized()
        ref = Vector((0, 0, 1)).cross(t)
        if ref.length < 1e-5:
            ref = Vector((1, 0, 0))
        e1 = ref.normalized()
        e2 = t.cross(e1).normalized()
        ring = []
        for j in range(seg):
            a = j / seg * 2 * math.pi
            rr = r * (1.0 if math.cos(a) >= 0 else 0.80)
            ring.append(c + e1 * (r * math.sin(a)) + e2 * (rr * math.cos(a)))
        rings.append(ring)
    obj = loft(name, rings, cap_start=False, cap_end=True)
    make_loft_uv(obj, len(rings), seg)
    return obj

def build_hoof(name, coronary_c, toe_x_dir, scale=1.0):
    bm = bmesh.new()
    seg = 20
    cfg = [
        (0.052, 0.037, 0.054, 0.000, 1.00),   # coronary band
        (0.036, 0.042, 0.059, 0.012, 1.07),   # upper wall
        (0.020, 0.045, 0.062, 0.026, 1.12),   # mid wall
        (0.006, 0.046, 0.064, 0.040, 1.15),   # bearing edge
    ]
    rows = []
    for (z, b, a, fx, spread) in cfg:
        vs = []
        for j in range(seg):
            ang = j / seg * 2 * math.pi    # 0 = toe direction
            toe = toe_x_dir.normalized()
            side_ax = Vector((0, 1, 0))
            flare = 1.0 + 0.10 * max(0.0, math.cos(ang)) ** 3
            heel_in = 1.0 - 0.06 * max(0.0, -math.cos(ang)) ** 2
            r_out = flare * heel_in * spread
            p = (coronary_c + toe * (a * r_out * math.cos(ang) * scale + fx)
                 + side_ax * (b * r_out * math.sin(ang) * scale))
            p.z = z
            vs.append(bm.verts.new(p))
        rows.append(vs)
    for i in range(len(rows) - 1):
        for j in range(seg):
            a, b = rows[i][j], rows[i][(j + 1) % seg]
            c, d = rows[i + 1][j], rows[i + 1][(j + 1) % seg]
            bm.faces.new((a, b, d, c))
    bm.faces.new(rows[0])
    rim = rows[3]
    sole = []
    for j in range(seg):
        p = rim[j].co
        sole.append(bm.verts.new(Vector(
            (coronary_c.x + (p.x - coronary_c.x) * 0.70,
             coronary_c.y + (p.y - coronary_c.y) * 0.74,
             0.004 + 0.010 * math.cos(j / seg * 2 * math.pi) ** 2))))
    for j in range(seg):
        bm.faces.new((rim[j], rim[(j + 1) % seg], sole[(j + 1) % seg], sole[j]))
    bm.faces.new(sole)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    smooth(o)
    o.data.uv_layers.new(name='UVMap')
    return o

# ---------------------------------------------------------------- COLOR
def paint_vertex_colors(obj, base=(0.42, 0.245, 0.13), seed=3, kind='coat'):
    rng = random.Random(seed)
    me = obj.data
    if me.attributes.find('Col') == -1:
        me.attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    col = me.attributes['Col']
    br, bg, bb = base
    for i, v in enumerate(me.vertices):
        p = v.co
        r, g, b = br, bg, bb
        n1 = math.sin(p.x * 9.1 + p.y * 3.7) * math.sin(p.z * 8.3 + p.x * 2.1)
        n2 = math.sin(p.x * 23.0) * math.sin(p.y * 19.0) * math.sin(p.z * 21.0)
        shade = 1.0 + 0.055 * n1 + 0.03 * n2
        r, g, b = r * shade, g * shade, b * shade
        if kind in ('body', 'head'):
            if p.z < 0.50:
                k = min(1.0, (0.50 - p.z) / 0.35)
                r *= 1 - 0.85 * k
                g *= 1 - 0.88 * k
                b *= 1 - 0.80 * k
            if kind == 'body' and p.z > 1.34 and abs(p.y) < 0.12:
                r *= 0.72; g *= 0.72; b *= 0.74
        if kind == 'head':
            t = (p - POLL).dot(HEAD_F) / HEAD_LEN
            if t > 0.68:
                k = min(1.0, (t - 0.68) / 0.30)
                r = r * (1 - 0.75 * k) + 0.10 * k
                g = g * (1 - 0.72 * k) + 0.075 * k
                b = b * (1 - 0.70 * k) + 0.07 * k
            if t < 0.10:
                r *= 0.82; g *= 0.82; b *= 0.84
        col.data[i].color = (r, g, b, 1.0)
    me.update()

# ---------------------------------------------------------------- MATS
def make_pbr(name, base, rough, ior=1.5, metal=0.0):
    mat = bpy.data.materials.get(name)
    if mat:
        return mat
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = hex2rgb(base) + (1,)
    bsdf.inputs['Roughness'].default_value = rough
    try: bsdf.inputs['Metallic'].default_value = metal
    except Exception: pass
    try: bsdf.inputs['IOR'].default_value = ior
    except Exception: pass
    return mat

def coat_material():
    """Coat material: vertex color base × procedural coat texture (subtle
    hair-noise bump + roughness variation), so the coat isn't flat plastic."""
    mat = bpy.data.materials.get('BayCoat')
    if mat:
        return mat
    mat = bpy.data.materials.new('BayCoat')
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    ca = nt.nodes.new('ShaderNodeAttribute')
    ca.attribute_name = 'Col'
    nt.links.new(ca.outputs['Color'], bsdf.inputs['Base Color'])
    tex = nt.nodes.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value = 180.0
    tex.inputs['Detail'].default_value = 8.0
    tex.inputs['Roughness'].default_value = 0.55
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.4
    ramp.color_ramp.elements[0].color = (0.55, 0.55, 0.55, 1.0)
    ramp.color_ramp.elements[1].position = 0.6
    ramp.color_ramp.elements[1].color = (0.75, 0.75, 0.75, 1.0)
    nt.links.new(tex.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bsdf.inputs['Roughness'])
    bumpn = nt.nodes.new('ShaderNodeBump')
    bumpn.inputs['Strength'].default_value = 0.08
    bumpn.inputs['Distance'].default_value = 0.15
    nt.links.new(tex.outputs['Fac'], bumpn.inputs['Height'])
    nt.links.new(bumpn.outputs['Normal'], bsdf.inputs['Normal'])
    return mat

# ---------------------------------------------------------------- RENDER
def setup_render_rig(scene):
    sun_data = bpy.data.lights.new('Key', 'SUN')
    sun_data.energy = 3.4
    sun_data.angle = math.radians(8)
    sun_obj = bpy.data.objects.new('Key', sun_data)
    sun_obj.rotation_euler = (math.radians(38), 0, math.radians(32))
    scene.collection.objects.link(sun_obj)
    sky_data = bpy.data.lights.new('Sky', 'SUN')
    sky_data.energy = 0.75
    sky_obj = bpy.data.objects.new('SkyFill', sky_data)
    sky_obj.rotation_euler = (math.radians(120), 0, math.radians(210))
    scene.collection.objects.link(sky_obj)
    cam_data = bpy.data.cameras.new('Cam')
    cam_data.lens = 55
    cam = bpy.data.objects.new('Cam', cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam
    scene.render.resolution_x = 1100
    scene.render.resolution_y = 800
    scene.world = bpy.data.worlds.new('World')
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes['Background']
    bg.inputs[0].default_value = (0.72, 0.80, 0.92, 1.0)
    bg.inputs[1].default_value = 0.35

    def place(loc, target):
        cam.location = loc
        d = target - loc
        cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

    def shot(fname):
        import os
        os.makedirs(os.path.dirname(fname), exist_ok=True)
        scene.render.filepath = fname
        bpy.ops.render.render(write_still=True)
    return cam, place, shot

def ground_plane(scene):
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0))
    g = bpy.context.active_object
    g.name = 'Ground'
    g.data.materials.append(make_pbr('GroundMat', '#7d8b60', 0.95))
    return g

def add_uv_sphere(name, loc, r, seg, ring):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring,
                                         radius=r, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.data.name = name + 'Mesh'
    smooth(o)
    return o
