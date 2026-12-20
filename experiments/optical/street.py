"""Local street engraving below a sloped optical window. Blender 4.5, Cycles."""
import argparse
import sys
from math import pi,cos,sin,radians
from pathlib import Path

import bpy
from mathutils import Vector,Matrix

parser=argparse.ArgumentParser()
parser.add_argument('city')
parser.add_argument('--size',type=int,default=680)
parser.add_argument('--samples',type=int,default=10)
parser.add_argument('--label')
parser.add_argument('--studio',type=int,default=1)
parser.add_argument('--angle',type=float,default=38)
parser.add_argument('--roll',type=float,default=9)
parser.add_argument('--layers',type=int,default=2)
parser.add_argument('--gain',type=float,default=1.1)
parser.add_argument('--map-angle',type=float,default=-16)
parser.add_argument('--save', action='store_true')
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:])

root=Path('cook/checkpoints/local/street').resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=args.samples
scene.cycles.max_bounces=16
scene.cycles.transmission_bounces=12
scene.cycles.glossy_bounces=9
scene.cycles.diffuse_bounces=1
scene.cycles.caustics_reflective=False
scene.cycles.caustics_refractive=False
scene.cycles.use_denoising=True
scene.cycles.sample_clamp_indirect=12
scene.cycles.seed=217
scene.render.resolution_x=args.size
scene.render.resolution_y=round(args.size*.8)
scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.image_settings.color_depth='16'
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=-.46
name=args.label or args.city+'-study'+str(args.studio)
scene.render.filepath=str(root/(name+'.png'))
world=scene.world=bpy.data.worlds.new('Dark studio')
world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(.011,.018,.032,1)

def add(label,data):
    obj=bpy.data.objects.new(label,data)
    scene.collection.objects.link(obj)
    return obj

def mesh(label,vertices,faces,material):
    data=bpy.data.meshes.new(label)
    data.from_pydata(vertices,[],faces)
    data.update()
    obj=add(label,data)
    obj.data.materials.append(material)
    return obj

def mat(label,colour,metal,rough,glass=0,ior=1.5,intensity=0):
    m=bpy.data.materials.new(label)
    m.diffuse_color=(*colour,1)
    m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*colour,1)
    b.inputs['Metallic'].default_value=metal
    b.inputs['Roughness'].default_value=rough
    b.inputs['Transmission Weight'].default_value=glass
    b.inputs['IOR'].default_value=ior
    if intensity:
        b.inputs['Emission Color'].default_value=(*colour,1)
        b.inputs['Emission Strength'].default_value=intensity
    return m

# A closed surface of revolution. Walk from the inside bottom to the
# outside rim, then back to the centre along the polished top.
def turn(label,profile,material,ring=False,count=384):
    vertices=[]
    faces=[]
    for r,z in profile:
        vertices.extend((r*cos(i*2*pi/count),r*sin(i*2*pi/count),z) for i in range(count))
    for j in range(len(profile) if ring else len(profile)-1):
        for i in range(count):
            n=(i+1)%count
            a,b=j*count,((j+1)%len(profile))*count
            faces.append((a+i,a+n,b+n,b+i))
    if not ring:
        faces.append(tuple(reversed(range(count))))
        faces.append(tuple(range(len(vertices)-count,len(vertices))))
    ob=mesh(label,vertices,faces,material)
    for face in ob.data.polygons:
        face.use_smooth=len(face.vertices)==4
    return ob

def round_rim(label,r,z,rad,material):
    turn(label,[(r+rad*cos(i*pi/10),z+rad*sin(i*pi/10)) for i in range(20)],material,True)

camera=scene.camera=add('Bench',bpy.data.cameras.new('Perspective'))
angle=radians(args.angle)
camera.location=(0,-cos(angle)*30,sin(angle)*30)
camera.rotation_euler=((-camera.location).to_track_quat('-Z','Y').to_matrix() @
                       Matrix.Rotation(radians(args.roll),3,'Z')).to_euler()
camera.data.lens=114
camera.data.ortho_scale=9.3
camera.data.type='ORTHO'

glass=mat('Flint',(.89,.956,1),0,.016,1,1.535)
smoke=mat('Smoky crystal',(.44,.575,.72),0,.036,1,1.489)
steel=mat('Anodized navy',(.053,.085,.138),.95,.185)
thin=mat('Edge',(.64,.75,.89),.993,.18)
red=mat('Garnet',(.62,.011,.018),.46,.082,.27,intensity=.66)
ruby=mat('Ruby fibre',(.98,.009,.015),.35,.066,intensity=2.33)

# Local linework is a texture on a physical dark plate. UVs stay in
# engraving space as the camera and the reflected strips move around it.
ink=mat('Street engraving',(.008,.013,.023),.58,.2)
graph=ink.node_tree
tex=graph.nodes.new('ShaderNodeTexImage')
tex.image=bpy.data.images.load(str(root/(args.city+'.png')))
coord=graph.nodes.new('ShaderNodeTexCoord')
graph.links.new(coord.outputs['Generated'],tex.inputs['Vector'])
shader=graph.nodes['Principled BSDF']
graph.links.new(tex.outputs['Color'],shader.inputs['Emission Color'])
shader.inputs['Emission Strength'].default_value=args.gain
front=turn('Engraved dial',[(3.75,-.142),(3.75,-.096),(3.739,-.09),(3.70,-.09)],ink)
front.rotation_euler.z=radians(args.map_angle)

if args.layers>0:
    turn('Window',[(3.78,-.04),(3.85,-.04),(4.018,.017),(4.031,.037),
       (4.033,.07),(4.033,.258),(4.029,.309),(4.018,.336),(3.912,.399),
       (3.894,.409),(3.846,.414),(3.794,.415),(3.4,.42),(2.54,.44),
       (1.9,.451),(.912,.458),(.41,.459)],glass)
    turn('Dark rim',[(3.712,-.149),(3.95,-.149),(3.98,-.128),(3.98,-.085),
      (3.95,-.068),(3.84,-.042),(3.739,-.046),(3.71,-.069)],steel,True)
    round_rim('Silver bevel',3.758,-.065,.019,thin)
    round_rim('Outer flare',3.932,-.093,.014,thin)
    round_rim('Inside ruby',3.991,-.146,.011,ruby)
if args.layers>1:
    turn('Spacer',[(3.595,-.284),(3.764,-.284),(3.93,-.209),
          (3.954,-.165),(3.945,-.137),(3.78,-.157)],red,True)
    turn('Second window',[(3.75,-.61),(3.85,-.61),(4.01,-.54),
          (4.03,-.49),(4.039,-.418),(4.035,-.383),(4.006,-.352),
          (3.903,-.288),(3.751,-.278)],smoke)
    round_rim('Low reflection',3.928,-.617,.018,thin)

# Rectangular light cards with a gradual falloff in their short direction.
def card(label,position,width,height,rotation,colour,power,soft=0):
    light=bpy.data.materials.new(label)
    light.use_nodes=True
    tree=light.node_tree
    emission=tree.nodes.new('ShaderNodeEmission')
    emission.inputs['Color'].default_value=(*colour,1)
    emission.inputs['Strength'].default_value=power
    tree.links.new(emission.outputs[0],tree.nodes['Material Output'].inputs[0])
    if soft:
        coord=tree.nodes.new('ShaderNodeTexCoord')
        parts=tree.nodes.new('ShaderNodeSeparateXYZ')
        tree.links.new(coord.outputs['Generated'],parts.inputs[0])
        feather=tree.nodes.new('ShaderNodeValToRGB')
        ramp=feather.color_ramp
        ramp.interpolation='EASE'
        ramp.elements[0].color=(.0001,.0001,.0001,1)
        ramp.elements[1].color=(.0001,.0001,.0001,1)
        ramp.elements.new(.5).color=(*colour,1)
        if soft<1:
            ramp.elements.new(soft*.5).color=(*colour,1)
            ramp.elements.new(1-soft*.5).color=(*colour,1)
        tree.links.new(parts.outputs['Y'],feather.inputs[0])
        tree.links.new(feather.outputs[0],emission.inputs['Color'])
    x,y=width/2,height/2
    obj=mesh(label,[(-x,-y,0),(x,-y,0),(x,y,0),(-x,y,0)],[(0,1,2,3)],light)
    obj.location=position
    obj.rotation_euler=(Vector(position).to_track_quat('Z','Y').to_matrix()@
                        Matrix.Rotation(radians(rotation),3,'Z')).to_euler()
    obj.visible_camera=False
    obj.visible_diffuse=False
    obj.visible_shadow=False

cool=(.585,.76,1)
white=(1,.975,.908)
blue=(.23,.39,.61)
crimson=(1,.018,.027)

if args.studio==1:
    card('Sky',(-6,8,10),20,3,-37,cool,3,.93)
    card('Window',(-11,4,15),32,1.7,27,white,12,.9)
    card('High return',(10,12,7),20,3,22,cool,4,1)
    card('Low strip',(1,-11,-5),21,3,12,cool,8,.96)
    card('Low fill',(-9,-6,8),22,7,67,blue,3.5,1)
    card('East',(13,0,3),24,7,-12,white,6,.87)
    card('West',(-10,-2,2),19,5,28,cool,10,1)
    card('Garnet edge',(9,-9,-1),19,.52,-16,crimson,12,.7)
elif args.studio==2:
    card('Sky',(-3,10,18),20,10,-31,cool,2.2,1)
    card('Skylight',(-9,7,12),30,.94,-39,white,7,1)
    card('Studio right',(11,-3,10),28,2.8,-66,cool,15,.93)
    card('Studio left',(-12,-7,5),31,1.6,35,white,18,.9)
    card('East',(11,-6,-2),26,6,-12,blue,6,.84)
    card('West',(-11,2,-2),26,5,15,cool,6,.9)
    card('Ruby fibre',(7,-14,4),30,.94,-16,crimson,9,.66)
    card('Door',(-3,-7,-6),23,3,-11,cool,3.4,.96)
if args.studio in (3,4,5):
    card('Side strip',(11,-6,8),29,3,39,cool,8,.86)
    card('Thin streak',(12,-5,6),30,.72,39,white,14,.82)
    card('Studio left',(-12,-7,5),31,5.5,35,white,9,.95)
    card('East',(11,-6,-2),26,6,-12,cool,8,.92)
    card('West',(-11,3,-1),29,4,15,cool,6,.85)
    card('Frame',(-8,4,1),19,5,78,white,13,1)
    card('Door',(-3,-7,-6),23,3,-11,cool,4.5,.96)
    card('North',(1,7,-9),23,6,-2,white,8,.94)
    card('Low',(12,-4,-10),22,2,12,white,6,.96)
    card('Overhead',(3,-4,13),26,4,57,cool,4,.95)
    card('Back',(-9,4,7),16,4,21,cool,11,.91)
    mid=.42+10*sin(angle)/cos(angle)
    if args.studio==3:
        card('Crown left',(-4,10,mid+1.1),19,4.4,-42,blue,1.86,1)
        card('Beauty light',(-5,10,mid+2),20,1.45,-44,cool,2.25,1)
        card('Soft edge',(4,10,mid-1),15,4,-41,blue,1.65,1)
    elif args.studio==4:
        card('Crown left',(4,10,mid+1),19,5,55,blue,1.95,1)
        card('Beauty light',(3.32,10,mid+1.8),20,1.9,57,cool,2.9,1)
        card('Soft edge',(-4,10,mid-1),15,6,55,blue,1.45,1)
    else:
        card('Soft edge',(1,10,mid-4),18,5,17,blue,1.6,1)
        card('Crown',(-3,10,mid+4),19,4,-24,cool,2,1)
        card('Edge',(-3,10,mid+3.7),19,.72,-24,cool,2.7,.94)
if args.save:
    bpy.ops.wm.save_as_mainfile(filepath=str(root/(name+'.blend')))
bpy.ops.render.render(write_still=True)
