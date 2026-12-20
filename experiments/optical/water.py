"""A studio illustration of a single liquid impact.
Revolved surface with a travelling capillary wave packet, local depression,
rebound column and one detached drop. Blender 4.5, Cycles.
"""
import argparse
from math import cos, sin, pi, exp, radians, sqrt, tanh
from pathlib import Path
import sys
import bpy
from mathutils import Vector

parser=argparse.ArgumentParser()
parser.add_argument('name')
parser.add_argument('--size',type=int,default=640)
parser.add_argument('--samples',type=int,default=8)
parser.add_argument('--from-t',type=float,default=.41)
parser.add_argument('--to-t',type=float)
parser.add_argument('--frames',type=int,default=1)
parser.add_argument('--angle',type=float,default=18)
parser.add_argument('--span',type=float,default=6.92)
parser.add_argument('--save',action='store_true')
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
root=Path('cook/checkpoints/local/water').resolve()
root.mkdir(exist_ok=True,parents=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=args.samples
scene.cycles.max_bounces=9
scene.cycles.transparent_max_bounces=12
scene.cycles.transmission_bounces=8
scene.cycles.glossy_bounces=6
scene.cycles.diffuse_bounces=1
scene.cycles.caustics_reflective=False
scene.cycles.caustics_refractive=False
scene.cycles.use_denoising=True
scene.cycles.sample_clamp_indirect=30
scene.cycles.seed=204
scene.render.resolution_x=args.size
scene.render.resolution_y=round(args.size*.86)
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.render.image_settings.color_depth='16' if args.frames==1 else '8'
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=-.35
world=scene.world=bpy.data.worlds.new('Dark')
world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(.021,.033,.065,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=.43
def add(label,data):
    obj=bpy.data.objects.new(label,data)
    scene.collection.objects.link(obj)
    return obj

def face(obj,pt):
    obj.rotation_euler=(Vector(pt)-obj.location).to_track_quat('-Z','Y').to_euler()

cam=scene.camera=add('Study',bpy.data.cameras.new('Macro lens'))
cam.data.lens=74
z=.72
distance=args.span*cam.data.lens/36
angle=radians(args.angle)
cam.location=(0,-distance*cos(angle),z+distance*sin(angle))
face(cam,(0,0,z))

def material(name,shader,colour,strength=1):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    nodes=m.node_tree.nodes
    src=nodes.new('ShaderNode'+shader)
    src.inputs['Color'].default_value=(*colour,1)
    if shader=='BsdfGlass':
        src.inputs['IOR'].default_value=1.333
        src.inputs['Roughness'].default_value=.014
    else:
        src.inputs['Strength'].default_value=strength
    m.node_tree.links.new(src.outputs[0],nodes['Material Output'].inputs[0])
    return m

water=material('Water','BsdfGlass',(.886,.956,1))
scarlet=(1,.002,.009)
cold=(.44,.72,1)
pale=(.9,.96,1)
def strip(x,y,z,w,h,col,power,target=(0,0,0),rotate=0):
    bpy.ops.mesh.primitive_plane_add(size=1,location=(x,y,z))
    plane=bpy.context.object
    plane.name='Light strip'
    plane.scale=(w,h,1)
    face(plane,target)
    plane.rotation_euler.rotate_axis('Z',radians(rotate))
    plane.data.materials.append(material('Softbox','Emission',col,power))
    plane.visible_camera=False
    plane.visible_shadow=False
    plane.visible_diffuse=False
    return plane

def diffuser(x,y,z,w,h,col,power,rotation=0):
    plane=strip(x,y,z,w,h,col,power,rotate=rotation)
    material=plane.data.materials[0]
    net=material.node_tree
    node=net.nodes.new
    uv=node('ShaderNodeTexCoord')
    minus=node('ShaderNodeVectorMath')
    minus.operation='SUBTRACT'
    minus.inputs[1].default_value=(.5,.5,0)
    net.links.new(uv.outputs['UV'],minus.inputs[0])
    radius=node('ShaderNodeVectorMath')
    radius.operation='LENGTH'
    net.links.new(minus.outputs[0],radius.inputs[0])
    ramp=node('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation='EASE'
    a,b=ramp.color_ramp.elements
    a.color=(*col,1)
    b.color=(*col,0)
    a.position=.04
    b.position=.50
    net.links.new(radius.outputs['Value'],ramp.inputs['Fac'])
    mix=node('ShaderNodeMixShader')
    net.links.new(ramp.outputs['Alpha'],mix.inputs[0])
    net.links.new(node('ShaderNodeBsdfTransparent').outputs[0],mix.inputs[1])
    net.links.new(net.nodes['Emission'].outputs[0],mix.inputs[2])
    net.links.new(mix.outputs[0],net.nodes['Material Output'].inputs[0])

diffuser(-5,-5,5,5,9,cold,4.3,36)
diffuser(4.1,4.6,3.6,9,4.2,cold,2.13,3)
diffuser(1.1,3,-11,10,5.5,(.33,.46,.79),.39,4)
diffuser(5,-4,-3,3,6,pale,3)
strip(-5.2,1.86,3,.55,8,pale,9)
strip(2.9,5,9,.34,5,pale,9.2)
strip(-1,9,9.6,8,.138,pale,6.8)
diffuser(-3,9,7.7,16,3.7,pale,3,-5)
strip(-1,-3,8,4,.25,cold,3)

diffuser(.1,6,1.5,7,.4,scarlet,12)
diffuser(0,4,-2,4.3,.28,scarlet,8)
diffuser(4,-4,1,2,5,scarlet,3.4)
strip(-5.5,0,1.1,.21,4.6,pale,5.3)
diffuser(0,8,-5,10,9,cold,.093)
diffuser(-4.6,0,1.4,5,9,pale,1.33)
diffuser(3.7,-5,2.9,5,4,cold,1.5)
strip(2.5,-4,6,.27,3,pale,3.9)
strip(-4.5,2,6,.51,4.6,cold,3.5)

def g(a):
    return exp(-a*a)

def profile(r,t):
    age=max(t,0)
    develop=.5+.5*tanh((t-.044)*23)
    short=r-.5-4.2*age
    long=r-.34-7.8*age
    pulse=.145*g(short/.71)*cos(short*6.2)
    after=.072*g(long/1.13)*cos(long*5.4)
    basin=-.62*g((t-.076)/.1)*g(r/.73)
    # Radial pressure rises into a narrow column after the cavity collapses.
    jet=1.31*g((t-.332)/.163)
    crown=jet*(.78*g((r/.328)**1.18)+.22*g(r/.61))
    decay=.5-.5*tanh((t-.716)*11)
    return decay*(develop*(pulse+after)+crown+basin)

# One period between two consecutive impacts. Include the residual travelling
# rings from the last drop as the new one strikes the surface.
period=.666
def water_level(r,t):
    age=(t+.18)%period-.18
    return profile(r,age)+profile(r,age+period)

def revolve():
    sides=168 if args.size<850 else 256
    rings=488 if args.size<850 else 574
    angles=[(cos(2*pi*j/sides),sin(2*pi*j/sides)) for j in range(sides)]
    radii=[.0001+11*(i/rings)**1.37 for i in range(rings+1)]+[14,25,60,160]
    mesh=bpy.data.meshes.new('Surface')
    vertices=[(u*r,v*r,0) for r in radii for u,v in angles]
    faces=[]
    for i in range(len(radii)-1):
        for j in range(sides):
            a=i*sides+j
            b=i*sides+(j+1)%sides
            faces.append((a,a+sides,b+sides,b))
    faces.append(tuple(range(sides)))
    mesh.from_pydata(vertices,[],faces)
    mesh.materials.append(water)
    for p in mesh.polygons:
        p.use_smooth=True
    add('Impact',mesh)
    def pose(t):
        positions=[]
        for r in radii:
            z=water_level(r,t)
            positions.extend(value for u,v in angles for value in (u*r,v*r,z))
        mesh.vertices.foreach_set('co',positions)
        mesh.update()
    return pose

surface=revolve()
bpy.ops.mesh.primitive_uv_sphere_add(segments=104,ring_count=72,radius=1)
bead=bpy.context.object
bead.name='Drop'
bead.data.materials.append(water)
for poly in bead.data.polygons:
    poly.use_smooth=True

def set_time(t):
    surface(t)
    age=(t-.175)%period+.175
    centre=2.18-36*(age-.427)**2
    r=.454*(.5-.5*tanh((age-.68)*68))
    stretch=1+.195*g((age-.31)/.057)+.064*g((age-.644)/.081)
    bead.location=(0,0,centre)
    bead.scale=(r/sqrt(stretch),r/sqrt(stretch),r*stretch)
    bead.hide_render=centre+r*stretch<water_level(0,t)-.03 or age>.708
    bpy.context.view_layer.update()

for frame in range(args.frames):
    end=args.to_t if args.to_t is not None else args.from_t
    set_time(args.from_t+(end-args.from_t)*frame/max(1,args.frames-1))
    filename=args.name if args.frames==1 else args.name+'-%03d'%frame
    scene.render.filepath=str(root/(filename+'.png'))
    if args.save and frame==args.frames-1:
        bpy.ops.wm.save_as_mainfile(filepath=str(root/(filename+'.blend')))
    bpy.ops.render.render(write_still=True)
