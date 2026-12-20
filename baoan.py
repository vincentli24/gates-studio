"""Shenzhen T3. Studies of the pier, boarding room and apron window.

The first two lenses share a curved honeycomb shell. The third is a
separate window bay, inspired by the background of the old gate 05 sign.
Dimensions in metres are visual estimates, not a survey.
"""
from math import pi, cos, sin, sqrt
from __main__ import (V, face, mesh, member, column, box, finish, wall, al,
                      steel, joint, glass, spar, diffuser)
from floorplans import bench, belt, desk, pavement, jetway

shifts = (.108, .082, .042)
liner = finish('Honeycomb soffit',.127)
throat = finish('Folded cell edges',.272)
skylight = finish('Diffused daylight',.92)
enamel = finish('Air handling trees',.26,.074)
cladding = finish('Pearl panels',.143,.061)
inset = finish('Recessed entries',.026)
stainless = finish('Brushed steel',.067,.29)
granite = finish('Reflective paving',.037,.50,roughness=.113)
shopfront = finish('Smoked shop windows',.017,.28,roughness=.08)


def shell(u,y,depth=0):
    angle=u/12.6
    rise=10.3+1.42*cos(.134*y)+.61*sin(.22*y+angle)
    return V(((15.7+depth)*sin(angle), y, .54+(rise+depth)*cos(angle)))


def bridge(material,a,b):
    n=len(a)
    mesh(material,a+b,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])


def ceiling():
    # A tessellation in unrolled surface coordinates. Fold the six
    # returns of each aperture outwards to a second, luminous skin.
    r=.73
    dy=sqrt(3)*r
    corners=[(r*cos(i*pi/3),r*sin(i*pi/3)) for i in range(6)]
    for i in range(-19,20):
        u=1.5*r*i
        for j in range(-10,75):
            y=(j+(i%2)*.5)*dy
            if u>15.6 and abs(y-29.55)<2.17:continue
            aperture=.647+.071*cos(.18*y+u*.34)+.034*sin(.46*y-.4*u)
            rim=[shell(u+x,y+z) for x,z in corners]
            cut=[shell(u+x*aperture,y+z*aperture) for x,z in corners]
            outer=[shell(u+x*.78,y+z*.78,.24) for x,z in corners]
            bridge(liner,rim,cut)
            bridge(throat,cut,outer)
            face(skylight,*outer)
            if (i-j)%3==1:
                member(spar,outer[1],outer[4],.037,.035)
    # Window grid at apron level, with an unobstructed central floor.
    box(granite,1,-47,-.125,29.6,32,.25)
    box(liner,1,-47,7.75,29.6,32,.22)
    for i in range(-6,7):
        box(stainless,15.72,-47+i*2.6,3.83,.176,.099,7.66)
    for i in range(6):
        box(stainless,15.72,-47,.29+i*1.47,.17,31.3,.085)
    for dy in (-9.75,9.75):
        column(cladding,13.9,-47+dy,0,7.8,.42)
    box(diffuser,0,94,6,32,.15,15)
    for i in range(-8,9):box(stainless,i*1.84,93.7,5,.08,.17,12)
    for i in range(6):box(stainless,0,93.7,i*1.66,32,.17,.095)


def air_tree(x,y):
    # Flared, forked air-handling unit with recessed circular diffusers.
    def ring(center,u,v,r,n=32):
        return [center+r*(u*cos(i*2*pi/n)+v*sin(i*2*pi/n)) for i in range(n)]
    ex,ey,ez=V((1,0,0)),V((0,1,0)),V((0,0,1))
    base=V((x,y,0))
    column(stainless,x,y,0,.13,.73)
    rings=[ring(base+h*ez,ex,ey,r) for h,r in [(.13,.74),(1.28,.74),(2.05,.79),(2.54,.86)]]
    for a,b in zip(rings,rings[1:]):bridge(enamel,a,b)
    face(enamel,*rings[-1])
    for sign in (-1,1):
        prev=None
        for j in range(12):
            t=j/11
            p=base+ey*(sign*(.16+1.34*t**1.52))+ez*(1.61+1.98*t)
            axis=(sign*ey*2.04*max(.01,t)**.52+ez*1.98).normalized()
            v=axis.cross(ex)
            edge=ring(p,ex,v,.696-.129*t)
            if prev:bridge(enamel,prev,edge)
            prev=edge
        bridge(enamel,edge,ring(p,ex,v,.515))
        face(cladding,*ring(p,ex,v,.515))
        for n,r in [(1,0),(6,.188),(12,.369)]:
            for k in range(n):
                ctr=p+r*(ex*cos(k*2*pi/n)+v*sin(k*2*pi/n))
                bridge(stainless,ring(ctr,ex,v,.073,12),ring(ctr+axis*.032,ex,v,.065,12))
                face(inset,*ring(ctr+axis*.032,ex,v,.065,12))


def portal(x,y):
    # Inclined, rounded collar around the entrance to the boarding ramp.
    def loop(width,height,r,offset):
        points=[]
        for idx,(a,b) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
            for j in range(9):
                t=pi*.5*(idx+j/8)
                z=height/2+b*(height/2-r)+r*sin(t)-.08
                points.append((x+offset-z*.26,y+a*(width/2-r)+r*cos(t),z))
        return points
    inner=loop(3.82,3.26,.13,0)
    outer=loop(5.44,4.25,.44,0)
    bridge(cladding,inner,outer)
    bridge(liner,outer,loop(5.44,4.25,.44,3.85))
    bridge(inset,inner,loop(3.82,3.26,.13,1.75))
    jetway(y,3.81,3.15,x+1.33,10)
    for sign in (-1,1):box(inset,x+2.17,y+sign*1.965,1.58,4.36,.11,3.16)
    box(diffuser,x-.73,y,3.08,.09,.46,.206)


def travelator(x,y,length):
    box(steel,x,y,.058,1.84,length,.114)
    for side in (-1,1):
        u=x+.91*side
        box(stainless,u,y,.18,.15,length,.29)
        box(glass,u,y,.62,.045,length-.64,.77)
        box(steel,u,y,1.014,.082,length-.61,.063)
        for end in (-1,1):
            v=y+end*(length/2-.31)
            member(steel,(u,v,.99),(u,v+end*.3,.26),.083,.075)


def interiors():
    pavement(1.42,granite)
    box(granite,0,84,-.078,31,27,.151)
    for j in range(4):
        y=14.2+21*j
        for x in (-9.24,-7.21):travelator(x,y,18)
        air_tree(-5.67,y-5.1)
        if j==1:air_tree(9.83,39.1)
        else:air_tree(5.97,y-1.45)
        # Retail pavilions with sloping upper fascia, alternating glass and metal.
        for x in (-12.45,11.44):
            if x>0 and j==1:continue
            w=3.85
            box(wall,x,y,1.84,w,13.5,3.68)
            for k in range(-4,5):
                box(shopfront,x-(1 if x>0 else -1)*w/2,y+k*1.46,1.59,.05,1.425,2.99)
            box(shopfront,x,y-6.77,1.59,w-.53,.04,2.98)
            def rim(z,delta):
                return [(x+a*(w/2+delta),y+b*(6.75+delta),z)
                        for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))]
            bridge(cladding,rim(3.09,0),rim(4.39,.57))
            face(liner,*rim(4.39,.57))
    for y in (3.8,6.2,9.2,11.6,15.6,18.1,21.3,23.8,39,42,45,48,54,57,60):
        bench(7.08,y,5,180 if int(y)%2 else 0)
    portal(12.44,29.55)
    desk(9.87,27.06,3,2,stainless)
    for y in (28.47,29.59,30.71):
        belt((6.53,y),(8.65,y),(10.52,y))
    for y in (24.7,38.5,59):
        column(cladding,-5.58,y,0,shell(-4.58,y).z+.36,.34)
    # Details at the foot of the window, independent of the foreground sign.
    for z in (.14,.88,1.05):box(stainless,15.23,-47,z,.059,31,.063)
    for i in range(-5,6):column(al,15.23,-47+i*2.6,.014,1.062,.034)
    for y in (-55.7,-38.3):
        bench(12.1,y,6,-90)
        bench(11.34,y,6,90)
    jetway(-57,3.7,3.16,15.75,10)
    views=[(.33,-.25,1.62,0,22), (1.16,34.18,1.58,-90,24.6),
           (6.61,-47.42,1.53,-90,30.8)]
    return views,('plain',(34,-40.4,.58))
