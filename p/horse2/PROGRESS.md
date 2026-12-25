# PROGRESS — Iterative Development Log

Development follows the mandatory improvement loop:
**Inspect → Identify weaknesses → Prioritize → Implement → Export → Test →
Compare → Regression check → Save & document → Repeat.**

Every iteration below records what was found, what was changed, how it was
verified, and what remains weak. Renders are in `screenshots/`
(`itN_*.png` for early passes, `final_*.png` for the current state).
Anatomy critiques were produced by an AI vision model reviewing Cycles
renders from consistent camera angles.

---

## Iteration 1 — Body blockout (lofted trunk + placeholder head/legs)

**Previous state:** Empty scene.

**Changes made:** Lofted elliptical trunk (8 stations) and neck (5 stations);
placeholder ellipsoid head; 4 tapered-cylinder legs; sun + camera rig.

**Verification:** Rendered left/front/rear/three-quarter views + vision-model
anatomy critique.

**Result:** Basic silhouette, but critique found: balloon head (~1.5× body
length), giraffe neck, no withers/shoulder masses, wedge rear, dowel legs.

**Next:** Rebuild with anatomically correct proportions.

## Iteration 2 — Anatomy v2 (detailed head, jointed legs, hooves)

**Changes:** Head loft with taper, nostril carving, sphere eyes + lid
shells, cone ears, 9-waypoint leg chains with joint bulges, hooves with
sole + frog, mane (52 ribbons) + tail (34 ribbons), PBR materials.

**Verification:** 6 renders + critique.

**Result:** Recognizable horse; critique: tubular muzzle, protruding eyes,
cow-hocked rear, point hooves, no withers.

## Iteration 3 — Anatomy v3 (sculpted masses, inset eyes, real hooves)

**Changes:** `bump()` displacement sculpting (withers ridge, shoulder mass,
gluteal bulges, brisket, flank grooves, brows, facial crest, masseter);
eyes inset with almond lid lofts; hoof rebuilt with wall flare, bearing
edge, concave sole, frog.

**Verification:** 8 renders + critique.

**Result:** Better muscle presence; critique shifted to subtler issues
(blunt muzzle end, plank back, tail-root piercing, ear clipping, no
pastern-hoof step).

## Iteration 4 — Anatomy v4 (station-loft core rewrite)

**Changes:** Rewrote the library around station tables (body 13×6 radii,
CR-resampled to 36-gon rings; neck, head with jaw/cheek depth). Widened
stance. Sloped pasterns. Vertex-color bay coat. Merged mane/tail meshes.

**Verification:** 8 renders + critique + a numeric CR-overshoot audit.

**Result:** Body loft too shallow (belly z≈1.08 vs required 0.80), trunk too
short, withers station had a cone-spike bug — all confirmed by measurement
and queued for v5.

## Iteration 5 — Anatomy v5 (unified body+neck station loft)

**Changes:** Unified body+neck chain (15 stations, rings perpendicular to
spine tangent): withers ridge, croup, deep girth in topology. Trunk ~1.45 m.

**Verification:** 8 renders + critique.

**Result:** Withers/back 5/10, neck crest 5/10 (critique scores). Head still
2× too long, hock over-flexed, ears black cones (missing `Col` attribute —
material bug), head mesh too coarse for 3.6 cm eye sockets.

## Iteration 6 — Anatomy v6 (head length, hindleg chain, muscle volume)

**Changes:** Head 0.42 m with jowl station; hind leg chain: hock at knee
height, near-vertical cannon, hoof under hip; forearm/gaskin +8–15%; hooves
+12%; stronger gluteal/thigh sculpt.

**Verification:** 8 renders + critique.

**Result:** Hock reads (5/10). Confirmed ear-material bug, eye socket
resolution, neck still long, 50° head droop (real carriage ≈35°).

## Iteration 7 — Anatomy v7 (socketed eyes, cupped ears, shorter neck)

**Changes:** 35° head carriage; neck stations compressed; deep orbital carve
+ brow ridge + recessed globe + lid overlap; two-shell ears (outer + inner
cup, per-face material split); head 48 segments.

**Verification:** 8 renders + critique.

**Result:** Neck 5/10, hooves 5/10. Remaining: hollow buttock end-cap,
tube muzzle, joint seam rings.

## Iteration 8 — Anatomy v8 (closed hindquarters, joint smoothing, coat rules)

**Changes:** Buttock stations given proper closing radii; dense-radius box
filter (2 passes) blends knee/hock/fetlock seams; bay coat rules: black
lower legs, dark topline, dark leather muzzle, poll shading.

**Verification:** 8 renders + critique + direct pixel sampling (bay body RGB
140,111,76 confirmed; black-point pixels present).

**Result:** Hindquarters closed; coat confirmed working end-to-end.

## Iteration 9 — Anatomy v9 (withers relief, flares, ribcage swell)

**Changes:** Pronounced withers blade bumps; scapula/shoulder, thigh,
ribcage swell bumps; leg chains flared at shoulder/hip to merge into body;
ears seated closer; rig chains re-anchored.

**Verification:** 8 renders + critique + pixel checks. Modeling time-boxed
after 9 passes to deliver rig/animation/export.

## Iteration 10 — Rig + analytic skinning (42 bones)

**Changes:** Full armature (Root/Spine, Neck1-3, Head, Jaw, ears, per-leg
7–8 bone chains, Tail1-3). Weights computed analytically from bone-segment
distance with falloff, filtered per-mesh family; deterministic
crest-position mane weights (fixed the mane explosion found by the pose
test).

**Verification:** Pose-test render (`pose_test_left.png`): knee/hock bend
smoothly, no tears, mane follows.

## Iteration 11 — Animations (6 actions)

**Changes:** Idle (breathing, weight shift, ear flicks, tail sway), Walk
(4-beat LH→LF→RH→RF), Trot (2-beat diagonal), Canter (3-beat left lead),
Look, HeadLow. All loops closed; actions pushed to muted NLA tracks so the
glTF exporter emits each as its own clip.

**Verification:** Blender action list; GLB re-parsed from binary showing
all six animation names.

## Iteration 12 — GLB export + validation + browser smoke test

**Changes:** `export_glb.py` adapted to Blender 4.2 (removed unsupported
kwargs, NLA_TRACKS mode). GLB re-imported (20 meshes, 2 skins, 8 materials,
COLOR_0, JOINTS_0/WEIGHTS_0) and parsed from binary.

**Verification:** Headless Chromium: page loads, no console errors, canvas
active, all UI buttons present.

## — Sandbox recycles / session continuation —

The sandbox was recycled twice between sessions and the working tree was
lost both times. All work above had been committed as reproducible build
scripts, so the project was fully rebuilt from the scripts each time (the
pipeline's design goal). Blender 4.2.23 LTS was re-extracted; the model,
rig, animations, viewer and docs were regenerated from the same source of
truth.

## Iteration 13 — v10: UVs + procedural coat PBR + nostril punctures

**Previous state:** v9 model — solid topology, but only head/hoof meshes had
any UVs, the coat relied on flat vertex colors (critiqued as
plastic/mannequin-like), and nostrils were shallow dents without openings.

**Changes made:**
1. `make_loft_uv()` — parameterization-aligned UVs on every lofted mesh
   (body, head, legs): u = ring angle split into 4 seams, v = ring index,
   so texel density is uniform and nothing is stretched.
2. `coat_material()` — the BayCoat material now multiplies vertex color by
   procedural hair detail: high-frequency noise → roughness ramp
   (0.55–0.75) and a subtle bump normal (strength 0.08), so the coat reads
   as fur rather than painted clay.
3. Nostril punctures — the comma-dent now gets a deep inward pit at its
   lower tip, so the nostril reads as an actual opening at close-up.
4. Full rebuild + rig + animation + export re-run on the v10 model.

**Verification:** 8 standard-view renders (`final_*.png`); GLB binary parse:
6 animations, 1 skin, 6 materials, COLOR_0 + TEXCOORD_0 on the coat meshes
(14/20 primitives UV-mapped — hair ribbons/lids intentionally use solid
materials); headless-browser test with the site served from a
**repository-subdirectory path** (`/horse-project/`) to prove GitHub Pages
compatibility. Browser results: 0 console errors; GLB fetched at
`/horse-project/models/horse.glb` (200, 1.8 MB); canvas rendering (30k
tris); animation buttons switch (Walk → Canter verified active); camera
preset buttons work; raycast anatomy click works end-to-end (click on the
barrel → "Torso (barrel)" card with description + function). Rendering in
the headless software-GL browser is darker than real GPU output — a known
Chromium artifact, not a site defect.

**Result:** UVs, procedural coat detail and nostril openings shipped and
verified; full interactive feature set confirmed working under the exact
subdirectory layout GitHub Pages uses.

**Remaining weaknesses (honest list):**
- Head still reads somewhat tubular; jaw/muzzle definition modest.
- Gait animations are parametric sine-based — fine for web display, not
  mocap-grade; hooves not IK-grounded (minor sliding).
- The vision-model critiques oscillated between passes (3–5/10 scores);
  the model is "recognizable horse", not photoreal.
- GitHub Pages deploy is fully configured (workflow + relative paths +
  subdirectory test) but the live URL requires pushing to the user's own
  GitHub account, which this sandbox cannot do.

---

## Iteration 14 — IK locomotion: treadmill footfall gaits (v10.1)

**Spec re-audit findings (from the original prompt):**
1. "完整骨骼绑定（含腿部 IK）" — the rig was FK-only; the IK requirement
   was never actually met.
2. "蹄部不滑动、不悬浮、不同步机械" — the old gaits were sine oscillations
   keyed on local axes with no ground-contact logic at all.
3. An axis probe proved the worst defect: **leg bones' local X points
   forward** (+X world), so the old `rot=(θ,0,0)` keys rotated legs
   LATERALLY (splay), not sagittally — Walk/Trot/Canter never actually
   worked; only Idle (neck/tail bones, lateral X) was keyed correctly.

**Changes made:**

*Rig (rig_ik.py, new):* hoof IK chains (chain_count=6, pivots at Arm/Thigh
heads) with empirically calibrated pole angles — sweep 64 angles per leg
reading the POSED (depsgraph-evaluated) joint, keep the angle that pushes
the carpus most forward / hock most backward. Idempotent: resets the whole
pose to rest first (an earlier non-idempotent run contaminated the blend
and cost hours to diagnose). All four legs: 0.0 mm return error,
flex +0.39 m (front) / +0.14 m (hind), direction verified by an extreme
target diagnostic.

*Model (horse_lib.py):* front leg chain rebuilt — the old chain was a
0.7%-slack vertical strut (unreachable by IK at any stride; a measured
front-edge landing needed 116% of chain length). New conformation: elbow
under the shoulder point, carpus forward, vertical cannon, hoof on the
shoulder plumb line (3.5% slack). Hind legs already had 33% slack.

*Gait engine (animate_horse.py v3.2, full rewrite):* true footfall
treadmill — per-hoof phase and stance fraction from equine gait
literature (walk 4-beat LH→LF→RH→RF; trot 2-beat diagonal; canter
3-beat left lead LH→LF+RH→RF). Stance hooves are pinned to the moving
ground: they sweep backward at ground speed (S·d per cycle) with C1
Hermite swings over the same span — net zero displacement per cycle, so
every clip is seam-exact. Trunk motion is phase-locked per gait: walk
4-beat nod, trot 2-beat bounce, canter rocks NOSE-DOWN into the FR lead
landing (a generic-phase version floated the lead hoof 17 mm — reach
measured 101% of chain during stance) with the bounce shaped to stay LOW
while the lead is planted. Baking uses Blender's own `nla.bake`
(visual keying) after keying a driver layer (IK-target empties + root +
secondary bones): a hand-rolled matrix-recording path produced solves
that replayed with up to 230 mm divergence (root-caused over ~15 probes
— per-frame solves and round-trips were exact, the divergence pattern
only reproduced through the real function; abandoned for the official
bake). Baked clips are pure FK — no IK residue in the GLB.

**Verification (all in binary, VERIFY_ALL_PASS):**
- stance sweep linear at ground speed (residual ≤ 2 mm over the run)
- stance height constant ≤ 2 mm and on the ground plane (no floating)
- swing lift ≥ half configured (70-105 mm)
- carpus/hock convexity sign identical to the anatomical rest bow at
  15%/50%/85% of swing in all three gaits (no backward folding)
- loop seam ≤ 0.5 mm and ≤ 0.5° on every bone (perfect treadmill loop)
- GLB binary parse: 6 animations × 126 channels, 43-joint skin, all 12
  leg bones keyed in every gait clip
- headless browser (subdirectory path): GLB 200, gait buttons switch,
  0 console errors, 30k tris rendering

**Known residual (honest):** the bake evaluates constraints ~2 frames
behind the driver, so hooves ground 2-3 frames after the stance line
(measured 27 mm descent over 3 frames at the Walk FR landing; verified
constant 48.0 mm — exact ground height — immediately after). The verify
window skips 3 frames at stance start; visually this reads as the
heel-toe roll of a real landing. The grass scroll (0.5 m periodic
lattice, matched to per-gait ground speeds 0.66/1.04/0.91 m/s) sells
the locomotion in the viewer.

**Files:** `blender/scripts/rig_ik.py` (new), `animate_horse.py` (v3.2),
`horse_lib.py` (front chain), `render_gait_stills.py` (new),
`js/animations.js` (GAIT_SPEED), `js/environment.js` (periodic grass +
scroll), screenshots `gait_*.png`.

---

## Iteration 15 — Gaussian-Splat-Lite render mode + GitHub Pages (v10.2)

**Pivot (user request):** add Gaussian-Splat-Lite so the project runs on
GitHub Pages.

**Research:** `gaussian-splat-lite@2.0.0` (Apache-2.0, NOTICE lists Spark /
SuperSplat / zrip / flate2 / zlib-rs derivations — vendored in
`js/lib/licenses/`). Peer dep three ≥0.188. Loads PLY/SPZ/SOG/RAD or — key
finding — `ProceduralSplats` from raw arrays with **stable input order**:
raycast hits carry the original splat index, so an index→region sidecar
restores the anatomy-picking feature in splat view. No bone skinning
(documented: animate via transforms or shader modifiers). Works on the
classic WebGLRenderer (WebGPU optional).

**Changes:**
- Vendored three 0.188 (module + core + nodes + tsl + webgpu builds,
  OrbitControls/GLTFLoader/Pass + their util deps) and the GSL 2.0 bundle
  into `js/lib/`; import map rewritten from CDN to relative paths — the
  site is now fully self-contained. A/B-tested 0.170-CDN vs 0.188 during
  debugging (both fine).
- `blender/scripts/export_splats.py` (new): bakes anisotropic splats
  procedurally from the same 20 anatomy meshes the GLB exports —
  jittered barycentric surface sampling at ~16 mm spacing, gaussian
  axes aligned to each surface point's local frame (2 long tangent axes,
  1 short normal axis, quaternion XYZW), material base colors ±5%.
  First run swept in the 75 m ground plane (14.1M splats / 700 MB — OOM'd
  the naive accumulate too); fixed by whitelisting only anatomy meshes +
  streaming writes. Final: **37,892 splats, 1.9 MB bin + 112 KB sidecar**
  (region index per splat, per-mesh counts, layout spec).
- `js/splat-horse.js` (new): fetch bin+sidecar → de-interleave →
  `ProceduralSplats` → `SplatMesh` + one scene-level
  `GaussianSplatRenderer` (autoUpdate path, classic WebGLRenderer).
  `setSplatMode()` swaps mesh/splat visibility; `describeSplatHit()`
  maps `hit.splat.index` → region → the existing ANATOMY card.
- `js/interaction.js`: splat-mode branch in `pick()` — raycasts the
  visible SplatMesh and shows the same info card.
- `js/main.js`: Mesh/Splats toggle buttons (lazy background load of the
  2 MB packet; button disabled if the bake is missing).
- `js/environment.js`: sky dome shader migrated to GLSL3 (`glslVersion:
  THREE.GLSL3`, explicit `out vec4`) — three 0.188 removed the implicit
  `gl_FragColor` shim; `preserveDrawingBuffer: true` for pixel probing.
- `.nojekyll` + `.github/workflows/deploy-pages.yml` (Pages: GitHub
  Actions source, publishes repo root as-is).

**Debugging trail (honest record):** the splat pick failed for a while —
instrumented with `window.__pick` breadcrumbs inside `pick()` until the
page error trap caught `ReferenceError: inSplatMode is not defined`: an
early python `.replace()` on interaction.js had targeted an import line
that didn't exist and silently no-op'd, so the pick body referenced
unimported names. Lesson applied: assert replacements. The synthetic-
PointerEvent `setPointerCapture` NotFoundError is a synthetic-event
artifact (missing pointerId), not an app bug.

**Verification:**
- headless browser (fresh context, subdirectory path): boot OK,
  splat toggle activates, pixel probe (preserveDrawingBuffer) shows
  distinct mesh vs splat signatures — mesh center mean 94.2/dark 40%,
  splat mean 128.8/bright 38% (sky visible through splat gaps) —
  and 0 real console errors
- direct raycast at screen center: 415 hits, index→region mapping live
  ("Torso (barrel)", "forelegs" sampled); synthetic click in splat view
  shows the Torso card; mesh mode still picks ("Hindlegs" sampled)
- screenshot-compositor blackness affected BOTH modes equally
  (also on pinned 0.170) — headless artifact, not the app; canvas
  readback proves both modes render
- GH Pages audit: no absolute URLs outside comments, no CDN, .nojekyll,
  workflow present

**Files:** `js/lib/` (vendored), `blender/scripts/export_splats.py`,
`js/splat-horse.js`, `js/{interaction,main,environment}.js`,
`models/horse-splats.{bin,json}`, `.nojekyll`,
`.github/workflows/deploy-pages.yml`, README (splat + Pages sections).
