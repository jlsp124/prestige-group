"""Build stills and the optional camera move with Blender. No pip packages."""
import argparse
from pathlib import Path
import subprocess

main = argparse.ArgumentParser()
main.add_argument("blender", type=Path)
main.add_argument("--film", action="store_true")
main.add_argument("--only-turn", action="store_true", help="Render only the closing exposure")
main.add_argument("--threads", type=int, default=9)
main.add_argument("--out", type=Path, default=Path("cook/checkpoints/local/final-studio"))
main.add_argument("--resume", action="store_true")
args = main.parse_args()
root = args.out.resolve()
root.mkdir(parents=True, exist_ok=True)
common = [str(args.blender), "-b", "--factory-startup", "--disable-autoexec",
          "--python-exit-code", "1", "--threads", str(args.threads),
          "--python", str(Path(__file__).with_name("studio.py")), "--"]
base = ("wave --light atelier --roll 118 --tilt 40 --turn -2 --lens 53 --scale 5.1 "
        "--dx -.46 --dz .28 --dof .7 --focus -.88 --rough .012 "
        "--fog .045 --signal 1.14 --bloom .125").split()


def run(label, size, samples, *options):
    png = root / (label + ".png")
    if args.resume and png.is_file():
        with png.open("rb") as check:
            check.seek(-8, 2)
            if check.read(4) == b"IEND":
                return
    print(f"{label} · {size} px · {samples} samples", flush=True)
    command = common + base + ["--size", str(size), "--samples", str(samples),
                               "--out", str(root), "--label", label, *options]
    with (root / (label + ".log")).open("w") as log:
        subprocess.run(command, stdout=log, stderr=subprocess.STDOUT, check=True)


if not args.only_turn:
    run("infrared", 800, 16, "--pass-name", "infrared")
    run("glint", 960, 24, "--pass-name", "glint", "--sweep", ".55")
    run("arches", 2400, 64, "--coat", "--save")
    if args.film:
        for index in range(45):
            run(f"move-{index:02}", 1152, 15, "--moment", str(index/44))

# The same materials and lights from behind the arc. Last flag wins in argparse.
run("turn", 2400, 64, "--roll", "218", "--tilt", "53", "--turn", "-14",
    "--lens", "61", "--scale", "4.85", "--dx", ".2", "--dz", ".12",
    "--aspect", "1.56", "--coat", "--save")
