"""Original optical material studies. Blender 4.5, factory startup, Cycles."""
import argparse
from math import cos, sin, pi, radians
from pathlib import Path
import sys

import bpy
from mathutils import Matrix, Vector

cli = argparse.ArgumentParser()
cli.add_argument('design')
cli.add_argument('--light', default='north')
cli.add_argument('--size', type=int, default=720)
cli.add_argument('--samples', type=int, default=8)
cli.add_argument('--out', default='cook/checkpoints/local/studio')
cli.add_argument('--label', default='')
cli.add_argument('--tilt', type=float, default=24)
cli.add_argument('--roll', type=float, default=57)
cli.add_argument('--turn', type=float, default=0)
cli.add_argument('--scale', type=float, default=5.3)
cli.add_argument('--dx', type=float, default=0)
cli.add_argument('--dz', type=float, default=0)
cli.add_argument('--lens', type=float, default=65)
cli.add_argument('--aspect', type=float, default=1)
cli.add_argument('--signal', type=float, default=1)
cli.add_argument('--sweep', type=float, default=0)
cli.add_argument('--rough', type=float, default=.022)
cli.add_argument('--ior', type=float, default=1.5)
cli.add_argument('--exposure', type=float, default=0)
cli.add_argument('--coat', action='store_true')
cli.add_argument('--moment', type=float, default=1)
cli.add_argument('--pass-name', choices=('image','infrared','glint','pale'), default='image')
cli.add_argument('--bloom', type=float, default=0)
cli.add_argument('--dof', type=float, default=0)
cli.add_argument('--focus', type=float, default=0)
cli.add_argument('--fog', type=float, default=0)
cli.add_argument('--save', action='store_true')
args = cli.parse_args(sys.argv[sys.argv.index('--')+1:])
progress = min(1,max(0,args.moment))
travel = (1-progress)**2.5
args.tilt -= 6.2*travel
args.roll += 4.9*travel
args.scale *= 1-.089*travel
args.dx += .055*travel
args.dz += .06*travel
root = Path(args.out).resolve()
root.mkdir(parents=True, exist_ok=True)
name = args.label or args.design + '-' + args.light
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = args.samples
scene.cycles.max_bounces = 22
scene.cycles.transmission_bounces = 18
scene.cycles.glossy_bounces = 12
scene.cycles.diffuse_bounces = 2
scene.cycles.volume_bounces = 1
scene.cycles.transparent_max_bounces = 12
scene.cycles.use_denoising = True
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = .016 if args.samples > 48 else .03
scene.cycles.caustics_reflective = False
scene.cycles.caustics_refractive = False
scene.cycles.sample_clamp_indirect = 18
scene.cycles.blur_glossy = .4
scene.cycles.seed = 963
scene.render.resolution_x = args.size
scene.render.resolution_y = round(args.size / args.aspect)
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.render.image_settings.color_depth = '16'
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = args.exposure
scene.render.film_transparent = False
scene.render.dither_intensity = .65
scene.render.filepath = str(root / (name + '.png'))
scene.world = bpy.data.worlds.new('Midnight')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs['Color'].default_value = (.005, .008, .014, 1)
scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 1

cam_data = bpy.data.cameras.new('Portrait')
camera = bpy.data.objects.new('Portrait', cam_data)
scene.collection.objects.link(camera)
scene.camera = camera
cam_data.lens = args.lens
cam_data.sensor_fit = 'HORIZONTAL'
camera.location = (args.dx, -args.scale*args.lens/36, args.dz)
camera.rotation_euler = (pi/2, 0, 0)
if args.dof:
    cam_data.dof.use_dof = True
    cam_data.dof.focus_distance = abs(camera.location.y)+args.focus
    cam_data.dof.aperture_fstop = args.dof
    cam_data.dof.aperture_blades = 9
if args.bloom:
    scene.use_nodes = True
    tree = scene.node_tree
    tree.nodes.clear()
    source = tree.nodes.new('CompositorNodeRLayers')
    glow = tree.nodes.new('CompositorNodeGlare')
    glow.glare_type = 'FOG_GLOW'
    glow.quality = 'HIGH'
    for key, v in [('Strength',args.bloom),('Threshold',1),('Size',.54)]:
        if key in glow.inputs:
            glow.inputs[key].default_value = v
    out = tree.nodes.new('CompositorNodeComposite')
    tree.links.new(source.outputs['Image'],glow.inputs[0])
    tree.links.new(glow.outputs[0],out.inputs['Image'])
assembly = (Matrix.Rotation(radians(args.roll),4,'Y') @
            Matrix.Rotation(radians(args.tilt),4,'X') @
            Matrix.Rotation(radians(args.turn),4,'Z'))


def material(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.node_tree.nodes.clear()
    return m, m.node_tree.nodes.new('ShaderNodeOutputMaterial')


def glass(name, tint, strength, rough):
    m, out = material(name)
    graph = m.node_tree
    refract = graph.nodes.new('ShaderNodeBsdfGlass')
    refract.inputs['Roughness'].default_value = rough
    refract.inputs['IOR'].default_value = args.ior
    if args.coat:
        texture = graph.nodes.new('ShaderNodeTexNoise')
        texture.inputs['Scale'].default_value = 742
        texture.inputs['Detail'].default_value = 1.5
        texture.inputs['Roughness'].default_value = .47
        bump = graph.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = .021
        bump.inputs['Distance'].default_value = .000064
        graph.links.new(texture.outputs['Fac'],bump.inputs['Height'])
        graph.links.new(bump.outputs['Normal'],refract.inputs['Normal'])
        micro = graph.nodes.new('ShaderNodeMapRange')
        micro.inputs['To Min'].default_value = rough*.47
        micro.inputs['To Max'].default_value = rough*1.8
        graph.links.new(texture.outputs['Fac'],micro.inputs['Value'])
        graph.links.new(micro.outputs['Result'],refract.inputs['Roughness'])
    tint_node = graph.nodes.new('ShaderNodeVolumeAbsorption')
    tint_node.inputs['Color'].default_value = (*tint,1)
    tint_node.inputs['Density'].default_value = strength
    graph.links.new(refract.outputs[0],out.inputs[0])
    graph.links.new(tint_node.outputs[0],out.inputs['Volume'])
    return m


def radiant(name, colour, energy, softness=0):
    m, out = material(name)
    graph = m.node_tree
    emit = graph.nodes.new('ShaderNodeEmission')
    graph.links.new(emit.outputs[0],out.inputs[0])
    emit.inputs['Color'].default_value = (*colour,1)
    infrared = colour[1] < .01
    # Independently expose the warm filament, photographic plate and moving card.
    if args.pass_name == 'infrared' and not infrared:
        energy = .00003
    if args.pass_name == 'glint' and not name.startswith('Runner'):
        energy = .00003
    if args.pass_name == 'pale' and infrared:
        energy = 0
    if not infrared and name != 'Background':
        key = min(1,progress*1.85)
        energy *= .009+.991*(key*key*(3-2*key))
    emit.inputs['Strength'].default_value = energy
    if softness:
        coords = graph.nodes.new('ShaderNodeTexCoord')
        parts = graph.nodes.new('ShaderNodeSeparateXYZ')
        graph.links.new(coords.outputs['Generated'],parts.inputs[0])
        feather = graph.nodes.new('ShaderNodeValToRGB')
        ramp = feather.color_ramp
        ramp.interpolation = 'EASE'
        ramp.elements[0].color = (.001,.001,.001,1)
        ramp.elements[1].color = (.001,.001,.001,1)
        ramp.elements.new(.5).color = (*colour,1)
        if softness < 1:
            ramp.elements.new(softness*.5).color = (*colour,1)
            ramp.elements.new(1-softness*.5).color = (*colour,1)
        graph.links.new(parts.outputs['Y'],feather.inputs[0])
        graph.links.new(feather.outputs[0],emit.inputs['Color'])
    return m


def model(name, verts, faces, mat, transform, smooth=True):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    obj = bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    mesh.materials.append(mat)
    if smooth:
        mesh.polygons.foreach_set('use_smooth',[True]*len(mesh.polygons))
    obj.matrix_world = transform
    return obj


def softbox(label, xyz, size, colour, energy, bank=0, feather=0, look=(0,0,0)):
    center = Vector(xyz)
    w,h = size[0]*.5,size[1]*.5
    rot = (Vector(look)-center).to_track_quat('Z','Y').to_matrix().to_4x4()
    card = model(label,[(-w,-h,0),(w,-h,0),(w,h,0),(-w,h,0)],[(0,1,2,3)],
                 radiant(label,colour,energy,feather),
                 Matrix.Translation(center) @ rot @ Matrix.Rotation(radians(bank),4,'Z'),False)
    card.visible_camera = False
    card.visible_shadow = False
    return card


clear = glass('Low iron',(.31,.68,.92),.48,args.rough)
smoke = glass('Neutral density',(.08,.33,.59),1.1,args.rough*1.35)
red = (1,.005,.007)
ruby = radiant('Internal filament',red,3*args.signal)
ice = (.62,.77,1)
paper = (.97,.99,1)
steel = (.19,.31,.54)
move = args.sweep
if args.light == 'north':
    softbox('North window',(-4,-2,5),(7,3.4),ice,3.8,32,1)
    softbox('Far strip',(2,3,4.6),(9,.44),paper,14,-22,.54)
    softbox('Bounce',(-3,4,-1),(6,3.4),steel,.52,12,1)
    softbox('Blade',(5,-1,1+move),(4,.4),paper,6,64,.9)
    softbox('Floor',(-1,-2,-4),(6,1),steel,1.4,65,1)
    softbox('Ruby box',(-4,1.5,-2.2),(.26,4),red,6*args.signal,62,.2)
elif args.light == 'rim':
    softbox('Edge',(-3,3,3),(9,1),paper,7,-27,.68)
    softbox('Edge 2',(3.5,2,0),(7,.23),ice,5,80,.15)
    softbox('Umbrella',(-3,-4,2+move),(7,3),steel,.51,24,1)
    softbox('Floor',(-3,-1,-3),(3,.18),ice,3,60,.6)
    softbox('Ruby box',(-4,0,-.4),(.32,4),red,5*args.signal,50,1)
elif args.light == 'haze':
    softbox('Sky',(1.5,2,4),(9,5.5),ice,2,-32,1)
    softbox('Strip',(-3,-1,1+move),(6,.15),paper,12,68,.4)
    softbox('Glint',(4,-2,1),(9,1),paper,2,87,1)
    softbox('Low',(-3,-2,-4),(6,3),steel,.9,65,1)
    softbox('Ruby box',(-4,1.5,-2.2),(.15,5),red,2*args.signal,62,.3)
elif args.light == 'east':
    softbox('Softbox',(-3,1,4),(13,5),(.52,.64,.85),1.1,-34,1)
    softbox('Vertical',(-4,-1.8,0),(8,.26),paper,6,-88,.2)
    softbox('Sliver',(-4.15,-1.68,0),(8,.025),paper,8,-88,.1)
    softbox('Rear',(4.1,3,-.3),(8,2.3),steel,.5,38,1)
    softbox('Reflector',(4,-2,2+move),(6,1.5),ice,2,50,1)
    softbox('Far edge',(2,3.55,0),(4,.12),paper,8,52,.3)
    softbox('Ruby',(-3.5,1,-1.3),(.18,2.3),red,1.8*args.signal,-14,1)
elif args.light == 'dusk':
    softbox('Softbox',(-3,1,3.9),(9,4.8),(.45,.55,.85),.45,35,1)
    softbox('Strip',(-4,-.8,1+move),(7,.29),paper,12,-26,.54)
    softbox('Bounce',(2.25,3.8,1),(5,3),ice,1,88,1)
    softbox('Frost',(3,-2,3),(6,.42),paper,4,17,.93)
    softbox('Low',(-1,-2,-4),(6,2.1),steel,.35,65,1)
    softbox('Ruby',(-3.5,1,-1.3),(.18,2.3),red,2.8*args.signal,-14,1)
elif args.light == 'gallery':
    softbox('North',(-2.4,2,4.6),(9,2.75),(.55,.63,.84),3,-20,1)
    softbox('South',(2.55,1.5,-4.2),(8,2.7),(.58,.67,.95),.6,-32,1)
    softbox('Blade',(-3.3,-1,1.1+move),(7,.115),paper,13.3,-65,.65)
    softbox('Strip',(-3.42,-.73,1.1+move),(7,.62),ice,2,-65,.95)
    softbox('Wing',(3.3,-2.5,2.9),(8,1.2),ice,4.3,52,1)
    softbox('Rear',(3.7,3,0),(5,.44),paper,6,72,.7)
    softbox('Red edge',(-2.5,2,-2),(.22,2.7),red,3.7*args.signal,-24,1)
elif args.light == 'gallery-low':
    softbox('North',(-1.4,2,5),(8,4),(.44,.51,.68),1.2,-20,1)
    softbox('South',(2.55,1.5,-4.2),(8,2.7),(.58,.67,.95),.5,-32,1)
    softbox('Left',(-4.8,-2,1+move),(11,1.85),ice,.95,-75,1)
    softbox('Blade',(-4.6,-2.4,1.4+move),(9,.14),paper,6.1,-75,.85)
    softbox('Back',(.5,5,1.75),(10,.41),paper,3.4,-25,1)
    softbox('Glint',(4.25,-2,3.35),(6,.25),paper,7,10,.5)
    softbox('Red edge',(-3,2,-2),(.05,1.2),red,2*args.signal,-24,1)
elif args.light == 'atelier':
    softbox('North',(-1.4,2,5),(8,4),(.55,.65,.84),1.3,-20,1)
    softbox('South',(2.55,1.5,-4.2),(8,2.7),(.5,.64,.95),.56,-32,1)
    softbox('Left',(-4.8,-2,1.1+move),(11,2.2),ice,1.12,-75,1)
    softbox('Blade',(-4.6,-2.4,1.4+move),(9,.105),paper,6.1,-75,.85)
    softbox('Back',(.5,5,1.75),(10,.51),paper,3.5,-25,1)
    softbox('Glint',(4.25,-2,3.35),(6,.21),paper,7,10,.5)
    softbox('Ink',(-3.4,-2.1,-2.4),(7,.56),(.25,.47,.84),.58,-33,1)
    softbox('Red edge',(-3,2,-2),(.064,1.65),red,2.2*args.signal,-24,1)
    kick = (sin(progress*pi)**2)*2.4
    if args.pass_name == 'glint' or args.sweep:
        kick = 3.7
    if kick > .0001:
        p = (progress-.5)*5+move
        softbox('Runner',(3.7,.6+1.25*p,2.7-p*.85),(6,.8),ice,kick,57,1)
        softbox('Runner tint',(-3.7,-3.54,1.3+p),(9,.34),paper,kick,22,1)
if args.fog:
    # A distant sweep diffuses up-light behind the optics. It stays behind the set.
    screen = softbox('Background',(0,7,1),(42,12),(.24,.35,.61),args.fog,0,1,(0,0,1))
    screen.visible_camera=True


def revolved(name,profile,transform,mat,count=384):
    vertices,faces = [],[]
    width = len(profile)
    for i in range(count):
        angle = i*2*pi/count
        for j,(radius,z) in enumerate(profile):
            vertices.append((radius*cos(angle),radius*sin(angle),z))
            a,b = i*width,(i+1)%count*width
            k = (j+1)%width
            faces.append((a+j,b+j,b+k,a+k))
    return model(name,vertices,faces,mat,transform)


def rounded_ring(name,outer,inner,thick,bevel,matrix,mat,sag=0):
    # Traverse from the underside of a convex shell to the polished outer wall.
    profile=[]
    def corner(radius,z,start,end,step=14):
        for k in range(step+1):
            a = radians(start + (end-start)*k/step)
            profile.append((radius+bevel*cos(a),z+bevel*sin(a)))
    h=thick*.5
    b=bevel
    if sag:
        for i in range(36):
            x=i/36
            profile.append((.001+(outer-b-.001)*x,-h-sag*(1-x*x)))
    corner(outer-b,-h+b,-90,0)
    corner(outer-b,h-b,0,90)
    if sag:
        for i in range(35,-1,-1):
            x=i/36
            profile.append((.001+(outer-b-.001)*x,h+sag*(1-x*x)))
    else:
        corner(inner+b,h-b,90,180)
        corner(inner+b,-h+b,180,270)
    return revolved(name,profile,matrix,mat)


def tracer(r,z,rad,transform):
    ring = [(r+rad*cos(i*pi/8),z+rad*sin(i*pi/8)) for i in range(16)]
    return revolved('Signal',ring,transform,ruby)


def monolith(tr, length, width, radius, depth, bevel, mat, band=False):
    # Hard, parallel optical faces with a rolled edge. Offset edge loops keep
    # the plane truly flat until it reaches the radius.
    half = depth/2
    rows=[]
    if band:
        rows=[(.0075+.004*cos(i*pi/10),.004*sin(i*pi/10)) for i in range(20)]
    else:
        rows=[(bevel+.012,-half)]
        for i in range(15):
            angle = (i-14)*pi/28
            rows.append((bevel*(1-cos(angle)),-half+bevel*(1+sin(angle))))
        for i in range(15):
            angle = i*pi/28
            rows.append((bevel*(1-cos(angle)),half-bevel*(1-sin(angle))))
        rows.append((bevel+.012,half))
    verts, faces = [],[]
    steps = 80
    stride=(steps+1)*4
    for row,(inset,z) in enumerate(rows):
        for corner,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
            for i in range(steps+1):
                a = (corner+i/steps)*pi/2
                x = sx*(length*.5-radius)+(radius-inset)*cos(a)
                y = sy*(width*.5-radius)+(radius-inset)*sin(a)
                verts.append((x,y,z))
        if row or band:
            u,v = ((row-1)%len(rows))*stride,row*stride
            for k in range(stride):
                j=(k+1)%stride
                faces.append((u+k,u+j,v+j,v+k))
    if not band:
        faces.extend([tuple(range(stride-1,-1,-1)),tuple(range(len(verts)-stride,len(verts)))])
    return model('Edge illumination' if band else 'Optical plate',verts,faces,mat,tr)


def trace_led(tr, radius, z, total=2.25, bias=0, lamp=ruby):
    points = []
    for i in range(245):
        a = bias-total*.5+total*i/244
        cr = .001+.006*min(1, i/24, (244-i)/24)
        for k in range(12):
            r=radius+cr*cos(k*pi/6)
            points.append((r*cos(a),r*sin(a),z+cr*sin(k*pi/6)))
    faces=[]
    for i in range(244):
        for k in range(12):
            a,b=i*12+k,i*12+(k+1)%12
            faces.append((a,a+12,b+12,b))
    return model('Edge detail',points,faces,lamp,tr)


def arch(tr,radius,width,depth,bevel,mat,band=False):
    # Extrude a bevelled section along a circular bend with tangent extensions.
    profile=[]
    if band:
        profile=[(radius-.005+.004*cos(i*pi/8),depth*.23+.004*sin(i*pi/8)) for i in range(16)]
    else:
        for j,(u,v) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
            for i in range(15):
                a = (j+i/14)*pi/2
                profile.append((radius-width*.5+u*(width*.5-bevel)+bevel*cos(a),
                                v*(depth*.5-bevel)+bevel*sin(a)))
    verts,faces = [],[]
    stride = len(profile)
    for step in range(-1,259):
        a = pi/2+min(1,max(0,step/257))*pi
        for r,z in profile:
            verts.append((r*cos(a)+(8 if step in (-1,258) else 0),r*sin(a),z))
        if step>=0:
            for k in range(stride):
                i,j=step*stride+k,step*stride+(k+1)%stride
                faces.append((i,i+stride,j+stride,j))
    faces.extend([tuple(range(stride)),tuple(range(len(verts)-1,len(verts)-stride-1,-1))])
    return model('Luminous curve' if band else 'Arch',verts,faces,mat,tr)


if args.design in ('portal','signal','wave'):
    for i in range(4):
        j=i-1.5
        outer = 1.98
        if args.design=='portal':
            radius=outer
            tr=assembly @ Matrix.Translation((.08*j,0,j*.68))
            width,depth = .42,.24
        elif args.design=='wave':
            radius=outer-j*.08
            tr=assembly @ Matrix.Translation((-.25*j,.08*j,.51*j)) @ Matrix.Rotation(radians(j*-3.1),4,'Y')
            width,depth = .54,.26
        else:
            radius=outer-i*.335
            tr=assembly @ Matrix.Translation((.14,0,j*.23))
            width,depth = .203,.48
        arch(tr,radius,width,depth,.024,clear)
        if i==2:
            arch(tr,radius,width,depth,.024,ruby,True)
elif args.design in ('pane','vault','fin'):
    key = args.design
    for i in range(4):
        j=i-1.5
        tr=assembly @ Matrix.Translation(((.67-.23*j if key!='fin' else .12*j*j),.03*j,.66*j))
        tr=tr @ Matrix.Rotation(radians((i*4-5) if key=='fin' else 0),4,'Y')
        length,width,radius=(4.85,2.95,.41) if key=='pane' else ((5.5,2.62,1.307) if key=='vault' else (3.66,2.4,.94))
        monolith(tr,length,width,radius,.27,.036,clear if i!=0 else smoke)
        if i==2:
            monolith(tr,length,width,radius,.27,.036,ruby,True)
elif args.design == 'spire':
    for i in range(4):
        j=i-1.5
        tr=assembly @ Matrix.Translation((-.12*j,.02*j,.59*j)) @ Matrix.Rotation(radians(-7*j),4,'Y')
        rounded_ring('Optic',1.98,.001,.17,.017,tr,clear,.055)
        if i==2:
            trace_led(tr,1.975,.048,4.1,-1.7)
elif args.design == 'stack':
    for i in range(4):
        level = (i-1.5)*.68
        tr = assembly @ Matrix.Translation((0,0,level))
        rounded_ring('Element %s' % i,1.68,.001,.235,.038,tr,clear if i!=0 else smoke,.105)
        if i==1:
            tracer(1.673,0,.006,tr)
elif args.design == 'arc':
    for i in range(4):
        radius = 2.14-i*.331
        tr = assembly @ Matrix.Translation((0,0,(i-1.5)*.29))
        rounded_ring('Guide %s'%i,radius,radius-.235,.43,.027,tr,clear)
        if i==1:
            tracer(radius-.028,.17,.007,tr)
elif args.design == 'halo':
    for i in range(4):
        level = (i-1.5)*.47
        tr = assembly @ Matrix.Translation((0,0,level))
        rounded_ring('Annulus %s'%i,1.94-i*.04,1.14-i*.04,.26,.042,tr,clear)
        if i==1:
            tracer(1.88,.08,.006,tr)
else:
    raise ValueError(args.design)
if args.pass_name in ('infrared','glint'):
    scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0
if args.save:
    bpy.ops.wm.save_as_mainfile(filepath=str(root/(name+'.blend')))
bpy.ops.render.render(write_still=True)
