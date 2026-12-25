# export_splats.py — iteration 15: bake the horse into a Gaussian-splat
# point cloud for Gaussian-Splat-Lite (ProceduralSplats input).
#
# Method: per-mesh surface sampling. Each rendered mesh (the same objects
# the GLB exports) is triangulated via bmesh; for every triangle we place
# splats on a jittered lattice whose density is set by triangle area
# (target spacing from SPLAT_SPACING). Each splat is an ANISOTROPIC
# gaussian: two long axes spanning the tangent plane (~2.4x spacing) and
# one short axis along the normal (~0.9x spacing), so the cloud reads as
# a surface at distance. Orientation quaternions are built from the local
# frame (normal = Z axis). Color = mesh base color, perturbed slightly.
# Output: models/horse-splats.bin (float32 packet) + models/horse-splats.json
# (region index per splat + header), read by js/splat-horse.js.
import bpy, bmesh, json, math, struct, os, sys
import numpy as np
from mathutils import Vector, Quaternion, Matrix

TARGET_SPACING = 0.016          # target splat spacing in metres
BODY_SCALE_MAX = 2.6            # long-axis scale (x spacing)
NORM_SCALE     = 0.95           # short-axis scale
JITTER         = 0.38           # lattice jitter fraction
SEED           = 292937

# mesh-name prefix -> region key (mirrors js/horse.js REGION_MESHES)
def region_of(name):
    table = [
        ('head',     ['Head', 'Eye_', 'Iris_', 'Lids_', 'Ear_', 'Forelock']),
        ('neck',     ['Neck', 'Mane']),
        ('torso',    ['Body']),
        ('forelegs', ['Leg_FL', 'Leg_FR']),
        ('shoulder', ['Leg_FL', 'Leg_FR']),
        ('hindlegs', ['Leg_HL', 'Leg_HR']),
        ('hooves',   ['Hoof_']),
        ('mane',     ['Mane']),
        ('tail',     ['Tail']),
    ]
    for region, prefixes in table:
        for p in prefixes:
            if name.startswith(p):
                return region
    return 'torso'

def mesh_base_color(ob):
    """Base color from the first material's principled BSDF, if any."""
    col = None
    for slot in ob.material_slots:
        if slot.material and slot.material.use_nodes:
            for n in slot.material.node_tree.nodes:
                if n.type == 'BSDF_PRINCIPLED':
                    c = n.inputs['Base Color'].default_value
                    col = Vector((c[0], c[1], c[2]))
                    break
        if col:
            break
    return col or Vector((0.6, 0.45, 0.32))

def local_frame(nrm):
    """Build a rotation matrix whose +Z is the normal (GSL splat Z is the
    short axis). nrm must be normalized."""
    helper = Vector((0, 0, 1)) if abs(nrm.z) < 0.9 else Vector((1, 0, 0))
    tx = nrm.cross(helper).normalized()
    ty = nrm.cross(tx)
    return Matrix((tx, ty, nrm)).transposed().to_4x4()

def sample_mesh(ob, spacing, rng, fh):
    """Write splats for one mesh straight to the packet file; return count."""
    me = ob.to_mesh()
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    base = mesh_base_color(ob)
    name = ob.name
    count = 0
    world = ob.matrix_world
    for face in bm.faces:
        nrm_l = face.normal
        nrm = (world.to_3x3() @ nrm_l).normalized()
        verts = [world @ v.co for v in face.verts]
        # tangent-space lattice via barycentric parametrization
        v0, v1, v2 = verts
        e1, e2 = v1 - v0, v2 - v0
        # plane vectors spanning the triangle
        t1 = e1.normalized()
        t2 = (nrm.cross(t1)).normalized()
        area = 0.5 * e1.cross(e2).length
        # lattice step solving density = 1/spacing^2 over the triangle
        target = max(1, int(round(area / (spacing * spacing))))
        # triangle has area; use uniform jittered barycentric sampling —
        # deterministic via rng — as the lattice (Poisson-like coverage
        # without exact hex packing)
        for _ in range(target):
            r1, r2 = rng.random(), rng.random()
            su = math.sqrt(r1)
            bary = (1 - su, su * (1 - r2), su * r2)
            c = v0 * bary[0] + v1 * bary[1] + v2 * bary[2]
            # jitter outward along the tangent plane only (stay on surface)
            jit = (t1 * (rng.random() - 0.5) + t2 * (rng.random() - 0.5)) * spacing * JITTER
            c += jit
            # scale: long axes span spacing, short axis hugs the surface
            s_long = spacing * BODY_SCALE_MAX * (0.85 + 0.3 * rng.random())
            s_norm = spacing * NORM_SCALE
            scale = (s_long, s_long, s_norm)
            q = local_frame(nrm).to_quaternion()
            # color: base ± 5% luminance jitter for organic variation
            k = 1.0 + (rng.random() - 0.5) * 0.10
            col = (min(1, base.x * k), min(1, base.y * k), min(1, base.z * k))
            fh.write(struct.pack('<13f',
                                 c.x, c.y, c.z,
                                 q.x, q.y, q.z, q.w,
                                 scale[0], scale[1], scale[2],
                                 col[0], col[1], col[2]))
            count += 1
    bm.free()
    ob.to_mesh_clear()
    return count

region_keys_pre = ['forelegs', 'head', 'hindlegs', 'hooves', 'mane',
                   'neck', 'shoulder', 'tail', 'torso']

def run():
    bpy.ops.wm.open_mainfile(
        filepath='/home/z/my-project/horse-project/blender/horse.blend')
    sce = bpy.context.scene
    # render the same modified-surface state the GLB exports (apply all
    # modifiers, mirrors, armature is at rest — splats are static)
    # whitelist exactly the horse's anatomy meshes (region table keys);
    # excludes Ground, camera rigs, IK empties, etc.
    prefixes = ['Head', 'Eye_', 'Iris_', 'Lids_', 'Ear_', 'Forelock',
                'Neck', 'Mane', 'Body', 'Leg_FL', 'Leg_FR',
                'Leg_HL', 'Leg_HR', 'Hoof_', 'Tail']
    objects = [ob for ob in sce.objects
               if ob.type == 'MESH'
               and any(ob.name.startswith(p) for p in prefixes)]
    rng = np.random.default_rng(SEED)
    per_mesh = {}
    region_idx = []
    outdir = '/home/z/my-project/horse-project/models'
    os.makedirs(outdir, exist_ok=True)
    bin_path = f'{outdir}/horse-splats.bin'
    n = 0
    with open(bin_path, 'wb') as fh:
        for ob in objects:
            cnt = sample_mesh(ob, TARGET_SPACING, rng, fh)
            per_mesh[ob.name] = cnt
            r = region_of(ob.name)
            ri = region_keys_pre.index(r) if r in region_keys_pre else 0
            region_idx.extend([ri] * cnt)
            n += cnt
    region_keys = region_keys_pre
    meta = {
        'format': 'gsl-procedural/1',
        'count': n,
        'packetFloats': 13,
        'layout': ['cx', 'cy', 'cz', 'qx', 'qy', 'qz', 'qw',
                   'sx', 'sy', 'sz', 'r', 'g', 'b'],
        'quaternionOrder': 'xyzw',
        'opacity': 1.0,
        'regionKeys': region_keys,
        'regionOfSplat': region_idx,
        'perMeshCounts': per_mesh,
        'spacing': TARGET_SPACING,
    }
    with open(f'{outdir}/horse-splats.json', 'w') as fh:
        json.dump(meta, fh)
    kb = os.path.getsize(bin_path) / 1024
    print(f'SPLAT_BAKE_DONE count={n} bin={kb:.0f}KB meshes={len(objects)}')
    counts = {k: 0 for k in region_keys}
    for ri in region_idx:
        counts[region_keys[ri]] += 1
    print(f'regions={counts}')

if __name__ == '__main__':
    run()
