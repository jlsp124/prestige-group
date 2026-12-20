"""Optical call-list illustrations with original reliefs. Blender 4.5."""
import argparse
import sys
from math import pi, cos, sin
from pathlib import Path

import bpy
from mathutils import Vector

parser = argparse.ArgumentParser()
parser.add_argument('scene',choices=['key','wrench'])
parser.add_argument('--size',type=int,default=680)
parser.add_argument('--samples',type=int,default=10)
parser.add_argument('--reflection',action='store_true')
parser.add_argument('--label')
parser.add_argument('--save',action='store_true')
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
mode = args.scene
index = ['key','wrench'].index(mode)
out = Path('cook/checkpoints/local/relief').resolve()
out.mkdir(exist_ok=True,parents=True)
name = args.label or mode
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
s.render.engine = 'CYCLES'
s.render.resolution_x = args.size
s.render.resolution_y = args.size
s.render.resolution_percentage = 100
s.render.image_settings.file_format = 'PNG'
s.render.image_settings.color_mode = 'RGBA'
s.render.image_settings.color_depth = '16'
s.render.film_transparent = True
s.render.filepath=str(out/(name + '.png'))
s.cycles.samples = args.samples
s.cycles.max_bounces = 9
s.cycles.diffuse_bounces = 3
s.cycles.glossy_bounces = 4
s.cycles.transmission_bounces = 10
s.cycles.transparent_max_bounces = 9
s.cycles.caustics_reflective = False
s.cycles.caustics_refractive = False
s.cycles.sample_clamp_indirect = 16
s.cycles.use_denoising = True
s.cycles.use_adaptive_sampling = True
s.cycles.adaptive_threshold = .017 if args.samples>=48 else .035
s.cycles.seed = 662
s.view_settings.view_transform = 'AgX'
s.view_settings.look = 'AgX - Medium High Contrast'
world = s.world = bpy.data.worlds.new('Studio')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (.38,.486,.641,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = .26

def look(obj,target):
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()

def light(name,xyz,target,size,h,energy,color):
    data=bpy.data.lights.new(name,type='AREA')
    data.shape='RECTANGLE'
    data.size=size
    data.size_y=h
    data.energy=energy
    data.color=color
    obj=bpy.data.objects.new(name,data)
    s.collection.objects.link(obj)
    obj.location=xyz
    look(obj,target)

cam = s.camera = bpy.data.objects.new('Face',bpy.data.cameras.new('Cloche'))
s.collection.objects.link(cam)
cam.data.type='ORTHO'
cam.data.ortho_scale=6.61
cam.location=(0,0,17)
look(cam,(0,0,0))

def mat(label,base,metal=0,rough=.33,trans=0,emission=0):
    m=bpy.data.materials.new(label)
    m.use_nodes=True
    node=m.node_tree.nodes.get('Principled BSDF')
    for k,v in [('Base Color',(*base,1)),('Metallic',metal),('Roughness',rough),
                ('Transmission Weight',trans),('IOR',1.48),('Coat Weight',.27 if trans else .015),
                ('Coat Roughness',.07),('Emission Strength',emission),('Emission Color',(*base,1))]:
        node.inputs[k].default_value=v
    return m

def finish(obj,label,m,r=0):
    obj.name=label
    obj.data.materials.append(m)
    if r:
        bev=obj.modifiers.new('Machined edge','BEVEL')
        bev.width=r
        bev.segments=4
        bev.harden_normals=True
        norm=obj.modifiers.new('Set normals','WEIGHTED_NORMAL')
        norm.keep_sharp=True
    return obj

def tube(label,path,r,m):
    data=bpy.data.curves.new(label,'CURVE')
    data.dimensions='3D'
    data.resolution_u=5
    data.bevel_depth=r
    data.bevel_resolution=2
    data.use_fill_caps=True
    arc=data.splines.new('POLY')
    arc.points.add(len(path)-1)
    for p,xyz in zip(arc.points,path):
        p.co=(*xyz,1)
    obj=bpy.data.objects.new(label,data)
    s.collection.objects.link(obj)
    obj.data.materials.append(m)
    return obj



def disc(rad,z,d,m,bev=0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=168,radius=rad,depth=d,location=(0,0,z))
    obj=finish(bpy.context.object,'Dial',m,bev)
    for poly in obj.data.polygons:
        if len(poly.vertices)==4: poly.use_smooth=True
    return obj

def ring(rad,z,r,m,span=(0,2*pi),points=220):
    start,end=span
    aa=[start+(end-start)*i/points for i in range(points+1)]
    return tube('Band',[(rad*cos(a),rad*sin(a),z) for a in aa],r,m)

def icon(body,holes,m):
    a=pi*.235 if index==0 else pi*.764
    def xy(x,y):
        return (cos(a)*x-sin(a)*y,sin(a)*x+cos(a)*y)
    data=bpy.data.curves.new('Emblem',type='CURVE')
    data.dimensions='2D'
    data.extrude=.096
    data.bevel_depth=.052
    data.bevel_resolution=5
    data.fill_mode='BOTH'
    for loop in [body]+holes:
        path=data.splines.new('POLY')
        path.points.add(len(loop)-1)
        for pt,pos in zip(path.points,loop):
            pt.co=(*xy(*pos),0,1)
        path.use_cyclic_u=True
    obj=bpy.data.objects.new('Relief',data)
    s.collection.objects.link(obj)
    obj.location.z=.213
    data.materials.append(m)

def arc(x,y,r,start=0,end=2*pi,count=86):
    return [(x+r*cos(start+(end-start)*i/count),y+r*sin(start+(end-start)*i/count)) for i in range(count+1)]

dark=mat('Black enamel',(.011,.019,.038),.38,.185)
iron=mat('Bezel',(.212,.241,.29),.96,.154)
silver=mat('Platinum',(.916,.958,1),.67,.22,0,.48)
red=mat('Inlay',(.91,.006,.012),.48,.138,0,.34)
glass=mat('Clear',(.955,.98,1),.016,.033,.996)
disc(3.18,-.125,.46,iron,.195)
disc(2.97,-.092,.32,dark,.148)
ring(2.975,.101,.062,iron)
ring(2.835,.105,.019,silver)
ring(2.74,.105,.027,red)
ring(2.777,.103,.04,red,(-2.42,-.96))
ring(2.808,.104,.062,red,(.79,1.36))

if index==0:
    head=arc(.88,0,1.02,-2.835,2.835)
    icon(head+[(-2.03,.308),(-2.03,-.69),(-1.6,-.69),(-1.6,-.28),(-1.31,-.28),
               (-1.31,-.563),(-.99,-.563),(-.99,-.308)],
        [arc(.97,0,.46)[:-1]],silver)
else:
    path=arc(1.08,0,.903,.565,2.758)+arc(-1.393,0,.54,.68,2*pi-.68)
    path+=arc(1.08,0,.903,-2.758,-.565)
    path+=[(1.087,-.482),(.779,0),(1.087,.482)]
    icon(path,[arc(-1.393,0,.244)[:-1]],silver)

bpy.ops.mesh.primitive_uv_sphere_add(segments=160,ring_count=104,radius=1,location=(0,0,.22))
lens=bpy.context.object
lens.scale=(3.036,3.036,.95 if args.reflection else .78)
for p in lens.data.polygons: p.use_smooth=True
finish(lens,'Glass',glass)
light('Upper edge',(-5,6,4.5),(0,0,0),7,2.6,391,(.68,.79,1))
light('Lower edge',(4.5,-6,2.6),(0,0,0),10,1.5,232,(.681,.81,1))
light('Grazing',(-5.46,-2,2.9),(0,0,0),6.6,.58,304,(.64,.76,1))
light('Upper stroke',(-2,6,1.48),(0,0,0),12,.32,448,(.865,.937,1))
light('Lamp',(6.3,0,3.4),(0,0,0),2.3,.89,149,(.983,.096,.04))
light('Glint',(4.1,4.6,5.6),(0,0,0),1.22,1.07,115,(1,.987,.968))
if args.reflection:
    light('Wide',(-3.5,5.9,7.5),(0,0,0),9.8,5.9,398,(.56,.72,1))
if args.save:
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')))
bpy.ops.render.render(write_still=True)
