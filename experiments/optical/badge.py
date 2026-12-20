"""Three original material studies for an access schedule. No credential data."""
import argparse
import sys
from math import pi, cos, sin
from pathlib import Path

import bpy
from mathutils import Vector

parser = argparse.ArgumentParser()
parser.add_argument('scene',choices=['staff','tenant','contractor'])
parser.add_argument('--size',type=int,default=680)
parser.add_argument('--samples',type=int,default=10)
parser.add_argument('--label')
parser.add_argument('--save',action='store_true')
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
mode = args.scene
index = ['staff','tenant','contractor'].index(mode)
out = Path('cook/checkpoints/local/badge').resolve()
out.mkdir(exist_ok=True,parents=True)
name = args.label or mode
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
s.render.engine = 'CYCLES'
s.render.resolution_x = args.size
s.render.resolution_y = round(args.size*1.6)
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
world.node_tree.nodes['Background'].inputs['Color'].default_value = (.72,.78,.93,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = .48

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

cam = s.camera = bpy.data.objects.new('Face',bpy.data.cameras.new('Badge'))
s.collection.objects.link(cam)
cam.data.type='ORTHO'
cam.data.ortho_scale=8.8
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


def loop(w,h,r,centre=0,count=16):
    pts=[]
    for i,(x,y) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for k in range(count+1):
            t=pi*.5*(i+k/count)
            pts.append(((w*.5-r)*x+r*cos(t),centre+(h*.5-r)*y+r*sin(t)))
    return pts

def form(name,w,h,r,thickness,z,m,rim):
    a=loop(w,h,r)
    b=loop(1.36,.25,.121,3.71)
    mesh=bpy.data.meshes.new(name)
    verts=[(x,y,v) for v in [z-thickness/2,z+thickness/2] for path in (a,b) for x,y in path]
    n=len(a)
    sides=[]
    for i in range(n):
        j=(i+1)%n
        sides.extend([(i,j,j+2*n,i+2*n),(j+n,i+n,i+3*n,j+3*n),
            (i+2*n,j+2*n,j+3*n,i+3*n),(i+n,j+n,j,i)])
    mesh.from_pydata(verts,[],sides)
    obj=bpy.data.objects.new(name,mesh)
    s.collection.objects.link(obj)
    finish(obj,name,m,rim)
    bevel=obj.modifiers.get('Machined edge')
    if bevel:
        bevel.use_clamp_overlap=False
        bevel.segments=6
    return obj

tones=[(.012,.063,.152),(.69,.752,.84),(.014,.016,.022)]
core=mat('Body',tones[index],.82,.4)
metal=mat('Foil',[(.26,.41,.65),(.202,.232,.325),(.34,.27,.24)][index],.93,.24)
edge=mat('Silver',(.37,.397,.43),.89,.126)
glass=mat('Polycarbonate',(.882,.931,.992),.023,.12,.988)
ink=mat('Pigment',(.012,.018,.034),.27,.255)
red=mat('Crimson inlay',(.61,.014,.021),.34,.19,0,.29)
form('Brushed alloy',5.39,8.59,.356,.135,0,core,.049)
form('Clear coat',5.403,8.602,.364,.047,.0915,glass,.019)
for w,h,m,r in [(5.36,8.56,edge,.014),(5.16,8.36,metal,.01)]:
    path=[(x,y,.076) for x,y in loop(w,h,.33)]
    tube('Rim',path+path[:1],r,m)
path=[(x,y,.078) for x,y in loop(1.447,.337,.166,3.71)]
tube('Slot',path+path[:1],.021,edge)
# Reflective lines bend around a single field with a contrasting stripe.
for k in range(36):
    base=k/35
    pts=[]
    for i in range(129):
        x=2.532*(i/64-1)
        offset=[x,-x,.84*x+.82][index]
        y=-3.87+3.93*base+(.54*base**.7)*sin(2*base+offset)+(.92*base)*sin(1.26*offset-1.74*base)
        pts.append((x,y,.078))
    marker=k in [22,23]
    tube('Infrared' if marker else 'Facet',pts,.029 if marker else .018,red if marker else metal)
for j in range(index+1):
    tube('Role',[(1.65-j*.137,2.865,.082),(1.8-j*.137,3.156,.082)],.033,red if index==1 else edge)

light('Long fall',((-6,-8,5)[index],(4,1,-5)[index],7),(0,0,0),1.25,11,410,(.68,.78,1))
light('Upper return',(-5.6,-5,2),(0,0,0),.9,5,366,(.95,.97,1))
light('Key',((7,5.8,-6.6)[index],(4,-5,6)[index],7),(0,0,0),1.16,8,467,(1,.92,.855))
light('Narrow edge',(3,4,1.25),(1,2,0),6,.52,660,(.81,.91,1))
if index==1:
    light('Pearl wash',(0,0,11),(0,0,0),16,16,836,(.91,.95,1))
if args.save:
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')))
bpy.ops.render.render(write_still=True)
