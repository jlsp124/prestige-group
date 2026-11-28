"""Render an isolated security camera material and installation study in Blender."""

import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def arguments():
    separator = sys.argv.index("--")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--light", required=True, type=Path)
    parser.add_argument("--draft", action="store_true")
    parser.add_argument("--mounted", action="store_true")
    return parser.parse_args(sys.argv[separator + 1 :])


def aim(object_, target):
    direction = Vector(target) - object_.location
    object_.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def area(name, location, target, power, size, color):
    lamp = bpy.data.lights.new(name, "AREA")
    lamp.energy = power
    lamp.shape = "DISK"
    lamp.size = size
    lamp.color = color
    object_ = bpy.data.objects.new(name, lamp)
    bpy.context.scene.collection.objects.link(object_)
    object_.location = location
    aim(object_, target)


def set_world(scene, path):
    world = bpy.data.worlds.new("Soft studio light")
    world.use_nodes = True
    nodes = world.node_tree.nodes
    background = nodes.get("Background")
    environment = nodes.new("ShaderNodeTexEnvironment")
    environment.image = bpy.data.images.load(str(path), check_existing=True)
    world.node_tree.links.new(environment.outputs["Color"], background.inputs["Color"])
    background.inputs["Strength"].default_value = 0.30
    scene.world = world


def surface(mounted):
    location = (0, 0.302, 0) if mounted else (0, 0, -0.028)
    rotation = (math.pi / 2, 0, 0) if mounted else (0, 0, 0)
    bpy.ops.mesh.primitive_plane_add(size=200, location=location, rotation=rotation)
    plane = bpy.context.object
    plane.name = "Warm concrete"
    material = bpy.data.materials.new("Warm concrete")
    material.use_nodes = True
    shader = material.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (0.53, 0.49, 0.42, 1.0)
    shader.inputs["Roughness"].default_value = 0.88
    texture = material.node_tree.nodes.new("ShaderNodeTexNoise")
    coordinates = material.node_tree.nodes.new("ShaderNodeTexCoord")
    texture.inputs["Scale"].default_value = 95
    texture.inputs["Detail"].default_value = 3
    bumps = material.node_tree.nodes.new("ShaderNodeBump")
    bumps.inputs["Strength"].default_value = 0.24
    bumps.inputs["Distance"].default_value = 0.002
    links = material.node_tree.links
    links.new(coordinates.outputs["Object"], texture.inputs["Vector"])
    links.new(texture.outputs["Fac"], bumps.inputs["Height"])
    links.new(bumps.outputs["Normal"], shader.inputs["Normal"])
    plane.data.materials.append(material)


def render(scene, camera, path, location, target, dimensions, scale):
    camera.location = location
    aim(camera, target)
    camera.data.ortho_scale = scale
    scene.render.resolution_x, scene.render.resolution_y = dimensions
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def main():
    args = arguments()
    args.output.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    for object_ in scene.objects:
        if object_.name.startswith("wdg_"):
            object_.hide_render = True
    set_world(scene, args.light)
    surface(args.mounted)
    area("Daylight key", (-0.65, -0.54, 1.15), (0, 0, 0.10), 38, 0.48, (1, 0.85, 0.68))
    fill_y = -0.84 if args.mounted else 0.84
    area("Window fill", (0.72, fill_y, 0.65), (0, 0, 0.09), 26, 0.58, (0.69, 0.81, 1))
    edge_y = -1.0 if args.mounted else 1.0
    area("Lens edge", (-0.48, edge_y, 0.43), (0, 0, 0.12), 12, 0.52, (1, 0.94, 0.81))

    camera = bpy.data.objects.new("Editorial viewpoint", bpy.data.cameras.new("Editorial viewpoint"))
    scene.collection.objects.link(camera)
    scene.camera = camera
    camera.data.type = "ORTHO"
    camera.data.clip_end = 250
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 8 if args.draft else 36
    scene.cycles.use_denoising = True
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 6
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "AgX"

    focus = (0.0, 0.025, 0.125)
    wide = (840, 550) if args.draft else (1440, 940)
    narrow = (420, 458) if args.draft else (720, 785)
    if args.draft:
        render(scene, camera, args.output / "forward.png", (1.10, -1.10, 0.75), focus, wide, 0.68)
        if not args.mounted:
            render(scene, camera, args.output / "reverse.png", (1.10, 1.10, 0.75), focus, wide, 0.68)
    else:
        render(scene, camera, args.output / "camera-wide.png", (1.10, -1.10, 0.75), focus, wide, 0.68)
        render(scene, camera, args.output / "camera-compact.png", (0.87, -1.12, 0.73), focus, narrow, 0.59)
        bpy.ops.file.pack_all()
        bpy.ops.wm.save_as_mainfile(filepath=str(args.output / "prestige-camera-study.blend"))


if __name__ == "__main__":
    main()
