"""Place Flightradar24's original GPLv2 A350 model in a neutral clay scene.
The file in models/ is unmodified. Use Blender with --disable-autoexec.
Only polygon positions are used, no bundled materials, scripts or textures.
"""
import bpy, os
from math import cos,sin,pi
from mathutils import Vector as V

def build(mesh,member,finish,origin,yaw):
    aft=V((cos(yaw),sin(yaw),0))
    right=V((-sin(yaw),cos(yaw),0))
    def pos(u,y,z):return V(origin)+u*aft+y*right+V((0,0,z))
    body=finish('Airframe clay',.384)
    fin=finish('Vertical stabilizer',.136)
    frame=finish('Surround',.043)
    window=finish('Glazing',.016)
    seam=finish('Joint relief',.125)
    fan=finish('Fan',.047)
    hub=finish('Hub',.112)
    rubber=finish('Tire',.016)
    path=os.path.join(os.path.dirname(os.path.abspath(__file__)),'models','a350.blend')
    with bpy.data.libraries.load(path) as (source,loaded):
        loaded.objects=source.objects
    # Use a temporary collection to evaluate the original hierarchy, then
    # copy only neutral geometry into the generated model.
    tmp=bpy.data.collections.new('Source')
    bpy.context.scene.collection.children.link(tmp)
    for obj in loaded.objects:
        if obj:tmp.objects.link(obj)
    bpy.context.view_layer.update()
    for obj in loaded.objects:
        if not obj or obj.type!='MESH' or not obj.data.polygons:continue
        name=obj.name.lower()
        if 'text' in name or name.startswith('fan2'):continue
        mat=body
        if name in ('windshield','cabin.windows'):mat=window
        elif name=='fuselage.000' or name.startswith('wiper'):mat=frame
        elif name.startswith('fan'):mat=fan
        elif name in ('cube.030','engine_chrome'):mat=hub
        elif name.startswith('sensor'):mat=seam
        def point(v):
            x,y,z=obj.matrix_world@v.co
            return pos(28.5-y,x+.25,z+1.78)
        points=[point(v) for v in obj.data.vertices]
        if mat==body and min(p.z for p in points)>origin[2]+7 and max(p.z for p in points)>origin[2]+14:
            mat=fin
        mesh(mat,points,[p.vertices[:] for p in obj.data.polygons])
    bpy.data.collections.remove(tmp)
    def rod(m,p,q,r):member(m,pos(*p),pos(*q),r,r)
    def tire(u,v,z,r,w):
        rings=[(-.53,.01),(-.53,.5),(-.48,.77),(-.39,.96),(-.33,1),(.33,1),(.39,.96),(.48,.77),(.53,.5),(.53,.01)]
        for i,((a,b),(c,d)) in enumerate(zip(rings,rings[1:])):
            mesh(hub if i in (0,8) else rubber,[pos(u+h*r*cos(k*pi/24),v+w*x,z+h*r*sin(k*pi/24)) for x,h in ((a,b),(c,d)) for k in range(48)],[(j,(j+1)%48,(j+1)%48+48,j+48) for j in range(48)])
    # The upstream aircraft is in flight. Set the nose strut and main bogies down.
    rod(hub,(5.18,0,.46),(5.18,0,3.5),.2)
    rod(seam,(5.18,0,1.42),(6.1,0,3.27),.13)
    for s in (-1,1):
        tire(5.18,s*.32,.49,.49,.35)
        rod(body,(5.18,.19*s,1.29),(5.18,.19*s,2.57),.078)
        v=5.3*s
        rod(hub,(33.84,v,.63),(33.84,v,4.6),.29)
        rod(seam,(33.84,v,1.3),(34.5,2.5*s,3.41),.16)
        rod(seam,(32.9,v,.72),(34.75,v,.72),.29)
        for u in (32.97,34.71):
            for dv in (-.45,.45):tire(u,v+dv,.681,.681,.49)
