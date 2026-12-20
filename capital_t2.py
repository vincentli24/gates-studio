"""Beijing Capital T2. The long pier is based on a view towards gates 19/20.

The bus gate and upper pier are independent studies. Their position relative
to each other is for rendering only. Dimensions are estimated in metres.
"""
from math import atan2, cos, sin, pi
from bisect import bisect_right
from __main__ import (mesh, face, column, member, box, finish, V, wall,
                      joint, al, glass, spar, steel, diffuser, facet, tile)
from floorplans import bench, belt, desk, jetway, lanes, shop
from concourses import ring, SIDES

pitch = 7.5
stations = [1.7 + i*pitch for i in range(-1,23)]
start, stop = stations[0], stations[-1]
run, mid = stop-start, (start+stop)/2
dim = finish('Web in shadow',.103)
lit = finish('Skylit web',.365)
soffit = finish('Ribbed inner roof',.063)
batten = finish('Liner ribs',.099)
return_edge = finish('Flanges',.149)
truss = finish('Tubular bracing',.20)
reveal = finish('Inside of web openings',.024)
limestone = finish('Pier cladding',.086,.10)
satin = finish('Ventilation band',.095,.22)
enamel = finish('Soft wall lights',.234)
shop_glass = finish('Storefronts',.025,.27,roughness=.091)
polish = finish('Polished stone',.041,.69,roughness=.067)
light_box = finish('Unlettered advertising panels',.275,.06)
led = finish('Recessed fittings',.83)
vinyl = finish('Padded seat shells',.031,.14,roughness=.29)


def light_trough():
    # A repeating cone of light below each sconce. Evaluate it on the
    # cladding in world coordinates, including in floor reflections.
    mat=finish('Pier lights',.085,.086)
    tree=mat.node_tree
    out=next(n for n in tree.nodes if n.type=='EMISSION').inputs['Strength']
    coords=tree.nodes.new('ShaderNodeSeparateXYZ')
    tree.links.new(tree.nodes.new('ShaderNodeNewGeometry').outputs['Position'],coords.inputs[0])
    def op(kind,a,b):
        node=tree.nodes.new('ShaderNodeMath')
        node.operation=kind
        for i,value in enumerate((a,b)):
            if isinstance(value,(int,float)):node.inputs[i].default_value=value
            else:tree.links.new(value,node.inputs[i])
        return node.outputs[0]
    dy=op('SUBTRACT',op('FLOORED_MODULO',op('ADD',coords.outputs['Y'],.625-start),1.25),.625)
    drop=op('SUBTRACT',4.339,coords.outputs['Z'])
    radius=op('MAXIMUM',.045,op('ADD',.093,op('MULTIPLY',drop,.36)))
    cone=op('MAXIMUM',0,op('SUBTRACT',1,op('DIVIDE',op('ABSOLUTE',dy,0),radius)))
    lum=op('MULTIPLY',op('MULTIPLY',cone,cone),op('GREATER_THAN',drop,0))
    glow=op('DIVIDE',op('MULTIPLY',.325,lum),op('ADD',1,op('MULTIPLY',drop,1.74)))
    tree.links.new(op('ADD',out.links[0].from_socket,glow),out)
    return mat


def tube(mat,a,b,r,n=12):
    a,b=V(a),V(b)
    axis=(b-a).normalized()
    u=axis.cross(V((0,1,0)) if abs(axis.y)<.9 else V((1,0,0))).normalized()
    v=axis.cross(u)
    sides=[u*r*cos(2*pi*i/n)+v*r*sin(2*pi*i/n) for i in range(n)]
    mesh(mat,[p+s for p in (a,b) for s in sides],
         [(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
         +[tuple(reversed(range(n))),tuple(range(n,2*n))])


# Use arc length, so hole diameter, spacing and web depth stay constant
# as the roof rounds the left shoulder and flattens above the shops.
def profile(t):
    a,b,c,d=V((-7.65,5.04)),V((-6.24,9.42)),V((-3.36,10.31)),V((7.79,11.65))
    q=1-t
    return q**3*a + 3*q*q*t*b + 3*q*t*t*c + t**3*d


knots=[profile(i/512) for i in range(513)]
ds=[0.]
for a,b in zip(knots,knots[1:]):
    ds.append(ds[-1]+(b-a).length)
span=ds[-1]


def pt(s,y,h=0):
    k=max(0,min(len(ds)-2,bisect_right(ds,s)-1))
    a,b=knots[k:k+2]
    u=(b-a).normalized()
    x,z=a+u*(s-ds[k])
    return (x-u.y*h,y,z+u.x*h)


def web(y,mat):
    # Each rectangular cell is an annulus, open through the full web.
    # Its outer perimeter meets the adjacent flanges and cells.
    step=span/10
    for j in range(10):
        s=(j+.5)*step
        outline=[]
        for a,b in [((1,-1),(1,1)),((1,1),(-1,1)),((-1,1),(-1,-1)),((-1,-1),(1,-1))]:
            for i in range(12):
                u=(a[0]+(b[0]-a[0])*i/12)*step/2
                v=(a[1]+(b[1]-a[1])*i/12)*.55
                angle=atan2(v,u)
                outline.append(((s+u,v),(s+.357*cos(angle),.357*sin(angle))))
        for k,(outer,inner) in enumerate(outline):
            prev,hole=outline[k-1]
            def p(pair,d):
                return pt(pair[0],y+d*.068,pair[1])
            face(mat,p(prev,-1),p(outer,-1),p(inner,-1),p(hole,-1))
            face(mat,p(outer,1),p(prev,1),p(hole,1),p(inner,1))
            face(reveal,p(hole,-1),p(inner,-1),p(inner,1),p(hole,1))
    for h in (-.55,.55):
        for i in range(80):
            member(return_edge if mat==lit else al,pt(span*i/80,y,h),
                   pt(span*(i+1)/80,y,h),.24,.041)


def roof():
    for k in range(210):
        a,b=span*k/210,span*(k+1)/210
        face(soffit,pt(a,start,.635),pt(b,start,.635),pt(b,stop,.635),pt(a,stop,.635))
        member(batten,pt(a,start,.607),pt(a,stop,.607),.034,.059)
    for i,y in enumerate(stations):
        web(y,lit if i%2 else dim)
        # Narrow roof lights alternating with shaded bays.
        if i%2:
            for k in range(10,75):
                a,b=span*k/80,span*(k+1)/80
                face(led,pt(a,y+.16,.565),pt(b,y+.16,.565),
                     pt(b,y+1.19,.565),pt(a,y+1.19,.565))
        for s in (4.52,span-2.18):
            member(al,pt(s,y,.55),pt(s,y-pitch,.55),.089,.129)
        for side,s,x,z in [(-1,3.37,-6.06,4.87),(1,span-1.04,6.74,6.47)]:
            peak=pt(s,y,-.54)
            for d in SIDES:
                foot=(x,y+pitch*d/2,z)
                tube(truss,foot,peak,.139)
            if side<0:
                # Domed shoe on the window-side spandrel.
                for k in range(7):
                    column(satin,x,y+pitch/2,z-.17+k*.05,.055,.363*cos(k*pi/15),24)
            else:
                tube(steel,(x,y,z),peak,.083)
                tube(truss,(x,y,z),(x,y+pitch,z),.081)


def landside():
    # Tall paneled wall, circular vents and low shop fronts on the right.
    box(wall,7.32,mid,3.2,.39,run,6.4)
    box(satin,7.02,mid,6.11,.42,run,.58)
    for i in range(138):
        y=start+i*1.25
        tube(steel,(6.76,y,6.13),(6.85,y,6.13),.121)
        if i%2==0:
            box(limestone,7.045,y+1.25,4.63,.139,2.487,2.36)
    for i in range(11):
        y=12+i*15
        shop(6.10,y,1.92,13.75,3.57)
        for j in range(-3,4):
            u=y+j*1.87
            box(shop_glass,5.083,u,1.61,.062,1.836,3.02)
            box(satin,5.005,u+.91,1.61,.088,.068,3.09)
        box(al,4.96,y,3.21,.41,13.43,.163)
        box(enamel,4.96,y,3.106,.24,13.13,.029)
        for dy in (-6.48,-4.6,-2.72,2.72,4.6,6.48):
            box(enamel,4.95,y+dy,1.62,.053,.046,2.94)
        box(wall,4.48,y+.44,1.695,1.32,1.91,3.39)
        box(steel,4.48,y-.536,1.76,1.23,.052,3.18)
        box(light_box,4.48,y-.57,1.76,1.147,.023,3.08)
        box(limestone,4.62,y+4.52,1.36,1.09,2.3,2.72)
    # An overhead connection projects over the central walk in the distance.
    for y in (67,133):
        box(wall,3.95,y,4.17,7.12,6.3,2.09)
        box(satin,3.95,y,3.52,7.21,6.46,.87)
        for k in range(6):
            box(glass,1+k*1.18,y-3.247,4.85,1.16,.092,1.84)
        column(limestone,2.7,y,0,3.29,.59,28)
        box(steel,2.21,y-3.32,3.45,2.49,.13,.42)


def airside():
    # Round columns below the low light trough, glass beyond.
    box(light_trough(),-7.27,mid,3.91,2.54,run,1.68)
    box(satin,-6.01,mid,3.074,.095,run,.069)
    box(al,-6.01,mid,4.72,.084,run,.093)
    box(facet,-9.08,mid,3.15,6.16,run,.18)
    for i in range(46):
        y=start+i*3.75
        column(limestone,-6.78,y,0,3.09,.396,32)
        column(satin,-6.78,y,0,.172,.412,32)
        box(al,-9,y,1.55,.081,.075,3.1)
        box(al,-11.75,y,1.55,.13,.16,3.1)
        for k in range(3):
            u=y+k*1.25
            box(al,-5.88,u,4.387,.29,.205,.096)
            box(led,-5.808,u,4.33,.12,.169,.03)
            column(diffuser,-7.94,u,3.046,.031,.074,12)
    for z in (.09,.84,2.99):
        box(satin,-8.98,mid,z,.095,run,.084)
        box(al,-11.75,mid,z,.144,run,.133)
    box(satin,-11.65,mid,.335,.54,run,.67)


def ceiling():
    roof()
    landside()
    airside()


def bank(y,n=6):
    # Back and cushion are separately rounded, with a visible gap between.
    x0=-.23
    w=n*.67
    box(steel,x0-w/2,y,.283,w-.1,.17,.12)
    for x in (x0-.26,x0-w+.26):
        for d in SIDES:
            member(satin,(x,y,.32),(x,y+d*.296,.035),.065,.108)
            box(steel,x,y+d*.296,.026,.19,.095,.052)
    def cushion(x,outline):
        # Four sections per pad. Inset the two end caps.
        points=[]
        for dx,t in ((-.306,.86),(-.276,1),(.276,1),(.306,.86)):
            for u,z in outline:
                points.append((x+dx,y+u,(z-.41)*t+.41 if z<.5 else z-.17*(1-t)))
        m=len(outline)
        polys=[tuple(reversed(range(m))),tuple(range(3*m,4*m))]
        for j in (0,m,2*m):
            for k in range(m):
                a,b=j+k,j+(k+1)%m
                polys.append((a,b,b+m,a+m))
        mesh(vinyl,points,polys)
    for i in range(n):
        x=x0-(i+.5)*.67
        cushion(x,[(-.338,.38),(-.325,.44),(-.281,.465),(.196,.444),(.224,.412),(.221,.363),(.159,.34),(-.301,.34)])
        cushion(x,[(.195,.478),(.26,.465),(.312,.492),(.372,1.047),(.348,1.09),(.271,1.092),(.247,1.056),(.18,.53)])
        member(steel,(x,y+.239,.26),(x,y+.37,1.05),.49,.056)
    for i in range(n+1):
        x=x0-.67*i
        member(satin,(x,y+.198,.29),(x,y+.112,.631),.048,.05)
        box(satin,x,y-.018,.644,.059,.389,.044)
        box(steel,x,y-.018,.667,.063,.387,.022)


def interiors():
    box(polish,0,mid,-.118,24,run,.232)
    for x in (-5.26,-.158,3.566):
        box(steel,x,mid,-.002,.023,run,.005)
    for y in range(0,167,2):
        box(wall,.25,y,-.003,12,.012,.005)
    for base in (3.34,18.3,48.3,73.34,106.8,139.3):
        for j in range(6):
            bank(base+1.87*j,6 if j<3 else 7)
    for y in (31.8,91.8):
        desk(-5.34,y,3.08,2,satin)
        box(steel,-6.47,y+.29,2.46,.11,3,.72)
        for dy in (-1.57,1.57):
            belt((-4.66,y+dy),(-1.73,y+dy))
        for dy in (-2.3,-1.1,0,1.1,2.3):
            box(al,-6.34,y-3.58+dy*.49,1.51,.09,.055,3.02)
    box(wall,0,stop+7,2.74,21,1,5.48)
    box(diffuser,0,stop+8,10,46,.29,18)
    bus_gate()
    return [(0,-.24,1.61,0,40),(2.68,-24.55,1.51,-90,27),
            (2.45,37.7,1.59,57,23)],('plain',(-29,49,pi+.17))


def bus_gate():
    # Retain the low, gridded ceiling in the separate gate 08 study.
    y=-24.55
    box(tile,4,y,-.056,21,24,.11)
    box(facet,4.5,y,3.85,15.5,24,1.18)
    for j in range(-12,13):
        box(joint,4.5,y+j,3.25,15.5,.015,.02)
        for x in range(-3,12):
            if j==-12:box(joint,x,y,3.25,.014,24,.02)
            if x%2==0 and j%2==0:
                column(diffuser,x+.5,y+j+.5,3.205,.055,.124,18)
            if x%4==1 and j%5==0:
                ring(al,x+.55,y+j+.55,3.18,.28,.28,.043,.079,24)
    for d in SIDES:
        column(al,6.72,y+3.98*d,0,3.26,.472,40)
        box(wall,5,y+d*11.5,1.64,18,.12,3.28)
        for k in range(3):bench(8.91,y+d*(5.54+2.1*k),5,180)
    for j in range(-10,11):
        box(al,10.39,y+j*1.18,1.61,.09,.071,3.22)
    box(spar,10.39,y,1.01,.08,24,.12)
    lanes(7.87,y-2.69,2,1.06)
    jetway(y-2.83,2.45,2.83,10.17)
    desk(8.9,y+.89,3.24,2,al)
    belt((8.6,y-1.2),(5.6,y-1.2),(5.6,y+1.3),(7.82,y+1.3))


shifts=(-.009,.05,.134)
