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

Use the same portable Blender build and `python experiments/optical/render.py $blender --film --resume`. The Blender script uses no file textures. Remove the resume flag after a change of lighting or geometry. The optional film produces 45 physical frames. Frame 44 has the same angle as the high resolution still. The glint and infrared files isolate contributions from the studio and internal filament.

The separate closing exposure uses the same glass from the other side. Its original PNG lives in `cook/checkpoints/local/final-studio/return.png`. The exact studio flags for this separate take were not retained. Keep the committed `public/glass/return-*.webp` exports when rebuilding from a clean checkout.

The production command `node experiments/optical/export.mjs lights arches` writes the browser plates. For the close-up with its original PNG available, add `return`. The optional `scenes` target requires the local, original [apartment illustration](../../assets/illustration.md) at `cook/checkpoints/local/after-hours.png`. The static website builds without Blender or any private source file. Rerun the [contact sheet](../../docs/optical/studies/light.webp) with `node experiments/optical/lighting.mjs $blender`.

The extra phone [shortcut proof](../../docs/optical/studies/direction-g-390.webp) uses `node experiments/optical/directions.mjs a,onest,main-test,g,amp`. The source is the same wave as the final master at 890 px, 12 samples and signal 1.25, named main-test inside `cook/checkpoints/local/studio`.
