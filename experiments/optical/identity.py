"""Open shield. Study a split rim and a red inner lens at small sizes with Cycles."""
from pathlib import Path
import argparse
import sys
from math import cos, sin, pi, radians
import re
import bpy
from mathutils import Vector, Matrix

parser = argparse.ArgumentParser()
parser.add_argument('version', default='round', nargs='?')
parser.add_argument('--style', choices=['glass','metal','porcelain'], default='glass')
parser.add_argument('--studio', type=int, default=1)
parser.add_argument('--exposure', type=float, default=0)
parser.add_argument('--matte', type=float, default=.18)
parser.add_argument('--radius', type=float, default=.82)
parser.add_argument('--standard', action='store_true')
parser.add_argument('--size', type=int, default=315)
parser.add_argument('--samples', type=int, default=15)
parser.add_argument('--label')
parser.add_argument('--tilt', type=float, default=0)
parser.add_argument('--turn', type=float, default=0)
parser.add_argument('--roll', type=float, default=0)
parser.add_argument('--spread', type=float, default=0)
parser.add_argument('--depth', type=float, default=1)
parser.add_argument('--trim', type=float, default=1)
parser.add_argument('--large',action='store_true')
parser.add_argument('--frames',type=int,default=0)
parser.add_argument('--save', action='store_true')
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:])

root = Path('cook/checkpoints/local/identity').resolve()
root.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = args.samples
scene.cycles.max_bounces = 14
scene.cycles.transmission_bounces = 10
scene.cycles.glossy_bounces = 10
scene.cycles.diffuse_bounces = 2
scene.cycles.caustics_reflective = False
scene.cycles.caustics_refractive = False
scene.cycles.use_denoising = True
scene.cycles.sample_clamp_indirect = 18
scene.cycles.seed = 703
scene.render.resolution_x = args.size
scene.render.resolution_y = round(args.size*46/42)
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.color_depth = '16'
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
if args.standard:
    scene.view_settings.view_transform='Standard'
    scene.view_settings.look='None'
scene.view_settings.exposure = args.exposure
scene.render.dither_intensity = .41
name = args.label or (args.version+'-'+args.style+str(args.studio))
scene.render.filepath = str(root/(name+'.png'))
world = scene.world = bpy.data.worlds.new('Dark studio')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (.018,.026,.041,1)

def add(label,data):
    obj = bpy.data.objects.new(label,data)
    scene.collection.objects.link(obj)
    return obj

camera = scene.camera = add('Front', bpy.data.cameras.new('Orthographic'))
camera.location = (0,0,130)
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 46 * args.trim

# Coordinates use the same grid as the fallback vector.
curves = {
    'round':[
        'M1.5 7Q21 -3.8 40.5 7V17C40.5 30.1 32.7 39.2 21 45V37.3C28.7 32.9 34 26 34 17V11.1Q21 4.7 8 11.1V34Q1.5 27 1.5 17Z',
        'M11 36.8V13.2Q21 8.5 31 13.2V20Q24.3 16 17.5 17.6V42.9Q13.6 40.4 11 36.8Z',
        'M21 20.5Q26.3 20.5 30.2 23.5Q27 30 21 33.5Z',
    ],
    'point':[
        'M1.5 7.5L21 1L40.5 7.5V17C40.5 30.1 32.7 39.2 21 45V37.3C28.7 32.9 34 26 34 17V12L21 7.6L8 12V34Q1.5 27 1.5 17Z',
        'M11 36.8V14L21 10.7L31 14V20.5L21 17.2L17.5 18.4V42.9Q13.6 40.4 11 36.8Z',
        'M21 20.5L30.2 23.5Q27 30 21 33.5Z',
    ],
    'dot':[
        'M1.5 7Q21 -3.8 40.5 7V17C40.5 30.1 32.7 39.2 21 45V37.3C28.7 32.9 34 26 34 17V11.1Q21 4.7 8 11.1V34Q1.5 27 1.5 17Z',
        'M11 36.8V13.2Q21 8.5 31 13.2V17C31 24.8 26.5 30.5 21 33.3V26.6Q25.8 23.6 25.6 17.4Q21.8 15.7 16.6 17.5V42.4Q13 39 11 36.8Z',
        'M23.3 21.3C23.3 24.3 18.7 24.3 18.7 21.3C18.7 18.3 23.3 18.3 23.3 21.3Z',
    ]
}

def read(path):
    # Small paths in absolute M, L, V, Q and C only.
    text = iter(re.findall(r'[MLVQCZ]|-?[0-9]+(?:\.[0-9]+)?',path))
    points = []
    def xy():
        return Vector((float(next(text))-21,23-float(next(text))))
    for cmd in text:
        if cmd in ('M','L'):
            points.append(xy())
        elif cmd=='V':
            points.append(Vector((points[-1].x,23-float(next(text)))))
        elif cmd in ('Q','C'):
            a,b,c=points[-1],xy(),xy()
            d=xy() if cmd=='C' else None
            end = d if d is not None else c
            count = max(3, round((end-a).length/(.4 if args.large else 2.7)))
            if args.version == 'dot' and (end-a).length < 5:
                count = 16
            for i in range(1,count+1):
                t=i/count
                f=1-t
                if d is None:
                    points.append(f*f*a+2*f*t*b+t*t*c)
                else:
                    points.append(f**3*a+3*f*f*t*b+3*f*t*t*c+t**3*d)
        elif cmd=='Z':
            break
    if (points[0]-points[-1]).length < .0001:
        points.pop()
    if sum(p.x*points[(i+1)%len(points)].y-p.y*points[(i+1)%len(points)].x for i,p in enumerate(points))<0:
        points.reverse()
    return points


def mesh(name,verts,faces,mat):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    data.validate()
    data.update()
    obj = add(name,data)
    data.materials.append(mat)
    return obj


def inset_vectors(points):
    edges=[(points[(i+1)%len(points)]-p).normalized() for i,p in enumerate(points)]
    normals=[Vector((-d.y,d.x)) for d in edges]
    offsets=[(normals[i-1]+n)/max(.12,1+n.dot(normals[i-1])) for i,n in enumerate(normals)]
    # With the finer curve samples in a hero view, a pointed end can pass
    # its neighbours when insetting. Carry its tangential component into
    # the curve and taper it away before the midpoint of each side.
    if args.large:
        corners = [i for i,edge in enumerate(edges) if edge.dot(edges[i-1]) < .92]
        for start,stop in zip(corners,corners[1:]+corners[:1]):
            arc=[start]
            while arc[-1] != stop:
                arc.append((arc[-1]+1)%len(edges))
            if len(arc)<=2:
                continue
            span=[0]
            for a,b in zip(arc,arc[1:]):
                span.append(span[-1]+(points[a]-points[b]).length)
            reach=min(7,span[-1]*.5)
            outbound=offsets[start].dot(edges[start])
            inbound=offsets[stop].dot(edges[stop-1])
            for i,d in list(zip(arc,span))[1:-1]:
                along=outbound*max(0,1-d/reach) + inbound*max(0,1-(span[-1]-d)/reach)
                offsets[i]+=(edges[i-1]+edges[i]).normalized()*along
    return offsets


def bevel(name,path,depth,radius,mat,z=0):
    points = read(path)
    directions = inset_vectors(points)
    # Float a polished, rolled rim around the three cut shapes.
    rings=[(radius+.1,-depth*.5)]
    for k in range(13):
        a = -pi/2+k*pi/24
        rings.append((radius*(1-cos(a)),-depth*.5+radius*(1+sin(a))))
    for k in range(13):
        a = k*pi/24
        rings.append((radius*(1-cos(a)),depth*.5+radius*(-1+sin(a))))
    rings.append((radius+.1,depth*.5))
    verts=[]
    faces=[]
    n=len(points)
    for row,(inset,h) in enumerate(rings):
        for p,dir in zip(points,directions):
            a=p+inset*dir
            verts.append((a.x,a.y,h+z))
        if row:
            for i in range(n):
                j=(i+1)%n
                a,b=(row-1)*n,row*n
                faces.append((a+i,a+j,b+j,b+i))
    faces.extend([tuple(range(n-1,-1,-1)),tuple(range(len(verts)-n,len(verts)))])
    obj=mesh(name,verts,faces,mat)
    obj.modifiers.new('Triangulate faces','TRIANGULATE')
    for f in obj.data.polygons:
        if len(f.vertices)==4:
            f.use_smooth=True
    return obj

def surface(label,base,metallic=0,transmit=0,rough=.05,light=0):
    mat=bpy.data.materials.new(label)
    mat.use_nodes=True
    bsdf=mat.node_tree.nodes['Principled BSDF'].inputs
    bsdf['Base Color'].default_value=(*base,1)
    bsdf['Metallic'].default_value=metallic
    bsdf['Coat Weight'].default_value=.12 if light else .42
    bsdf['Coat Roughness'].default_value=.04
    bsdf['Transmission Weight'].default_value=transmit
    bsdf['IOR'].default_value=1.49
    bsdf['Roughness'].default_value=rough
    if light:
        bsdf['Emission Color'].default_value=(1,.002,.004,1)
        bsdf['Emission Strength'].default_value=light
    return mat


glass=surface('Silvered glass',(.77,.86,1),0,1-args.matte,.047)
steel=surface('Palladium',(.72,.81,.96),.96,0,.115)
pearl=surface('Milk glass',(.61,.72,.95),.49,.15,.118)
lens=surface('Signal',(.94,.001,.003),.22,.46,.109,.58)
if args.large and args.studio>10:
    glass=surface('Optical',(.74,.856,1),.014,1,.024)
    lens=surface('Ruby',(.84,.002,.006),.034,.89,.052,.16)
    if args.studio>=19:
        lens=surface('Inner lens',(.93,.002,.006),.034,.87,.041,.32)
    scene.world.node_tree.nodes['Background'].inputs['Color'].default_value = (.004,.008,.016,1)
shapes=curves[args.version]
for i,label in enumerate(['Rim','Letter','Lens']):
    mat=lens if i==2 else dict(glass=glass,metal=steel,porcelain=pearl)[args.style]
    piece=bevel(label,shapes[i],args.depth*(3.4 if i==0 else 3),.54 if i==2 else args.radius,mat,0 if i==0 else -.24)
    if args.large:
        piece.rotation_euler=(radians(args.tilt),radians(args.turn),radians(args.roll))
        piece.location=piece.rotation_euler.to_matrix() @ Vector((0,0,args.spread*(i-1)))


def card(label,x,y,z,width,height,angle,colour,power,soft=0):
    mat=bpy.data.materials.new(label)
    mat.use_nodes=True
    graph=mat.node_tree
    emit=graph.nodes.new('ShaderNodeEmission')
    emit.inputs['Color'].default_value=(*colour,1)
    emit.inputs['Strength'].default_value=power
    graph.links.new(emit.outputs[0],graph.nodes['Material Output'].inputs[0])
    if soft:
        coords = graph.nodes.new('ShaderNodeTexCoord')
        parts = graph.nodes.new('ShaderNodeSeparateXYZ')
        graph.links.new(coords.outputs['Generated'],parts.inputs[0])
        feather = graph.nodes.new('ShaderNodeValToRGB')
        ramp = feather.color_ramp
        ramp.interpolation = 'EASE'
        ramp.elements[0].color = (.001,.001,.001,1)
        ramp.elements[1].color = (.001,.001,.001,1)
        ramp.elements.new(.5).color = (*colour,1)
        if soft < 1:
            ramp.elements.new(soft*.5).color = (*colour,1)
            ramp.elements.new(1-soft*.5).color = (*colour,1)
        graph.links.new(parts.outputs['Y'],feather.inputs[0])
        graph.links.new(feather.outputs[0],emit.inputs['Color'])
    a,b=width*.5,height*.5
    obj=mesh(label,[(-a,-b,0),(a,-b,0),(a,b,0),(-a,b,0)],[(0,1,2,3)],mat)
    obj.location=(x,y,z)
    obj.rotation_euler.z=radians(angle)
    obj.visible_camera=False
    obj.visible_shadow=False
    return obj

paper=(1,.99,1)
cool=(.72,.83,1)
blue=(.37,.49,.7)
ruby=(1,.015,.02)
if args.studio==1:
    card('Broad window',-18,18,-28,65,24,29,cool,3.8)
    card('White strip',2,8,-21,96,5,29,paper,13)
    card('Steel',1,-11,-33,110,28,29,blue,1.86)
    card('Base',14,-22,-35,90,22,29,cool,8.4)
    card('Right',37,0,33,40,95,25,cool,5.2)
    card('Left',-27,0,36,29,95,25,paper,9.2)
elif args.studio==2:
    card('North',-5,18,-31,140,22,-32,cool,8.4)
    card('Glare',-13,9,-25,120,3.8,-32,paper,20)
    card('South',-4,-18,-26,142,22,-32,cool,3.4)
    card('Low',-7,-26,-22,100,8,-32,paper,9.4)
    card('Glint',1,2,23,160,5,-32,paper,9.2)
    card('Side',41,5,27,44,110,-15,cool,7)
    card('Side B',-35,5,33,39,110,-15,cool,6)
elif args.studio==3:
    card('Glint',-2,11,23,100,15,-21,paper,6.2)
    card('Right',21,-5,33,20,100,-21,cool,9.2)
    card('North',-15,24,43,80,28,25,cool,2.3)
    card('Low',0,-28,26,96,20,-31,cool,4.4)
    card('Low 2',0,-15,21,84,1.7,-31,paper,13)
    card('Glass',2,-3,-26,85,21,35,cool,2.7)
elif args.studio==4:
    card('Layer',2,-7,-46,90,14,32,(.17,.249,.42),1.21)
    card('Skylight',0,15,-23,98,13,32,cool,2.9)
    card('Glint',0,7,-16,105,2,32,paper,37)
    card('Ground',8,-17,-30,134,9,32,cool,1.7)
    card('Floor',0,-25,-12,110,3,32,paper,15)
    card('Top',4,18,25,90,12,-26,paper,7)
    card('East',36,-3,23,32,95,15,cool,7.5)
    card('West',-36,0,30,34,88,35,cool,7)
elif args.studio==5:
    card('North',1,17,-52,115,19,-27,cool,1.45)
    card('Near',0,12,-24,99,5,-27,paper,19)
    card('Sliver',0,6,-13,100,.87,-27,cool,16)
    card('Floor',0,-16,-25,115,8,-27,cool,2.46)
    card('Front',-15,-2,40,39,96,-23,cool,2.8)
    card('Rear',4,-21,23,110,12,39,paper,9.7)
    card('Strip',0,-9,11,96,3,39,cool,11)
    card('Upper',0,19,18,93,3.8,39,paper,17)
    card('Edge',24,0,52,2,100,12,cool,34)
elif args.studio==6:
    card('Sky',-5,11,-34,120,19,-43,cool,2.6)
    card('Glare',-8,9,-25,96,4,-43,paper,13)
    card('Steel',0,-11,-21,120,12,-43,blue,1.22)
    card('Floor',2,-23,-35,90,8,-43,cool,4.4)
    card('Side',32,0,18,33,91,31,cool,4)
    card('Side B',-36,0,18,36,91,31,paper,7.2)
    card('Fill',0,-6,24,105,8,37,cool,4.8)
    card('Rim',0,3,24,97,2,37,paper,17)
elif args.studio in (7,10):
    if args.studio==10:
        card('Crown',9,0,30,130,5,-24,paper,11,1)
        card('Gleam',-14,-26,23,100,9,-38,paper,9,1)
        card('Foil',-7,9,-17,112,18,-54,blue,.57,1)
    card('Steel',2,-7,-46,90,18,32,(.17,.249,.42),1.6,1)
    card('Skylight',0,15,-23,98,20,32,cool,2.9,1)
    card('Glint',0,5,-16,105,5,32,paper,6,1)
    card('Ground',8,-20,-30,134,27,32,cool,2.46,1)
    card('Floor',0,-25,-12,110,3,32,paper,6,.64)
    card('Top',4,18,25,90,22,-26,paper,12,1)
    card('East',36,-3,23,105,47,-75,cool,7.5,1)
    card('West',-36,0,30,110,62,-55,cool,8,1)
elif args.studio==8:
    card('North',1,19,-52,115,21,-27,cool,2.7,1)
    card('Near',0,9,-24,99,8,-27,paper,4.9,.9)
    card('Sliver',0,4,-13,100,.54,-27,cool,6,.7)
    card('Floor',0,-15,-25,115,22,-27,cool,3.3,1)
    card('Front',-15,-2,40,102,42,67,cool,6,1)
    card('Rear',4,-21,23,110,21,39,paper,9.7,1)
    card('Strip',0,-9,11,96,5,39,cool,10,.95)
    card('Upper',0,19,18,93,8,39,paper,12,.96)
    card('Edge',24,0,52,4,100,12,cool,18)
elif args.studio==9:
    card('Sky',-5,11,-34,120,26,-43,cool,2.7,.97)
    card('Glare',-8,5,-25,96,4.5,-43,paper,6,1)
    card('Steel',0,-11,-21,120,19,-43,blue,1.72,1)
    card('Floor',2,-24,-35,90,11,-43,cool,3.4,.95)
    card('Side',32,0,18,105,43,-59,cool,6,1)
    card('Side B',-36,0,18,120,52,-59,paper,8.5,1)
    card('Fill',0,-9,24,105,18,37,cool,8.8,1)
    card('Rim',0,3,24,97,3,37,paper,15,.78)
elif args.studio in (11,12,13,14):
    d=1 if args.studio in (11,13) else -1
    k=1 if args.studio in (11,12) else .61
    card('Far reflection',7,-4,-39,130,55,29*d,blue,.42*k,1)
    card('Frost',-2,18,-35,140,21,32*d,cool,1.73*k,1)
    card('White beam',-4,10,-37,124,5,32*d,paper,7.3*k,.64)
    card('Thread',0,-5,-26,136,.88,32*d,ruby,4.2,.53)
    card('Lower beam',-1,-21,-24,135,10,32*d,blue,3.3*k,1)
    card('North',16,17,25,98,10,-35*d,cool,12,1)
    card('East',27,-5,24,19,133,-24*d,paper,15,.91)
    card('Glint',-9,-23,43,130,5,33*d,paper,13,.15)
    card('Red rim',8,43,8,152,2,3,ruby,17)
    card('Floor',6,-42,10,170,12,-16,cool,10,1)
    card('Lateral',-46,7,-15,96,3,108,paper,27)
    card('Slit',-42,7,-17,106,1,108,ruby,14)
    card('Lateral 2',43,-2,-8,89,7,78,cool,29,1)
    if args.studio in (13,14):
        card('Soft edge',-13,-15,-30,18,135,-34*d,blue,1.3,1)
        card('Core',7,1,-19,130,5,-25*d,paper,3.9,.56)
        card('Base light',12,3,27,88,.91,-25*d,ruby,7)
elif args.studio in (15,16,17,18,19,20):
    d=-1 if args.studio in (15,17,19) else 1
    k=1 if args.studio in (15,16) else .35
    if args.studio>=19:
        k=.63
        card('Vein',-8,-8,-24,121,1.18,31*d,ruby,3,1)
        card('Core',3,2,-23,128,5.75,31*d,cool,2.08,.94)
        card('Lens light',3,1,28,124,2,27*d,paper,7,.83)
    # Dark cut glass. Set the light level at the clear faces independently
    # from the little soft boxes caught in the round-over.
    card('Deep field',0,0,-59,174,140,-27*d,(.4,.58,.86),.123*k,1)
    card('Tall window',-4,18,-40,143,30,-37*d,cool,.82*k,1)
    card('Ribbon',0,14,-36,139,4,-37*d,paper,6,.63)
    card('Footer',-1,-12,-23,132,16,-37*d,blue,.68*k,1)
    card('Filament',-9,-11,-33,153,1.2,-37*d,ruby,3,.9)
    card('Halo',3,-26,-26,132,15,-37*d,cool,.86*k,.94)
    card('Arm',19,18,42,147,6,24*d,cool,10,1)
    card('Low',-1,-16,24,115,21,-21*d,cool,3.86,1)
    card('Sliver',-7,-18,28,142,3,-21*d,paper,21,.7)
    card('Lateral',-42,-4,4,124,12,76,paper,8,1)
    card('Lateral edge',37,8,-11,101,8,74,cool,17,.91)
    card('Crown',-1,41,-8,127,5,1,paper,35)
    card('Crown wire',1,51,-15,135,1.5,-8,ruby,15)
    card('Ground',0,-56,-6,134,6,4,paper,14)
    card('Margin',31,8,-16,117,.81,74,ruby,9)
card('Long reflection',39,0,-55,5,108,-28,blue,15)
card('Line',-31,8,77,3,130,-35,paper,32)
card('Return',-42,10,-52,4,116,45,paper,28)
card('Tint',45,8,72,2,112,37,ruby,13)
if args.save:
    bpy.ops.wm.save_as_mainfile(filepath=str(root/(name+'.blend')))
if args.frames:
    # Camera at the front. The three optical parts turn as one so their
    # reflections and the red light in the silver rim change together.
    for frame in range(args.frames):
        path = root / f'{name}-{frame:03}.png'
        if path.exists():
            with path.open('rb') as check:
                check.seek(-8,2)
                if check.read(4) == b'IEND':
                    continue
        u = frame / max(1,args.frames-1)
        for obj in (scene.objects[k] for k in ['Rim','Letter','Lens']):
            obj.rotation_euler = (radians(-14+32*u), radians(36-65*u), radians(-11+16*u))
        scene.render.filepath = str(path)
        bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(write_still=True)
