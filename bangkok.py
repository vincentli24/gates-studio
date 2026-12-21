"""Suvarnabhumi D. Look along the split between the spine and the airside lounge."""
from math import sin, cos, pi
from __main__ import (al, box, coffer, column, diffuser, face, facet, finish, glass,
                      member, spar, steel, stone, tile, wall)
from boarding_bridge import pane, round_bar
from floorplans import bench, belt, desk, doorway, jetway

DECK = 3.72
UPPER = 8.63
BAY = 54
GATE = 16.16
CENTRES = [GATE + BAY*i for i in range(-1, 4)]
START, END = CENTRES[0]-27, CENTRES[-1]+27
MID = (START + END)/2
floors = {'hall': DECK}
offsets = {"hall": -.07}
shifts = (-.079, .163, .075)
fabric = finish('Inner membrane', .139)
liner = finish('Slab lining', .066)
tread = finish('Ramp paving', .051, .11)
light = finish('Indirect lighting', .46)


def arch(i):
    # The barrel returns under itself at the sill. The tilted ring pair
    # enclosing a glass bay draws together at the crown.
    a = -.44+(pi+.88)*i/44
    return 20*cos(a), 5.18+11.45*sin(a)


def ceiling():
    for centre in CENTRES:
        for i in range(44):
            def point(j, t, membrane=False):
                x,z = arch(j)
                half = 16.8-.69*z
                if membrane:
                    y = centre+half+(BAY-2*half)*t
                    sag = 1-.042*sin(pi*t)
                    return x*sag,y,5.18+(z-5.18)*sag
                return x, centre+(2*t-1)*half, z
            # Curved curtain wall, real openings in the lower grid for
            # the links. No interior diagonal web across the clear panes.
            for k in range(18):
                if centre>=GATE and i<3 and k in (8,9):
                    if i==2 and k==8:
                        for edge in (-1,1):
                            member(al,(arch(3)[0],centre+1.74*edge,arch(3)[1]),
                                   (19.9,centre+1.74*edge,3.37),.11,.11)
                    continue
                if centre>=GATE and i==3 and k in (8,9):
                    a,b = k/18,(k+1)/18
                    p,q = point(4,a),point(4,b)
                    u,v = (19.86,centre+1.74*(k-9),3.37),(19.86,centre+1.74*(k-8),3.37)
                    face(pane,p,q,v,u)
                    member(al,p,u,.115,.128)
                    member(spar,u,v,.13,.12)
                    continue
                a,b = k/18,(k+1)/18
                p,q,r,s = point(i,a),point(i,b),point(i+1,b),point(i+1,a)
                face(pane if i<12 or i>=32 else diffuser,p,q,r,s)
                member(al,p,q,.098,.115)
                member(steel,p,s,.115,.128)
                if k%3==0:member(spar,p,s,.088,.24)
            for t in (0,1):
                p,q = point(i,t),point(i+1,t)
                member(al,p,q,.38,.33)
                round_bar(spar,p,q,.116,8)
            for j in range(8):
                a,b = j/8,(j+1)/8
                p,q,r,s = point(i,a,True),point(i,b,True),point(i+1,b,True),point(i+1,a,True)
                face(fabric,p,q,r,s)
                if i%3==0:member(facet,p,q,.027,.027)
                if j%2==0:member(coffer,p,s,.029,.03)
    for sign in (-1,1):
        for c in CENTRES:
            box(wall,18.12*sign,c+27,.146,.34,50.48,.292)
            box(al,18.12*sign,c+27,.317,.39,50.48,.069)


def rail(x, a, b, z, end=None):
    if end is None:end=z
    n = max(1,round(abs(b-a)/1.6))
    def p(i,dz):
        return x,a+(b-a)*i/n,z+(end-z)*i/n+dz
    face(pane,p(0,.075),p(n,.075),p(n,1.11),p(0,1.11))
    for i in range(n+1):
        member(al,p(i,0),p(i,1.105),.041,.045)
    member(steel,p(0,.08),p(n,.08),.078,.13)
    round_bar(spar,p(0,1.11),p(n,1.11),.047)


def spine():
    for z,w in ((DECK,13.2),(UPPER,13.6)):
        box(tile,0,MID,z-.24,w,END-START,.48)
        box(liner,0,MID,z-.49,w,END-START,.056)
        for s in (-1,1):
            box(al,s*w/2,MID,z-.236,.13,END-START,.46)
            box(light,s*(w/2+.074),MID,z-.35,.028,END-START,.091)
            if z==UPPER:
                for c in CENTRES:rail(s*w/2,c-17,c+34.3,z)
            for k in (1.5,4):
                box(steel,s*k,MID,z-.554,.34,END-START,.086)
    for n in range(-8,29):
        y = 6.75*n+1
        box(liner,0,y,UPPER-.82,13.57,.44,.66)
        for s in (-1,1):
            x = s*4.05
            box(liner,x,y,4,.65,.85,8.03)
            box(al,x,y,.124,.72,.92,.248)
            for j in (1,4.375):
                box(al,x+s*1.34,y+j,7.68,.63,1.14,.08)
                for k in (-1,1):
                    box(light,x+s*1.34+k*.22,y+j,7.633,.061,1.08,.034)
        if n%4==1:
            for x in (5.39,6.57):column(steel,x,y,6.84,.88,.026,8)
            box(steel,5.98,y,6.58,1.78,.13,.61)
            box(glass,5.98,y,6.01,1.21,.12,.542)
            box(al,5.98,y-.071,6.32,1.68,.03,.045)
    for s in (-1,1):
        for c in CENTRES:
            # Side landing leads to a long, shallow descent. Leave a gap
            # in the balustrade at each end of each connection.
            y = c-13
            x = s*7.9
            box(tile,x+s*1.59,y-2,DECK-.203,5.78,4,.406)
            rail(s*12.37,y-4,y,DECK)
            box(wall,s*10.77,y,DECK-.21,3.18,.1,.41)
            face(pane,(s*9.18,y,DECK),(s*12.37,y,DECK),(s*12.37,y,DECK+1.1),(s*9.18,y,DECK+1.1))
            round_bar(spar,(s*9.18,y,DECK+1.1),(s*12.37,y,DECK+1.1),.046)
            box(wall,x+s*1.59,y-3.92,DECK+.49,5.8,.12,1.03)
            for offset in (0,3.1):
                column(al,x+s*offset,y-2,.02,DECK-.4,.23)
            rail(s*6.57,y,y+34,DECK)
            rail(s*6.57,y+38,y+50,DECK)
            rail(s*9.18,y-4,y,DECK)
            run = 24
            member(liner,(x,y,DECK-.168),(x,y+run,-.168),2.57,.31)
            member(tread,(x,y,DECK-.015),(x,y+run,-.015),2.39,.032)
            for i in range(40):
                box(steel,x,y+.6*i,DECK*(1-i/40)+.006,2.34,.024,.016)
            for side in (-1,1):
                rail(x+side*1.26,y,y+run,DECK,0)
                member(light,(x+side*1.29,y,DECK-.12),(x+side*1.29,y+run,-.12),.042,.067)
                box(al,x+side*.86,y+9,1.037,.15,.18,2.074)
            # Short flight from the upper concourse to the mid-level.
            top = y+38
            box(stone,x,top-2,DECK-.19,2.6,4,.38)
            rail(s*9.18,top-4,top,DECK)
            box(wall,x,top-3.94,DECK+.49,2.65,.12,1.03)
            for i in range(30):
                h = DECK+(UPPER-DECK)*(i+1)/30
                box(tread,x,top+.31*i+.155,h-.127,2.5,.31,.254)
            member(al,(x,top,DECK-.22),(x,top+9.3,UPPER-.22),2.55,.265)
            for side in (-1,1):rail(x+side*1.25,top,top+9.3,DECK,UPPER)
            box(stone,x,top+10.65,UPPER-.21,2.6,2.7,.42)
            rail(s*9.18,top+9.3,top+12,UPPER)
            box(wall,x,top+11.92,UPPER+.49,2.65,.12,1.03)
            for a,h in ((top-2,DECK),(top+10.65,UPPER)):
                column(liner,x,a,0,h-.38,.25)


def interiors():
    box(stone,0,MID,-.126,36.4,END-START,.25)
    for x in range(-17,18,2):box(facet,x,MID,0,.018,END-START,.008)
    for y in range(-60,205,2):box(facet,0,y,0,36,.018,.008)
    spine()
    for c in CENTRES[1:]:
        jetway(c,3.48,3.05,17.9,9.4,portal=doorway)
        desk(16.55,c+3.43,3.02)
        belt((16.39,c-2),(14.6,c-2),(12.75,c-2))
        belt((16.39,c+1.6),(14.6,c+1.6),(12.75,c+1.6))
        for s in (-1,1):
            for gap in (-18,-11,-8,-5,7,14,19,24,30):
                for f in (-1,1):
                    bench(s*12.19,c+gap+.44*f,6,0 if f>0 else 180)
            for y in (c-19,c-6,c+15,c+21):
                bench(s*16.92,y,6,s*90)
            # Low cross-partition between holding rooms.
            y = c-21
            for i in range(6):
                x = s*(9.6+i*1.39)
                box(al,x,y,1.48,.072,.111,2.96)
                face(pane,(x,y,.08),(x+s*1.39,y,.08),(x+s*1.39,y,2.92),(x,y,2.92))
            box(liner,13.81*s,y,3.045,8.59,.46,.29)
            box(al,13.81*s,y,.078,8.59,.13,.15)
    return [(11.95,2.93,DECK+2.34,0,21),
            (9.8,GATE-.48,1.53,-90,24),
            (12.19,25.68,1.78,-90,26)], 'plain'
