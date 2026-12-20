"""Generic intercom detail. No photographs, textures, models or fonts required."""
import argparse
from math import pi, sin, cos, radians, tan
from pathlib import Path
import sys
import bpy
from mathutils import Vector, Matrix

p = argparse.ArgumentParser()
p.add_argument('--size', type=int, default=650)
p.add_argument('--samples', type=int, default=10)
p.add_argument('--aspect', type=float, default=1.18)
p.add_argument('--label', default='intercom')
p.add_argument('--azimuth', type=float, default=-19)
p.add_argument('--tip', type=float, default=23)
p.add_argument('--roll', type=float, default=19)
p.add_argument('--scale', type=float, default=2.28)
p.add_argument('--exposure', type=float, default=-1.45)
p.add_argument('--light', type=float, default=2.2)
p.add_argument('--shift', type=float, default=.21)
p.add_argument('--slide', type=float, default=.12)
p.add_argument('--aperture', type=float, default=.26)
p.add_argument('--key', type=float, default=.4)
p.add_argument('--turn', action='store_true')
p.add_argument('--frames', type=int, default=1)
p.add_argument('--save', action='store_true')
args = p.parse_args(sys.argv[sys.argv.index('--')+1:])

root = Path('cook/checkpoints/local/intercom').resolve()
root.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = args.samples
scene.cycles.max_bounces = 8
scene.cycles.glossy_bounces = 6
scene.cycles.diffuse_bounces = 2
scene.cycles.use_denoising = True
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = .012 if args.samples > 32 else .03
scene.cycles.sample_clamp_indirect = 10
scene.cycles.seed = 425
scene.render.resolution_x = args.size
scene.render.resolution_y = round(args.size / args.aspect)
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.render.image_settings.color_depth = '16'
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = args.exposure
scene.render.dither_intensity = .64
scene.render.filepath = str(root/(args.label+'.png'))
scene.world = bpy.data.worlds.new('Lift interior')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs['Color'].default_value = (.019, .027, .044, 1)


def add(name, data):
    item = bpy.data.objects.new(name, data)
    scene.collection.objects.link(item)
    return item


def lacquer(name, col, metallic, roughness, grain=0, light=0):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    graph = material.node_tree
    bsdf = graph.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*col, 1)
    bsdf.inputs['Metallic'].default_value = metallic
    bsdf.inputs['Roughness'].default_value = roughness
    if light:
        bsdf.inputs['Emission Color'].default_value = (1,.012,.009,1)
        bsdf.inputs['Emission Strength'].default_value = light
    if grain:
        coords = graph.nodes.new('ShaderNodeTexCoord')
        grain_scale = graph.nodes.new('ShaderNodeVectorMath')
        grain_scale.operation = 'MULTIPLY'
        grain_scale.inputs[1].default_value = (5,385,21)
        grain_noise = graph.nodes.new('ShaderNodeTexNoise')
        grain_noise.inputs['Scale'].default_value = 1
        grain_noise.inputs['Detail'].default_value = 2.8
        grain_noise.inputs['Roughness'].default_value = .57
        bump = graph.nodes.new('ShaderNodeBump')
        bump.inputs['Distance'].default_value = .0024
        bump.inputs['Strength'].default_value = grain
        shot = graph.nodes.new('ShaderNodeMapRange')
        shot.inputs['To Min'].default_value = roughness-.13
        shot.inputs['To Max'].default_value = roughness+.12
        graph.links.new(coords.outputs['Object'],grain_scale.inputs[0])
        graph.links.new(grain_scale.outputs[0],grain_noise.inputs[0])
        graph.links.new(grain_noise.outputs[0],bump.inputs['Height'])
        graph.links.new(grain_noise.outputs[0],shot.inputs[0])
        graph.links.new(shot.outputs[0],bsdf.inputs['Roughness'])
        graph.links.new(bump.outputs[0],bsdf.inputs['Normal'])
    return material


panel = lacquer('Brushed steel', (.3,.344,.39),.94,.35,.23)
trim = lacquer('Chamfer', (.68,.74,.83),1,.135)
key = lacquer('Keycap',(.52,.56,.59),.9,.315,.235)
satin = lacquer('Deep steel',(.084,.098,.113),.93,.32,.14)
recess = lacquer('Acoustic mesh',(.005,.006,.01),.47,.61)
seam = lacquer('Shadow',(.007,.009,.013),.45,.29)
ink = lacquer('Black enamel',(.006,.007,.009),.14,.215)
lens = lacquer('Call lamp',(.64,.004,.005),.04,.28,light=args.light)


def slab(name, pos, dims, material, bevel):
    bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(material)
    mod = obj.modifiers.new('Edge','BEVEL')
    mod.width = bevel
    mod.segments = 5
    obj.modifiers.new('Flat faces','WEIGHTED_NORMAL')
    return obj


slab('Cabin wall',(0,0,-.19),(14,14,.14),satin,.02)
slab('Recess',(0,0,-.102),(2.17,14,.135),seam,.012)
slab('Left trim',(-1.049,0,-.04),(.038,14,.092),trim,.012)
slab('Right trim',(1.049,0,-.04),(.038,14,.092),trim,.012)
slab('Intercom fascia',(0,0,-.058),(2.032,14,.116),panel,.018)


def turn(name, profile, material, steps=144):
    # Lathe section, from the outer wall to the centre. Keep the recess in shadow.
    verts = [(r*cos(2*pi*i/steps),r*sin(2*pi*i/steps),z)
             for r,z in profile for i in range(steps)]
    faces = []
    for j in range(len(profile)-1):
        for i in range(steps):
            s = j*steps
            a,b = s+i,s+(i+1)%steps
            faces.append((a,b,b+steps,a+steps))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.materials.append(material)
    for f in mesh.polygons:
        f.use_smooth = True
    return add(name,mesh)


turn('Seating',[(.563,-.004),(.563,.003),(.557,.011),(.548,.012),(.008,.012)],seam)
turn('Bezel',[(.551,.006),(.55,.014),(.539,.026),(.518,.039),(.511,.041),
               (.505,.041),(.501,.038),(.494,.023),(.491,.017)],trim,256)
turn('Insulator',[(.5,.014),(.499,.032),(.491,.034),(.405,.034),(.394,.026)],seam)
turn('Frosted light pipe',[(.488,.023),(.488,.034),(.485,.038),(.481,.039),
                           (.466,.039),(.461,.037),(.459,.034),(.458,.024)],lens,256)
turn('Button sleeve',[(.442,.022),(.442,.063),(.435,.074),(.421,.084),
                      (.411,.086),(.404,.085),(.402,.08)],trim,256)
turn('Button face',[(.413,.074),(.412,.084),(.408,.086),(.398,.086),
                    (.374,.0865),(.024,.0885),(0,.0885)],key,256)

lip = turn('Speaker lip',[(.023,-.002),(.023,.0007),(.021,.0027),
                         (.02,.0027),(.017,.001),(.017,.0001)],satin,32)
mesh = turn('Speaker opening',[(.018,.0002),(.017,.0008),(0,.0008)],recess,32)
holes = []
for j in range(8):
    for i in range(-9,10):
        x,y = (i+(j%2)*.5)*.074, .756+j*.068
        if abs(x) < .68: holes.append((x,y,0))
for item in [lip,mesh]:
    item.location = holes[0]
    for pos in holes[1:]:
        add(item.name,item.data).location = pos

# A plain receiver glyph drawn with cubic curves. Ink is just above the key surface.
def receiver():
    verts = [(-.217,.237)]
    def bend(a,b,c):
        start=verts[-1]
        for i in range(1,12):
            t=i/11
            u=1-t
            verts.append(tuple(u**3*start[j]+3*u*u*t*a[j]+3*u*t*t*b[j]+t**3*c[j] for j in range(2)))
    bend((-.193,.261),(-.149,.266),(-.125,.245))
    bend((-.111,.227),(-.082,.159),(-.076,.135))
    bend((-.072,.113),(-.112,.08),(-.133,.057))
    bend((-.103,-.015),(.008,-.111),(.066,-.133))
    bend((.091,-.107),(.119,-.064),(.141,-.072))
    bend((.178,-.083),(.249,-.108),(.257,-.127))
    bend((.273,-.162),(.24,-.222),(.202,-.24))
    bend((.153,-.262),(.067,-.232),(-.003,-.188))
    bend((-.11,-.124),(-.213,-.004),(-.241,.098))
    bend((-.26,.169),(-.252,.204),(-.217,.237))
    curve=bpy.data.curves.new('Telephone','CURVE')
    curve.dimensions='2D'
    curve.fill_mode='BOTH'
    curve.extrude=.001
    curve.bevel_depth=.001
    curve.bevel_resolution=3
    spline=curve.splines.new('POLY')
    spline.points.add(len(verts)-2)
    for dot, point in zip(spline.points,verts[:-1]):
        dot.co=(point[0],point[1],0,1)
    spline.use_cyclic_u=True
    curve.materials.append(ink)
    add('Telephone',curve).location.z=.089
receiver()


def softbox(name, pos, width, height, colour, power, angle=0):
    data=bpy.data.lights.new(name,'AREA')
    data.energy=power
    data.color=colour
    data.shape='RECTANGLE'
    data.size=width
    data.size_y=height
    obj=add(name,data)
    obj.location=pos
    obj.rotation_euler=((-Vector(pos)).to_track_quat('-Z','Y').to_matrix() @ Matrix.Rotation(radians(angle),3,'Z')).to_euler()


softbox('Left window',(-2.2+args.key,1.1,3.9),2.4,6,(.7,.82,1),212,10)
softbox('Overhead',(.3,2.3,1.28),6,.45,(1,.94,.82),82,4)
softbox('Return',(2.1,-1.14,2.45),.55,5,(1,.93,.8),114,-5)
softbox('Bounce',(-.2,-3.2,1.25),5,.26,(.45,.58,1),42,0)

camera_data=bpy.data.cameras.new('Detail')
cam=add('Detail',camera_data)
scene.camera=cam
camera_data.lens=71
camera_data.sensor_fit='HORIZONTAL'

def pose(t):
    if args.turn:
        azimuth=args.azimuth*(1-t)
        tip=args.tip*(1-t)
        roll=args.roll*(1-t)
        size=args.scale+(2.217-args.scale)*t
        slide=args.slide*(1-t)
        shift=args.shift+(.35-args.shift)*t
        lamp=lens.node_tree.nodes['Principled BSDF']
        lamp.inputs['Emission Strength'].default_value=args.light+1.65*t
    else:
        azimuth,tip,roll=args.azimuth,args.tip,args.roll
        size,slide,shift=args.scale,args.slide,args.shift
    target=Vector((slide,shift,.065))
    ray=Vector((tan(radians(azimuth)),tan(radians(tip)),1)).normalized()
    cam.location=target+ray*size*camera_data.lens/36
    right=Vector((0,1,0)).cross(ray).normalized()
    up=ray.cross(right)
    frame=Matrix((right,up,ray)).transposed()
    cam.rotation_euler=(frame @ Matrix.Rotation(radians(roll),3,'Z')).to_euler()
    camera_data.dof.use_dof=True
    camera_data.dof.focus_distance=(cam.location-Vector((0,0,.088))).dot(ray)
    camera_data.dof.aperture_fstop=args.aperture+.38*t
    camera_data.dof.aperture_blades=9

for i in range(args.frames):
    pose(i/max(1,args.frames-1))
    if args.frames>1:
        scene.render.image_settings.color_depth='8'
        scene.render.filepath=str(root/(args.label+'-%03d.png'%i))
    if args.save and i==0:
        bpy.ops.wm.save_as_mainfile(filepath=str(root/(args.label+'.blend')))
    bpy.ops.render.render(write_still=True)
