"""Blender runner for the site-specific gate studies (metres, Z up).
blender -b --factory-startup --disable-autoexec -t 7 --python-exit-code 1 \
  -P model.py -- PEK3 1920 assets/concourses [optional.blend]
"""
import bpy, math, os, sys
from mathutils import Vector as V
from math import pi, sin, cos
args=sys.argv[sys.argv.index('--')+1:]
model=args[0]
width=int(args[1]) if len(args)>1 else 1920
folder=args[2] if len(args)>2 else 'assets/concourses'
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.use_denoising=True
scene.render.resolution_x=width
scene.render.resolution_percentage=100
scene.view_settings.view_transform='Standard'
# One taller negative per camera, shifted up/down at export time. All
# three views share the same geometry and level reference plane.
assert width%16==0
scene.render.resolution_y=width*11//16
scene.cycles.samples=2 if width>=1600 else 1
us_scenes=('ORD1C','DFWD','ATLB','SEAN')
if width>=1600 and model in ('TFU127','TFU216','SZX3','PEK3','PEK3C','BKK','TPE1',*us_scenes):
    # Resolve the fine mullions, floor reflections and ventilation blades.
    scene.cycles.samples=6
if width>=1600 and model in ('PVG1','PEK2'):
    # Sub-pixel gaps between the soffit ribs and crossing cables.
    scene.cycles.samples=12
scene.cycles.max_bounces=1
scene.render.use_persistent_data=True
scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.quality=88
world=bpy.data.worlds.new('Night')
scene.world=world
world.color=(.009,.012,.019)

# Clay study with ambient occlusion, directional shading and reflective floor.
def finish(name,level,reflection=0,edge=0,roughness=.18):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    tree=mat.node_tree
    tree.nodes.clear()
    def node(t,*args):
        n=tree.nodes.new('ShaderNode'+t)
        for i,x in enumerate(args):
            if isinstance(x,bpy.types.NodeSocket):tree.links.new(x,n.inputs[i])
            else:n.inputs[i].default_value=x
        return n
    def op(kind,a,b):
        n=node('Math',a,b)
        n.operation=kind
        return n.outputs[0]
    normal=node('NewGeometry').outputs['Normal']
    dot=node('VectorMath',normal,(-.44,-.63,.62))
    dot.operation='DOT_PRODUCT'
    ao=node('AmbientOcclusion')
    ao.inputs['Distance'].default_value=1.7
    ao.samples=2
    shade=op('ADD',.70,op('MULTIPLY',dot.outputs['Value'],.32))
    occlusion=op('ADD',.16,op('MULTIPLY',ao.outputs['AO'],.84))
    value=op('MULTIPLY',op('MULTIPLY',occlusion,shade),level)
    if edge:
        wire=node('Wireframe',max(.48,width/2400))
        wire.use_pixel_size=True
        value=op('ADD',value,op('MULTIPLY',wire.outputs[0],edge))
    if name=='Haze':
        z=node('SeparateXYZ',node('NewGeometry').outputs['Position']).outputs[2]
        value=op('MAXIMUM',.038,op('SUBTRACT',.295,op('MULTIPLY',z,.00096)))
    # Separate pale edges from the graphite massing, including on small screens.
    out=node('Emission',(.76,.86,1.0,1),value)
    if reflection:
        metal=node('BsdfAnisotropic')
        metal.inputs['Roughness'].default_value=roughness
        metal.inputs['Color'].default_value=(reflection,reflection,reflection,1)
        out=node('AddShader',out.outputs[0],metal.outputs[0])
    node('OutputMaterial',out.outputs[0])
    mat.diffuse_color=(level*1.15,level*1.25,level*1.45,1)
    return mat

stone=finish('Satin granite',.032,.36)
tile=finish('Porcelain',.025,.29)
border=finish('Inlay',.004,.077)
carpet=finish('Gate carpet',.009)
joint=finish('Joints',.002)
coffer=finish('Vault',.049)
facet=finish('Vault return',.040)
spar=finish('Roof structure',.096)
al=finish('Aluminium',.08,edge=.008)
steel=finish('Graphite',.013,edge=.005)
wall=finish('Partitions',.035)
seats=finish('Seats',.011)
glass=finish('Walkway glass',.036,.28)
diffuser=finish('Roof glazing',.24)
strip=finish('Light slots',1.5)
outside=finish('Curtain wall',.076)
groups={}
def mesh(mat,verts,faces):
    vs,fs=groups.setdefault((part,mat),([],[]))
    start=len(vs)
    vs.extend(verts)
    fs.extend(tuple(start+i for i in face) for face in faces)
def face(mat,*vs):mesh(mat,vs,[tuple(range(len(vs)))])
def member(mat,a,b,w,d):
    a,b=V(a),V(b)
    axis=(b-a).normalized()
    u=axis.cross(V((0,0,1)) if abs(axis.z)<.99 else V((0,1,0))).normalized()
    v=axis.cross(u)
    mesh(mat,[p+u*(i*w/2)+v*(j*d/2) for p in (a,b) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],
         [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def box(mat,x,y,z,w,d,h):member(mat,(x,y,z-h/2),(x,y,z+h/2),w,d)
def column(mat,x,y,z,h,r,n=24):
    mesh(mat,[(x+r*cos(2*pi*i/n),y+r*sin(2*pi*i/n),t) for t in (z,z+h) for i in range(n)],
         [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[tuple(range(n-1,-1,-1)),tuple(range(n,n*2))])
def triangle(a,b,c,mat,inset=.023):
    ctr=(a+b+c)/3
    face(mat,*[p.lerp(ctr,inset) for p in (a,b,c)])


part='01  Envelope and ceiling'
import concourses
import floorplans
study=None
if model.startswith('TFU'):
    if model in ('TFU127','TFU216'):
        import tianfu_piers as tianfu
    else:
        import tianfu
    tianfu.envelope(model)
    part='02  Gate rooms and passenger routes'
    views,terrain=tianfu.rooms(model,groups)
elif model in ('PEK2','PEK3','PEK3C','SZX3','BKK','TPE1',*us_scenes):
    if model=='PEK3C':
        import capital_t3 as study
    elif model=='PEK3':
        from capital_t3 import Satellite as study
    elif model in us_scenes:
        import us_hubs
        study=us_hubs.studies[model]
    elif model=='BKK':
        import bangkok as study
    elif model=='TPE1':
        import taoyuan as study
    elif model=='SZX3':
        import baoan as study
    else:
        import capital_t2 as study
    study.ceiling()
    part='02  Gate rooms and passenger routes'
    views,terrain=study.interiors()
elif model in ('PKXA','CAN2','HGH4','FRA1B','KULH','DXBB'):
    import gate_rooms
    study=gate_rooms.studies[model]
    study.ceiling()
    part='02  Gate rooms and passenger routes'
    views,terrain=study.interiors()
else:
    concourses.build(model)
    part='02  Gate rooms and passenger routes'
    views,terrain=floorplans.build(model)
    part='02b  Concourse continuation'
    import sightlines
    sightlines.build(model,groups,terrain)
part='03  Apron'
import apron
apron.build(model,terrain)
if '--check-stand' in args[3:]:
    apron.check_dock(model,groups)
for (label,m),(verts,faces) in groups.items():
    collection=bpy.data.collections.get(label)
    if collection is None:
        collection=bpy.data.collections.new(label)
        scene.collection.children.link(collection)
    meshdata=bpy.data.meshes.new(m.name)
    meshdata.from_pydata(verts,[],faces)
    meshdata.update()
    if m.name in ('Airframe clay', 'Glazing', 'Fan', 'Joint relief', 'Surround', 'Hub', 'Tire'):
        for poly in meshdata.polygons:poly.use_smooth=True
    obj=bpy.data.objects.new(label+' / '+m.name,meshdata)
    collection.objects.link(obj)
    obj.data.materials.append(m)
camera=bpy.data.cameras.new('Shifted architectural lens')
cam=bpy.data.objects.new('Concourse view',camera)
scene.collection.objects.link(cam)
scene.camera=cam
# Level one-point perspectives, perpendicular to the sign. Shift the
# sensor vertically for hanging screens without tilting the window grid.
camera.sensor_fit='VERTICAL'
camera.sensor_height=36

if '--bridge' in args[3:]:
    # Portrait inset on the Hangzhou flight information panel.
    assert model=='HGH4'
    scene.render.image_settings.file_format='JPEG'
    scene.render.image_settings.quality=94
    scene.render.resolution_y=width*6//5
    cam.location=(14.73,34.47,2.36)
    cam.rotation_euler=(pi/2,0,-pi/2)
    camera.lens=31
    camera.shift_y=-.145
    scene.view_settings.exposure=1.84
    scene.render.filepath=os.path.abspath(os.path.join(folder,'hghBridge.jpg'))
    bpy.ops.render.render(write_still=True)
    views=[]

os.makedirs(folder,exist_ok=True)
camera.shift_y=.0575*9/11
depth_only = '--depth' in args[3:]
lines_only = '--lines' in args[3:]
if lines_only:
    import wireframe
    wireframe.prepare(scene)
if depth_only:
    import depth
    tree = depth.geometry(groups)
for key,(x,y,h,yaw,lens) in zip(('hall','gallery','apron'),views):
    if '--hall' in args[3:] and key!='hall':continue
    if '--apron' in args[3:] and key!='apron':continue
    cam.location=(x,y,h)
    cam.rotation_euler=(pi/2,0,math.radians(yaw))
    camera.lens=lens*9/11
    # The TFU number box sits above eye level. Leave room beneath the
    # centered face for doorways, readers or the aircraft on the apron.
    if model.startswith('TFU'):
        sx,sy={'TFU127':(.067,.018),'TFU216':(-.176,-.089)}.get(model,(0,.092))
        camera.shift_x=sx if key=='hall' else 0
        camera.shift_y={'hall':sy,'gallery':.187,'apron':.195}[key]
    elif model=='PVG1':
        # The two long views look in opposite directions along the same
        # pier. Shift away from the shops, keeping the face dead square.
        camera.shift_x={'hall':.176,'gallery':-.103,'apron':0}[key]
        camera.shift_y={'hall':.178,'gallery':.183,'apron':.185}[key]
    elif study is not None:
        camera.shift_x=getattr(study, "offsets", {}).get(key, 0)
        camera.shift_y=study.shifts[('hall','gallery','apron').index(key)]
    if lines_only:
        wireframe.write(scene,os.path.join(folder,model+'-'+key+'.webp'))
        continue
    if depth_only:
        ground = getattr(study, 'floors', {}).get(key, 0)
        depth.write(scene, tree, os.path.join(folder, model+'-'+key+'.png'), ground)
        continue
    scene.render.filepath=os.path.abspath(os.path.join(folder,model+'-'+key+'.webp'))
    if key=='hall' and len(args)>3 and not args[3].startswith('--'):
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(args[3]))
    bpy.ops.render.render(write_still=True)
