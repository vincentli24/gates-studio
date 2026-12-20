"""TFU T1 119–145 and T2 around 216. Modelled from two passenger viewpoints.
The boarding bay sits beyond each long view. T2 looks down from the mezzanine.
"""
from math import pi, sin, cos
from __main__ import (box, column, face, member, finish, al, glass, wall,
                      steel, spar, facet, strip, diffuser)
from tianfu import (frame, cladding, lamp, trim, inset, lining, entrance,
                     podium, scanners, bench_pairs)
from floorplans import belt, bench, planter
from concourses import SIDES

window = finish('Night glass',.012,.68,roughness=.032)
seatback = finish('Upholstery',.017)
incision = finish('Unlit slot',.071)
deck = finish('Polished centre lane',.041,.64,roughness=.055)
edging = finish('Stone trim',.052,.43)
arrows = finish('Backlit directions',.33)


def ribbon(day):
    # Flatten the store side. The transverse slope steepens towards the apron.
    def z(x):
        d=max(0,x+2.58)
        return (9.41-.0086*d*d if day else 8.44-.019*d-.0056*d*d)
    for i in range(-10,14):
        for j in range(-8,100,2):
            pts=[(x,y,z(x)) for x,y in ((i,j),(i+1,j),(i+1,j+2),(i,j+2))]
            face(lining,*pts)
            member(facet,pts[0],pts[1],.012,.016)
            member(facet,pts[0],pts[3],.018,.013)
    # Deep intake above the edge of the walking lane, with transverse blades.
    for y in range(-8,100,2):
        box(steel,-2.74,y+1,z(-2.74)-.019,.59,2,.03)
        for j in range(21):
            box(al,-2.74,y+j*2/21,z(-2.74)-.063,.567,.021,.079)
        if y%4==0:
            for x in (-4.31,-6.58,2.6,10.98):
                for dx in (-.14,.14) if x<0 else (0,):
                    column(frame,x+dx,y,z(x+dx)-.042,.059,.075,10)
                    column(diffuser if x<0 else al,x+dx,y,z(x+dx)-.046,.013,.052,10)
    # Paired chamfered points. Looking down the pier the two legs have
    # unequal projected lengths because the outer point is closer to the eye.
    for y in range(-12 if day else -11,96,16):
        for a,b in (((-2.42,y+.21),(11.67,y-2.93)),
                    ((-2.42,y+.64),(11.67,y+12.57))):
            def at(t,s,offset,margin):
                x=a[0]+(b[0]-a[0])*t
                v=a[1]+(b[1]-a[1])*t
                width=min(.174,.012+min(t,1-t)*1.43)+margin
                return (x,v+s*width,z(x)-offset)
            for j in range(24):
                # Beyond the mezzanine the gate-side slots are lit.
                fill=incision if day and y<36 else lamp if day else strip
                for mat,d,m in ((frame,.027,.018),(fill,.045,0)):
                    face(mat,at(j/24,-1,d,m),at(j/24,1,d,m),
                         at((j+1)/24,1,d,m),at((j+1)/24,-1,d,m))
    return z(13)


def windows(h,day):
    # Tight outward rake with a pale load-bearing fin every fourth bay.
    def f(y,z):return (12.15+.151*z,y,z)
    pitch=h/(6 if day else 5)
    for y in range(-8,100,2):
        at_door=y in (50,74)
        if (y+2)%8==0 and not at_door:
            member(trim,(11.87,y,0),(11.87+.151*h,y,h+.08),.325,.55)
            member(spar,(11.575,y,0),(11.575+.151*h,y,h),.30,.047)
        member(steel,f(y,3 if at_door else 0),f(y,h),.049,.088)
        for i in range(1,6+(1 if day else 0)):
            z=i*pitch
            if z<3 and y in (48,50,72,74):continue
            member(frame,f(y,z),f(y+2,z),.151,.105)
            member(al,(12.06+.151*z,y,z-.039),(12.06+.151*z,y+2,z-.039),.032,.03)
        if y in (48,50,72,74):continue
        if not day and y<44:
            face(window,f(y,0),f(y+2,0),f(y+2,h),f(y,h))
        box(al,11.83,y+1,.097,.098,2,.151)
        box(spar,11.83,y+1,.967,.05,2,.054)
        column(frame,11.83,y,.0,1.04,.028,12)
        if not day:
            column(al,11.11,y,.0,1.68,.067,18)
            box(spar,11.11,y+1,1.318,.061,2,.047)


def service_core(x,a,b,h):
    # Recessed lift lobbies and twin doors in the timber-clad cores.
    for y in range(a,b):
        box(cladding,x-1.89,y+.5,h/2,3.76,1,h)
        for z in (.1,h-.33):
            box(steel,x,y+.5,z,.067,1,.103)
        for j in range(1,6):
            box(frame,x,y+.5,j*h/6,.036,1,.011)
    for y in range(a+1,b,2):box(facet,x,y,h/2,.031,.014,h)
    for u,w in ((b-7.7,2.77),(b-4.17,1.33),(b-2.21,1.33)):
        box(frame,x+.04,u,1.36,.12,w+.21,2.72)
        box(steel,x+.11,u,1.28,.05,w,2.56)
        if w<2:
            for side in SIDES:box(facet,x+.15,u+side*.333,1.18,.041,.636,2.36)
            box(diffuser,x+.13,u,2.508,.044,.78,.04)
        else:
            box(wall,x+.15,u-.88,1.24,.035,.94,2.48)
            box(lamp,x+.18,u,2.51,.063,2.59,.035)
    for j in range(38):box(steel,x+.043,b-10.1, .45+.041*j,.06,.94,.016)
    box(steel,x+.35,b-6.12,2.73,.71,.09,.83)
    for j in range(3):box(trim,x+.34,b-6.18,2.51+.214*j,.43,.035,.038)


def mezzanine(day):
    for y in range(-8,100,2):
        box(window,-7.1,y+1,4.9,.16,2,9.8)
        box(spar,-6.94,y,4.88,.25,.152,9.76)
        for j in range(1,7):box(al,-6.91,y,j*1.46,.31,2,.072)
    for y in (13,31,49,67,85):
        column(trim,-5.91 if day else -4.82,y,0,9.39 if day else 8.49,.49,48)
        column(steel,-5.91 if day else -4.82,y,9.34 if day else 8.37,.067,.53,40)
    if day:
        for a,b in ((-5,19),(39,56),(72,91)):
            service_core(-4.87,a,b,5.68)
            for j in range(a,b):
                box(glass,-4.88,j+.5,6.23,.066,.982,1.1)
                box(spar,-4.862,j+.5,6.81,.12,1,.048)
                box(al,-4.91,j,6.21,.051,.048,1.12)
    else:
        for a,b in ((-4,19),(31,42),(58,71),(83,95)):
            service_core(-3.94,a,b,3.92)


def envelope(code):
    day=code=='TFU216'
    windows(ribbon(day),day)
    mezzanine(day)
    # The pier opens out into the next node under a glazed crosswalk.
    for i in range(-7,13,2):
        box(facet,i+1,87,4.29,2,4.88,.52)
        box(glass,i+1,84.57,5.1,1.98,.055,1.13)
        box(al,i+1,84.57,5.71,2,.076,.08)
        box(lamp,i+1,85.16,4.02,1.84,.067,.04)
        for z in (1,3,5,7):
            box(spar,i+1,101,z,1.98,.088,1.96)
        if i%6==5:
            column(trim,i,86,0,4.1,.31,24)
    for y in (48,68,82):
        for x in (-2.1,1.1):
            column(steel,x,y,3.8,5.59,.026,10)
        sign(-.5,y,4.16,3.67)


def charging_table(x,y):
    # Stools at a shared table with a raised power strip and linear lamp.
    box(frame,x,y,.918,5.04,1.12,.082)
    box(cladding,x,y,1.031,4.53,.32,.234)
    box(trim,x,y,1.592,4.64,.138,.084)
    for dx in (-2.29,2.29):
        box(frame,x+dx,y,.457,.078,.987,.909)
        column(steel,x+dx,y,.93,.641,.022,10)
    for j in range(-3,4):
        u=x+j*.666
        for s in SIDES:
            b=y+s*.804
            box(steel,u,y+s*.16,1.047,.192,.025,.078)
            column(cladding,u,b,.594,.064,.208,20)
            box(cladding,u,b+s*.183,.727,.31,.046,.208)
            for side in SIDES:
                for end in SIDES:
                    member(frame,(u+side*.17,b+end*.17,0),(u+side*.12,b+end*.12,.612),.035,.035)


def crescent(x,y,r,leg,opening):
    # Continuous bent backrest with a second seat on the outside of the arc.
    step=pi/36
    def pt(t,d,z):
        return (x+(r+d)*cos(t),y+opening*(r+d)*sin(t),z)
    def section(a,b,cap_a=False,cap_b=False):
        for mat,lo,hi,z1,z2 in ((cladding,-.56,.55,.332,.464),
                                  (seatback,-.072,.072,.462,.858)):
            face(mat,a(lo,z2),a(hi,z2),b(hi,z2),b(lo,z2))
            for edge in (lo,hi):
                face(mat,a(edge,z1),b(edge,z1),b(edge,z2),a(edge,z2))
            if cap_a:face(mat,a(lo,z1),a(hi,z1),a(hi,z2),a(lo,z2))
            if cap_b:face(mat,b(lo,z1),b(hi,z1),b(hi,z2),b(lo,z2))
    for j in range(36):
        section(lambda d,z:pt(j*step,d,z),lambda d,z:pt((j+1)*step,d,z),
                not leg and j==0,not leg and j==35)
        if j%6==1:
            for d in (-.36,.36):column(steel,*pt(j*step,d,0),.334,.039,10)
    if leg:
        for t in (0,pi):
            def along(d,z):
                a,b,h=pt(t,d,z)
                return a,b-opening*leg,h
            section(lambda d,z:pt(t,d,z),along,cap_b=True)
            for d in (-.36,.36):column(frame,*along(d,0),.35,.043,10)


def kiosk(x,y):
    for base,high,w,mat in ((0,.124,3.92,steel),(.124,2.79,4.05,lining),
                             (2.91,.337,4.08,steel),(3.24,.079,4.19,spar)):
        box(mat,x,y,base+high/2,w,2.37,high)
        for s in SIDES:column(mat,x+s*w*.5,y,base,high,1.185,32)
    box(frame,x,y-1.22,1.848,.08+2.77,.09,1.56)
    for i in range(3):box(al,x+(i-1)*.92,y-1.28,1.82,.88,.031,1.43)


def sign(x,y,w,z):
    box(steel,x,y,z,w,.144,.838)
    box(al,x,y-.078,z,.96*w,.022,.032)
    for s in SIDES:
        u=x+s*.41*w
        member(arrows,(u-s*.13,y-.088,z+.213),(u+s*.08,y-.088,z+.213),.034,.039)
        for i in range(2):
            member(arrows,(u+s*.08,y-.088,z+.213),(u-s*.024,y-.088,z+.111+.2*i),.032,.038)
        # Illuminated route tiles with a side elevation of a departing jet.
        v=x+s*(.41*w-.354)
        box(arrows,v,y-.097,z+.21,.264,.016,.26)
        member(steel,(v-.099,y-.12,z+.18),(v+.104,y-.12,z+.23),.029,.028)
        member(steel,(v-.098,y-.12,z+.18),(v-.117,y-.12,z+.24),.029,.028)
        member(steel,(v+.021,y-.12,z+.20),(v-.04,y-.12,z+.283),.035,.033)
        box(trim,x+s*.093*w,y-.107,z+.205,.157*w,.016,.086)
        for j in range(3):
            box(al,x+s*w*(.13+.087*j),y-.084,z-.184,w*.072,.022,.064)


def ramp():
    # The high camera looks down onto an apron road under the bridges.
    for x in (15.36,19.85):
        box(trim,x,44,-5.016,.086,86,.007)
    for y in range(2,88,3):
        box(trim,17.61,y,-5.016,.104,1.54,.007)
    for y in (25,41,66):
        for j in range(3):
            v=y+j*1.91
            box(steel,20.68,v,-4.603,1.16,1.72,.23)
            box(al,20.68,v,-4.052,1.09,1.66,.908)
            for s in SIDES:
                member(steel,(20.07,v+s*.54,-4.799),(21.23,v+s*.54,-4.799),.32,.32)
    for y in (29,50,74):
        column(facet,23,y,-5.018,5.04,.618,20)
        box(al,23,y,-.24,3,2.39,.47)
        if y==29:
            # Neighbouring enclosed connector behind the seats.
            for z in (2.74,-.115):
                box(spar,17.71,y,z,11.77,2.35,.236)
            for j in range(10):
                x=12.23+j*1.16
                member(al,(x,y-1.03,0),(x,y-1.03,2.7),.085,.074)
                member(al,(x,y-1.03,2.64*(j%2)),(x+1.16,y-1.03,2.64*(1-j%2)),.072,.092)
                box(glass,x+.58,y+1.03,1.33,1.16,.064,2.66)


def rooms(code,groups):
    day=code=='TFU216'
    def floor_bands(y):
        edge=1.34 if not day else 2.1+1.37*cos((y-10)*.238)
        return (-9,edge,edge+.05,edge+(.94 if day else .075),14)
    for y in range(-8,100):
        first,last=floor_bands(y),floor_bands(y+1)
        for i,mat in enumerate((deck,frame,edging,inset)):
            face(mat,(first[i],y,0),(first[i+1],y,0),
                 (last[i+1],y+1,0),(last[i],y+1,0))
    for y in (50,74):
        entrance(y,False)
        if day:
            podium(7.16,y-2.31)
            scanners(6.95,y-.57,5)
        else:
            podium(7.08,y-1.82)
            scanners(6.84,y+.36,4)
            for dy in (-3.42,-.38,3.55):belt((6.11,y+dy),(4.32,y+dy),(2.34,y+dy))
    for y in (57,60,63,66,82,85,88,91):
        bench_pairs(6.52,y,13)
    if day:
        ramp()
        crescent(7.87,10.93,1.89,0,-1)
        crescent(5.82,21.8,1.89,4.43,1)
        for y in (25.2,27.74,30.28,32.82,35.36):
            bench_pairs(6.35,y,10)
        charging_table(6.12,38.2)
        kiosk(6.46,42.38)
        kiosk(6.46,69.85)
        # A pair of low flight information monitors facing the seating bay.
        for y in (13.2,26.8):
            column(steel,10.84,y,0,2.57,.077,12)
            for s in SIDES:
                box(steel,10.84,y+s*.78,2.413,.127,1.56,.86)
                box(facet,10.77,y+s*.78,2.413,.026,1.48,.79)
        for y in (10.4,32,57):
            box(frame,-3.39,y,1.806,.118,.114,3.61)
            sign(-1.56,y,3.84,3.422)
        for x in (-3.5,-2.34):
            for j in range(20):
                y=35+j
                box(steel,x,y,.065,1.14,1,.13)
                for s in SIDES:
                    box(glass,x+s*.54,y,.466,.062,1,.931)
                    box(frame,x+s*.54,y,.957,.092,1,.058)
        # Short inclined travelator heads entering the bottom of the high view.
        for j in range(2):
            x=-2.47+1.38*j
            member(steel,(x,-1,2.73),(x,8.69,.05),1.2,.12)
            for side in SIDES:
                for z in (.5,1.03):
                    member(al,(x+side*.565,-1,2.73+z),(x+side*.565,8.69,.05+z),.079,.067)
        views=[(0,0,5.80,0,36),(-1.41,49.94,1.07,90,29),(-7.44,58.91,1.85,90,29)]
        parking=(-32.5,58.33,pi-.74)
    else:
        bench(5.29,5.24,11,180)
        bench(5.29,7.66,11,180)
        charging_table(4.96,11.82)
        charging_table(4.96,15.5)
        for y in (20,22.94,25.88,28.82,32.76,35.7):
            bench_pairs(6.49,y,13)
        kiosk(3.36,43)
        box(frame,-2.53,20.91,1.84,.128,.13,3.68)
        sign(-1.94,20.91,2.35,3.526)
        for y in (19.72,29.46,38.62):planter(-3.61,y,.43,.61)
        views=[(0,0,1.62,0,43),(4.6,51.06,1.44,-90,27),(12.52,60.94,1.79,-90,34)]
        parking=(33.79,61.37,-.35)
    # Each pier bends in plan; the departure bays are kept straight.
    def locate(x,y,z):
        if day:
            if y<22:x-=.019*min(1,max(0,(-x-3.48)/1.32))*(y-18)**2
            if y>25 and y<48:x+=.003*(y-25)*(48-y)
            return (-x,y,z)
        x+=.0047*min(31,max(0,y-15))**2
        return (x,y,z)
    for verts,_ in groups.values():verts[:]=[locate(*pt) for pt in verts]
    return views,('tianfu',parking)
