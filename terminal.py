"""HKG T1 gate concourse, untextured architectural study. Metres.
blender -b -t 6 --factory-startup -P terminal.py -- 3456 hall
blender -b -t 6 --factory-startup -P terminal.py -- 3456 apron  # or gallery
Use floor-hall, floor-apron or floor-gallery for free-standing displays.
Use "hero" for the portrait home screen, e.g. 1080 hero.
Optional following arguments: output jpg path, editable blend path.
"""
import bpy, math, os, sys
from mathutils import Vector as V
from math import pi, sin, cos
args=sys.argv[sys.argv.index('--')+1:]
width=int(args[0])
plate=args[1]
portrait=plate=='hero'
ground=portrait or plate.startswith('floor-')
view='hall' if portrait else plate.removeprefix('floor-')
assert view in ('hall','apron','gallery')
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=4 if width<1200 else 8
scene.cycles.use_denoising=True
scene.cycles.max_bounces=2
scene.render.resolution_x=width
scene.render.resolution_y=width*2 if portrait else round(width*9/16)
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=90 if portrait else 96
scene.render.filepath=os.path.abspath(args[2] if len(args)>2 else 'assets/terminal-'+plate+'.jpg')
scene.view_settings.view_transform='Standard'
world=bpy.data.worlds.new('Night')
scene.world=world
world.color=(.009,.012,.019)

# Clay study with ambient occlusion, directional shading and reflective floor.
def finish(name,level,reflection=0,edge=0):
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
    ao.samples=4
    shade=op('ADD',.70,op('MULTIPLY',dot.outputs['Value'],.32))
    occlusion=op('ADD',.16,op('MULTIPLY',ao.outputs['AO'],.84))
    value=op('MULTIPLY',op('MULTIPLY',occlusion,shade),level)
    if edge:
        wire=node('Wireframe',max(.48,width/2400))
        wire.use_pixel_size=True
        value=op('ADD',value,op('MULTIPLY',wire.outputs[0],edge))
    if name=='Haze':
        z=node('SeparateXYZ',node('NewGeometry').outputs['Position']).outputs[2]
        value=op('MAXIMUM',.047,op('SUBTRACT',.32,op('MULTIPLY',z,.0027)))
    # Separate pale edges from the graphite massing, including on small screens.
    out=node('Emission',(.76,.86,1.0,1),value)
    if reflection:
        metal=node('BsdfAnisotropic')
        metal.inputs['Roughness'].default_value=.18
        metal.inputs['Color'].default_value=(reflection,reflection,reflection,1)
        out=node('AddShader',out.outputs[0],metal.outputs[0])
    node('OutputMaterial',out.outputs[0])
    mat.diffuse_color=(level*1.15,level*1.25,level*1.45,1)
    return mat

stone=finish('Satin granite',.032 if ground else .012,.38 if ground else .53)
tile=finish('Porcelain',.03 if ground else .012,.33)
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

# +Y runs along the concourse, +X across the hold room, Z up.
part='01  Terrazzo, thresholds and inset carpet'
box(joint,0,32,-.074,34,96,.14)
joint_pitch=.989 if ground else .994
for i in range(-15,15):
    for j in range(-12,71):
        box(stone if i%8 else tile,i+.5,j+.5,-.026,joint_pitch,joint_pitch,.052)
for s in (-1,1):
    for x in (2.55,2.72,6.54):box(border,s*x,32,.004,.05,88,.005)
    for y in (-4,9,41,59):
        box(carpet,s*10.16,y,.006,6.64,10.45,.009)
        box(al,s*6.83,y,.007,.024,10.46,.011)
        for dy in (-5.23,5.23):box(border,s*10.15,y+dy,.005,6.69,.055,.01)
    for y in (16,21,34,48,53):
        box(border,s*8.4,y,.003,11.52,.10,.005)
        box(border,s*8.4,y+.14,.003,11.52,.021,.005)

part='02  Folded ceiling and daylight spine'
def roof(x,y):return V((x,y,9.12-.017*x*x))
for s in (-1,1):
    for i in range(4):
        x=s*(1.5+3.2*i)
        for y in range(-16,73,4):
            a,b,c,d=[roof(u,v) for u,v in [(x,y),(x+s*3.2,y),(x+s*3.2,y+4),(x,y+4)]]
            center=(a+b+c+d)/4+V((0,0,.038))
            for k,(p,q) in enumerate(((a,b),(b,c),(c,d),(d,a))):
                triangle(p,q,center,facet if k==0 else coffer,.012)
                member(joint,p,center,.027,.056)
            for q in (b,d):
                member(joint,a,q,.047,.074)
                member(al,a,q,.012,.078)
            column(spar,x,y,a.z-.081,.108,.092,8)
            column(steel,x,y,a.z-.083,.005,.063,8)
            if i in (1,3):
                column(strip,x,y,a.z-.088,.007,.042,12)
    box(diffuser,s*.76,28,9.52,1.56,88,.05)
    box(al,s*1.53,28,9.17,.12,88,.64)
    box(strip,s*1.39,28,8.97,.24,88,.065)
    for y in range(-16,73,2):
        p=V((0,y,8.14));q=V((0,y+2,8.14))
        a=V((s*1.21,y,8.81));b=V((s*1.21,y+2,8.81))
        triangle(p,a,b,diffuser,.022);triangle(p,q,b,al,.022)
        member(strip,p,b,.041,.042)
        member(spar,a,b,.11,.11);member(al,a,p,.085,.065)
        member(steel,a,(s*1.23,y,9.44),.033,.033)
box(spar,0,28,8.1,.18,88,.16)

part='03  Structural glazing and column heads'
for s in (-1,1):
    box(steel,s*14.22,28,.167,.4,88,.37)
    box(al,s*14.22,28,.373,.425,88,.046)
    box(wall,s*14.22,28,5.62,.43,88,.42)
    box(diffuser,s*14.05,28,5.5,.12,88,.042)
    box(steel,s*14,28,5.443,.052,88,.039)
    for z in (.54,2.13,3.89,5.36):
        box(steel,s*14.21,28,z,.168,88,.061)
        box(spar,s*14.115,28,z,.023,88,.029)
    for y in range(-16,73,2):
        box(steel,s*14.22,y,2.82,.161,.062,5.31)
        box(al,s*14.126,y,2.82,.032,.044,5.31)
        if y%4:continue
        column(al,s*13.84,y,.24,5.3,.037)
        for z in (.55,2.11,3.9,5.33):
            member(al,(s*13.79,y,z),(s*14.24,y,z),.058,.062)
            box(spar,s*13.84,y,z,.094,.12,.115)
        for step in (-1,1):member(al,(s*13.84,y,2.11),(s*14.17,y+step*2,3.89),.013,.013)
        if (y-4)%12:continue
        x=s*12.94
        column(wall,x,y,0,5.49,.38,56)
        column(steel,x,y,0,.168,.39,48)
        for z in (.174,2.8,5.31):column(al,x,y,z,.021,.388,48)
        column(steel,x,y,5.41,.09,.425)
        for sign in (-1,1):
            member(spar,(x,y,5.42),roof(s*11.1,y+sign*2),.134,.135)
    # Long linear lighting rail, seen in profile from the gates.
    box(wall,s*11.74,28,5.54,.53,88,.25)
    box(steel,s*11.74,28,5.38,.46,88,.094)
    for y in range(-14,73,3):
        box(strip,s*11.74,y,5.329,.13,2.66,.013)
        member(spar,(s*11.74,y,5.6),roof(s*11.74,y),.044,.044)
part='05  Twin moving walks'
def conveyor(x,start,end):
    length=end-start
    y=(start+end)/2
    box(steel,x,y,.052,1.54,length,.085)
    for i in range(-9,10):box(border,x+.064*i,y,.097,.029,length,.007)
    for j in range(2*start,2*end):
        box(al,x,j*.5,.103,1.207,.013,.009)
    for k in (-1,1):
        u=x+.733*k
        box(al,u,y,.143,.226,length,.26)
        box(glass,u,y,.604,.038,length,.79)
        box(al,u,y,1.03,.093,length,.072)
        box(steel,u,y,.966,.065,length,.044)
        box(diffuser,u,y,.932,.056,length,.017)
        box(spar,x+.603*k,y,.142,.018,length,.017)
        for j in range(start,end,2):box(steel,u,j,.63,.047,.017,.72)
        for v,d in ((start,-1),(end,1)):
            center=(u,v,.613)
            for i in range(18):
                def turn(t):
                    return (u,v+d*.405*sin(t*pi/18),.613+.415*cos(t*pi/18))
                member(al,turn(i),turn(i+1),.094,.075)
                face(glass,center,turn(i),turn(i+1))
            box(al,u,v+d*.23,.152,.235,.62,.22)
            box(joint,u,v+d*.43,.31,.188,.16,.14)
            box(diffuser,u,v+d*.515,.308,.11,.013,.039)
    box(al,x,start-.516,.049,1.26,1.02,.072)
    for t in range(5):box(steel,x,start-.14*t-.12,.088,1.25,.012,.004)
for y in ((39,) if view=='hall' else (1,39)):
    for side in (-1,1):conveyor(side*1.34,y,y+32)
    box(al,0,y+.16,.493,.872,.84,.98)
    box(steel,0,y-.275,.508,.806,.013,.88)
    for i in range(-2,3):box(wall,.16*i,y-.284,.487,.127,.01,.82)
    box(al,0,y+.09,1.01,.964,.99,.092)
part='05b  Concourse islands'
for y in (15,31,47):
    for x in (-8.5,8.5):
        if x>0 and y!=47:continue
        box(wall,x,y,1.65,5.28,7.86,3.3)
        box(steel,x,y,.18,5.36,7.94,.33)
        box(al,x,y,3.42,5.57,8.1,.38)
        box(diffuser,x,y,3.29,5.59,8.12,.038)
        box(steel,x,y-3.95,1.59,4.84,.09,2.61)
        for m in range(-2,3):box(glass,x+m*.93,y-4.02,1.68,.9,.044,2.37)
        for k in range(-3,4):
            box(steel,x-2.65*(1 if x>0 else -1),y+k,1.29,.092,.032,2.67)
part='06  Gate seats'
def bank(x,y,count):
    for s in (-1,1):
        box(steel,x,y+s*.235,.34,.63*count,.085,.095)
        for dx in (-count*.315+.25,count*.315-.25):
            member(al,(x+dx,y+s*.44,.05),(x+dx,y+s*.18,.37),.07,.08)
            box(steel,x+dx,y+s*.39,.044,.13,.21,.059)
        for i in range(count):
            u=x+.63*(i-(count-1)/2)
            member(seats,(u,y+s*.195,.426),(u,y+s*.661,.468),.604,.089)
            member(seats,(u,y+s*.205,.449),(u,y+s*.061,1.146),.604,.086)
            member(al,(u,y+s*.107,1.116),(u,y+s*.081,1.148),.609,.043)
            for dx in (-.312,.312):
                member(al,(u+dx,y+s*.26,.36),(u+dx,y+s*.58,.655),.034,.04)
                box(al,u+dx,y+s*.399,.664,.038,.405,.036)
for s in (-1,1):
    for y in (-4,9,41,59):
        for j in (-3.6,-1.2,1.2,3.6):
            bank(s*9.92,y+j,8)
    for y in (34,47):
        if ground and view=='gallery' and y==34 and s>0:continue
        x=s*6.4
        box(steel,x,y,1.96,.74,.28,3.92)
        box(wall,x,y-.155,2.2,.69,.033,3.29)
        box(al,x,y-.18,3.15,.71,.022,.02)
        box(al,x,y,.048,.82,.32,.096)

part='07  Jetway vestibule, check desk and turnstiles'
def gate(y):
    for x in (12.23,13.5,14.76,16.21,17.6):
        for k in (-1,1):box(steel,x,y+2.08*k,1.68,.14,.12,3.36)
        box(al,x,y,3.31,.13,4.16,.18)
    box(wall,15,y,3.49,6,4.42,.21)
    box(tile,15,y,-.083,6,4.42,.18)
    box(steel,12.18,y,3.08,.34,4.53,.65)
    box(glass,11.988,y,3.08,.05,4.38,.51)
    # Portal source and two jamb details.
    box(diffuser,12.08,y,2.788,.14,4.02,.022)
    for k in (-1,1):
        box(al,12.19,y+2.18*k,1.72,.32,.22,3.45)
        box(wall,14.61,y+k*2.05,.51,5.22,.16,1.02)
        box(steel,12.21,y+1.75*k,1.4,.109,.57,2.8)
        box(diffuser,12.01,y+1.55*k,2.68,.06,.36,.11)
    box(steel,17.44,y,1.64,.22,4.37,3.28)
    box(glass,17.3,y,1.6,.09,3.26,2.87)
    for j in range(3):
        box(strip,12.9+j*1.5,y,3.26,.14,2.96,.029)
    # Two desks and a clear passage beside them.
    u=y-3.9
    box(steel,11.42,u,.125,.81,3.25,.24)
    box(wall,11.45,u,.624,.75,3.36,.91)
    box(al,11.41,u,1.12,.938,3.5,.098)
    box(steel,11.07,u,.623,.073,3.08,.7)
    box(diffuser,11.02,u,.971,.029,3.11,.022)
    for k in (-1,1):
        box(spar,11.53,u+1.69*k,.645,.83,.066,.93)
        box(steel,11.43,u+.865*k,1.266,.087,.083,.32)
        box(steel,11.39,u+.865*k,1.434,.083,.529,.323)
        box(joint,11.29,u+.865*k,1.471,.135,.194,.113)
    for dy in (-1.83,-.65,.58,1.87):
        u=y+dy
        box(wall,9.66,u,.53,1.68,.207,1.06)
        box(steel,9.66,u,1.048,1.69,.217,.069)
        box(steel,8.813,u,.64,.025,.165,.79)
        box(al,9.1,u,1.286,.071,.066,.41)
        box(steel,9.105,u,1.503,.12,.21,.335)
        box(glass,9.04,u,1.506,.012,.184,.295)
        box(diffuser,9.025,u,1.42,.013,.131,.018)
        if dy<1:box(glass,9.73,u+.31,.71,.016,.52,.62)
    for lane in (-3,-1.86,.58,1.87):
        for j in range(1 if view=="gallery" and y==30 else 3):
            x=8.53-1.58*j
            column(steel,x,y+lane,.004,.052,.166)
            column(al,x,y+lane,.052,.891,.032)
            column(steel,x,y+lane,.862,.14,.054)
            if j:box(steel,x+.79,y+lane,.923,1.58,.013,.069)
    for k in (-1,1):
        for z in (.16,1.04):
            box(spar,11.33,y+k*2.066,z,1.62,.051,.053)
for y in (3,30,54):gate(y)

# Paired brushed-steel guard rails at the continuous sill.
for z in (.16,.58):
    box(al,13.26,30,z,.062,85,.06)
for y in range(-10,70,2):
    column(steel,13.26,y,.013,.72,.034)
for j in (16,24):
    if view=='apron':continue
    bank(10.41,j,8)
part='07b  Concourse continuation'
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import sightlines
sightlines.build('HKG1',groups,'peaks')
part='08  Airfield and distant silhouettes'
sky=finish('Haze',.215)
sunlit=finish('Fuselage',.17)
dark=finish('Flight deck glass',.007)
tarmac=finish('Ramp',.055)
# Hold-down shadow under the parked widebody.
for i in range(12):
    f=i/11
    shade=finish('Airframe ambient %02d'%i,.052-.028*f)
    def ellipse(cx,cy,a,b):
        for j in range(96):
            u=a*cos(j*pi/48);v=b*sin(j*pi/48)
            yield (cx+u*cos(.72)-v*sin(.72),cy+u*sin(.72)+v*cos(.72),-5.023+i*.0006)
    face(shade,*ellipse(47.7,34.15,33-11*f,6.6-5*f))
    face(shade,*ellipse(37.1,39.82,5.5-2*f,3.38-2.29*f))
box(tarmac,79,25,-5.13,131,300,.18)
box(sky,141,25,105,.4,1000,220)
for i in range(-170,201):
    def hill(y):return 3.5+sin(y*.124)*2.49+cos(y*.32)+cos(y*.73)*.41
    face(wall,(108,i,-4),(108,i+1,-4),(108,i+1,hill(i+1)),(108,i,hill(i)))
for y in range(-55,111,22):
    column(steel,91,y,-5.1,14.1,.13)
    box(spar,91,y,9,.32,2.43,.123)
    for j in range(-2,3): box(diffuser,90.8,y+j*.47,9.04,.27,.37,.244)
    box(wall,86,y,-1.6,10,15,5.15)
    box(al,86,y,1.1,10,16,.4)
# Service lanes and low baggage dollies beyond the nose.
for sign in (-1,1):
    member(al,(19,13+sign*.45,-5.01),(52,36+sign*.45,-5.01),.055,.014)
for j in range(4):
    x,y=31.7+j*2.84,7.3
    box(steel,x,y,-4.49,2.51,1.65,.19)
    for side in (-1,1):
        for dx in (-.87,.87):
            member(joint,(x+dx,y+side*.63,-4.78),(x+dx,y+side*.8,-4.78),.43,.43)
    if j!=2:
        box(wall,x,y,-3.64,2.25,1.58,1.56)
        box(al,x,y,-2.83,2.32,1.65,.058)
        box(steel,x,y+.806,-3.57,2.03,.02,1.19)
for j in range(-29,78,6):
    box(al,43,j,-5.013,51,.076,.014)
    box(steel,18,j,-3.53,1.37,2.6,1.22)

# Widebody at a single stand. Keep the adjacent lead-in clear of its span.
part='09  A350-900'
import a350
a350.build(mesh,member,finish,(26.25,15.4,-5.02),.72)

for (label,m),(verts,faces) in groups.items():
    collection=bpy.data.collections.get(label)
    if collection is None:
        collection=bpy.data.collections.new(label)
        scene.collection.children.link(collection)
    meshdata=bpy.data.meshes.new(m.name)
    meshdata.from_pydata(verts,[],faces)
    meshdata.update()
    if label.startswith("09 "):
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
camera.shift_y=-.055 if ground else .17
cam.location,yaw,camera.lens={
    'apron': ((7.35,20,1.58),-pi/2,28),
    'gallery': ((2.93,30,1.47),-pi/2,29),
    'hall': ((0,21,1.5),0,25)
}[view]
if portrait:
    # Keep the skylight on axis and open up the sides of the concourse on narrow screens.
    cam.location=(0,14,2.15)
    camera.lens=12
    camera.shift_y=-.038
cam.rotation_euler=(pi/2,0,yaw)
if args[3:]==['--lines']:
    import wireframe
    wireframe.prepare(scene)
    wireframe.write(scene,args[2])
elif args[3:]==['--depth']:
    import depth
    depth.write(scene,depth.geometry(groups),args[2])
else:
    if len(args)>3:bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(args[3]))
    bpy.ops.render.render(write_still=True)
