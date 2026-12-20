"""PVG T1 airside gallery, from the gate 16, 17/18 and 208–211 views.

R4 section in Fig. 4, https://ptmc.tongji.edu.cn/yyljs/article/pdf/200403006
The arcs are fitted to the published elevations. Interiors, camera positions
and lighting are visual estimates. Keep the signs in plain clay.
"""
from math import pi, sin, cos
from mathutils import Vector as V
from __main__ import mesh, face, column, box, member, finish, steel, wall, al, joint
from floorplans import bench, belt, desk, jetway, shop
from concourses import SIDES

# R4 in Fig. 4 of the terminal steelwork study. The 37 m deck is
# narrower than the roof. The apron edge is the HIGH end of the span.
span = 4.08
bay = 9
start, stop = -90, 162
centre = (start+stop)/2
length = stop-start
rows = range(start,stop,bay)
ribs = range(-5,7)
edges = {-1:-24.9, 1:29.4}
opening = .60
lining = finish('Ribbed soffit', .052)
flute = finish('Rib edges', .096)
reveal = finish('Socket returns', .36)
pocket = finish('Light well', 1.65)
strut = finish('Pale tubular struts', .395)
wire = finish('Stay cables', .0036)
stanchion = finish('Porcelain drum', .139, .12)
nickel = finish('Brushed sleeve', .064, .39, roughness=.19)
paving = finish('Concourse terrazzo', .050, .47, roughness=.13)
lamp = finish('Grazing lamps', .66)


def height(x):
    return 15.1 - .00480*(x-12.6)**2


def tube(mat, a, b, r, n=12, end=None):
    a,b = V(a),V(b)
    axis=(b-a).normalized()
    u=axis.cross(V((0,1,0)) if abs(axis.y)<.92 else V((1,0,0))).normalized()
    v=axis.cross(u)
    ring=[u*cos(i*2*pi/n)+v*sin(i*2*pi/n) for i in range(n)]
    mesh(mat,[c+d*radius for c,radius in ((a,r),(b,end if end is not None else r)) for d in ring],
         [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[tuple(reversed(range(n))),tuple(range(n,2*n))])


def chord(x):
    # The low point of the tensile chord is on the shop side of the aisle.
    return 7.08 + .00513*(x+7.8)**2


def tip(i,y):
    # The inclined tubes project just past the transverse cable.
    x=i*span
    u=x+.148*(height(x)-chord(x))
    return V((u,y,chord(u)-.33))


def socket(i,y):
    x=i*span
    top=V((x,y,height(x)))
    foot=tip(i,y)
    axis=(top-foot).normalized()
    # Open, square recess cut through the slats with a lit back and dark lip.
    p=[V((x+dx,y+dy,height(x+dx))) for dx,dy in
       ((-opening,-opening),(opening,-opening),(opening,opening),(-opening,opening))]
    upper=[a+V((0,0,.245)) for a in p]
    face(pocket,*upper)
    for k in range(4):
        face(reveal if k in (1,2) else steel,p[k-1],p[k],upper[k],upper[k-1])
        member(joint,p[k-1],p[k],.034,.048)
    tube(strut,foot,top+axis*.32,.155,24)
    tube(strut,foot-axis*.075,foot,.123,24,.155)
    tube(al,foot-axis*.077,foot-axis*.075,.123,16)
    tube(strut,foot-axis*.111,foot-axis*.075,.061,24,.123)
    return foot+axis*.33


def soffit():
    # Split the lining into strips. End the fine ribs on the aperture edges
    # rather than running a hidden continuous plane through the sockets.
    ys=[j+bay/2 for j in rows]
    slots=[(i*span-opening,i*span+opening) for i in ribs]
    cut=[(start,ys[0]-opening)]+[(a+opening,b-opening) for a,b in zip(ys,ys[1:])]+[(ys[-1]+opening,stop)]
    bounds=sorted([*edges.values()]+[v for ab in slots for v in ab])
    for i,(a,b) in enumerate(zip(bounds,bounds[1:])):
        count=round((b-a)/.076)
        for k in range(count):
            l=a+(b-a)*k/count
            r=a+(b-a)*(k+1)/count
            for c,d in (cut if i%2 else [(start,stop)]):
                face(lining,(l,c,height(l)),(r,c,height(r)),(r,d,height(r)),(l,d,height(l)))
                box(flute,l+.013,(c+d)/2,height(l)-.016,.027,d-c,.046)
    for y in ys:
        points=[socket(i,y) for i in ribs]
        for a,b in zip(points,points[1:]):
            tube(wire,a,b,.069)
        for s,p in zip(SIDES,(points[0],points[-1])):
            tube(wire,p,(edges[s],y,height(edges[s])),.069)
    for i in (-3,1,4):
        a=tip(i,0)
        tube(wire,(a.x,start,a.z+.33),(a.x,stop,a.z+.33),.021,8)


def window(s):
    # Outward-leaning glass, with full-height fins and stepped cleats.
    eave=edges[s]
    h=height(eave)
    sill=s*18.5
    def point(y,t,inset=0):
        return (sill+t*(eave-sill)-s*inset,y,.23+(h-.23)*t)
    box(steel,sill,centre,.109,.54,length,.218)
    box(al,sill,centre,.225,.56,length,.032)
    for j in range(length//2+1):
        y=start+j*2
        member(steel,point(y,0),point(y,1),.105,.205)
        tube(strut,point(y,0,.54),point(y,1,.54),.146,16)
        for k in range(8):
            member(stanchion,point(y,k/7,.54),point(y,k/7),.135,.153)
    for k in range(1,8):
        member(steel,point(start,k/7),point(stop,k/7),.16,.094)
    x=eave-1.24*s
    tube(wire,(x,start,h-.68),(x,stop,h-.68),.064)
    for j in rows:
        y=j+bay/2
        member(steel,(x,y,h-.68),(x,y,height(x)),.062,.062)
        for dy in (-.63,0,.63):
            box(steel,x,y+dy,h-.83,.33,.51,.38)
            box(lamp,x-s*.17,y+dy,h-.83,.028,.35,.24)


def drum(s,y):
    # Four ties from one short cylinder to the purlins between roof frames.
    x=9.42*s
    column(nickel,x,y,0,1.11,.783,48)
    column(stanchion,x,y,1.11,.92,.78,48)
    column(nickel,x,y,2.03,.069,.75,48)
    column(steel,x,y,2.099,.072,.61,40)
    column(wire,x,y,2.17,.18,.33,32)
    for u in (0,s*16.6):
        for d in SIDES:
            a=V((x,y,2.23))
            b=V((u,y+d*9,height(u)+.05))
            tube(wire,a,b,.043)
            tube(wire,a,a.lerp(b,.115),.129,16,.056)


def envelope():
    soffit()
    for s in SIDES:
        window(s)
        for j in range(start+9,stop,18):
            drum(s,j)


def light_standard(x,y):
    column(al,x,y,0,4.67,.057,16)
    for s in SIDES:
        tube(al,(x,y,4.55),(x+.66*s,y,4.55),.042)
        for d in SIDES:
            u=x+.65*s
            tube(al,(u,y,4.55),(u,y+d*.47,4.55),.028)
            column(al,u,y+d*.47,4.28,.27,.026,10)
            box(al,u,y+d*.47,4.18,.59,.52,.21)
            box(lamp,u,y+d*.47,4.071,.56,.49,.02)


def rooms():
    box(paving,0,centre,-.08,37,length,.16)
    for x in (-1,2.7,6.4):
        box(wall,x,centre,.002,.86,length,.008)
    for y in range(start,stop,3):
        box(steel,0,y,.001,37,.012,.002)
    for y in range(start+9,stop,18):
        # Shopfront on one side, seating and a lamp tree on the other.
        shop(-5.36,y,5.4,16.6,4.53)
        for z in (4.22,4.36):
            box(nickel,-2.55,y,z,.046,16.63,.063)
        for dy in (-6,-2,2,6):
            box(al,-2.58,y+dy,1.89,.12,.15,3.78)
            box(stanchion,-2.53,y+dy,3.75,.32,3.80,.09)
        for t in (-2.51,-1.35,1.35,2.51):
            bench(12.28,y+t,12,180 if t<0 else 0)
        light_standard(7.41,y)
        # The vertical wayfinding blades and double-sided cross signs are
        # intentionally unlettered to keep the editable display prominent.
        box(steel,4.8,y+2.1,5.36,.90,.14,2.82)
        for dx in (-.28,.28):
            column(wire,4.8+dx,y+2.1,6.76,height(4.8+dx)-6.76,.017,8)
        if y%36==9:
            box(steel,8.8,y+2.8,4.44,.15,4.58,1.03)
            for dy in (-1.8,1.8):
                column(wire,8.8,y+2.8+dy,4.95,height(8.8)-4.95,.016,8)
    for y in range(start+18,stop,18):
        jetway(y-2.53,2.47,3.24,18.0,10)
        box(steel,15.84,y+.64,1.64,.4,3.76,3.28)
        desk(14.43,y+.64,3.94,2,nickel)
        for s in SIDES:
            belt((13.75,y+.64+s*2.17),(9.16,y+.64+s*2.17))
    # Small service islands interrupt the long ranks of gates.
    for y in (-36,36,90,144):
        box(wall,7.77,y,1.41,1.76,5.43,2.82)
        box(steel,7.77,y,3.24,1.79,5.46,.84)
        box(nickel,6.44,y,.56,.95,5.48,1.12)
        box(stanchion,6.44,y,1.15,.99,5.52,.06)
        for d in (-1,1):
            box(al,6.44,y+2.66,2.38,.12,.12,2.42)
        box(al,6.65,y,3.59,1.71,5.53,.13)
    return [(1.47,0,1.58,0,45),(1.54,66,1.55,180,44),(1.13,21.8,1.66,-69,26)],('plain',(32,27,.04))
