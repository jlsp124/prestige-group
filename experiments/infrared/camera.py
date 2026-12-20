"""Original, unbranded turret study. Blender 4.5 LTS. See README for recipe."""
import argparse
import math
import sys
from math import sin, cos, pi
from pathlib import Path
import bpy
from mathutils import Vector

p = argparse.ArgumentParser()
p.add_argument("--output", type=Path, required=True)
p.add_argument("--scheme", choices=["polar", "silver", "rim", "noir", "strip"], default="polar")
p.add_argument("--size", type=int, default=720)
p.add_argument("--samples", type=int, default=6)
p.add_argument("--frame", type=float, default=0)
p.add_argument("--save", action="store_true")
args = p.parse_args(sys.argv[sys.argv.index("--")+1:])
args.output.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = args.samples
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 8
scene.cycles.transmission_bounces = 6
scene.cycles.sample_clamp_indirect = 3
scene.render.resolution_x = scene.render.resolution_y = args.size
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.color_depth = '16'
scene.render.threads_mode = 'FIXED'
scene.render.threads = 9
scene.world = bpy.data.worlds.new("Midnight")
scene.world.color = (.007,.011,.027)
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'

def material(name, rgb, metal=0, rough=.3, glow=0, grain=0, coat=0, transmission=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    nodes=m.node_tree.nodes
    links=m.node_tree.links
    b=nodes.get('Principled BSDF')
    for k,v in {'Base Color':(*rgb,1),'Roughness':rough,'Metallic':metal,
                'Coat Weight':coat,'Coat Roughness':.08,'Transmission Weight':transmission,
                'IOR':1.49,'Emission Color':(*rgb,1),'Emission Strength':glow}.items():
        b.inputs[k].default_value=v
    if grain:
        noise=nodes.new("ShaderNodeTexNoise")
        noise.inputs['Scale'].default_value=412
        noise.inputs['Detail'].default_value=2
        bump=nodes.new("ShaderNodeBump")
        bump.inputs['Strength'].default_value=grain
        bump.inputs['Distance'].default_value=.0026
        links.new(noise.outputs['Fac'],bump.inputs['Height'])
        links.new(bump.outputs['Normal'],b.inputs['Normal'])
    return m

pale=args.scheme=='silver'
paint=material('Satin alloy',(.48,.53,.61) if pale else (.145,.164,.20),.58,.31,grain=.46,coat=.08)
dark=material('Charcoal moulding',(.015,.019,.026),.41,.3,grain=.24)
rubber=material('EPDM seals',(.005,.006,.008),0,.58,grain=.1)
alu=material('Bead blasted edge',(.29,.34,.39),.9,.21,grain=.09)
black=material('Anodized aluminium',(.022,.023,.027),.82,.22)
face=material('Black glass faceplate',(.004,.005,.009),.36,.135,coat=.4)
mask=material('Optical baffle',(.002,.002,.003),.32,.27)
reflector=material('Emitter well',(.17,.018,.024),.7,.19)
emitter=material('Infrared LED die',(1,.006,.009),.05,.26,.84)
core=material('Hot centre',(1,.045,.024),.12,.18,2.5)
encap=material('Tinted epoxy',(.97,.04,.032),0,.13,transmission=.84,coat=.2)
glass=material('Crown glass',(.72,.87,.98),0,.014,transmission=1,coat=.16)
blue=material('Optical coating',(.012,.046,.109),.73,.10,coat=.31)
iris=material('Aperture',(.0004,.0007,.001),.54,.28)
steel=material('Steel',(.17,.17,.18),.83,.24)

def lathe(name,profile,mat,xy=(0,0),n=192,expo=1,rot=0):
    verts=[]; faces=[]
    for radius,z in profile:
        for j in range(n):
            t=j*2*pi/n+rot
            x,y=cos(t),sin(t)
            verts.append((xy[0]+math.copysign(abs(x)**expo,x)*radius,xy[1]+math.copysign(abs(y)**expo,y)*radius,z))
    for k in range(len(profile)-1):
        for j in range(n):
            a=k*n+j; b=k*n+(j+1)%n
            faces.append((a,b,b+n,a+n))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    o=bpy.data.objects.new(name,mesh); scene.collection.objects.link(o)
    for poly in mesh.polygons: poly.use_smooth=n>8
    o.data.materials.append(mat)
    return o

def ring(name,ro,ri,z,h,b,mat,pos=(0,0),n=192):
    return lathe(name,[(ro,z-h),(ro,z-b),(ro-b*.29,z-b*.29),(ro-b,z),
                        (ri+b,z),(ri+b*.29,z-b*.29),(ri,z-b),(ri,z-h),(ro,z-h)],mat,pos,n)

def dome(name,r,z,d,mat,pos=(0,0),n=96):
    return lathe(name,[(r*cos(i*pi/44),z+d*sin(i*pi/44)) for i in range(-22,23)],mat,pos,n)

def screw(x,y,r,z):
    ring('Recess',r*1.37,.001,z,.025,.004,rubber,(x,y),64)
    ring('Fastener',r,.42*r,z+.005,.018,.005,steel,(x,y),64)
    lathe('Hex socket',[(.47*r,z+.005),(.45*r,z-.003),(.00001,z-.003)],mask,(x,y),6,rot=x*4)

# Ceiling saddle and yoke, set back from the forward-facing spherical insert.
def mount(profile,mat):
    part=lathe('Saddle',profile,mat)
    part.rotation_euler.x=-pi/2-.22
    part.location=(0,.02,-.98)
mount([(.38,.03),(.68,.13),(.91,.41),(1.025,.63),(1.045,.71),(1.05,.81),(1.047,.825),(.99,.83)],paint)
mount([(1.044,.81),(1.045,.89)],rubber)
mount([(1.03,.85),(1.067,.86),(1.08,.88),(1.085,1.03),(1.08,1.055),(1.02,1.065)],paint)
mount([(1.018,1.05),(1.024,1.11)],black)
mount([(1.05,1.08),(1.1,1.10),(1.12,1.13),(1.13,1.24),(1.1,1.26),(.01,1.26)],dark)

# Spherical jacket, double gasket and protected lip. All dimensions in scene units.
lathe('Housing',[(.005,-1.95),(.7,-1.77),(.9,-1.54),(1.04,-1.28),(1.1,-1.04),
                 (1.109,-.88),(1.105,-.75),(1.081,-.61),(1.045,-.47),(.999,-.346),
                 (.952,-.245),(.919,-.187),(.903,-.179),(.86,-.175)],paint)
lathe('Gasket',[(.914,-.195),(.914,-.158),(.898,-.122),(.84,-.1)],rubber)
lathe('Lip',[(.921,-.162),(.928,-.151),(.927,-.119),(.903,-.075),(.887,-.049),
             (.874,-.042),(.849,-.042),(.839,-.046),(.833,-.054),(.829,-.104)],paint)
ring('Compression seal',.843,.796,-.059,.13,.009,rubber)
ring('Diamond cut rim',.821,.802,-.058,.04,.003,alu)
ring('Perimeter',.803,.746,-.064,.042,.009,black)
ring('Gloss face',.77,.422,-.067,.077,.006,face)
for t in (pi/4,3*pi/4,5*pi/4,7*pi/4):
    screw(.78*cos(t),.78*sin(t),.017,-.063)

# Light wells are individually modelled, including the chromed cup, die and meniscus.
for i in range(18):
    t=2*pi*i/18
    xy=(.631*cos(t),.631*sin(t))
    ring('Lamp flange',.056,.046,-.064,.01,.003,black,xy,64)
    ring('Reflector',.046,.035,-.062,.016,.004,reflector,xy,64)
    dome('Die',.029,-.062,.009,emitter,xy,48)
    dome('Core',.011,-.055,.004,core,xy,48)
    dome('Meniscus',.039,-.062,.025,encap,xy,48)
# Daylight meter and acoustic perforations.
for x in (-.026,0,.026):
    ring('Microphone',.009,.006,-.066,.01,.001,steel,(x,-.73),32)
    dome('Port',.006,-.065,.001,rubber,(x,-.73),32)
ring('Sensor',.033,.024,-.058,.02,.003,black,(0,.705),64)
dome('Daylight sensor',.025,-.058,.007,blue,(0,.705))

ring('Lens island',.477,.443,-.046,.07,.007,rubber)
ring('Lens ferrule',.45,.406,-.034,.082,.007,black)
ring('Turned edge',.429,.422,-.032,.022,.002,alu)
ring('Front ring',.406,.345,-.036,.051,.005,dark)
for i in range(9):
    ring('Machined tooth',.396-i*.005,.391-i*.005,-.033,.01,.0013,black)
ring('Field stop',.351,.311,-.025,.086,.007,mask)
ring('Anti reflection edge',.317,.29,-.041,.044,.003,blue)
ring('Front bevel',.293,.267,-.043,.05,.005,black)
ring('Gasket',.269,.241,-.043,.098,.006,rubber)
dome('Optical front element',.257,-.069,.071,glass,n=192)
ring('Lens support',.251,.213,-.097,.15,.006,black)
ring('Coating',.224,.205,-.105,.102,.004,blue)
for i in range(9):
    ring('Baffle',.211-i*.007,.204-i*.007,-.115-i*.012,.024,.002,black)
dome('Inner element',.148,-.242,.053,glass,n=144)
ring('Bayonet',.156,.112,-.256,.14,.007,blue)
ring('Optical stop',.118,.091,-.274,.1,.006,black)
dome('Pupil',.1,-.337,.01,iris)
ring('Backplane',.78,.001,-.377,.04,.004,rubber)

def light(name,xyz,w,h,power,tint,target=(0,0,-.4)):
    ld=bpy.data.lights.new(name,'AREA');ld.energy=power;ld.shape='RECTANGLE'
    ld.size=w;ld.size_y=h;ld.color=tint
    o=bpy.data.objects.new(name,ld);scene.collection.objects.link(o)
    o.location=xyz; o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
    return o
soft=args.scheme!='rim'
light('Softbox',(-3.25,2.25,1.15),1.8,3.5,112 if soft else 26,(.76,.85,1))
light('Top strip',(-.95,3,-1.32),2.55,.36,139,(.62,.76,1))
light('Rim',(3,.15,-1.75),.72,3,195 if soft else 265,(.22,.42,1))
light('Ground',(-.7,-3.45,-.8),2,.55,31,(.21,.34,.62))
light('Bounce',(1.7,-1.4,2.3),2,.25,5,(.52,.69,1))
light('Window',(-1.8,2.3,5.4),1.8,.48,28,(.99,.99,1))
light('Mullion',(-1.9,2.7,5.2),1.84,.063,42,(.68,.95,1))
light('Red kicker',(2.1,-1.4,-.7),.17,2,4.2,(1,.021,.02))
light('Lens catch',(.9,.45,4.65),.46,.146,5,(.47,.83,1))
light('Ceiling glint',(-2,-1,3),.16,1.6,2.8,(.22,.4,.86))
light('Iris glint',(.09,-1,3),.42,.09,2.5,(.05,.74,1))
cam=bpy.data.cameras.new('Dolly')
eye=bpy.data.objects.new('Dolly',cam);scene.collection.objects.link(eye)
scene.camera=eye
cam.lens=82
eye.location=(0,0,6.18/(2**args.frame))
stem=args.scheme+'-'+str(args.size)+'-'+str(args.frame)
if args.scheme in ('noir','strip'):
    # Separate exposures on the very same physical camera. Leave the LEDs unlit
    # so the web layer can illuminate each individual socket on asset readiness.
    cam.lens = 126
    scene.world.color = (.003,.0032,.0035)
    def adjust(mat, **inputs):
        for key, value in inputs.items():
            mat.node_tree.nodes.get('Principled BSDF').inputs[key.replace('_',' ')].default_value = value
    adjust(paint,Base_Color=(.008,.008,.009,1),Metallic=.9,Roughness=.25)
    adjust(blue,Base_Color=(.052,.056,.059,1),Roughness=.064)
    adjust(emitter,Base_Color=(.047,.006,.006,1),Emission_Strength=.004)
    adjust(core,Base_Color=(.082,.002,.003,1),Emission_Strength=.009)
    adjust(encap,Base_Color=(.43,.06,.075,1),Roughness=.063)
    adjust(glass,Base_Color=(.945,.962,.977,1))
    for lamp in bpy.data.lights: lamp.energy=0
    for i in range(18):
        t=2*pi*i/18
        xy=(.631*cos(t),.631*sin(t))
        ring('Optic collar',.060,.055,-.063,.01,.0015,alu,xy,64)
    ring('Enamel',.49,.47,-.058,.025,.003,black)
    for i in range(15):
        ring('Microgroove',.744-i*.003,.741-i*.003,-.063,.004,.0009,black)
    if args.scheme == 'noir':
        light('Pearl',(-3.65,3.2,.22),2.5,.78,71,(.94,.965,1))
        light('Flag',(-3.35,3.85,.21),1.55,.046,42,(1,1,1))
        light('Edge', (3,-1.5,-.18),.55,3.24,47,(.78,.86,1))
        light('Horizon', (-3.9,-2.7,-.34),.3,1.10,15,(.45,.46,.52))
        light('Raking light', (1.22,2.75,3.65),2.6,.09,11,(1,1,1))
        light('Glass return',(-.92,1.25,2.4),.71,.16,2.8,(.94,.96,1))
        light('Rear kicker',(1.89,.9,-.5),.2,2,6,(1,.004,.008))
    else:
        light('Strip light',(-2.7,1.2,1.8),.26,3.5,95,(1,1,1))
        light('Strip return',(-2.3,1.3,1.64),.012,3.44,16,(1,1,1))
        light('Highlight',(-2.08,2.4,.68),.07,.51,78,(1,1,1))
        light('Flare',(.43,-1.22,2.5),.31,.04,2.45,(1,.93,.85))
if args.save: bpy.ops.wm.save_as_mainfile(filepath=str(args.output/(stem+'.blend')))
scene.render.filepath=str(args.output/(stem+'.png'))
bpy.ops.render.render(write_still=True)
