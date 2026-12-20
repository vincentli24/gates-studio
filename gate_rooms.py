"""Airside studies. Dimensions are estimated in metres from passenger views.
Coordinates run down each pier (+Y) and out onto the apron (+X). The three
lenses remain level, with a separate vertical shift for each composition.
"""
from math import pi, cos, sin, sqrt
from __main__ import (box, column, face, member, finish, al, glass, joint, wall,
                      tile, stone, carpet, steel, spar, facet, strip, diffuser)
from concourses import SIDES, facade, polyline, ring
from floorplans import (pavement, desk, bench, jetway, belt, lanes, shop,
                        planter, rail, walk, bar, doorway)

liner=finish('Enamelled lining',.119)
plaster=finish('Curved plaster',.086)
anodized=finish('Satin profile',.072,.17)
underlay=finish('Shadow gap',.016)
lamp=finish('Recessed lamp',.63)
felt=finish('Seating carpet',.018)
polished=finish('Polished circulation lane',.044,.63,roughness=.13)


def terminus(h,x0=-14,x1=14):
    # Upper transoms across the end windows; the apron beyond is visible.
    n=round((x1-x0)/2)
    for j in range(n+1):
        x=x0+(x1-x0)*j/n
        box(steel,x,71.6,h/2,.084,.144,h)
        if j%4==0:box(al,x,71.46,h/2,.146,.265,h)
    for i in range(1,5):
        box(steel,(x0+x1)/2,71.6,h*i/4,x1-x0,.097,.07)
    box(facet,0,92,.23,62,2,1.24)
    box(spar,0,92,.84,62,2,.14)
    box(diffuser,0,125,18,160,1,51)


def row(x,y,n):
    for s in SIDES:bench(x,y+s*.384,n,0 if s==1 else 180)


class Daxing:
    shifts=(.135,.157,.191)

    @staticmethod
    def ceiling():
        # Splayed light wells in the spine, flattening into the strip ceiling
        # above the carpeted gate area. Branching apertures, not through-holes.
        def z(x,y):
            return 5.48+5.1*max(0,1-(x/11.4)**2)**2*(1+.096*cos(y*pi/12))
        facade(z,2,0,'fin',2)
        for j in range(-24,144):
            y=j*.5
            def edge(y):
                a=sin((y+2)*pi/24)
                return .35+1.6*a*a
            for side in SIDES:
                for i in range(15):
                    def p(i,y):
                        x=side*(edge(y)+(14.35-edge(y))*(i/15))
                        return x,y,z(x,y)
                    a,b,c,d=p(i,y),p(i+1,y),p(i+1,y+.5),p(i,y+.5)
                    face(plaster,a,b,c,d)
                    member(facet,a,d,.019,.018)
                    if j%6==0:member(facet,a,b,.021,.021)
                    if not i:
                        member(liner,a,d,.18,.36)
                        for k in (-1,1):
                            member(spar,a,(0,y+k*1.25,z(0,y+k*1.25)),.08,.106)
                if j%2==0 and j%48!=0:
                    box(underlay,side*12.65,y,5.457,3.34,.048,.025)
            face(diffuser,(-edge(y),y,z(edge(y),y)+.19),(edge(y),y,z(edge(y),y)+.19),
                 (edge(y+.5),y+.5,z(edge(y+.5),y+.5)+.19),(-edge(y+.5),y+.5,z(edge(y+.5),y+.5)+.19))
        for y in range(0,71,24):
            # Flared support with asymmetric, smoothly opening shoulders.
            for i in range(32):
                def surface(j,t):
                    a=j*pi/16
                    x=-6.3+.41*t+(.59+3.56*t**5)*cos(a)
                    v=y+(.84+4.41*t**5)*sin(a)
                    return x,v,z(x,v)*t
                for j in range(18):
                    face(plaster,surface(i,j/18),surface(i+1,j/18),
                         surface(i+1,(j+1)/18),surface(i,(j+1)/18))
            for x in (5.7,8.42,-9.9):
                for i in range(0,24,3):
                    column(lamp,x,y+i,z(x,y+i)-.1,.13,.065,12)
        terminus(9.9)

    @staticmethod
    def interiors():
        pavement(1.5,polished)
        for side in SIDES:
            box(carpet,side*9.18,30,.006,9.68,84,.012)
            for x in (4.19,4.26):box(anodized,side*x,30,.009,.034,84,.01)
        for y in (12,36,60):
            jetway(y,3.65,3.09,13.25,10)
            box(steel,13.21,y,3.66,.39,3.97,1.12)
            box(liner,13.25,y,3.92,.29,23.98,.36)
            for s in SIDES:
                box(liner,13.21,y+s*2.06,2.1,.49,.231,4.21)
                for j in range(3):
                    u=y+s*(2.64+j*1.08)
                    box(glass,10.04,u,.942,.044,1.051,1.88)
                    box(al,10.04,u+s*.533,1,.064,.064,2)
                    box(spar,10.04,u,1.88,.065,1.08,.039)
            lanes(8.32,y-.94,3,.96)
            desk(8.51,y+2.47,2.47,2,liner)
            for d in (-2,-.164,1.29,4.11):belt((7.46,y+d),(5.35,y+d),(3.5,y+d))
            for d in (6,8.16,10.32,12.48,14.64,16.8):
                row(9.19,y+d,11)
            shop(-10.26,y,7.08,11,3.17)
            for s in SIDES:planter(-6.36,y+5*s,.51,.51)
        for y in range(2,71,4):row(-10,y,6)
        return [(1.86,1,1.52,0,25),(1.84,35.69,1.48,-90,30),
                (11.41,45.16,1.55,-90,28)],('plain',(32.62,45.22,.41))


class Baiyun:
    shifts=(.108,.152,.194)

    @staticmethod
    def ceiling():
        # Shop-side mezzanine with a curved cut-out and a slatted underside.
        facade(lambda x,y:7.1,2,0,'',4)
        box(plaster,0,30,9.97,29,84,.2)
        box(underlay,9.6,30,7.03,9.67,84,.21)
        for i in range(20):
            box(liner,5.07+i*.48,30,6.84,.452,84,.17)
        for j in range(-12,72):
            def lip(y):return -4.38+1.85*sin((y-6)*pi/16)
            a,b=lip(j),lip(j+1)
            for k in range(2):
                z=4.93+k*.87
                member(anodized if not k else glass,(a,j,z),(b,j+1,z),.092,1.19 if not k else .83)
            member(liner,(a,j,6.25),(b,j+1,6.25),.1,.06)
            face(facet,(-14,j,4.4),(a,j,4.4),(b,j+1,4.4),(-14,j+1,4.4))
            for i in range(6):
                y=j+i/6
                box(anodized,(-14+lip(y))/2,y,4.26,14+lip(y),.066,.31)
            if j%3==0:
                box(lamp,-9.13,j,4.088,4.64,.049,.032)
                for x in (7.34,11.64):column(lamp,x,j,6.727,.048,.079,14)
        # A folded light cove floats between the two ceiling heights.
        for j in range(-12,72,2):
            x=4.99+.94*sin(j*pi/16)
            for z,offset,w,mat in [(7.32,0,.12,liner),(7.94,-.36,.14,anodized),(8.0,-.55,.35,lamp)]:
                member(mat,(x+offset,j,z),(4.99+.94*sin((j+2)*pi/16)+offset,j+2,z),w,.56 if w<.2 else .067)
        for y in (-4,12,28,44,60):
            column(liner,-4.36,y,0,9.93,.48,40)
            column(steel,-4.36,y,0,.17,.5,40)
            for x in (-2,1,4):
                column(lamp,x,y,9.84,.052,.083,16)
            for k in range(2):
                x=1.5+k*2.1
                member(diffuser,(x,y,9.822),(x-1.55,y+10,9.822),.46,.068)
        terminus(8.9)

    @staticmethod
    def interiors():
        pavement(1.76,stone)
        for y in (4,24,44,64):
            shop(-9.61,y,6.76,15.98,4.08)
            jetway(y,3.46,2.88,10.84,12)
            # Bright metal-framed box ahead of the bridge portal.
            for j in range(-6,7):
                box(liner,9.06,y+.402*j,3.53,4.04,.385,.1)
            for s in SIDES:
                u=y+s*2.62
                box(al,7.11,u,1.8,.16,.19,3.6)
                member(al,(7.11,u,3.52),(11,u,3.52),.137,.21)
                for i in range(4):
                    box(spar,7.11+i,u,1.57,.059,.078,3.12)
                    box(anodized,7.56+i,u,.97,.97,.069,.08)
                for x in (5.39,8.25,12.1):belt((x,y+s*1.67),(x-1.7,y+s*1.67))
            box(anodized,7.11,y,3.245,.167,5.34,.49)
            desk(6.83,y-3.78,1.9,1,anodized)
            for u in (5.46,7.95,10.44,12.93,15.42):
                row(8.42,y+u,13)
            planter(-3.96,y-2,.6,.59)
            box(steel,-2.18,y+3,3.55,3.1,.14,.76)
            for x in (-3.38,-1):column(al,x,y+3,3.9,6,.023,10)
            for u in (-2,1,4):
                box(steel,3.89,y+u,1.28,.21,.84,2.56)
                box(facet,3.89,y+u,1.81,.24,.781,1.34)
        return [(.1,.44,1.61,0,26),(1.11,23.72,1.41,-90,27),
                (10.98,34.91,1.45,-90,28)],('plain',(34.1,34.71,-.54))



class Xiaoshan:
    shifts=(.149,.183,.184)

    @staticmethod
    def ceiling():
        # Inverted flutes open into rounded triangular roof lights. Each lobe
        # is lofted to the slab, so its seams follow the curved surface.
        box(plaster,0,30,9.05,28.82,84,.24)
        facade(lambda x,y:9,2,0,'fin',5)
        for x in (-7.2,7.2):
            for y in range(-6,72,16):
                def pt(i,t):
                    a=i*pi/36
                    r=.46+.24*t+(4.71+1.03*cos(3*a))*t**4
                    return x+r*cos(a),y+r*sin(a),8.91*t
                for i in range(72):
                    for u in range(18):
                        a,b,c,d=pt(i,u/18),pt(i+1,u/18),pt(i+1,(u+1)/18),pt(i,(u+1)/18)
                        face(liner if u<16 else diffuser,a,b,c,d)
                        if not i%4:member(anodized,a,d,.017,.016)
                    member(spar,pt(i,1),pt(i+1,1),.046,.075)
                ring(steel,x,y,.09,.47,.47,.03,.18)
        for y in range(-12,72,4):
            for x in range(-14,15,4):
                box(facet,x,y,8.93,.021,4,.032)
                box(facet,x+2,y,8.93,4,.021,.032)
                column(lamp,x+.5,y+.5,8.89,.071,.083,10)
        terminus(9)

    @staticmethod
    def interiors():
        pavement(1.2,polished)
        for y in (2,18,34,50,66):
            # Lower gate room under the recessed passenger gallery.
            box(anodized,10.99,y,3.81,5.82,13.56,.66)
            for x in (8.93,12.31):
                for j in (-5,-3,-1,1,3,5):
                    box(lamp,x,y+j,3.465,.114,1.58,.02)
            box(glass,8.13,y,4.66,.055,13.58,1.04)
            box(steel,8.13,y,5.18,.082,13.58,.062)
            for u in range(-6,7,2):box(spar,8.13,y+u,4.66,.078,.055,1.04)
            jetway(y,3.18,2.88,13,12)
            for s in SIDES:
                for x in (8.5,12.88):
                    column(liner,x,y+s*5.04,0,3.51,.43,32)
                box(facet,12.93,y+s*3.47,1.78,.165,3.22,3.56)
                for i in range(17):
                    if i<4 or i>=14:box(al,13.84,y+s*6.6,.73+i*.15,.13,2.85,.056)
                belt((7.9,y+s*2.11),(5.81,y+s*2.11),(4.13,y+s*2.11))
                belt((7.9,y+s*.16),(6.1,y+s*.16))
                for j in (3.83,6.08):row(4.49,y+s*j,5)
            lanes(9.12,y-1.54,4,1.03)
            desk(9.21,y+3.33,2,1,plaster)
            box(wall,-8.41,y,2.22,3.24,5.68,4.44)
            for j in range(-2,3):
                box(glass,-6.75,y+1.08*j,2.8,.067,1,2.28)
            for j in (-5,-2,1,4):row(-3.96,y+j,5)
            shop(-12.31,y,3.15,12.8,4.24)
        return [(.51,1.68,1.61,0,25),(4.4,33.51,1.58,-90,28),
                (11.54,42.96,1.53,-90,30)],('plain',(35.17,44.87,.19))


class Frankfurt:
    shifts=(.124,.161,.182)

    @staticmethod
    def ceiling():
        # Low modular ceiling with alternating acoustic grids and glowing
        # panels. Services and continuous fluorescent strips between rafts.
        facade(lambda x,y:4.04,2,0,'',2)
        box(steel,0,30,4.3,29,84,.2)
        for i in range(-12,12):
            for j in range(-10,60):
                x,y=1.2*i+.6,1.2*j+.6
                if i in (-3,3):
                    box(lamp,x,y,3.986,.097,1.172,.046)
                    continue
                if j%5==1 and i%5==1:
                    box(diffuser,x,y,4.06,1.175,1.175,.052)
                elif i%4:
                    box(anodized,x,y,4.04,1.18,1.18,.074)
                    if (i+j)%4==2:
                        column(joint,x,y,3.95,.07,.132,16)
                        column(lamp,x,y,3.937,.024,.098,16)
                else:
                    for n in range(8):
                        box(facet,x-.525+.15*n,y,4.05,.088,1.15,.091)
                box(anodized,x-.594,y,3.967,.032,1.2,.061)
        for y in range(-10,71,9):
            for x in (4.5,-4.5):box(anodized,x,y,2,.58,.58,4)
        terminus(4)

    @staticmethod
    def interiors():
        pavement(.89,tile)
        box(felt,9.75,30,.009,9,84,.017)
        for y in (8,26,44,62):
            jetway(y,2.56,2.51,12.86,11)
            box(anodized,9.41,y,2.74,.45,14.87,.285)
            for side in SIDES:
                box(al,9.41,y+side*7.22,1.72,.52,.47,3.44)
                for i in range(3):
                    u=y+side*(2.17+i*1.87)
                    box(steel,9.41,u,1.36,.083,.089,2.71)
                    box(facet,9.41,u+.89*side,.46,.06,1.74,.91)
                belt((8.15,y+side*1.49),(6.36,y+side*1.49),(4.25,y+side*1.49))
                for j in (4.92,7.19):row(6.71,y+side*j,6)
            desk(8.45,y+2.75,2.98,2,anodized)
            for j in (2.2,4.5,6.8,9.1,11.4,13.7,16):row(-9.2,y+j,10)
            planter(-4.47,y-2.1,.484,.65)
            box(steel,-1.25,y+1,3.21,3.86,.117,.58)
            for x in (-2.82,.25):column(spar,x,y+1,3.4,.66,.026,12)
        return [(-1.12,2.69,1.57,0,33),(5.53,25.95,1.38,-90,24),
                (11.03,35.16,1.31,-90,33)],('plain',(32.7,34.11,-.31))


class Dubai:
    shifts=(.087,.158,.186)

    @staticmethod
    def ceiling():
        # Alternating opaque bands and clerestories curve all the way down
        # the side of Concourse B. Exposed ties sit inside the curved glazing.
        def p(i,y,inset=0):
            a=(i-20)*pi/40
            return (15.6-inset)*sin(a),y,2.78+(9.82-inset)*cos(a)
        for j in range(-12,72,2):
            solid=j%8<6
            for i in range(40):
                a,b,c,d=p(i,j),p(i+1,j),p(i+1,j+2),p(i,j+2)
                if solid and 5<=i<35:
                    face(plaster,a,b,c,d)
                    if not j%2:member(facet,a,b,.022,.024)
                    member(facet,a,d,.021,.021)
                else:
                    if 5<=i<35:
                        face(diffuser,a,b,c,d)
                    elif i>34 or i<5:
                        # Subtle square frit at the bottom of each arch.
                        for k in range(3):
                            for n in range(4):
                                u=i+(k+.5)/3
                                v=j+(n+.5)/2
                                face(anodized,p(u-.068,v),p(u,v+.14),p(u+.068,v),p(u,v-.14))
                    member(steel,a,d,.076,.067)
                    member(al,a,b,.095,.106)
                if j%8==0:
                    member(liner,p(i,j,.143),p(i+1,j,.143),.33,.39)
                    if i<6 or i>33:
                        member(spar,p(i,j,.71),p(i+1,j,.71),.088,.086)
                        member(spar,p(i,j,.71),a,.037,.067)
            for s in SIDES:
                box(steel,15.6*s,j,1.39,.109,.088,2.78)
                box(al,15.6*s,j+1,.91,.095,2,.092)
        terminus(12.6)

    @staticmethod
    def interiors():
        pavement(1.66,polished)
        walk(-3,4,36)
        walk(-3,41,69)
        for y in range(-6,70,6):
            # Saucer uplights on bent brackets alongside the glass holdrooms.
            for x,s in ((4.97,-1),(-6.41,1)):
                column(anodized,x,y,0,4.21,.129,24)
                member(al,(x,y,4.07),(x+s*.65,y,4.82),.108,.118)
                x+=s*.65
                for j,r in enumerate((.152,.358,.541)):
                    column(al,x,y,4.752+.063*j,.065,r,32)
                column(lamp,x,y,4.94,.035,.517,32)
                ring(diffuser,x,y,4.863,.526,.526,.04,.044,32)
        for y in (9,27,45,63):
            jetway(y,2.96,2.59,14.61,11)
            desk(6.21,y+1.73,2.76,2,liner)
            box(steel,5.7,y+1.73,.41,.032,2.74,.45)
            box(lamp,5.72,y+1.73,.804,.05,2.74,.051)
            for u in (-1.5,.1,3.47):belt((5.38,y+u),(3.26,y+u),(1.89,y+u))
            for s in SIDES:
                for j in range(4):
                    v=y+s*(4+j*1.42)
                    box(glass,5.79,v,1.41,.049,1.37,2.82)
                    box(spar,5.79,v+.682,1.4,.091,.054,2.8)
                    box(al,5.79,v,2.82,.066,1.42,.053)
                for u in (4.26,6.46):row(10.78,y+s*u,10)
            shop(-10.62,y,7.21,12.34,4)
            planter(-6.43,y+5,.52,.51)
            box(facet,4.97,y+3,3.37,.15,1.65,1.1)
        return [(1.12,-1.43,1.56,0,27),(-.44,26.65,1.42,-90,31),
                (12.5,37.14,1.42,-90,29)],('plain',(34.68,36.04,.63))


class KualaLumpur:
    shifts=(.113,.159,.192)

    @staticmethod
    def ceiling():
        # International contact pier, lower level. Boards hang just below
        # the linear metal ceiling. The upper main hall is not visible here.
        facade(lambda x,y:4.68,2.4,0,'fin',3)
        box(underlay,0,30,4.88,28.5,84,.14)
        for i in range(-84,85):
            if i in (-54,-17,17,54):
                for j in range(-12,72,6):box(lamp,i/6,j+2.96,4.564,.111,5.766,.038)
            else:box(anodized,i/6,30,4.654,.133,84,.193)
        for y in range(-6,72,6):
            for s in SIDES:
                column(liner,s*5.36,y,0,4.57,.371)
                column(anodized,s*5.36,y,0,.41,.382)
                for r in range(4):ring(steel,s*5.36,y,4.09+r*.12,.37+r*.072,.37+r*.072,.053,.064,32)
                box(al,8.14*s,y,4.52,10.87,.082,.117)
        terminus(4.6)

    @staticmethod
    def interiors():
        pavement(1.02,tile)
        for x in (-5.83,5.83):box(steel,x,30,.004,.13,84,.01)
        for y in (9,27,45,63):
            jetway(y,2.72,2.64,13.44,12)
            # Enclosed gate lounges with glazed sliding portals.
            for s in SIDES:
                for i in range(6):
                    v=y+s*(2.19+i*1.236)
                    box(spar,6.76,v,2.27,.087,.072,4.54)
                    box(al,6.76,v+s*.614,1.2,.05,1.23,.149)
                    box(steel,6.76,v+s*.614,.17,.072,1.23,.28)
                box(anodized,6.76,y+s*1.56,1.58,.39,.14,3.19)
                for v in (4.6,7.1):row(10.45,y+s*v,8)
            box(facet,6.76,y,3.36,.41,4.32,.65)
            desk(5.37,y+1.85,2.15,1,plaster)
            for u in (-1.22,1.33):belt((5.19,y+u),(3.52,y+u),(2,y+u))
            bar(-5.96,y+3,6)
            shop(-10.82,y,4.77,9.79,3.61)
            for d in (6.88,9.34,11.74):row(-8.8,y+d,11)
            planter(-5.42,y+6,.54,.62)
        return [(-.88,.87,1.55,0,38),(-.89,27.56,1.51,-90,33),
                (10.11,35.33,1.42,-90,26)],('plain',(32.19,34.73,-.59))


studies={'PKXA':Daxing,'CAN2':Baiyun,'HGH4':Xiaoshan,
         'FRA1B':Frankfurt,'DXBB':Dubai,'KULH':KualaLumpur}
