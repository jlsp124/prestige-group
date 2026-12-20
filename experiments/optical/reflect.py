"""Bake registered reflection vectors and incident studio lights for the four glass bends.

Run on the files created by render.py. The same geometry, bevels, lens, tilt
and focus must be shared by the linear data pass and the developed still.
"""
import argparse
from pathlib import Path
import sys
import bpy

parser = argparse.ArgumentParser()
parser.add_argument('--plate', choices=['arches', 'turn'], default='arches')
parser.add_argument('--size', type=int, default=1600)
parser.add_argument('--source', default='cook/checkpoints/local/final-studio')
parser.add_argument('--out', default='cook/checkpoints/local/bake')
cli = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
out = Path(cli.out).resolve()
out.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.open_mainfile(filepath=str(Path(cli.source, cli.plate + '.blend').resolve()),
                         use_scripts=False, load_ui=False)
scene = bpy.context.scene
# Use an unlit view of the studio. Store the camera reflection vector on
# two axes with a separate value for each surface. Zero marks the empty field.
scene.use_nodes = False
scene.render.film_transparent = False
scene.view_settings.view_transform = 'Raw'
scene.view_settings.look = 'None'
scene.view_settings.exposure = 0
scene.render.dither_intensity = 0
aspect = scene.render.resolution_y / scene.render.resolution_x
scene.render.resolution_x = cli.size
scene.render.resolution_y = round(cli.size*aspect)
scene.cycles.samples = 12
scene.cycles.use_denoising = False
scene.cycles.use_adaptive_sampling = False
scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0
arches = sorted((obj for obj in scene.objects if obj.name.startswith('Arch')), key=lambda obj:obj.name)
assert len(arches)==4
for obj in scene.objects:
    if obj.type == 'MESH' and obj not in arches:
        obj.hide_render = True
for i,obj in enumerate(arches):
    mat = bpy.data.materials.new('Bend %s' % i)
    mat.use_nodes = True
    graph = mat.node_tree
    graph.nodes.clear()
    def node(kind):
        return graph.nodes.new('ShaderNode' + kind)
    link = graph.links.new
    geometry = node('NewGeometry')
    rev = node('VectorMath')
    rev.operation = 'SCALE'
    link(geometry.outputs['Incoming'],rev.inputs[0])
    rev.inputs['Scale'].default_value = -1
    reflect = node('VectorMath')
    reflect.operation = 'REFLECT'
    link(rev.outputs[0], reflect.inputs[0])
    link(geometry.outputs['Normal'], reflect.inputs[1])
    remap = node('VectorMath')
    remap.operation = 'MULTIPLY_ADD'
    link(reflect.outputs[0],remap.inputs[0])
    remap.inputs[1].default_value = (.49, .49, .49)
    remap.inputs[2].default_value = (.5, .5, .5)
    split = node('SeparateXYZ')
    link(remap.outputs[0],split.inputs[0])
    packed = node('CombineXYZ')
    link(split.outputs['X'],packed.inputs['X'])
    link(split.outputs['Z'],packed.inputs['Y'])
    packed.inputs['Z'].default_value = .4 + .20*i
    emission = node('Emission')
    link(packed.outputs[0],emission.inputs['Color'])
    link(emission.outputs[0],node('OutputMaterial').inputs['Surface'])
    obj.data.materials.clear()
    obj.data.materials.append(mat)
scene.render.filepath = str(out / (cli.plate + '-reflect.png'))
bpy.ops.render.render(write_still=True)
