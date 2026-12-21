"""Airfield for the neutral clay studies. The passenger level is Z=0."""
from math import pi, cos, sin, hypot
from random import Random
from __main__ import box, member, column, face, mesh, finish, steel, joint, al, spar, wall
from stands import STANDS, GROUND, L1
import boarding_bridge

paint = finish('Apron markings',.179)
edge = finish('Service strip',.036)
sky = finish('Haze',.25)


def atmosphere(name, value):
    # Distant silhouettes are seen through haze and have very little contrast.
    mat = finish('Distant '+name, value)
    tree = mat.node_tree
    socket = next(n for n in tree.nodes if n.type=='EMISSION').inputs[1]
    tree.links.remove(socket.links[0])
    socket.default_value = value
    return mat


mist = atmosphere('silhouette',.215)
far = atmosphere('skyline',.174)
near = atmosphere('tree line',.129)
hangar = atmosphere('sheds',.099)
roof = atmosphere('roof',.156)
horizon = atmosphere('glazing',.069)
light = atmosphere('airfield lights',.47)


def backdrop(code, field, side, centre):
    rng = Random(code+str(side))
    box(sky,side*410,0,301,1,1800,620)
    box(sky,0,side*488,301,821,1,620)
    # Low overlapping contours. The mountain studies leave a valley opposite
    # the stand. Displace the ridges in depth, so they shift between cameras.
    high = {'tianfu':11, 'peaks':28, 'hills':15, 'city':4}.get(field,5)
    if code=='HKG1':high=32
    for j,(radius,mat) in enumerate(((354,mist),(309,far),(262,near))):
        phase = rng.uniform(0,2*pi)
        def point(i):
            a = i/200
            y = centre+radius*sin(a)
            amp = high*(1-.32*j)
            z = -3+amp*(.76+.29*sin(5*a+phase)+.17*cos(13*a+phase)
                       +.11*sin(22*a)+.06*cos(38*a+phase)+rng.uniform(-.036,.036))
            return (side*radius*cos(a), y, z)
        start = point(-244)
        for i in range(-243,245):
            end = point(i)
            face(mat, (*start[:2],-6), (*end[:2],-6), end, start)
            start = end
    if field=='city' or code in ('DXBB','SIN3','SIN1','PVG1','CAN2'):
        for y in (-166,-94,71,149):
            count = rng.randint(6,13)
            for i in range(count):
                h = rng.uniform(6,14)+14*sin(i*pi/count)**4
                w = rng.uniform(4,9)
                box(far if i%3 else near,side*(245+rng.random()*22),centre+y+6*i,
                    GROUND+h/2,9,w,h)
    # A discontinuous far pier, with breaks to the airfield instead of a wall.
    for m in (-238,-131,-52,43,108,192,254):
        x = rng.randrange(159,212)*side
        y = centre+m+rng.uniform(-16,16)
        n = rng.randint(2,5)
        h = rng.uniform(6.6,10.1)
        for i in range(n):
            u = y+i*11
            box(hangar,x,u,GROUND+h*.5,16,11,h)
            box(horizon,x-side*8.04,u,GROUND+h-1.79,.22,10.8,1.75)
            box(roof,x,u,GROUND+h,19,11.1,.49)
            for k in (-3,0,3):box(near,x-side*8.3,u+k,GROUND+h-1.76,.16,.17,2.05)
        box(hangar,x+side*5,y+7,GROUND+h,5,11,1.83)
    if code in ('HND2','LHR2','CDG2E','FRA1B','SIN2','JFK1','PEK3','PVG1','ICN2','PKXA','DXBB','SZX3','LAX'):
        x,y = side*186,centre+rng.choice((-1,1))*rng.uniform(71,104)
        top = rng.uniform(17,24)
        column(hangar,x,y,GROUND,top-GROUND,1.62,14)
        for z,h,r,m in ((-2.7,2.73,2.64,hangar),(0,1.1,4.11,hangar),
                        (1.1,2.56,4.96,horizon),(3.66,.48,5.39,roof),(4.1,3.7,.14,horizon)):
            column(m,x,y,top+z,h,r,14)
    # Tall lights stay clear of both wings. Lamp heads share the mast height.
    for u in (-131,-58,58,146):
        x,y = side*rng.uniform(47,66),centre+u
        z = rng.uniform(9,13)
        column(horizon,x,y,GROUND,z-GROUND,.119,10)
        box(horizon,x,y,z,.52,3.17,.24)
        for i in range(-2,3):box(light,x-side*.23,y+.6*i,z+.22,.34,.455,.38)
    for x in (113,132):
        box(horizon,side*x,0,GROUND+.022,7.2,578,.034)
        for y in range(-252,266,12):
            box(near,side*x,y,GROUND+.046,.14,4.4,.018)
            box(light,side*(x-3.47),y,GROUND+.146,.17,.21,.23)


def concrete(stand, pivot):
    mat = finish('Apron concrete',.104)
    if stand is None:return mat
    tree = mat.node_tree
    def shader(kind,*args):
        node = tree.nodes.new('ShaderNode'+kind)
        for i,value in enumerate(args):
            if isinstance(value,(tuple,int,float)):node.inputs[i].default_value=value
            else:tree.links.new(value,node.inputs[i])
        return node
    def op(operation,a,b):
        node = shader('Math',a,b)
        node.operation = operation
        return node.outputs[0]
    xyz = shader('NewGeometry').outputs['Position']
    def dot(x,y):
        node = shader('VectorMath',xyz,(x,y,0))
        node.operation = 'DOT_PRODUCT'
        return node.outputs['Value']
    # Broad aircraft shadow, smaller contact shadows at the wheels and the
    # bridge. The shader leaves the ramp a single surface in the Z pass.
    emission = next(n for n in tree.nodes if n.type=='EMISSION')
    value = emission.inputs[1].links[0].from_socket
    def axes(x,y,c,s):
        return op('SUBTRACT',dot(c,s),x*c+y*s), op('SUBTRACT',dot(-s,c),y*c-x*s)
    def shadow(u,v,x,y,a,b,density):
        nonlocal value
        def sq(coord,offset,r):
            t = op('MULTIPLY',op('SUBTRACT',coord,offset),1/r)
            return op('MULTIPLY',t,t)
        r2 = op('ADD',sq(u,x,a),sq(v,y,b))
        fade = op('MAXIMUM',0,op('SUBTRACT',1,r2))
        value = op('MULTIPLY',value,op('SUBTRACT',1,op('MULTIPLY',density,op('MULTIPLY',fade,fade))))
    u,v = axes(stand.x,stand.y,cos(stand.angle),sin(stand.angle))
    shadow(u,v,30,0,37,8,.81)
    shadow(u,v,5.18,0,2.3,1.3,.77)
    for sign in (-1,1):
        shadow(u,v,24,sign*10.4,7,4.4,.8)
        shadow(u,v,34,sign*5.3,3.4,2.5,.8)
        shadow(u,v,35,sign*15,8,19,.48)
    x,y = stand.docking(pivot)
    dx,dy = x-pivot[0],y-pivot[1]
    length = hypot(dx,dy)
    u,v = axes(x,y,dx/length,dy/length)
    shadow(u,v,-length/2,0,length*.81,3.3,.73)
    shadow(u,v,-4.27,0,2.6,2.7,.72)
    side = boarding_bridge.stair_side(stand,pivot)
    shadow(u,v,-6.6,side*2.33,4.1,1.15,.45)
    shadow(u,v,-8.77,side*2.33,.78,.92,.75)
    for sign in (-1,1):shadow(u,v,-4.27,sign*1.5,1.14,1.09,.78)
    tree.links.new(value,emission.inputs[1])
    return mat


def stand_lines(stand):
    def p(u,v):
        return (*stand.local(u,v),GROUND+.018)
    def line(a,b,w=.14):
        member(paint,p(*a),p(*b),w,.014)
    line((3.1,0),(75,0),.205)
    for u in (3.1,5.18,7.29):line((u,-1.35),(u,1.35))
    for sign in (-1,1):
        points = [(-3,sign*6),(12,sign*6),(15,sign*16),(27,sign*16),
                  (39,sign*36),(51,sign*36)]
        for a,b in zip(points,points[1:]):line(a,b)
        for j in range(6):
            t = j*pi/12
            line((-3-6*sin(t),sign*6*cos(t)),(-3-6*sin(t+pi/12),sign*6*cos(t+pi/12)))
        for u in (4.49,5.87):
            member(edge, p(u,.58*sign),p(u,.13*sign),.19,.25)


def service_lane(x,y):
    for delta in (-2.18,2.18):
        box(paint,x+delta,y,GROUND+.009,.086,219,.014)
    for i in range(-102,104,4):
        box(paint,x,y+i,GROUND+.009,.105,1.93,.014)
    # Small, unmarked baggage carts establish scale in the foreground.
    for i in range(3):
        u = y+i*2.43
        box(steel,x,u,GROUND+.43,1.45,2.11,.16)
        for sign in (-1,1):
            for d in (-.64,.64):
                column(joint,x+.58*sign,u+d,GROUND,.45,.185,10)
        if i!=1:
            box(al,x,u,GROUND+1.11,1.39,1.92,1.27)
            box(spar,x,u,GROUND+1.79,1.45,2,.09)
            box(wall,x-.697,u,GROUND+1.1,.027,1.69,1.08)
        if i:box(steel,x,u-1.2,GROUND+.36,.15,.63,.086)


def check_dock(code, groups):
    """Test the stand, fixed links and terminal against the complete airframe."""
    from mathutils.bvhtree import BVHTree
    stand = STANDS.get(code)
    if not stand:return
    aircraft = ('Airframe clay','Vertical stabilizer','Glazing','Fan','Joint relief',
                'Surround','Hub','Tire')
    points, polygons, parts = [], [], []
    for (_,mat),(verts,faces) in groups.items():
        if mat.name in aircraft:
            offset = len(points)
            polygons.extend(tuple(offset+i for i in f) for f in faces)
            points.extend(verts)
        elif mat.name not in ('Apron concrete','Service strip','Apron markings','Haze'):
            parts.append((mat.name,verts,faces))
    body = BVHTree.FromPolygons(points,polygons)
    limit = min(abs(p[0]) for p in points)
    contacts = set()
    for name,verts,faces in parts:
        if not any(abs(p[0])>=limit for p in verts):continue
        hits = BVHTree.FromPolygons(verts,faces).overlap(body)
        if not hits:continue
        contacts.add(name)
        for face_index in {i for i,_ in hits}:
            for index in faces[face_index]:
                x,y,z = verts[index]
                u,v = stand.aircraft_coords(x,y)
                assert abs(u-L1)<1.4 and -3.6<v<-1.49 and -.1<z<2.74, (code,name,u,v,z)
    assert 'Dock seal' in contacts, (code,'gap at 1L')
    assert contacts <= {'Dock seal','Flexible skirt'}, (code,'rigid contact',contacts)
    for pivot,gate_x in boarding_bridge.sockets.items():
        if gate_x is not None:check_passage(stand,pivot,gate_x,groups)


def check_passage(stand,pivot,gate_x,groups):
    """Probe both bends from the gate to the aircraft-side hood."""
    from mathutils import Vector
    from depth import geometry
    tree=geometry(groups)
    cab=stand.docking(pivot)
    # Both leaves must occlude the link, including below the push bars.
    for side in (-1,1):
        for z in (.58,1.47,2.03):
            origin=(gate_x-.5,pivot[1]+side*.56,z)
            assert tree.ray_cast(origin,(1,0,0),1)[0] is not None, ('Missing door',origin)
    start=(gate_x+.3,pivot[1])
    for a,b in ((start,pivot),(pivot,cab),(cab,stand.local(L1,-3.12))):
        direction=Vector((*b,0))-Vector((*a,0))
        length=direction.length
        direction.normalize()
        for offset in (-.62,0,.62):
            for height in (.24,1.08,1.64,2.1):
                origin=Vector((*a,height))+offset*Vector((-direction.y,direction.x,0))
                hit=tree.ray_cast(origin,direction,length)[0]
                assert hit is None, ('Obstructed bridge',origin,hit)


def build(code, terrain):
    stand = STANDS.get(code)
    pivot = boarding_bridge.connect(code,stand)
    centre = stand.y if stand else 29
    for side in (-1,1):backdrop(code,terrain,side,centre)
    box(concrete(stand,pivot),0,0,GROUND-.11,840,1000,.22)
    if stand:
        import a350
        stand_lines(stand)
        a350.build(mesh,member,finish,(stand.x,stand.y,GROUND),stand.angle)
    for sign in (-1,1):
        for j in range(3,17):box(edge,sign*7*j,20,GROUND+.004,.038,295,.006)
        for j in range(-16,22):box(edge,sign*62,7*j,GROUND+.004,99,.038,.006)
    if code not in ('HKG1','TFU','TFU114','TFU127','TFU216','PVG1'):
        service_lane(17.18,centre+14)
