"""One fictional side entrance under two lighting conditions.

Two registered renders for a lighting discussion. No footage, customer
premises, vendor models, private data, or simulated optical performance.
"""
import argparse
import sys
from math import pi, cos, sin, radians
from pathlib import Path
import random

import bpy
from mathutils import Vector, Matrix

parser = argparse.ArgumentParser()
parser.add_argument('scene',choices=['day','night'])
parser.add_argument('--size',type=int,default=680)
parser.add_argument('--samples',type=int,default=10)
parser.add_argument('--view',type=int,default=0)
parser.add_argument('--label')
parser.add_argument('--save',action='store_true')
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
mode = args.scene
lit = mode == 'day'
random.seed(6666)
out = Path('cook/checkpoints/local/entrance').resolve()
out.mkdir(exist_ok=True,parents=True)
name = args.label or mode
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
s.render.engine = 'CYCLES'
s.render.resolution_x = args.size
s.render.resolution_y = round(args.size*.625)
s.render.resolution_percentage = 100
s.render.image_settings.file_format = 'PNG'
s.render.image_settings.color_mode = 'RGB'
s.render.image_settings.color_depth = '16'
s.render.film_transparent = False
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
world.node_tree.nodes['Background'].inputs['Color'].default_value = (.42,.57,.88,1) if lit else (.18,.314,.58,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = 1.04 if lit else .16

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

cam = s.camera = bpy.data.objects.new('Porch',bpy.data.cameras.new('Entrance view'))
s.collection.objects.link(cam)
cam.data.lens = [27,31,24,36][args.view]
cam.location = [(1.63,-3.17,2.03),(-1.12,-3.95,1.83),(.22,-3.26,2.34),(-.34,-4.12,1.05)][args.view]
look(cam,(.14,-.32,.96))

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

def slab(label,xyz,size,m,r=.018,angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=xyz)
    obj=bpy.context.object
    obj.data.transform(Matrix.Diagonal((*size,1)))
    obj.rotation_euler.z=angle
    return finish(obj,label,m,min(r,min(size)*.43))

def cylinder(label,p,q,r,m):
    a,b=Vector(p),Vector(q)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=(a-b).length,location=(a+b)/2)
    obj=bpy.context.object
    obj.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    return finish(obj,label,m,min(r*.18,.012))


def texture(label, tone, scale=110, rough=.65, depth=.002, grain=(1,1,1), spread=.18, metal=0):
    m=mat(label,tone,metal,rough)
    net=m.node_tree
    n=net.nodes.new
    connect=net.links.new
    base=net.nodes.get('Principled BSDF')
    xyz=n('ShaderNodeTexCoord')
    mult=n('ShaderNodeVectorMath')
    mult.operation='MULTIPLY'
    mult.inputs[1].default_value=grain
    connect(xyz.outputs['Object'],mult.inputs[0])
    noise=n('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value=scale
    noise.inputs['Detail'].default_value=5
    noise.inputs['Roughness'].default_value=.68
    connect(mult.outputs['Vector'],noise.inputs['Vector'])
    ramp=n('ShaderNodeValToRGB')
    a,b=ramp.color_ramp.elements
    a.position=.31
    b.position=.69
    a.color=(*(v*(1-spread) for v in tone),1)
    b.color=(*(v*(1+spread) for v in tone),1)
    connect(noise.outputs['Fac'],ramp.inputs['Fac'])
    connect(ramp.outputs['Color'],base.inputs['Base Color'])
    bump=n('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.44
    bump.inputs['Distance'].default_value=depth
    connect(noise.outputs['Fac'],bump.inputs['Height'])
    connect(bump.outputs['Normal'],base.inputs['Normal'])
    return m

anodized = texture('Graphite',(.028,.037,.052),326,.28,.00042,metal=.55)
black = mat('Seals',(.009,.011,.014),0,.71)
nickel = texture('Satin alloy',(.49,.52,.57),216,.28,.00023,grain=(1,1,9),metal=.92)
paint = texture('Door',(.051,.078,.101),190,.42,.00075,metal=.22)
oak = [texture('Cedar',(.324+k,.157+.5*k,.068+.32*k),49,.37,.00082,(.09,1,2.9),.48) for k in [0,-.052,.018,.066]]
block = [texture('Rough cast',(.43+k,.419+k,.398+k),66,.67,.0055,spread=.17) for k in [0,-.045,.022,.042]]
step = texture('Sawn stone',(.212,.215,.235),39,.37,.0046,spread=.29)
aggregate = texture('Exposed aggregate',(.139,.154,.172),106,.59,.012,spread=.48)
glass = mat('Laminated glass',(.26,.32,.45),.08,.083,.93)
mirror = mat('Smoked reflection',(.045,.071,.102),.72,.072)
white = mat('Shell',(.69,.68,.65),.1,.48)
rust = texture('Corten',(.167,.061,.036),33,.66,.0017,spread=.59,metal=.46)
soil = texture('Potting mix',(.018,.012,.006),245,.87,.017,spread=.8)
leaf = [mat('Leaves',col,0,.55) for col in [(.038,.078,.019),(.068,.133,.056),(.018,.046,.011),(.153,.195,.05),(.097,.133,.042)]]
paper = texture('Kraft paper',(.433,.244,.091),184,.87,.0012,spread=.22)
tape = texture('Tape',(.31,.151,.061),30,.28,.00069,spread=.078)
label = texture('Waybill',(.82,.8,.753),120,.71,.00042)
red = mat('Carmine',(.65,.018,.015),0,.52)
warm = (1,.58,.276)
lamp = mat('Bulb',warm,rough=.21,emission=.43 if lit else 26)

# A landing with slab joints and a short step.
slab('Court',(0,-2,-.227),(14,11,.15),aggregate)
slab('Foundation',(0,-.52,-.105),(14,2.38,.12),anodized)
for i in range(-6,6):
    for j in range(3):
        slab('Cast paver',(.86*i+.42,-.274-.57*j,-.032),(.856,.566,.064),step,.003)
    slab('Nosing',(.86*i+.42,-1.875,-.111),(.856,.344,.082),step,.003)
# Brushed concrete, deeply recessed cedar, dark storefront.
slab('Door lining',(-.094,.465,1.7),(2.49,.074,3.4),black)
for side in [-1,1]:
    root=-1.34 if side<0 else 1.14
    slab('Joint',(root+side*2,.313,1.68),(4,.58,3.39),black)
    for z in range(5):
        for x in range(3):
            slab('Formed concrete',(root+side*(.786+x*1.576),.28,.416+z*.837),(1.57,.558,.831),random.choice(block),.004)
    for z in range(18):
        slab('Reveal',(root-side*.012,.212,.079+z*.154),(.024,.423,.148),random.choice(oak),.002)
for x in [-1.22,.91]:
    for z in range(17):
        slab('Surround',(x,.4,.078+z*.155),(.209 if x<0 else .413,.061,.15),random.choice(oak),.003)
slab('Soffit',(-.1,.2,2.55),(2.45,.52,.23),anodized,.005)
slab('Portal',(-.193,.358,1.23),(1.822,.086,2.46),anodized,.004)
slab('Door face',(.068,.297,1.13),(1.082,.064,2.168),paint,.004)
slab('Weatherstrip',(.068,.288,.049),(1.06,.06,.012),black,.002)
slab('Sill',(-.196,.257,.022),(1.802,.22,.044),nickel,.004)
slab('Recessed rail',(-.751,.286,1.13),(.439,.078,2.162),black,.002)
slab('Sidelight',(-.751,.238,1.13),(.414,.032,2.145),mirror,.003)
for z in [.525,1.13,1.735]:
    slab('Shadow gap',(.068,.2645,z),(1.068,.002,.003),black,.0006)
slab('Transom',(-.191,.301,2.328),(1.72,.038,.124),glass,.002)
# Vertical door pull, lock and fixings.
for z in [.644,1.672]:
    cylinder('Escutcheon',(.482,.265,z),(.482,.256,z),.03,anodized)
    cylinder('Mount',(.482,.256,z),(.482,.193,z),.014,nickel)
cylinder('Stainless pull',(.482,.193,.55),(.482,.193,1.77),.018,nickel)
cylinder('Barrel',(.48,.265,.898),(.48,.258,.898),.029,nickel)
slab('Slot',(.48,.257,.898),(.004,.004,.012),black,.002)
for x in [-.457,.595]:
    slab('Shadow joint',(x,.259,1.13),(.003,.012,2.135),black,.001)
# Doormat has segmented rubber ribs.
slab('Mat',(-.012,-.069,.007),(1.19,.71,.014),black,.018)
for row in range(33):
    slab('Rib',(-.012,-.372+.019*row,.0111),(1.13,.012,.012),anodized,.005)

# Wall light and bell above the east planter. The lamp is off by day.
x=1.474
slab('Foot',(x,-.024,1.848),(.096,.078,.189),anodized,.005)
cylinder('Wall light',(x,-.124,1.716),(x,-.124,1.98),.058,anodized)
for sign,z in [(-1,1.715),(1,1.981)]:
    cylinder('Glass diffuser',(x,-.124,z),(x,-.124,z+sign*.008),.053,lamp)
    if not lit:
        data=bpy.data.lights.new('Beam','SPOT')
        data.energy=64 if sign<0 else 32
        data.color=warm
        data.shadow_soft_size=.034
        data.spot_size=radians(105)
        data.spot_blend=.59
        obj=bpy.data.objects.new('Cone',data)
        s.collection.objects.link(obj)
        obj.location=(x,-.124,z+sign*.02)
        look(obj,(x,-.213,z+sign*.6))
slab('Call box',(.914,.324,1.29),(.078,.089,.176),anodized,.012)
cylinder('Button',(.914,.284,1.254),(.914,.276,1.254),.024,nickel)
# Loose reflections in the glazing suggest the other side of the street.
for i in range(11):
    xx=i*1.87-9.15
    slab('Distant facade',(xx,-11,1),(1.845,1,random.uniform(5,8)),random.choice(block))
    for j in range(2):
        slab('Window',(xx,-10.45,1.66*j+1),(.98,.16,1.316),anodized)

# A folded carton, sealed with a strip of paper tape. The label is blank.
def parcel(x,y,width,depth,height,angle):
    def part(name,pos,dims,material,r=.002):
        u,v,w=pos
        return slab(name,(x+u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle),w),dims,material,r,angle)
    part('Carton',(0,0,height*.5),(width,depth,height),paper,.006)
    for side in [-1,1]:
        part('Flap',(side*width*.25,0,height+.001),(width*.5-.003,depth-.003,.002),paper,.001)
        part('Seal',(0,side*(depth*.5+.0003),height-.05),(.061,.0008,.1),tape,.0002)
        part('Edge',(side*width*.497,0,height-.005),(.0016,depth*.95,.002),tape)
    part('Tape',(0,0,height+.0026),(.061,depth,.0007),tape,.00012)
    part('Label',(width*.245,-.038,height+.00264),(.129,.179,.0004),label,.00014)
    part('Label border',(width*.245,.038,height+.00298),(.128,.024,.0003),red,.0001)
    for i in range(4):
        part('Print',(width*.245,-.081-.008*i,height+.00298),(.097-.011*i,.0025,.0003),black,.0001)
parcel(.887,-.262,.488,.38,.338,-.146)
parcel(-.842,-.218,.352,.239,.214,.153)

# Each leaf is a tapered, creased strip on a different arc.
def grass(x,y,rad,height,amount,tone):
    bpy.ops.mesh.primitive_cone_add(vertices=72,radius1=rad*.77,radius2=rad,depth=height,location=(x,y,height*.5+.018))
    finish(bpy.context.object,'Planter',tone,.008)
    cylinder('Earth',(x,y,height+.014),(x,y,height+.026),rad-.015,soil)
    verts=[]
    quads=[]
    colours=[]
    for i in range(amount):
        theta=random.uniform(-pi,pi)
        nx,ny=cos(theta),sin(theta)
        length=random.uniform(.19,.81)
        rho=random.uniform(.02,.95)
        width=random.uniform(.004,.026)
        arc=random.uniform(.2,.76)*length*rho
        lean=random.uniform(.17,1.24)*rho
        angle=theta+random.uniform(-1,1)
        colour=random.randrange(len(leaf))
        start=len(verts)
        for j in range(9):
            t=j*.125
            reach=rho*rad*.91+arc*(.25*t+.75*t*t)
            dx=x+nx*reach
            dy=y+ny*reach
            z=height+.019+length*(t-.87*lean*t*t)
            w=width*(1-t**1.74)
            angle+=.047
            verts.extend([(dx+sin(angle)*w,dy-cos(angle)*w,z),(dx,dy,z+w*.31),(dx-sin(angle)*w,dy+cos(angle)*w,z)])
            if j:
                a=start+3*j
                quads.extend([(a-3,a-2,a+1,a),(a-2,a-1,a+2,a+1)])
                colours.extend([colour,colour])
    mesh=bpy.data.meshes.new('Blades')
    mesh.from_pydata(verts,[],quads)
    for m in leaf: mesh.materials.append(m)
    for poly,k in zip(mesh.polygons,colours): poly.material_index=k
    plant=bpy.data.objects.new('Grass',mesh)
    s.collection.objects.link(plant)
grass(-1.65,-.43,.304,.672,680,rust)
grass(-1.37,-.773,.183,.338,295,anodized)
grass(2.21,-.426,.348,.463,604,anodized)

# A tree beside the walk casts a broken shadow across the entry.
def canopy(origin):
    clusters=[]
    for i in range(24):
        point=Vector(origin)+Vector((random.uniform(-1.18,1.18),random.uniform(-.66,.66),random.uniform(-1,1)))
        clusters.append(point)
    verts=[]
    faces=[]
    for pt in clusters:
        for i in range(85):
            t=random.uniform(0,2*pi)
            c=pt+Vector((random.gauss(0,.21),random.gauss(0,.17),random.gauss(0,.26)))
            a=Vector((.098*cos(t),.098*sin(t),random.uniform(-.113,.15)))
            b=Vector((.055*sin(t),-.055*cos(t),random.uniform(-.012,.033)))
            k=len(verts)
            verts.extend([c-a,c-b,c+a,c+b])
            faces.append((k,k+1,k+2,k+3))
    mesh=bpy.data.meshes.new('Canopy')
    mesh.from_pydata(verts,[],faces)
    mesh.materials.append(leaf[4])
    obj=bpy.data.objects.new('Shade',mesh)
    s.collection.objects.link(obj)
canopy((-3.36,-2.35,3.93))
canopy((-1.06,-2.48,5.76))

if lit:
    sun=bpy.data.lights.new('Morning','SUN')
    sun.energy=7.8
    sun.angle=.022
    sun.color=(1,.886,.69)
    u=bpy.data.objects.new('Sun',sun)
    s.collection.objects.link(u)
    u.location=(-6,-4,7.6)
    look(u,(0,0,0))
    light('Sky',(-2,-2,6),(0,0,0),6,5,519,(.71,.81,1))
    light('Bounce',(5,-2,2.8),(0,0,1),4,3,625,(1,.92,.85))
else:
    light('Street',(-4.8,-2,4.6),(-1,0,1),1.2,1.4,63,(.44,.6,1))
    light('Porch',(-.31,.054,2.37),(.06,.19,1.02),.79,.102,10.8,warm)
    light('Late sky',(1.3,-5,4.1),(.5,0,.6),4,3,68,(.56,.72,1))
if args.save:
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')))
bpy.ops.render.render(write_still=True)
