# Surveillance camera image study

The [comparison](camera-comparison.jpg) puts the installation photograph and Blender stills at matched wide and compact sizes. The photograph shows the camera and mount in real sunlight, with strong shadow and material detail at the same scale as the other service images. It remains the website asset. The rendered object gives a closer view of the lens and mounting plate. The model represents generic equipment.

Two eight-sample views tested lens visibility and mount orientation. The final wall-mounted study used 36 samples with Cycles CPU and denoising. The 1440 × 940 still rendered in 50.87 seconds. The 720 × 785 still rendered in 20.76 seconds. The packed Blender file and full-size PNG outputs are local under `D:/Prestige-Group-Render-Work/mounted/`. The study code and small comparison sheet are part of this project.

## Reproduce

Use the portable Windows release of Blender 4.5.17 LTS and compare its archive checksum to the publisher’s release checksum. Extract the 1K Blender format model and preserve its adjacent textures folder. Download the 1K Blocky Photo Studio HDR file. Then open a PowerShell session at the project root and run the following, with paths adjusted to their local copies. [Blender 4.5 LTS](https://www.blender.org/releases/4-5/) · [Official 4.5.17 checksums](https://download.blender.org/release/Blender4.5/blender-4.5.17.sha256)

```powershell
$prestigeBlender = 'D:/Prestige-Group-Render-Work/blender-4.5.17-windows-x64/blender.exe'
$prestigeModel = 'D:/Prestige-Group-Render-Work/model/security_camera_01_1k.blend'
$prestigeLight = 'D:/Prestige-Group-Render-Work/blocky_photo_studio_1k.hdr'
$prestigeOutput = 'D:/Prestige-Group-Render-Work/mounted'
& $prestigeBlender --disable-autoexec --background $prestigeModel `
  --python-exit-code 1 --python experiments/blender/render_camera.py -- `
  --output $prestigeOutput --light $prestigeLight --mounted
```

## Provenance

- Surveillance camera geometry and materials by Alexander Otterbeck, with rigging by Yann Kervran. [Security Camera 01](https://polyhaven.com/a/security_camera_01) · [Poly Haven CC0 license](https://polyhaven.com/license)
- Environment light by Sergej Majboroda. The wall surface, framing and additional lights were created for this study. [Blocky Photo Studio](https://polyhaven.com/a/blocky_photo_studio)
- Installation photograph by Leandro Henrique. [Minimalist Surveillance Camera on Concrete Wall](https://www.pexels.com/photo/minimalist-surveillance-camera-on-concrete-wall-37116690/) · [Pexels license](https://www.pexels.com/license/)
