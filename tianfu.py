"""TFU T1. Two airside studies, dimensions estimated from the gate photographs.
Local +X faces the apron. The plan bends beyond the straight boarding bay.
"""
from math import cos, sin, pi
from __main__ import (member, box, face, column, finish, steel, joint, glass,
                      wall, al, spar, diffuser, facet)
from floorplans import belt, bench, planter
from concourses import SIDES

# The upper domestic room and the lower perimeter walk have different sections.
lining = finish('Pier soffit', .105)
stone = finish('Polished terrazzo', .036, .55)
inset = finish('Seat zone', .021, .22)
cladding = finish('Shop cladding', .056)
lamp = finish('Recessed luminaires', .54)
trim = finish('Window jacket', .145)
frame = finish('Mullion shadow', .026)


def soffit(upper):
    # Longitudinal acoustic panels; individual tapered, separated light slots.
    start = -10 if upper else -6
    def z(x):
        u = (x-start)/(13-start)
        return 6.36-.34*u-1.58*u*u if upper else 4.52+.27*u+1.22*u*u
    for x in range(start, 14):
        for y in range(-12, 108, 2):
            pts = [(a,b,z(a)) for a,b in ((x,y),(x+1,y),(x+1,y+2),(x,y+2))]
            face(lining,*pts)
            member(frame,pts[0],pts[1],.013,.012)
            member(frame,pts[0],pts[3],.011,.014)
    for i,y in enumerate(range(-12 if upper else -9,102,6)):
        # The lamps taper like paired feather barbs, leaving a dark tip reveal.
        x0,x1=(start+.7,11.76) if i%2==0 else (11.76,start+.7)
        if upper:
            x0,x1=(start+1,.5) if i%2==0 else (.5,start+1)
        def pt(t,s,dz,margin):
            x=x0+(x1-x0)*t
            return (x,y+.23+5.54*t+s*(.034+.10*sin(t*pi)+margin),z(x)-dz)
        for j in range(24):
            t=j/24
            for mat,dz,pad in ((joint,.028,.024),(lamp,.037,0)):
                face(mat,pt(t,-1,dz,pad),pt(t,1,dz,pad),
                     pt(t+1/24,1,dz,pad),pt(t+1/24,-1,dz,pad))
    for x in ((1.6,4.7,8.5,11.5) if upper else (-4.5,9.6)):
        for y in range(-10,106,4):
            for dx in (-.14,.14):
                column(steel,x+dx,y,z(x+dx)-.036,.05,.075,12)
                column(diffuser,x+dx,y,z(x+dx)-.039,.008,.048,12)
    # Continuous reveal at the inside of the curve with three ventilation slots.
    for y in range(-12,108,2):
        box(steel,start+.3,y+1,z(start)-.065,.6,2,.12)
        for k in range(3):box(al,start+.08+.17*k,y+1,z(start)-.13,.034,2,.04)
        box(lamp,start+.65,y+1,z(start)-.073,.092,2,.05)
    return z(13)


def glazing(upper,h):
    batter=.125 if upper else .147
    rows=(.15,1.15,2.72,3.86,h) if upper else (.15,1.24,3.12,4.64,h)
    def pt(y,z):return (12.2+batter*z,y,z)
    for y in range(-10,108,2):
        # Omit transoms and mullions inside the bridge, including the handrail.
        portal=y+1
        span=2.34 if upper else 1.20
        shift=(portal-2+12)%24-12
        d=abs(shift-1)
        if (y+10)%8==0:
            member(trim,(11.99,y,0),(11.99+batter*h,y,h+.2),.36,.46)
            member(spar,(11.75,y,0),(11.75+batter*h,y,h),.32,.025)
        member(steel,pt(y,3.03 if d<span else 0),pt(y,h),.057,.107)
        u=y+max(0,min(2,span-shift+1)) if shift>0 else y
        v=y+2-max(0,min(2,span+shift+1)) if shift<0 else y+2
        for z in rows:
            a,b=(u,v) if z<3.03 else (y,y+2)
            if b-a<.01:continue
            member(frame,pt(a,z),pt(b,z),.12,.068)
            member(al,(12.12+batter*z,a,z+.038),(12.12+batter*z,b,z+.038),.033,.019)
        if v-u>.01:
            box(al,12.13,(u+v)/2,.076,.27,v-u,.15)
            for z in (.92,.97):box(spar,11.76,(u+v)/2,z,.035,v-u,.026)
            if d>span:column(steel,11.76,y,0,.98,.025,12)


def retail(upper):
    x=-9.6 if upper else -5.66
    height=6.35 if upper else 4.52
    for i in range(-2,18):
        y=i*6+3
        box(cladding,x-.26,y,height/2,.32,5.99,height)
        for z in (.17,3.45,height-.48):
            box(steel,x-.08,y,z,.05,6,.045)
        if upper:
            # Glazed upper gallery behind the fascia.
            box(glass,x,y,4.88,.04,5.92,1.56)
            for k in range(-2,3):box(spar,x+.06,y+k*1.18,4.88,.088,.062,1.61)
            box(al,x+.12,y,4,.26,6,.21)
        if i%4!=1:
            box(steel,x,y,1.65,.26,4.91,3.3)
            for j in (-1,1):
                box(glass,x+.15,y+1.51*j,1.35,.035,1.56,2.59)
                box(al,x+.17,y+j*.78,1.33,.07,.035,2.63)
            box(frame,x+.14,y,1.34,.036,1.52,2.67)
            for p in (-1.94,-1.18,1.18,1.94):
                box(steel,x+.191,y+p,1.39,.045,.029,2.68)
            for p in (-1.43,1.43):
                box(al,x+.193,y+p,.34,.06,1.08,.61)
                for k in range(3):
                    box(frame,x+.23,y+p,.77+.55*k,.07,1.24,.038)
                    box(spar,x+.202,y+p-.188,1.045+.55*k,.066,.85,.31)
            box(frame,x+.17,y,3,.144,4.74,.52)
            box(diffuser,x+.2,y,2.714,.13,4.75,.025)
        else:
            box(cladding,x-.05,y,1.32,.13,1.35,2.63)
            for j in range(24):box(frame,x+.03,y-1.75+j*.037,1.28,.06,.016,2.56)
        box(spar,x+.02,y,.074,.32,6,.148)


def envelope(code):
    upper=code=='TFU'
    glazing(upper,soffit(upper))
    retail(upper)


def entrance(y,paired):
    # Keep the door lintels blank. The editable gate number belongs to the sign.
    x=11.38
    for offset in ((-1.17,1.17) if paired else (0,)):
        v=y+offset
        for side in SIDES:
            u=v+side*1.07
            box(trim,x,u,1.39,.33,.158,2.78)
            box(al,x+.36,u,1.32,.12,.047,2.64)
            box(spar,x,v+side*.044,1.31,.081,.055,2.6)
            box(frame,x,v+side*.53,1.18,.061,1.0,.058)
            box(steel,x-.052,v+side*.16,1.1,.052,.043,.52)
        box(trim,x,v,2.79,.345,2.31,.35)
        box(steel,x-.18,v,2.78,.04,.47,.177)
        box(diffuser,x-.21,v,2.8,.032,.17,.046)
        box(steel,x,v,.032,.59,2.23,.061)
        if paired:box(steel,x,v,3.21,.32,2.34,.54)
        # Glazed bridge with staggered frames and narrow kick rails.
        box(wall,x+6.4,v,2.919,12.83,2.29,.18)
        box(facet,x+6.4,v,-.03,12.83,2.29,.108)
        for j in range(8):
            u=x+.36+1.66*j
            box(spar,u,v,2.771,.1,2.23,.145)
            box(diffuser,u+.25,v,2.805,.059,1.72,.054)
            for side in SIDES:
                box(spar,u,v+side*1.077,1.36,.068,.074,2.72)
                box(frame,u+.79,v+side*1.08,.23,1.7,.091,.46)
                box(al,u+.79,v+side*1.024,.99,1.7,.06,.035)
        box(frame,x+12.8,v,1.41,.25,2.3,2.84)
    for s in SIDES:
        for j in range(3):
            u=y+s*((2.46 if paired else 1.26)+j*1.15)
            box(spar,x,u,.94,.083,.046,1.88)
            box(al,x,u+s*.56,1.86,.08,1.13,.028)


def podium(x,y):
    # Bowed white front on a recessed brushed-metal toe.
    box(frame,x+.04,y,.56,.68,1.76,.87)
    box(al,x,y,.12,.77,1.85,.24)
    for k in range(16):
        def point(t,z):return (x-.48+.115*t*t,y+t,z)
        a,b=k/8-1,(k+1)/8-1
        face(trim,point(a,.23),point(b,.23),point(b,1.106),point(a,1.106))
        face(spar,point(a,1.106),point(b,1.106),(x+.38,y+b,1.106),(x+.38,y+a,1.106))
    for d in SIDES:box(trim,x,y+d, .67,.76,.041,.87)
    box(steel,x+.1,y+.36,1.183,.07,.38,.188)


def scanners(x,y,count):
    for i in range(count):
        u=y+i*.86
        box(al,x,u,.48,1.18,.21,.95)
        box(steel,x,u,.124,1.21,.218,.235)
        box(frame,x,u,.986,1.19,.223,.085)
        for j in range(9):
            a,b=j*pi/18,(j+1)*pi/18
            def pt(angle,s):return (x-.54-.19*cos(angle),u+s*.106,.23+.73*sin(angle))
            face(trim,pt(a,1),pt(a,-1),pt(b,-1),pt(b,1))
        box(steel,x-.35,u,1.048,.26,.212,.065)
        member(al,(x-.04,u,1.02),(x+.013,u,1.34),.057,.062)
        box(steel,x,u,1.432,.08,.237,.31)
        box(glass,x-.047,u,1.441,.015,.209,.235)
        box(diffuser,x-.061,u,1.551,.019,.17,.013)
        if i:box(glass,x+.13,u-.228,.61,.032,.25,.54)


def bench_pairs(x,y,n):
    for side in SIDES:bench(x,y+side*.39,n,0 if side==1 else 180)


def marker(x,y):
    # Unlettered silhouettes of adjacent gate poles, behind the editable screen.
    box(spar,x,y,1.91,.201,.164,3.82)
    box(steel,x,y,3.61,.96,.24,1.1)
    box(frame,x,y,3.61,.906,.25,1.038)
    box(spar,x-.13,y,3.954,.34,.258,.043)
    for s in SIDES:box(al,x+s*.477,y,3.61,.023,.26,1.09)


def hall_floor(upper):
    start=-10 if upper else -6
    edge=2 if upper else 1
    for y in range(-12,108,2):
        for x in range(start,13):
            mat=stone if x<edge or 18<=y<32 else inset
            box(mat,x+.5,y+1,-.046,.997,1.996,.092)
        for x in (edge,edge-.08,start+1):
            box(frame,x,y+1,.002,.027,2,.004)


def rooms(code,groups):
    upper=code=='TFU'
    hall_floor(upper)
    if upper:
        # Gates 37/38 share an entrance. Keep the two facing queues distinct.
        for y in (2,26,50,74,98):
            entrance(y,True)
            for side in SIDES:
                podium(6.64,y+side*1.89)
                scanners(6.51,y+side*4.765-1.29,4)
                for dy in (.42,3.08,6.31):
                    u=y+side*dy
                    belt((5.65,u),(3.67,u),(1.72,u))
        for y in (10,13,15,35,38,41,59,62,65,83,86,89):
            bench_pairs(6.52,y,12)
        for y in (6,39,68,94):
            planter(-6.94,y,.73,1.15)
            for x in (-5.26,-3.98):
                for k in range(15):
                    u=y+5+k
                    box(steel,x,u,.091,1.12,1,.182)
                    for s in SIDES:
                        box(glass,x+.55*s,u,.56,.045,1,1.02)
                        box(frame,x+.55*s,u,1.09,.092,1,.07)
                    if k in (0,14):box(spar,x,u,.165,1.1,.13,.047)
        for y in (18.25,43.47,66.71,89.92):marker(2.45,y)
        views=[(-.67,10.3,1.59,0,23),(-1.32,25.82,1.36,-90,29),(9.69,16.99,1.76,-90,31)]
        parking=(29.9,17.75,-.49)
    else:
        # Lower pier with walk-through lanes, alternating seats and shop doors.
        for y in (2,26,50,74,98):
            entrance(y,False)
            podium(7.24,y-1.96)
            scanners(7.08,y+.28,4)
            for dy in (-3.67,-.52,3.41):belt((6.4,y+dy),(4.18,y+dy),(1.96,y+dy))
        for y in (9,12,15,18,34,37,40,43,59,62,65,68,82,85,88,91):
            bench_pairs(4.25,y,7)
            bench_pairs(9.11,y,5)
        for y in (10,37,61,90):
            planter(-4.78,y,.48,.85)
        for y in (8,18.7,42.7,66.7,90.7):marker(.89,y)
        views=[(-1.65,42.82,1.55,180,24),(.43,24.18,1.33,-90,29),(5.84,31.22,1.70,-90,30)]
        parking=(35.8,29.55,.89)

    curve_pier(groups,upper)

    # The apron is visible between the two bridge frames.
    for a in (25,42,57,77,94):
        for b in range(-15,105,8):
            box(trim,a,b,-5.018,.11,4,.012)
    for y in (8,16,34,44,52,60):
        member(spar,(19,y,-5.012),(39,y+3.3,-5.012),.14,.018)
    for y in (6.1,43.49):
        for j in range(3):
            v=y+j*2.11
            box(al,33,v,-4.37,1.34,1.8,1.03)
            box(steel,33,v,-4.83,1.49,1.88,.17)
            for k in SIDES:
                column(steel,32.51,v+k*.56,-5.019,.21,.13,12)

    return views,('tianfu',parking)


def curve_pier(groups,upper):
    # Wrap the concourse beyond the gate. Keep the window bay orthogonal to
    # both transverse cameras and the aircraft in unwarped apron coordinates.
    def bend(x,y,z):
        if y<=36:return (x,y if upper else 52-y,z)
        r=-87 if upper else -52
        theta=(y-36)/r
        a=x+(r-x)*(1-cos(theta))
        b=36+(r-x)*sin(theta)
        return (a,b if upper else 52-b,z)
    for verts,_ in groups.values():
        verts[:]=[bend(*p) for p in verts]
