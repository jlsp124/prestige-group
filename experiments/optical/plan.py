"""Illustrative shop study. A model for a conversation, not a working design."""
import argparse
import sys
from math import pi, cos, sin, radians, sqrt
from pathlib import Path

import bpy
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

parser = argparse.ArgumentParser()
parser.add_argument('scene',choices=['base','cable','camera','door'])
parser.add_argument('--size',type=int,default=680)
parser.add_argument('--samples',type=int,default=10)
parser.add_argument('--view',type=int,default=0)
parser.add_argument('--label')
parser.add_argument('--save',action='store_true')
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])
mode = args.scene
out = Path('cook/checkpoints/local/plan').resolve()
out.mkdir(exist_ok=True,parents=True)
name = args.label or mode
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
s.render.engine = 'CYCLES'
s.render.resolution_x = args.size
s.render.resolution_y = round(args.size*.84)
s.render.resolution_percentage = 100
s.render.image_settings.file_format = 'PNG'
s.render.image_settings.color_mode = 'RGBA'
s.render.image_settings.color_depth = '16'
s.render.film_transparent = True
s.render.filepath=str(out/(name + '.png'))
s.cycles.samples = args.samples
s.cycles.max_bounces = 14
s.cycles.diffuse_bounces = 3
s.cycles.glossy_bounces = 9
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
world.node_tree.nodes['Background'].inputs['Color'].default_value = (.46,.51,.63,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = .32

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

cam = s.camera=bpy.data.objects.new('Axonometric',bpy.data.cameras.new('Plan camera'))
s.collection.objects.link(cam)
cam.data.type='ORTHO'
cam.data.ortho_scale=12.85
cam.location=[(8.8,-13.2,15.8),(11,-13,17.8),(-9,-14,14.8)][args.view]
look(cam,(0,0,.28))
light('Tall softbox',(-6,-4,11),(0,0,0),7.5,6,2400,(1,.968,.935))
light('Roof',(2,2,13),(0,0,0),10,7,1350,(.96,.985,1))
light('Long key',(1,6,4),(0,1,.6),9,.8,730,(.78,.87,1))
light('Return',(6,-2,3),(0,0,.45),.6,6,330,(.78,.86,1))

def mat(label,base,metal=0,rough=.33,trans=0,emission=0):
    m=bpy.data.materials.new(label)
    m.use_nodes=True
    node=m.node_tree.nodes.get('Principled BSDF')
    for k,v in [('Base Color',(*base,1)),('Metallic',metal),('Roughness',rough),
                ('Transmission Weight',trans),('IOR',1.48),('Coat Weight',.27 if trans else .08),
                ('Coat Roughness',.07),('Emission Strength',emission),('Emission Color',(*base,1))]:
        node.inputs[k].default_value=v
    return m

stone=mat('Limestone',(.44,.445,.451),rough=.52)
paper=mat('Background',(.748,.738,.699),rough=.87)
white=mat('Chalk',(.76,.77,.78),rough=.23)
wood=mat('White oak',(.54,.401,.278),rough=.41)
box=mat('Card',(.34,.283,.213),rough=.62)
iron=mat('Smoked steel',(.024,.035,.06),.72,.22)
al=mat('Nickel',(.38,.41,.45),.88,.21)
coat=mat('Ink',(.009,.015,.028),.26,.2)
glass=mat('Optical grey',(.51,.63,.77),.04,.038,.98)
smoke=mat('Blue glass',(.17,.24,.37),.01,.069,.93)
ruby=mat('Infrared',(.58,.003,.009),.36,.18,.19,.43)
led=mat('Red filament',(.89,.002,.008),.03,.16,0,1.54)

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

def tube(label,path,r,m):
    data=bpy.data.curves.new(label,'CURVE')
    data.dimensions='3D'
    data.resolution_u=5
    data.bevel_depth=r
    data.bevel_resolution=4
    data.use_fill_caps=True
    arc=data.splines.new('POLY')
    arc.points.add(len(path)-1)
    for p,xyz in zip(arc.points,path):
        p.co=(*xyz,1)
    obj=bpy.data.objects.new(label,data)
    s.collection.objects.link(obj)
    obj.data.materials.append(m)
    return obj

def cylinder(label,p,q,r,m):
    a,b=Vector(p),Vector(q)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=(a-b).length,location=(a+b)/2)
    obj=bpy.context.object
    obj.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    return finish(obj,label,m,min(r*.18,.012))

def fan(name,pts,mat):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(pts,[],[list(range(len(pts)))])
    obj=bpy.data.objects.new(name,mesh)
    s.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj

slab('Studio',(0,0,-.92),(75,75,.08),paper).is_shadow_catcher=True
slab('Base',(0,0,-.569),(8.52,6.52,.32),smoke,.087)
slab('Gasket',(0,0,-.389),(8.4,6.4,.075),iron,.036)
slab('Rim',(0,0,-.242),(8.54,6.54,.217),glass,.063)
slab('Core',(0,0,-.135),(8.12,6.12,.24),iron,.043)
slab('Floor',(0,0,-.037),(7.97,5.97,.074),stone,.021)
for i in range(-3,4):
    slab('Joint',(i,0,.001),(.009,5.96,.002),al,0)
for i in range(-2,3):
    slab('Joint',(0,i,.001),(7.96,.009,.002),al,0)
# The cutaway remains low at the two front edges.
slab('North',(0,3, .65),(8.19,.185,1.3),white)
slab('West',(-4,-.045,.65),(.185,5.926,1.3),white)
slab('South-west return',(-3.5,-3,.51),(1.09,.17,1.02),white)
slab('East return',(4,1.93,.62),(.175,2.14,1.24),white)
slab('Stockroom divider',(-.56,1.73,.49),(.155,2.45,.98),white)
slab('Stockroom left',(-3.36,.46,.49),(1.17,.146,.98),white)
slab('Stockroom right',(-1.16,.46,.49),(1.36,.146,.98),white)
# Recessed glazing held in dark anodised rails.
for a,b in [(-3,-1.61),(-1.61,-.22),(-.22,1.19),(2.44,3.98)]:
    x=(a+b)/2
    slab('Shopfront',(x,-3,.43),(b-a-.062,.042,.8),glass,.012)
    for z in [.05,.85]:
        slab('Rail',(x,-3,z),(b-a,.074,.065),iron)
    slab('Post',(a,-3,.44),(.061,.08,.89),iron)
for a,b in [(-3,-1.7),(-1.7,-.4),(-.4,.85)]:
    y=(a+b)/2
    slab('Side window',(4,y,.43),(.048,b-a-.057,.8),glass,.011)
    for z in [.05,.85]:
        slab('Rail',(4,y,z),(.077,b-a,.063),iron)
    slab('Post',(4,a,.44),(.08,.061,.9),iron)
# A shared entrance and a second controlled threshold.
for x,y,w,openAngle in [(1.815,-3,1.25,.68),(-2.31,.46,.934,.98)]:
    col=led if mode=='door' else iron
    slab('Threshold',(x,y,.034),(w,.23,.07),col)
    for end in [-1,1]:
        slab('Jamb',(x+end*(w*.5-.026),y,.61),(.08,.125,1.22),iron)
    slab('Door head',(x,y,1.25),(w+.032,.128,.081),ruby if mode=='door' else iron)
    p=x-w*.5+.03
    w-=.075
    door=lambda t,z:(p+t*w*cos(openAngle),y+t*w*sin(openAngle),z)
    slab('Door',door(.5,.635),(w,.05,1.16),glass,.021,openAngle)
    for z in [.105,1.182]:
        slab('Door frame',door(.5,z),(w,.06,.049),col,.009,openAngle)
    for t in [0,1]:
        slab('Door edge',door(t,.64),(.045,.06,1.12),col,.009,openAngle)
    slab('Bar',door(.84,.64),(.042,.11,.42),al,.012,openAngle)
    arc=[door(.975,.042)] + [(p+.975*w*cos(openAngle*i/44),y+.975*w*sin(openAngle*i/44),.042) for i in range(44,-1,-1)]
    if mode=='door':
        tube('Door swing',arc,.017,ruby)
    slab('Reader',(p+w+.128,y-.087,.64),(.13,.09,.22),coat)
    slab('Indicator',(p+w+.128,y-.14,.69),(.094,.02,.043),col,.005)
# Furniture and stock give the three spaces their human scale.
for j in range(3):
    x=-3.39+j*.78
    for k in range(1+j%2):
        z=.22+.44*k
        slab('Package',(x,2.41,z),(.69,.71,.43),box,.011)
        slab('Paper tape',(x,2.41,z+.216),(.08,.706,.007),wood,.002)
        slab('Label',(x+.13,2.048,z+.025),(.18,.006,.119),white,.002)

for i in range(10):
    slab('Cabinet slat',(-3.59,-2.56+i*.275,.365),(.57,.256,.73),wood,.009)
slab('Cabinet top',(-3.6,-1.34,.76),(.64,2.8,.093),white)
slab('Counter',(-1.26,-1.26,.395),(.78,1.83,.79),iron,.047)
slab('Counter top',(-1.26,-1.26,.85),(.957,1.96,.144),wood,.041)
slab('Terminal base',(-1.3,-1.74,.953),(.31,.46,.065),al)
slab('Terminal',(-1.31,-1.74,1.12),(.057,.45,.308),coat,.015)
slab('Paper',(-1.23,-.85,.936),(.42,.311,.023),white,.004,.18)
slab('Work desk',(1.42,2.34,.72),(2.48,.95,.14),wood,.023)
for j in [.36,2.48]:
    slab('Desk leg',(j,2.34,.35),(.11,.86,.68),iron)
for x in [.91,1.94]:
    slab('Monitor bar',(x,2.48,1.05),(.069,.069,.52),iron)
    slab('Monitor',(x,2.43,1.23),(.841,.059,.48),coat)
    slab('Screen',(x,2.396,1.235),(.79,.01,.41),smoke,.004)
    slab('Keyboard',(x,2.04,.82),(.568,.193,.056),white,.01)
    cylinder('Seat glide',(x,1.38,.045),(x,1.38,.1),.26,iron)
    cylinder('Seat post',(x,1.38,.1),(x,1.38,.391),.035,al)
    slab('Seat',(x,1.38,.395),(.54,.53,.125),iron,.051)
    slab('Back',(x,1.158,.621),(.55,.111,.444),iron,.048)
# A small cast planter and cut leaves, with books and an appointment pad
# on the display shelf. No stock props or external meshes.
pot = mat('Cement',(.29,.304,.322),.1,.37)
leaf = mat('Eucalyptus',(.022,.073,.062),.02,.46)
tip = mat('Sage',(.095,.173,.125),0,.44)
def planter(x,y,scale):
    def point(a,b,z):
        return Vector((x+a*scale,y+b*scale,z*scale))
    cylinder('Planter', point(0,0,.01),point(0,0,.54),.32*scale,pot)
    cylinder('Rim', point(0,0,.501),point(0,0,.55),.338*scale,pot)
    cylinder('Soil', point(0,0,.548),point(0,0,.56),.297*scale,coat)
    for k in range(22):
        a=k*2.4
        length=.22+.43*((11*k+1)%23)/23
        height=1.21-length+.19*cos(k*4)
        radius=.09+.025*sin(k)
        vs=[]
        faces=[]
        for j in range(15):
            t=j/14
            r=.12+length*t**1.35
            z=.542+height*(t+.33*sin(t*pi))
            d=radius*sin(pi*t)**.72+.001
            for h in [-1,0,1]:
                vs.append(point(cos(a)*r-sin(a)*h*d,sin(a)*r+cos(a)*h*d,z-abs(h)*.31*d))
            if j:
                lo=(j-1)*3
                faces += [(lo,lo+1,lo+4,lo+3),(lo+1,lo+2,lo+5,lo+4)]
        mesh=bpy.data.meshes.new('Leaf')
        mesh.from_pydata(vs,[],faces)
        obj=bpy.data.objects.new('Leaf',mesh)
        s.collection.objects.link(obj)
        mesh.materials.append(leaf if k%4 else tip)
        for f in mesh.polygons:
            f.use_smooth=True
planter(3.35,2.465,.64)
planter(-.29,-2.42,.79)
for j in range(4):
    for k in range(2+j%2):
        slab('Book',(-3.59,-2.184+j*.562,.85+k*.076),(.384,.308,.071),[iron,wood,box,white][(j+k)%4],.012,.09*cos(j+k))
for x in [.91,1.94]:
    slab('Mouse',(x+.38,2.027,.829),(.114,.155,.052),coat,.029)

# Alarm cabinet, an overhead cable bend and a small camera on a post.
slab('Cabinet',(-3.74,1.37,.84),(.266,.85,.87),coat,.049)
slab('Cover',(-3.586,1.37,.844),(.058,.8,.82),al,.02)
slab('Display',(-3.554,1.37,.96),(.028,.47,.24),iron,.01)
slab('Status',(-3.531,1.43,1),(.02,.139,.046),led if mode=='cable' else stone)
cylinder('Camera bracket',(3.77,1.16,.1),(3.77,1.16,1.785),.047,iron)
axis=Vector((-.47,-.84,-.28)).normalized()
pivot=Vector((3.73,1.09,1.83))
cylinder('Camera',pivot-axis*.17,pivot+axis*.36,.148,white)
cylinder('Collar',pivot+axis*.355,pivot+axis*.428,.143,iron)
cylinder('Lens',pivot+axis*.426,pivot+axis*.48,.109,ruby if mode=='camera' else smoke)
if mode=='cable':
    points=[(-3.77,1.36,1.22),(-3.77,1.36,1.64),(-3.77,2.39,1.64)]
    points += [(-3.42+.35*cos(pi-i*pi/40),2.39+.35*sin(pi-i*pi/40),1.64) for i in range(21)]
    points += [(3.41+.36*cos(pi/2-i*pi/40),2.38+.36*sin(pi/2-i*pi/40),1.64) for i in range(21)]
    points += [(3.77,1.16,1.64)]
    tube('Signal cable',points,.046,ruby)
    tube('Bright lead',[(x,y,z+.037) for x,y,z in points],.012,led)
    for x in [-2.88,-1.86,-.84,.18,1.2,2.22,3.24]:
        slab('Cable clip',(x,2.79,1.625),(.056,.203,.127),iron)
        slab('Cable support',(x,2.86,1.366),(.051,.046,.468),al)
if mode=='camera':
    # A diagrammatic light volume marking a possible view of the front.
    tint=mat('Tint',(.826,.003,.013),0,.28,0,.41)
    tree=tint.node_tree
    mix=tree.nodes.new('ShaderNodeMixShader')
    transparent=tree.nodes.new('ShaderNodeBsdfTransparent')
    mix.inputs[0].default_value=.22
    tree.links.new(transparent.outputs[0],mix.inputs[1])
    tree.links.new(tree.nodes.get('Principled BSDF').outputs[0],mix.inputs[2])
    tree.links.new(mix.outputs[0],tree.nodes.get('Material Output').inputs[0])
    p=pivot+axis*.474
    ends=[(.45,-2.87,.05),(3.14,-2.87,.05),(3.14,-2.87,1.22),(.45,-2.87,1.22)]
    for i,pt in enumerate(ends):
        fan('Light',[p,pt,ends[(i+1)%4]],tint)
        tube('Sightline',[p,pt],.016,ruby)
    tube('Area',ends+[ends[0]],.023,led)
bpy.context.view_layer.update()
for x,y,z in [(-3.77,1.36,1.22),(-3.77,2.74,1.64),(3.77,2.74,1.64),(3.77,1.16,1.64),(1.82,-3,.21),(-2.31,.46,.21)]:
    p=world_to_camera_view(s,cam,Vector((x,y,z)))
    print('IMAGE',round(1000*p.x,2),round(840*(1-p.y),2))
if args.save:
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')))
bpy.ops.render.render(write_still=True)
