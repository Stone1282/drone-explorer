"""Product cinematography for the web introduction. Run in Blender 4.5 LTS."""
import sys, math, time, argparse
from pathlib import Path
import bpy
from mathutils import Vector, Euler
from math import sin,cos,pi,radians

arg=argparse.ArgumentParser()
arg.add_argument('--shots',default='hero,depth,radar,compute,flight,thrust,drive')
arg.add_argument('--width',type=int,default=960)
arg.add_argument('--samples',type=int,default=10)
arg.add_argument('--frames',type=int,default=1)
arg.add_argument('--phase',type=float,default=.5)
arg.add_argument('--out',default='.work/shots')
arg.add_argument('--cpu',action='store_true')
arg.add_argument('--begin',type=int,default=0)
opt=arg.parse_args(sys.argv[sys.argv.index('--')+1:])
out=Path(opt.out).resolve()
out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=opt.samples
s.cycles.max_bounces=5
s.cycles.diffuse_bounces=1
s.cycles.glossy_bounces=3
s.cycles.transmission_bounces=3
s.cycles.sample_clamp_indirect=4
s.cycles.use_denoising=True
s.cycles.use_adaptive_sampling=True
s.cycles.adaptive_threshold=.026
s.render.use_persistent_data=True
s.render.resolution_x=opt.width
s.render.resolution_y=round(opt.width*9/16)
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGB'
s.render.image_settings.compression=12
s.render.fps=24
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=-1.65
s.world=bpy.data.worlds.new('Black box')
s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.001,.001,.001,1)
s.world.node_tree.nodes['Background'].inputs[1].default_value=.06
if not opt.cpu:
    prefs=bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type='OPTIX'
    prefs.refresh_devices()
    if any(d.type=='OPTIX' for d in prefs.devices):
        for d in prefs.devices: d.use=d.type=='OPTIX'
        s.cycles.device='GPU'
        s.cycles.denoiser='OPTIX'

bpy.ops.import_scene.gltf(filepath=str(Path('.work/aircraft.glb').resolve()))
U=.01
def scale(v):return Vector(v)*U
units={o.name:o for o in s.objects if not o.parent}
for obj in units.values():
    obj.scale*=U
    obj.location*=U
def finish(key,color,metal,rough,coat=0):
    m=bpy.data.materials.get(key)
    if not m:
        m=bpy.data.materials.new(key)
        m.use_nodes=True
    p=m.node_tree.nodes['Principled BSDF']
    for k,v in [('Base Color',(*color,1)),('Metallic',metal),('Roughness',rough),('Coat Weight',coat),('Coat Roughness',.09)]:
        p.inputs[k].default_value=v
    return m
def neon(name,rgb,power):
    m=finish(name,rgb,.1,.25)
    p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Emission Color'].default_value=(*rgb,1)
    p.inputs['Emission Strength'].default_value=power
    return m
finish('glass',(.006,.011,.019),.50,.128,.48)
finish('ceramic',(.18,.20,.23),.85,.295,.09)
finish('silver',(.19,.21,.245),.86,.31)
finish('silver.001',(.105,.122,.145),.88,.34)
finish('alloy',(.106,.12,.145),.86,.29)
finish('anodized',(.76,.087,.009),.76,.315,.32)
resin=finish('blade',(.23,.25,.245),.14,.28,.62)
resin.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=1
resin.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=.39
resin.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.58
finish('rubber',(.011,.013,.016),.1,.66)
finish('charcoal',(.03,.034,.046),.79,.31)
finish('black',(.009,.012,.017),.58,.38)
finish('brass',(.69,.19,.039),.83,.27)
finish('gold',(.83,.43,.081),.84,.23)
finish('carbon',(.04,.05,.06),.54,.35,.18)
m=bpy.data.materials['carbon']
tex=m.node_tree.nodes.get('Image Texture')
if tex:
    bump=m.node_tree.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.23
    bump.inputs['Distance'].default_value=.0017
    m.node_tree.links.new(tex.outputs[0],bump.inputs['Height'])
    m.node_tree.links.new(bump.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Normal'])
# Reduce white silkscreen brightness on macro shots.
for mat in bpy.data.materials:
    if mat.name.startswith('silk'):
        for n in mat.node_tree.nodes:
            if n.type=='EMISSION':n.inputs['Strength'].default_value=.29
def material_object(m):
    obj=bpy.context.object
    obj.data.materials.append(m)
    return obj
def block(m,pos,dims,bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=scale(pos))
    obj=material_object(m);obj.dimensions=scale(dims)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel:
        edge=obj.modifiers.new('Edge roll','BEVEL')
        edge.width=bevel*U
        edge.segments=4
        edge.harden_normals=True
        obj.modifiers.new('Face normals','WEIGHTED_NORMAL')
    return obj

# Separate optical elements for specular reflections in the camera close-up.
for obj in units['camera_1'].children_recursive:
    if obj.type=='MESH' and obj.parent!=units['camera_1']:obj.hide_render=True
ring=finish('Machined titanium',(.055,.069,.085),.93,.23)
housing=finish('Lens barrel',(.007,.009,.011),.53,.335)
glass=finish('AR coating',(.002,.011,.027),.5,.09,.65)
pupil=finish('Aperture',(.001,.002,.005),.23,.17)
iris=finish('Iris',(.012,.035,.06),.75,.17,.25)
bloom=neon('Coated optic',(.021,.16,.37),1.25)
camPivot=Vector((.12,-96.7,37.1))
axis=Vector((0,-cos(radians(10)),sin(radians(10))))
tilt=axis.to_track_quat('Z','Y')
optics=[]
def lens_piece(m,x,y,r,h,kind='barrel'):
    c=scale(camPivot+Vector((x,0,0))+axis*y)
    rot=tilt.to_euler()
    if kind=='ring':
        bpy.ops.mesh.primitive_torus_add(major_segments=80,minor_segments=10,major_radius=r*U,minor_radius=h*U,location=c,rotation=rot)
    elif kind=='bulb':
        bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=24,radius=r*U,location=c,rotation=rot)
        bpy.context.object.scale.z=h/r
    else:
        bpy.ops.mesh.primitive_cylinder_add(vertices=80,radius=r*U,depth=h*U,location=c,rotation=rot)
    obj=material_object(m)
    optics.append(obj)
    if kind!='barrel':
        for q in obj.data.polygons:q.use_smooth=True

for x,r in [(-31,5.74),(-14.4,4.88),(19,5.74),(32,5.1)]:
    lens_piece(housing,x,.12,r,.45)
    lens_piece(ring,x,.35,r-.2,.13,'ring')
    lens_piece(ring,x,.36,r*.79,.082,'ring')
    lens_piece(glass,x,.3,r*.72,.52,'bulb')
    lens_piece(iris,x,.56,r*.59,.21,'bulb')
    lens_piece(bloom,x,.73,r*.48,.035,'ring')
    lens_piece(glass,x,.74,r*.45,.21,'bulb')
    lens_piece(pupil,x,.86,r*.31,.17,'bulb')
    for j in range(3):lens_piece(ring,x,.35,r*.78-j*.2,.033,'ring')

# Drawing the top of the compute module is illustrative. No chip model is assumed.
ai_extras=[]
def badge():
    ai_extras.append(block(finish('Core plate',(.035,.044,.061),.87,.265),(-4,5,21.97),(56,22,1.2),.58))
    ai_extras.append(block(bpy.data.materials['anodized'],(-28,5,22.59),(1.2,14,.18),.07))
    label=finish('Laser lettering',(.54,.64,.76),.73,.24)
    for text,x,y,h in [('AI CORE',-22,3.8,8),('ONBOARD   COMPUTE',-21.6,-.25,2.31)]:
        bpy.ops.object.text_add(location=scale((x,y,22.59)))
        obj=material_object(label)
        obj.data.body=text;obj.data.size=h*U
        obj.data.space_character=1.18
        obj.data.extrude=.00032
        ai_extras.append(obj)
badge()

# Curved, machined faces keep the motor glints continuous at macro scale.
def drum(center,radius,height,m):
    bpy.ops.mesh.primitive_cylinder_add(vertices=160,radius=radius*U,depth=height*U,location=scale(center))
    obj=material_object(m)
    for f in obj.data.polygons:
        f.use_smooth=abs(f.normal.z)<.45
    mod=obj.modifiers.new('Turning radius','BEVEL')
    mod.width=.045*U
    mod.segments=3
    mod.harden_normals=True
    return obj

motor_trim=[]
for x,y in [(99,-99),(99,99),(-99,-99),(-99,99)]:
    motor_trim.extend([
        drum((x,y,-10.9),17.69,2.44,bpy.data.materials['anodized']),
        drum((x,y,-14.01),17.538,3.74,bpy.data.materials['black']),
        drum((x,y,-15.95),17.63,.38,bpy.data.materials['silver']),
    ])
    for i in range(3):
        motor_trim.append(drum((x,y,-14.26-i*.41),17.565,.096,bpy.data.materials['charcoal']))

# Studio, in the same coordinate system as the aircraft.
bpy.ops.object.camera_add()
camera=bpy.context.object
s.camera=camera
camera.data.clip_start=.002
camera.data.clip_end=250
camera.data.dof.use_dof=True
camera.data.dof.aperture_blades=9
def position(obj,start,target):
    obj.location=scale(start)
    obj.rotation_euler=(scale(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def film(target,azimuth,elev,span,lens,fstop,shift=0,roll=0):
    a=radians(azimuth);e=radians(elev)
    view=Vector((sin(a)*cos(e),-cos(a)*cos(e),sin(e)))
    dist=span*lens/36
    position(camera,Vector(target)+view*dist,target)
    camera.rotation_euler.rotate_axis('Z',radians(roll))
    camera.data.lens=lens
    camera.data.shift_x=shift
    camera.data.dof.focus_distance=dist*U
    camera.data.dof.aperture_fstop=fstop
blue=(.52,.72,1)
white=(.96,.97,1)
amber=(1,.26,.061)
ice=(.68,.84,1)
lights={}
def light(key,pos,at,w,h,power,c=white,roll=0):
    if key not in lights:
        l=bpy.data.lights.new(key,'AREA')
        lights[key]=bpy.data.objects.new(key,l)
        s.collection.objects.link(lights[key])
    obj=lights[key]
    obj.hide_render=False
    position(obj,pos,at)
    obj.rotation_euler.rotate_axis('Z',radians(roll))
    l=obj.data
    l.color=c;l.energy=power;l.shape='RECTANGLE';l.size=w*U;l.size_y=h*U
floor=block(finish('Graphite floor',(.003,.0035,.0045),.13,.59),(0,0,-110),(2500,2500,3.42))
def shoot(shot,t):
    floor.hide_render=shot!='hero'
    for l in lights.values():l.hide_render=True
    for obj in ai_extras:obj.hide_render=shot!='compute'
    solo={'compute':'payload_1','flight':'fc_1','thrust':'esc_1'}.get(shot)
    for obj in optics+motor_trim:obj.hide_render=bool(solo)
    for obj in list(units.values()):
        visible = solo is None or obj.name==solo
        for child in obj.children_recursive:
            if child.type=='MESH' and not (obj.name=='camera_1' and child.parent!=obj):
                child.hide_render=not visible
    # Lighting and camera tracks are evaluated together, including reflections.
    if shot=='hero':
        film((0,0,-1),27-t*14,18-t*6,496-13*t,93,1.23,0,7-t*6)
        light('silhouette',(-72,133,184),(0,0,32),410,19,550,ice)
        light('right',(225,108,131),(14,0,16),40,230,488,blue,23)
        light('key',(-254+t*94,-111,147),(0,-45,26),189,79,202,white,-31)
        light('sweep',(166-t*328,-120,182),(0,-28,80),31,134,54,blue,26)
        light('warm',(-202,84,31),(-14,0,-25),207,20,125,amber,16)
        light('bounce',(112,-262,22),(0,-34,-42),171,104,34,ice)
        light('eye',(193,-274,77),(0,-90,38),36,165,127,ice,-11)
        light('lens',(-70+t*101,-306,73),(0,-90,37),115,29,55,(.28,.57,1),-28)
    elif shot=='depth':
        film((-5+13*t,-96,37.3),-41+20*t,13+5*t,114-14*t,81,1.23,-.085,-8)
        light('silhouette',(65,83,114),(0,-57,30),187,23,104,blue,18)
        light('key',(-93,-133,142),(0,-76,32),125,28,70,ice,19)
        light('sweep',(50+t*90,-161,66+44*t),(18,-100,38),21,100,32,white,-15)
        light('warm',(-99,-50,-26),(3,-80,32),90,25,48,amber)
        light('ribbon',(-135+195*t,-206,46),(5,-90,35),13,79,24,(.04,.34,1),-27)
    elif shot=='radar':
        film((0,-5,81),19+19*t,21-9*t,137-23*t,84,1.45,-.163,4)
        light('silhouette',(-22,97,163),(0,0,80),140,16,191,ice)
        light('key',(-97,-71,105),(0,0,66),93,29,16,white,-17)
        light('sweep',(78-120*t,-73,157),(0,0,84),12,104,38,blue,-28)
        light('warm',(94,36,69),(0,0,63),17,94,46,amber,27)
    elif shot=='compute':
        film((0,0,20),39-20*t,27+t*7,150-22*t,80,1.6,-.13,-6)
        light('silhouette',(-108,133,54),(0,0,20),151,8,95,ice)
        light('key',(-122,-91,106),(0,0,20),174,48,85,white,24)
        light('sweep',(-74+t*150,90,77),(0,0,20),13,131,47,blue,-31)
        light('warm',(103,20,41),(0,0,18),152,21,71,amber,10)
        light('front',(63,-140,-5),(0,0,20),156,11,35,blue,5)
    elif shot in ('flight','thrust'):
        fc=shot=='flight'
        at=(0,-.5,-7.3 if fc else -15.3)
        film(at,(-19+28*t) if fc else (28-18*t),39+t*14 if fc else 50-t*12,
             (63-11*t) if fc else (75-8*t),78,2.4,-.115,9 if fc else -11)
        light('key',(-65,-45,98),at,62,52,32,ice,-28)
        light('rim',(75,31,45),at,54,11,51,white,16)
        light('warm',(62,-32,-3),at,42,13,32,amber,22)
        light('sweep',(-72+t*135,77,56),at,14,55,30,blue,-22)
        light('edge',(-45,68,13),at,74,9,52,ice,12)
    elif shot=='drive':
        film((99,-102,-10),43-30*t,-22+t*16,66+22*t,83,1.83,-.12,-14)
        camera.data.dof.focus_distance-=.128
        light('silhouette',(83,10,75),(99,-99,0),143,26,153,ice)
        light('key',(28,-156,61),(99,-99,0),52,89,45,white,-29)
        light('sweep',(201,-137,-12+32*t),(99,-99,-12),15,103,81,blue,-10)
        light('warm',(11,-78,-84),(99,-99,-15),115,41,123,amber,-17)
        light('front',(128,-198,-67),(99,-99,-17),121,14,22,white,14)
    else: raise ValueError(shot)
for shot in opt.shots.split(','):
    for i in range(opt.begin,opt.frames):
        t=opt.phase if opt.frames==1 else .5-.5*cos(pi*i/(opt.frames-1))
        start=time.monotonic()
        shoot(shot,t)
        s.render.filepath=str(out/(shot+('_%04d'%i if opt.frames>1 else '')+'.png'))
        bpy.ops.render.render(write_still=True)
        print('Finished',shot,i,round(time.monotonic()-start,3),flush=True)
