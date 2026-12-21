"""Capital T3, C and E piers. Suspended slats run below the roof truss.
Reference stations are illustrative. All three views share the same glazing.
"""
from __main__ import (box, column, member, face, finish, glass, al, steel,
                      spar, wall, joint, border, facet, diffuser, coffer, strip)
from floorplans import pavement, bench, rail, belt, desk, lanes, jetway, shop, walk

shifts=(.18,.125,.105)
rib=finish('Ceiling blades',.125)
bracing=finish('Curtain truss',.042)
lightwell=finish('Lantern lining',.15)
bays=range(-12,109,12)


def height(x):
    return 10.65-.0051*(x+1.5)**2


def lantern(x,y):
    # One panel of the upper skin with a triangular light well cut out.
    # Its glazed face stands proud of the deck at the wide end.
    def p(u,v,lift=0):return (x+u,y+v,height(x+u)+1.25+lift)
    a,b,c=p(-2.9,1.6),p(2.9,1.6),p(0,10.6)
    left,right=p(-2.9,1.6,2.45),p(2.9,1.6,2.45)
    face(joint,p(-4,0),p(4,0),p(4,1.6),p(-4,1.6))
    face(joint,p(-4,1.6),a,c,p(0,12),p(-4,12))
    face(joint,b,p(4,1.6),p(4,12),p(0,12),c)
    face(lightwell,a,left,c)
    face(lightwell,right,b,c)
    face(diffuser,a,b,right,left)
    face(strip,left,right,c)
    for start,end in ((a,b),(a,c),(b,c),(left,right),(left,c),(right,c)):
        member(al,start,end,.105,.15)
    for i in range(1,6):
        member(spar,p(-2.9+i*.967,1.6),p(-2.9+i*.967,1.6,2.45),.054,.08)
    for s in (-1,1):
        member(bracing,p(0,0,-1.1),p(3.94*s,6),.11,.11)
        member(bracing,p(0,12,-1.1),p(3.94*s,6),.11,.11)


def ceiling():
    # Dense open battens. Skylights are visible *through* the ceiling.
    for y in bays:
        for x in (-12,-4,4,12):
            lantern(x,y)
            member(steel,(x-4,y,height(x-4)+.17),(x+4,y,height(x+4)+.17),.14,.22)
        for x in (-6.75,-3.75,2.25,5.25,11.25):
            box(steel,x,y+6,height(x),.26,12,.182)
            for j in (0,3,6,9):
                for k in (-.135,.135):
                    column(strip,x,y+j+k,height(x)-.12,.041,.065,10)
    for i in range(-106,105):
        x=.15*i
        if all(abs(x-u)>.15 for u in (-6.75,-3.75,2.25,5.25,11.25)):
            # Thin out the open lattice below the ridge skylights.
            u=abs((x%8)-4)
            if u<2.9 and i%2==0:
                cut=9*(1-u/2.9)
                for y in bays:
                    box(rib,x,y+7.6+cut/2,height(x),.072,12-cut,.052)
            else:
                box(rib,x,54,height(x),.072,132,.052)
    curtain(9.21,.215)
    # A glazed return on the landside of the gallery.
    for y in range(-12,119,2):
        box(glass,-13.41,y,4.85,.085,1.94,9.7)


def curtain(top,rake):
    # The inward truss sits in front of the glass. The secondary
    # mullions follow the rake of the facade, even at the low roof.
    def post(mat,x,y,a,b,width):
        member(mat,(x+a*rake,y,a),(x+b*rake,y,b),width,width)
    for y in bays:
        post(wall,14.92,y,-5,top+.2,.81)
        for sign in (-1,1):
            v=y+sign*1.24
            post(bracing,13.29,v,0,top,.163)
            for z in (.21,2.48,4.75,7.02):
                if z+.34>top:break
                u=13.29+z*rake
                member(bracing,(u,v,z),(u+.34*rake,y,z+.34),.079,.087)
                member(bracing,(u,v,z),(u+1.63,y,z),.082,.102)
                if sign>0:
                    box(bracing,u,y,z,.095,2.48,.078)
                    post(bracing,13.29,y,z,z+.34,.079)
            member(bracing,(13.29,v,.01),(13.29+1.67*rake,y,1.67),.095,.107)
    # Skip two mullions for the passenger bridge threshold.
    for j in range(-6,61):
        if j*2 not in (16,18):post(steel,13.78,j*2,0,top,.063)
    for n in range(8):
        z=.1+n*1.34
        if z>top:break
        for a,b in ((-12,15.22),(18.78,120)) if z<3.7 else ((-12,120),):
            box(steel,13.78+z*rake,(a+b)/2,z,.135,b-a,.067)
    box(facet,14+top*rake,54,top+.41,1.46,132,.9)
    box(steel,13.56+top*rake,54,top,.5,132,.15)


def threshold():
    jetway(17,3.56,3.37,13.78)
    desk(11.91,19.97,2.08)
    lanes(10.76,16,3,.96)
    for v in (15.64,17.51,18.52):
        belt((10,v),(7,v),(4,v))
    for a,b in ((-12,14.9),(19.1,117)):rail(12.99,a,b)


def interiors():
    pavement(1.44)
    box(wall,0,95,-.08,30,46,.16)
    for x in (-9,2,12):shop(x,108,6,5,5.6)
    for x in (-3.67,-3.52,3.65,3.8,12.74):
        box(border,x,53,.005,.061,130,.011)
    # Transfer mezzanine and an open circulation lane at its edge.
    box(wall,-10.12,54,4.72,11.75,132,.6)
    box(al,-4.24,54,5.01,.15,132,.11)
    rail(-4.26,-11,118)
    for y in bays:
        column(wall,-5.28,y,0,height(-5.28),.49,40)
        column(al,-5.28,y,0,.135,.508)
        shop(-9,y+6,4,10.5,3.81)
        for j in range(6):
            box(glass,-7,y+2*j,7.18,.08,1.95,4.26)
            box(al,-7,y+2*j-1,7.18,.115,.052,4.26)
            column(diffuser,-4.7,y+2*j,4.395,.05,.072)
    walk(-2.87,8,44)
    walk(-2.87,49,84)
    for y in (3,39,51,63,79,95):
        for k in range(3):
            bench(8.27,y+3.1*k,9,180)
            bench(8.27,y+3.1*k+.85,9)
    for y in (13,43,73):
        box(steel,3.49,y,1.66,.86,.195,3.31)
        box(glass,3.49,y-.102,1.86,.806,.029,2.73)
    threshold()
    return [(1.81,5.72,1.63,0,30),(3.47,19.65,1.55,-90,28),
            (8.86,31.83,1.34,-90,35)],'hills'


class Satellite:
    """T3E outer gate lounge. The transfer deck sits over the waiting area."""
    shifts=(.135,.106,.105)

    @staticmethod
    def ceiling():
        curtain(5.21,.159)
        # Alternate recessed slats and broad flat bands under the deck.
        box(facet,2.44,54,4.91,16.5,132,.21)
        for x,w in ((-.4,6),(5.07,1.22),(9.65,2.46)):
            box(coffer,x,54,4.55,w,132,.55)
        box(steel,10.65,54,4.78,.62,132,.43)
        box(diffuser,10.69,54,4.559,.099,132,.045)
        for j in range(23):
            box(rib,10.98+.174*j,54,5.2,.09,132,.116)
        for y in range(-12,118,5):
            box(wall,5.54,y,4.55,8.77,.42,.54)
            for i in range(1,31):
                v=y+.162*i
                if i==15:
                    box(steel,5.46,v,4.7,7.04,.17,.21)
                    for x in (3.42,6.36,7.73):
                        column(diffuser,x,v,4.579,.065,.063)
                else:
                    box(al,5.46,v,4.69,7.02,.091,.194)
        for y in range(-7,115,10):
            for x in (1.16,9.53):
                if x>9 and y==23:continue
                column(wall,x,y,0,4.41,.489,48)
                column(al,x,y,0,.158,.514,48)

    @staticmethod
    def interiors():
        pavement(1.32)
        box(wall,0,96,-.08,30,48,.16)
        for x in (-.55,2.14,7.85,12.4):
            box(border,x,54,.005,.055,132,.01)
        for y in (4,34,64):
            # Flush glazed lift lobbies facing the gate lounge.
            for v in (-2.05,0,2.05):
                box(al,-2.76,y+v,1.53,.22,1.97,3.06)
                for k in (-1,1):
                    box(facet,-2.61,y+v+.421*k,1.347,.08,.832,2.69)
                box(steel,-2.6,y+v,2.89,.05,.81,.186)
            box(al,-2.81,y,3.43,.72,6.28,.52)
        for y in range(-12,118,2):
            box(glass,-2.98,y,2.13,.138,1.98,4.26)
            box(al,-2.89,y,.11,.064,2,.19)
            box(al,-2.86,y,3.13,.12,2,.24)
        for y in (-3,6,27,37,47,57,67,77,87,97):
            for j in (0,2.8):
                bench(10.18,y+j,6,180)
                bench(10.18,y+j+.83,6)
        for y in (13,43,73,103):
            box(steel,8.02,y,1.36,.72,.16,2.72)
            box(glass,8.02,y-.086,1.74,.701,.035,1.87)
        shop(3.4,97,8,6,4.27)
        shop(1.85,104,6,7,4.21)
        threshold()
        return [(6.78,1.05,1.56,0,31),(3.97,17.18,1.53,-90,36),
                (8.69,24,1.24,-90,39)],'hills'
