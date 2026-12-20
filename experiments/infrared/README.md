# Rebuilding the camera

The site loads two studio exposures for interactive glass and a baked exposure for touch, reduced motion and fallback. The geometry is original. The image represents a category of equipment without identifying a model for sale. The website builds from checked-in exports.

The model in [camera.py](camera.py) is built from radial profiles, a tilted ceiling saddle, seals, machined grooves, hex fasteners, individual diode wells, die and epoxy covers, layered refracting elements and metal baffles. The camera looks along their common axis. The housing has fine procedural surface relief. Separate area lights form the top and edge highlights, window reflections and red spill. Everything is defined in the script. The scene uses no external mesh, texture, font, HDRI or plug-in.

## Build the source and exports

Use Blender 4.5.17 LTS in background mode, Node 24 and the repository’s locked packages. Run these commands from the project root in PowerShell. Set the executable path if Blender is outside PATH.

```powershell
npm ci
$blender = (Get-Command blender).Source
$dir = Join-Path $env:TEMP 'prestige-infrared'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$common = @('-b','--factory-startup','--disable-autoexec','--python-exit-code','1','--python','experiments/infrared/camera.py','--','--output',$dir, '--scheme')
& $blender @common noir --samples 32 --size 2048 --save
& $blender @common strip --samples 18 --size 1536
& $blender @common polar --samples 10 --size 800 --frame 1.65
node experiments/infrared/black-glass.mjs "$dir" public/optics
node experiments/infrared/finish.mjs "$dir/polar-800-1.65.png" public/images glass 800
```

The first command to Blender also writes the editable `.blend`. The frame parameter expresses stops of forward travel. The viewing distance is 6.18 divided by two raised to that parameter. Image names include the chosen resolution. Cycles uses CPU rendering and denoising. Small denoiser differences are possible on other machines.

[black-glass.mjs](black-glass.mjs) prepares the two independent passes and adds registered red emitters to the fallback stills. [finish.mjs](finish.mjs) handles the close crop used by Monitoring. The retired folder contains earlier studies and is never copied into the application.

See [motion behaviour](../../docs/motion.md) for sampling, failure states and reduced motion.
