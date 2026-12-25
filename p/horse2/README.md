# Equine — Interactive 3D Horse

A professionally modeled, anatomically studied 3D horse, built in Blender,
rigged and animated in Blender, exported as glTF, and presented as a
polished interactive viewer built with Three.js — deployable as a fully
static site on GitHub Pages.

![left view](screenshots/final_left.png)

## What is this?

- **Blender-first pipeline.** The horse is genuinely modeled in Blender via a
  repeatable Python construction library (`blender/scripts/horse_lib.py`)
  that lofts anatomically parameterized cross-sections along the spine,
  sculpts muscle masses, carves nostrils/mouth/eye sockets, builds eyes with
  lids, cupped two-shell ears, jointed legs, hooves with soles and frogs,
  and a mane/tail of individual hair ribbons. The coat is a vertex-colored
  bay with procedural hair-noise roughness/normal detail and
  parameterization-aligned UVs.
- **Skeletal rig + IK locomotion.** A full armature (spine, neck chain,
  head, jaw, ears, foreleg and hindleg chains, tail) with analytically
  computed skin weights, plus hoof IK chains with empirically calibrated
  pole vectors (carpus flexes forward, hock backward — verified
  numerically). Gaits are authored as true footfall patterns on a
  treadmill: stance hooves are pinned to the moving ground (sweeping
  back at ground speed, C1 Hermite swings), phase-locked trunk
  rocking/bounce per gait, and seamless loops (pose(N) == pose(1) within
  0.5 mm). Solved poses are baked to pure FK via Blender's `nla.bake`.
- **Six animation actions:** **Idle** (breathing, ear flicks, tail sway),
  **Walk** (four-beat, LH→LF→RH→RF), **Trot** (two-beat diagonal),
  **Canter** (three-beat, left lead, suspension), plus **Look** and
  **HeadLow**. The viewer scrolls its grass at each gait's ground speed
  (0.66 / 1.04 / 0.91 m/s) so planted hooves stay pinned to the ground.
- **Gaussian-splat render mode.** A second viewport mode draws the horse
  as ~38k anisotropic surface gaussians (baked procedurally from the same
  Blender anatomy surfaces — 1.9 MB packet) via
  [Gaussian-Splat-Lite](https://github.com/WilliamLiu-1997/Gaussian-Splat-Lite)
  on the classic WebGL renderer. Because the splat bake keeps a
  region-index sidecar in input order, clicking the splat horse still
  opens the same anatomical info cards as mesh view. Three.js 0.188 and
  the splat library are vendored into `js/lib/` (Apache-2.0 / MIT notices
  in `js/lib/licenses/`) — the site has **no CDN dependencies**.
- **Interactive web viewer.** Three.js with ACES filmic tone mapping,
  physically based lighting (key/fill/rim/hemisphere), soft shadows,
  procedural sky, instanced grass; OrbitControls with view presets; smooth
  crossfading animation controls with speed; raycast anatomical inspection —
  click any region (head, neck, torso, shoulder, legs, hooves, mane, tail)
  to see an anatomy card.

## Run it

### Local

Any static file server works (the site is 100% static):

```bash
cd horse-project
python3 -m http.server 8000
# open http://localhost:8000/
```

### GitHub Pages

1. Push this repository to GitHub.
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**
   (a workflow is included at `.github/workflows/deploy.yml`), or choose
   *Deploy from a branch* → `main` / root.
3. The site is served at `https://<username>.github.io/<repo-name>/` —
   all asset paths are relative, so the subdirectory needs no configuration.

## Project layout

```
horse-project/
├── index.html              # viewer page (importmap → three 0.170)
├── css/style.css           # responsive overlay UI
├── js/                     # ES modules: main, horse, animations, controls,
│                           # lighting, environment, interaction
├── models/horse.glb        # production export (skinned + 6 actions)
├── assets/icons/           # favicon
├── blender/
│   ├── horse.blend         # Blender source of truth
│   └── scripts/
│       ├── horse_lib.py         # anatomical construction library
│       ├── build_iteration13.py # build script (latest improvement pass)
│       ├── rig_horse.py         # armature + analytic skin weights
│       ├── animate_horse.py     # gait/pose actions
│       └── export_glb.py        # GLB export
├── screenshots/            # per-iteration comparison renders
├── PROGRESS.md             # the full iteration log
└── README.md
```

## Rebuild everything from source

```bash
# 1. model (8 standard comparison views are rendered automatically)
blender --background --python blender/scripts/build_iteration13.py

# 2. rig + skin (FK armature + analytic weights)
blender --background --python blender/scripts/rig_horse.py

# 3. hoof IK chains + calibrated pole vectors
blender --background --python blender/scripts/rig_ik.py

# 4. IK-driven footfall gaits, baked to FK (Idle/Walk/Trot/Canter/Look/HeadLow)
blender --background --python blender/scripts/animate_horse.py

# 5. export GLB
blender --background --python blender/scripts/export_glb.py

# 6. bake the Gaussian-splat packet (models/horse-splats.bin + .json)
blender --background --python blender/scripts/export_splats.py

# 4. export GLB
blender --background --python blender/scripts/export_glb.py
```

Any Blender ≥ 4.2 works; the scripts are plain `bpy` with no add-ons.

## Anatomy & gait references used

- Head length (poll→muzzle) ≈ 2/3 of the neck topline; body length ≈ 2.5–2.8
  head lengths; chest depth ≈ half the height at the withers.
- Walk: four-beat, footfall sequence LH → LF → RH → RF.
- Trot: two-beat diagonal pairs (LF+RH / RF+LH) with a suspension phase.
- Canter: three-beat (e.g. left lead: LH → LF+RH → RF) with suspension.
- Knee (carpus) bends forward only; hock (tarsus) bends backward only.

## Browser support

Requires WebGL (WebGL2 preferred). Graceful error screens cover unsupported
browsers and model-loading failures. Responsive layout works from phone
(portrait, collapsible panel) to desktop.


## GitHub Pages

The viewer is a fully static site — no build step, no backend. Deploy:

1. Push this directory to a repository's root (or `gh-pages` branch).
2. Repo **Settings → Pages → Build and deployment → Source: GitHub
   Actions** — the included workflow (`.github/workflows/deploy-pages.yml`)
   publishes on every push to `main`.
3. The site works at both `https://<user>.github.io/<repo>/` and a custom
   domain: every asset path is relative (no absolute URLs, no CDN), and
   `.nojekyll` keeps underscore-prefixed assets untouched.

Splat mode needs WebGL2 — every browser that runs the mesh view can run
it (Gaussian-Splat-Lite falls back automatically).
