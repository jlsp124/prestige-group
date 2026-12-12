# Rebuilding the camera

The public site ships static WebP files. Blender, the private review, downloaded models and the local scene are unnecessary to build or serve the site. This recipe regenerates the original generic turret, not an offer to sell a particular camera.

The model in [camera.py](camera.py) is built from radial profiles, a tilted ceiling saddle, seals, machined grooves, hex fasteners, individual diode wells, die and epoxy covers, layered refracting elements and metal baffles. The camera looks along their common axis. The housing has fine procedural surface relief. Separate area lights form the top and edge highlights, window reflections and red spill. Everything is defined in the script. The scene uses no external mesh, texture, font, HDRI or plug-in.

## Build the source and exports

Use Blender 4.5.17 LTS in background mode, Node 24 and the repository’s locked packages. Run these commands from the project root in PowerShell. Set the executable path if Blender is outside PATH.

```powershell
npm ci
$blender = (Get-Command blender).Source
$dir = Join-Path $env:TEMP 'prestige-infrared'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$common = @('-b','--factory-startup','--disable-autoexec','--python-exit-code','1','--python','experiments/infrared/camera.py','--','--output',$dir,'--scheme','polar')
& $blender @common --samples 42 --size 2048 --save
& $blender @common --samples 10 --size 800 --frame 1.65
& $blender @common --samples 10 --size 800 --frame 3.17
node experiments/infrared/finish.mjs "$dir/polar-2048-0.png" public/images infrared 640 960 1280 1920
node experiments/infrared/finish.mjs "$dir/polar-800-1.65.png" public/images glass 800
node experiments/infrared/finish.mjs "$dir/polar-800-3.17.png" public/images pupil 800
```

The first command to Blender also writes the editable `.blend`. The frame parameter expresses stops of forward travel. The viewing distance is 6.18 divided by two raised to that parameter. Image names include the chosen resolution. Cycles uses CPU rendering and denoising. The optics are intentionally less detailed at depth because the viewer only passes through them. Small denoiser differences are possible on other machines.

[finish.mjs](finish.mjs) works on the colour-managed output. It isolates red-dominant pixels, applies two short radii of light spill, shades the ceiling and encodes the responsive stills. The preview studies also tested `--scheme silver` and `--scheme rim`. The earliest tests used brighter dies that clipped towards pink. The final script uses the lower intensity for all schemes.

See [motion behaviour](../../docs/motion.md) for sampling, failure states and reduced motion.
