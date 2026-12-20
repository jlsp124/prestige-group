# Rendering the direction studies

Run in the repository root. All studies use original geometry, the preserved shield and local files. No exports or raw research are needed for the normal site build.

## Typography

With Node 24, the lockfile packages and Chrome available, run `node experiments/optical/type.mjs`. This uses data URLs for a browser-only proof. A single unmodified Latin WOFF2 variable per trial is sufficient. Place the face named `{id}-latin-wght-normal.woff2` inside `references/captures/faces/{id}/files/` and the package's metadata.json and LICENSE in the containing family folder.

Each source is the matching [Fontsource variable](https://fontsource.org/docs/getting-started/install) package. The IDs are at the top of type.mjs. Pin version 5.3.1 for all except Onest and Manrope at 5.3.2. Use `npm view @fontsource-variable/ID@VERSION license dependencies scripts dist.integrity`, verify OFL-1.1 and no scripts or dependencies, then `npm pack --ignore-scripts --pack-destination references/captures/faces @fontsource-variable/ID@VERSION`. Check the tarball SHA-512 against the base64 registry integrity and extract only the three files. See the [OFL](https://openfontlicense.org/open-font-license-official-text/) for redistribution. The screenshots are specimens. They embed no font programs.

## Studio

Use the Windows portable Blender 4.5.9 LTS distribution verified against the published SHA-256. It is only a build-time tool. From a stock startup with script autorun disabled, try the following local command.

```powershell
$blender = (Resolve-Path 'cook/checkpoints/local/blender-4.5.9-windows-x64/blender.exe').Path
& $blender -b --factory-startup --disable-autoexec --python-exit-code 1 --threads 10 --python experiments/optical/studio.py -- stack --light north --samples 8 --size 720 --label s1
```

The script creates its own scene. Set --save to inspect or adjust a local .blend. Trial renders go to `cook/checkpoints/local/studio`. A label selects the filename. The camera looks along Y. Roll, tilt and turn orient the entire object. Scale is the view width at the origin, dx and dz change the frame and lens changes perspective. Measurements in the model are relative studio units.

## Opening studies

Render these studio options, then use `node experiments/optical/directions.mjs` to capture A, B and C. The Pexels warehouse crop and original shield are already in the project. The [asset register](../../assets/production-manifest.md) carries the source information.

```
wave --light gallery-low --roll 115 --tilt 38 --lens 59 --scale 5.4 --dx -.46 --dz .26 --label entrance --size 1152 --samples 15 --rough .013 --fog .047 --signal 1.2 --bloom .13
signal --light gallery --roll 42 --tilt 60 --turn 15 --scale 4.3 --aspect 2.6 --dz .95 --label band --size 1440 --samples 14 --rough .018 --fog .05 --signal .6 --bloom .08
spire --light gallery-low --tilt 19 --roll 128 --scale 5.7 --lens 44 --label lens --size 1050 --samples 14 --signal .96 --rough .013 --fog .06 --bloom .16
```

Use `node experiments/optical/directions.mjs a,hanken-grotesk,entrance,d,long a,onest,entrance,e,amp a,instrument-sans,lens,f,short` for the refinement tests.

## Final exposures and thumbnails

`node experiments/optical/service-sizes.mjs` builds the on-demand camera window and service thumbnails from the registered WebP pictures. Keep the landscape fallback for wide windows. The maximum height of the phone picture determines which thumbnail to download. See [dimensions and credits](../../assets/production-manifest.md#responsive-copies).

Use the same portable Blender build and `python experiments/optical/render.py $blender --film --resume`. The Blender script uses no file textures. Remove the resume flag after a change of lighting or geometry. The optional film produces 45 physical frames. Frame 44 has the same angle as the high resolution still. The glint and infrared files isolate contributions from the studio and internal filament.

The closing image views the same four pieces of glass from the other side. Rebuild that exposure with `python experiments/optical/render.py $blender --only-turn`. The script writes `turn.png` and a scene file at 2400 × 1538 px. The former crop remains available from revision one, commit `18317dd`.

The production command `node experiments/optical/export.mjs lights arches return` writes the browser plates. After changing either view rebuild the sharing artwork with `node experiments/optical/share.mjs`. The optional `scenes` target requires the local, original [apartment illustration](../../assets/illustration.md) at `cook/checkpoints/local/after-hours.png`. The static website builds without Blender or any private source file. Rerun the [contact sheet](../../docs/optical/studies/light.webp) with `node experiments/optical/lighting.mjs $blender`.

The extra phone [shortcut proof](../../docs/optical/studies/direction-g-390.webp) uses `node experiments/optical/directions.mjs a,onest,main-test,g,amp`. The source is the same wave as the final master at 890 px, 12 samples and signal 1.25, named main-test inside `cook/checkpoints/local/studio`.

## Elevator call button

The [intercom study](intercom.py) has its own original turned bezel, microphone and speaker grille, receiver silhouette, steel brushing, surface relief and softboxes. No product or client material went into the model. The still and the first film frame use the same camera. The lens turns from the original oblique angle to a centred view as the aperture narrows. Run the following commands after setting `$blender` as above.

```powershell
& $blender -b --factory-startup --disable-autoexec --python-exit-code 1 --threads 7 --python experiments/optical/intercom.py -- --label turn-still --size 1584 --samples 43 --save --aspect .95652 --azimuth -29 --tip 43 --roll 21 --shift .111 --slide .063 --scale 1.75 --aperture .34 --turn
& $blender -b --factory-startup --disable-autoexec --python-exit-code 1 --threads 7 --python experiments/optical/intercom.py -- --label turn --frames 47 --size 792 --samples 14 --aspect .95652 --azimuth -29 --tip 43 --roll 21 --shift .111 --slide .063 --scale 1.75 --aperture .34 --turn
node experiments/optical/export.mjs intercom
& $env:FFMPEG -y -v error -framerate 30 -i cook/checkpoints/local/intercom/turn-%03d.png -an -c:v libx264 -g 3 -bf 0 -crf 25 -preset slow -pix_fmt yuv420p -movflags +faststart public/optics/intercom.mp4
```

The intermediate scene and PNG remain in the ignored `cook/checkpoints/local/intercom` folder. An illustration caption is part of the visible guide. Do not identify the model as a brand or as a piece of installed equipment.

## Digital identity

The first studies use the [flat client review symbol](../infrared/retired/review-mark.svg). Recreate the two lighting states of the subsequent [web proposal](../../assets/identity/optical/README.md) in the same Blender environment, then export both and the sharing images.

```powershell
& $blender -b --factory-startup --disable-autoexec --python-exit-code 1 --threads 8 --python experiments/optical/identity.py -- round --large --standard --matte .02 --radius 1.54 --depth 1.39 --exposure -.5 --studio 19 --trim 1.12 --tilt -14 --turn 36 --roll -11 --label face --samples 44 --size 1260 --save
& $blender -b --factory-startup --disable-autoexec --python-exit-code 1 --threads 8 --python experiments/optical/identity.py -- round --large --standard --matte .02 --radius 1.54 --depth 1.39 --exposure -.5 --studio 20 --label second --samples 55 --size 630
& $blender -b --factory-startup --disable-autoexec --python-exit-code 1 --threads 8 --python experiments/optical/identity.py -- round --large --standard --matte .02 --radius 1.54 --depth 1.39 --exposure -.5 --studio 19 --label master --samples 72 --size 1260 --save
& $blender -b --factory-startup --disable-autoexec --python-exit-code 1 --threads 8 --python experiments/optical/identity.py -- round --large --standard --matte .02 --radius 1.54 --depth 1.39 --exposure -.5 --studio 19 --trim 1.12 --label turn --samples 15 --size 672 --frames 41
node experiments/optical/export.mjs identity
node --experimental-strip-types experiments/optical/share.mjs
node experiments/optical/encode-shield.mjs stills turn
```

The script builds geometry from the same three contours as the fallback. Variants point and dot, studios 1 through 20, and glass, porcelain and metal materials compare construction and reflection. The current digital mark uses the last pair. Set `$env:FFMPEG` to the local encoder for the moving view, which uses 41 frames with matched contours and lighting. Remove or archive earlier local turn frames if changing its geometry before a rerender. No imported model or texture.

## Shop cutaway

The questions in the security division each bring one element into focus. All four lighting states use the same camera, stockroom and front door. Rebuild in Blender from the repository root.

```powershell
foreach ($item in @('cable','camera','door','base')) {
  & $blender -b --factory-startup --disable-autoexec --python-exit-code 1 --threads 8 --python experiments/optical/plan.py -- $item --label "$item-final" --size 1600 --samples 64 --save
}
node experiments/optical/export.mjs plan
```

The files in `public/plan/` are opaque 750 × 630 and 1400 × 1176 WebP. The shadow fades onto the same warm paper as the text. The neutral fourth view handles a collapsed question set and older selector engines.

## Engraved streets

The [National Road Network](https://open.canada.ca/data/en/dataset/3d282116-e556-400c-9306-ca1a3cada77f) supplies public road geometry. Download the four English GeoPackage archives to the ignored `references/captures/encore/streets/` directory, named `bc.zip`, `sk.zip`, `ab.zip` and `on.zip`. Check these versions against the [asset register](../../assets/production-manifest.md#street-engravings). Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada/).

`routing.py` reads the English road segment table using SQLite in read-only mode. It selects matching left and right place names, projects the coordinates to a local plane, crops the paths and sorts them by road class. The Lloydminster illustration includes parts of Alberta and Saskatchewan. The Ontario one includes both Cobourg and Port Hope. The dark support under each lens carries the projected image. Its red lines follow arterial roads, freeways and highways. Neither the orientation nor the extent is suitable for navigation.

Each row of [streets.json](streets.json) gives the studio setup, camera elevation, roll, engraving rotation and material gain. The camera and light angles vary to preserve different street patterns. English inputs, renders, Blender masters and source textures stay outside the build and version control.

```powershell
python experiments/optical/routing.py
node experiments/optical/roadplate.mjs
$editions = Get-Content -Raw experiments/optical/streets.json | ConvertFrom-Json
foreach ($entry in $editions.PSObject.Properties) {
  $city = $entry.Name
  $studio, $angle, $roll, $engraving, $gain = $entry.Value
  & $blender -b --factory-startup --disable-autoexec --python-exit-code 1 --threads 5 --python experiments/optical/street.py -- $city --studio $studio --angle $angle --roll $roll --map-angle $engraving --gain $gain --size 1580 --samples 32 --label "$city-final" --save
  if ($LASTEXITCODE) { throw "Render failed for $city" }
}
node experiments/optical/engrave.mjs
```

The 180 px image sits inside a phone link. The 480 px image is decoded on demand for the desktop directory. Each city heading chooses a 480, 800 or 1480 px plate for its own width. Search and links work without the image.

## Day and night

The [entrance scene](entrance.py) builds a porch in metres with folded cartons, planted grass, concrete panels, cedar, brushed metal, glass, two lighting rigs and a shared camera. The deterministic seed fixes every blade, label, tile and shadow caster across exposures. Four camera studies are available with `--view 0` through `--view 3`. The first keeps the two parcels separated on both sides of the slider. AgX, Cycles and the 1920 × 1200 frame are shared. [Six delivered images](exposures.mjs) preserve the exact crop.

```powershell
& $blender -b --factory-startup --disable-autoexec --python-exit-code 1 --threads 6 --python experiments/optical/entrance.py -- day --size 1920 --samples 56 --label day-final --save
& $blender -b --factory-startup --disable-autoexec --python-exit-code 1 --threads 6 --python experiments/optical/entrance.py -- night --size 1920 --samples 64 --label night-final --save
node experiments/optical/exposures.mjs
```

## Access cards

The original [badge geometry](badge.py) has a real slot and a reflective clear surface over a set of metal curves. The first study had a hot spot where the lettering would go. The final setup varies the light rig across three plates and uses 36 lines to preserve separation when reduced. Each plate is transparent. Labels stay in the browser. The [export](badges.mjs) produces 240 and 520 px WebP at 5∶8.

```powershell
foreach ($surface in @('staff','tenant','contractor')) {
  & $blender -b --factory-startup --disable-autoexec --python-exit-code 1 --threads 6 --python experiments/optical/badge.py -- $surface --size 740 --samples 44 --label "$surface-final" --save
}
node experiments/optical/badges.mjs
```

## Water

The [surface](water.py) is a radial mesh around a moving cavity, rebound and two travelling wave packets. The residual wave of the previous impact meets the next one. A 1.333 refractive index and strips of light put motion into the reflection. The 53-frame study begins and ends at the same phase. It is an illustration, with no claim of fluid simulation. The plate is decorative. Every fact about the detectors is in the text.

Use Blender 4.5, Cycles, Sharp from this checkout and a local FFmpeg with libx264. Set `$env:FFMPEG` to the path to FFmpeg for the video pass.

```powershell
& $blender -b --factory-startup --disable-autoexec --python-exit-code 1 --threads 8 --python experiments/optical/water.py -- poster --size 1620 --samples 45 --save
& $blender -b --factory-startup --disable-autoexec --python-exit-code 1 --threads 8 --python experiments/optical/water.py -- drop --size 960 --samples 17 --frames 53 --from-t .41 --to-t 1.076
node experiments/optical/encode-water.mjs
```

## The call list

Each [disc](relief.py) is a circular black body, an inlaid red arc, metal bezel and a flat extruded symbol under a transparent convex lens. The glossier surface has a little more curvature and an additional light source. The relief determines which role it belongs to and the row states the priority in text.

```powershell
foreach ($symbol in @('key','wrench')) {
  & $blender -b --factory-startup --disable-autoexec --python-exit-code 1 --threads 7 --python experiments/optical/relief.py -- $symbol --size 576 --samples 58 --save
  & $blender -b --factory-startup --disable-autoexec --python-exit-code 1 --threads 7 --python experiments/optical/relief.py -- $symbol --reflection --label "$symbol-lit" --size 576 --samples 58 --save
}
node experiments/optical/dials.mjs
```

## A key for the error page

Start the local Astro development server. Run `node experiments/optical/fob.mjs http://127.0.0.1:4334/` if development is on 4334, or pass its loopback address. This command renders the two resting views with WebGL2 in isolated Chromium at 1320 square and exports transparent 880 px stills. It requires a dev server to import [the drawing code](../../src/scripts/fob-render.ts). The scene is a pierced centre body, two rolled faces, a red seam, polished edges and interlocking rings. Positions and normals are generated once. Altering the viewing angle changes the reflections. At rest the site displays only the still.

### Worksheet

Run from the project root with Blender on PATH and the ignored output directory available.

```sh
blender --background --factory-startup --disable-autoexec --python-exit-code 1 --threads 8 --python experiments/optical/studio.py -- vault --light atelier --roll -31 --tilt 36 --turn 2 --lens 56 --scale 5.45 --dx -0.18 --dz 0 --dof .65 --focus -.68 --rough .018 --fog .067 --signal 1.19 --bloom .12 --coat --aspect 1.15 --out cook/checkpoints/local/print --label formfinal --size 1520 --samples 38 --save
node -e "const sharp=require('sharp'); for(const n of [740,1520]) sharp('cook/checkpoints/local/print/formfinal.png').resize(n).webp({quality:80, effort:6}).toFile('public/glass/worksheet-'+n+'.webp')"
```

### Footer

After the identity, water and worksheet exports, run `node experiments/optical/signature.mjs`. [Two sizes of the five slices and the large shields](signature.mjs) use the original light studies and the 19 and 20 master exposures. Letterforms are live site type. The motion layer paints only while the signature is exposed or in focus, with a soft light backing between the image and the type.

### Menu

The selected studio A2 study is an earlier 580 px square local render. To recrop in the original workspace run the following from the project root. The crop is tracked. Intermediate lighting studies remain local.

```sh
node -e "require('sharp')('cook/checkpoints/local/studio/a2.png').extract({left:0,top:15,width:425,height:189}).webp({quality:88,effort:6,smartSubsample:true}).toFile('public/glass/menu-arc.webp')"
```
