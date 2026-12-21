"""Carrier home concourses. Coordinates in metres with the ramp to +X.
Only hardware is reused — each airport has its own section, bays and shots.
"""
from math import pi, sin, cos
from __main__ import (face, mesh, member, column, box, finish, al, wall, glass,
                      steel, joint, border, spar, facet, coffer, diffuser, strip,
                      tile, stone, seats, carpet)
from floorplans import bench, desk, belt, shop, jetway, bar, lounge, rail

pale=finish('Light terrazzo',.065,.35)
basalt=finish('Dark terrazzo',.008,.21)
trim=finish('Brushed trim',.119)
inset=finish('Recessed panel',.018)
lamp=finish('Diffuse linear lens',.45)


def reader(x,y):
    box(steel,x,y,.56,.38,.31,1.12)
    box(al,x,y,1.14,.45,.37,.062)
    member(glass,(x-.16,y,1.19),(x+.1,y,1.31),.26,.05)


def perforated(a,b):
    # Extrude a web with a real circular opening in the tangent frame
    # of each facet. The rolled flanges run along both edges.
    x=(a[0]+b[0])/2
    y=a[1]
    z=(a[2]+b[2])/2
    dx,dz=b[0]-a[0],b[2]-a[2]
    length=(dx*dx+dz*dz)**.5
    def pt(u,v,w):
        return (x+(dx*u-dz*v)/length,y+w,z+(dz*u+dx*v)/length)
    for k in (-1,1):
        member(trim,pt(-length*.51,k*.31,0),pt(length*.51,k*.31,0),.25,.05)
    verts=[]
    for j in range(16):
        u,v=cos(j*pi/8),sin(j*pi/8)
        s=max(abs(u),abs(v))
        for w in (-.034,.034):
            verts.extend([pt(.189*u,.189*v,w),pt(length*.5*u/s,.31*v/s,w)])
    faces=[]
    for j in range(0,64,4):
        k=(j+4)%64
        faces.extend([(j,k,k+1,j+1),(j+3,k+3,k+2,j+2),(j,j+2,k+2,k)])
    mesh(spar,verts,faces)


class Chicago:
    """T1 C. Barrel ribs frame the checkerboard street between lower gate rooms."""
    shifts=(.173,.164,.193)

    @staticmethod
    def boarding_doors(x,y,w,h):
        # Two metal leaves, recessed smoked lights and matching sidelights.
        # The narrow transom fits below the gate room's circular soffit.
        top=2.27
        box(steel,x,y,h+.15,.33,w+.19,.35)
        box(inset,x,y,(h+top)/2,.15,w,h-top)
        box(al,x,y,top,.24,w,.105)
        box(diffuser,x-.122,y,top-.035,.015,2.17,.019)
        box(al,x,y,.03,.53,w,.056)
        box(joint,x,y,top/2,.08,.038,top)
        for s in (-1,1):
            for offset in (w/2,1.105):
                box(al,x,y+s*offset,h/2,.22,.115,h)
            box(glass,x,y+s*(w/2+1.105)/2,top/2,.086,w/2-1.105,top)
            box(steel,x,y+s*(w/2+1.105)/2,.18,.122,w/2-1.105,.34)
            v=y+s*.526
            box(wall,x,v,1.14,.098,1.035,2.18)
            box(spar,x-.054,v,.204,.016,.998,.287)
            box(steel,x-.082,v,1.025,.09,.945,.139)
            box(trim,x-.137,v,1.025,.065,.731,.084)
            for side in (-1,1):
                box(steel,x+side*.063,v-s*.18,1.654,.038,.37,.804)
                box(glass,x+side*.085,v-s*.18,1.654,.012,.304,.736)

    @staticmethod
    def ceiling():
        def arc(i):
            t=(i-10)*pi/24
            return 6.25*sin(t),3.06+4.99*cos(t)
        for i in range(20):
            x,z=arc(i)
            u,h=arc(i+1)
            face(diffuser if 8<=i<12 else coffer,(x,-10,z+.62),(u,-10,h+.62),
                 (u,110,h+.62),(x,110,z+.62))
            box(steel,x,50,z+.52,.073,120,.12)
            for y in range(-13,110,6):
                perforated((x,y,z),(u,y,h))
                for v in (y+2,y+4):
                    member(al,(x,v,z+.5),(u,v,h+.5),.074,.09)
        for side in (-1,1):
            x=side*6.04
            box(al,x,50,4.19,.5,120,.42)
            box(facet,x*1.76,50,3.99,9.25,120,.27)
            for y in range(-13,110,6):
                for k in (-1,1):
                    column(al,x+side*k*.25,y,0,4.45,.094)
                    column(steel,x+side*k*.25,y,.013,.116,.122)
                box(spar,x,y,2.25,.37,.24,4.5)
                box(steel,x*1.72,y,3.73,8.73,.33,.29)
                # Air ducts and separate strip fixtures.
                for offset in (0,3):
                    t=side*(3.84 if offset else 4.25)
                    height=5.58 if offset else 5.26
                    column(steel,t,y+offset,height,.96,.023)
                    box(al,t,y+offset,height,.16,2.45,.122)
                    box(lamp,t,y+offset,height-.067,.12,2.33,.023)
                box(spar,side*4.99,y+3,5.07,.35,6,.35)
                box(steel,side*4.99,y,5.07,.373,.135,.373)
                for v in (y+1.5,y+4.5):
                    box(diffuser,side*10.25,v,3.84,5.57,.118,.042)
            for y in range(-10,109,2):
                if side==1 and y==14:continue
                box(al,side*14.57,y,1.97,.23,.093,3.94)
            for z in (.48,3.23):
                for a,b in ((-10,12.2),(15.8,110)):
                    box(steel,side*14.57,(a+b)/2,z,.158,b-a,.084)
        # The circular lighting field at C1–3 breaks the grid of the
        # side rooms. Its rays terminate at the outer ring.
        for r,z,m in ((4.48,3.585,steel),(4.29,3.565,coffer),(1.02,3.502,inset)):
            column(m,10.55,14,z,.13,r,72)
        for i in range(24):
            a=i*pi/12
            member(diffuser,(10.55+1.1*cos(a),14+1.1*sin(a),3.542),
                   (10.55+4.13*cos(a),14+4.13*sin(a),3.542),.143,.041)
        for y in range(8,106,18):
            for s in (-1,1):
                for x in (1.9,2.78):
                    column(steel,s*x,y,5.63,2.24,.012)
                box(wall,2.34*s,y,5.36,.99,.059,1.81)
                box(al,2.34*s,y,4.46,1.01,.07,.039)
            if y%36==8:
                box(steel,0,y,3.9,3.35,.135,.62)
                for x in (-1.49,1.49):column(steel,x,y,4.2,3.67,.02)

    @staticmethod
    def interiors():
        box(tile,0,50,-.061,29.5,120,.122)
        for y in range(-10,110):
            for x in range(-6,7):
                face(basalt if (x+y)%2 else pale,(x,y-.999,.008),
                     (x+.999,y,.008),(x,y+.999,.008),(x-.999,y,.008))
        for s in (-1,1):
            box(border,6.06*s,50,.013,.272,120,.018)
            for y in range(-1,106,12):
                if (s==1 and y in (11,23,35)) or (s==-1 and y%24==23):continue
                shop(s*8.04,y+2.99,3.47,5.26,3.57)
                for v in (y+7,y+8):bench(s*10.66,v,8,180 if v==y+7 else 0)
            for y in range(12,104,24):
                box(steel,s*5.46,y,3.33,1.43,.104,.54)
                box(al,s*5.46,y,3.89,.053,.056,.62)
        for y in (6,9,20,23,27,32,35):
            bench(10.15,y,10,180)
            bench(10.15,y+.84,10)
        # Glazed turn at the end of the straight spine.
        shop(-2,93,10.8,7.5,3.75)
        for i in range(-7,8):box(spar,i,100,3.82,.122,.15,7.64)
        for z in range(1,9):box(al,0,100,z,14,.15,.094)
        jetway(14,3.42,2.92,14.57,portal=Chicago.boarding_doors,through=True)
        box(inset,14.57,14,3.59,.35,3.62,.633)
        desk(11.47,17.11,2.87,skin=steel)
        reader(11,12.99)
        for y in (12.45,14.11,15.24):belt((10.64,y),(7,y))
        return [(0,2,1.58,0,32),(4.48,14.05,1.54,-90,39),
                (11.3,29.08,1.55,-90,36)],'city'


class Dallas:
    """Terminal D south extension. Lofty silver grid, inset glazed bays and gantries."""
    shifts=(.171,.165,.19)

    @staticmethod
    def ceiling():
        box(joint,0,38,9.14,33,110,.21)
        for i in range(-10,10):
            for j in range(-4,22):
                x,y=(i+.5)*1.5,(j+.5)*4
                box(trim if i%3 else spar,x,y,8.971,1.483,3.973,.129)
                if i%2==0:
                    for x1 in (x-.122,x+.122):column(diffuser,x1,y,8.88,.035,.049)
        for y in range(-6,86,24):
            # A deep transverse portal stops short of the ceiling, with
            # clerestory glazing and cable-hung fins on the upper level.
            for x in (-7.43,7.43):
                for v in (-.315,.315):
                    column(steel,x,y+v,5.5,3.56,.019)
            box(al,0,y,4.96,29.83,.72,1.16)
            for x in (-13.97,13.97):
                box(wall,x,y+2.34,2.23,.68,.73,4.46)
                box(trim,x,y+2.34,.125,.7,.75,.25)
            box(steel,0,y,4.43,29.89,.76,.15)
            box(lamp,0,y,4.341,18.75,.1,.048)
            for x in (-9,-3,3,9):
                box(spar,x,y,6.99,.135,.28,4.09)
            for s in (-1,1):
                box(steel,9.15*s,y,4.95,4.76,.84,.98)
                box(glass,9.15*s,y-.43,4.95,4.6,.034,.865)
                box(steel,14.57*s,y,6.26,.85,5.22,5.54)
                for k in (-1,1):box(steel,14.57*s,y+2.24*k,1.76,.85,.74,3.52)
                for k in (-1,1):
                    box(al,14*s,y+2.53*k,4.47,.41,.094,8.94)
        for s in (-1,1):
            for y in range(-6,86,2):
                if (y-18)%24 in (0,2,22):continue
                box(trim,s*14.56,y,4.47,.235,.091,8.94)
            for y in range(-6,86,24):
                for z in (.32,3.05,5.86,8.2):
                    box(al,14.56*s,y+12,z,.21,18.84,.094)
                # Recessed central light box between high window bays.
                box(steel,14.37*s,y+12,5.635,.195,4.29,5.509)
                for i in (-1,0,1):
                    box(facet,14.24*s,y+12,5.635+i*1.786,.06,4,1.73)
                for offset in (4,8,16,20):
                    column(al,14.05*s,y+offset,0,8.95,.106)

    @staticmethod
    def interiors():
        box(joint,0,37,-.072,30,102,.14)
        for i in range(-10,10):
            for j in range(-8,57):
                box(pale if -3<i<2 else stone,(i+.5)*1.5,(j+.5)*1.5,-.023,1.495,1.495,.046)
        jetway(18,3.64,3.12,13.98)
        box(steel,13.89,18,3.916,.3,3.9,1.093)
        desk(10.28,21.81,3.24,skin=al)
        reader(10.86,16.73)
        for y in (16.2,18.12,19.89):
            belt((10.4,y),(7.4,y),(4.65,y))
        for s in (-1,1):
            for y in (6,30,54,78):
                for v in (y-6,y-3,y+3,y+6):
                    bench(9.36*s,v,10,180,wall)
                    bench(9.36*s,v+.86,10)
                # Loose club seating, low side tables, individual backs.
                for i in range(5):
                    x=s*(5.49+1.21*i)
                    box(steel,x,y,.21,1,.82,.31)
                    box(wall,x,y,.452,1,.84,.18)
                    box(facet,x,y-.39,.719,1,.17,.6)
                    for k in (-1,1):box(al,x+.46*k,y,.56,.085,.84,.42)
                    box(al,x,y+1.24,.455,.71,.55,.055)
                    box(steel,x,y+1.24,.234,.095,.44,.44)
                box(steel,s*4.27,y,.54,.77,1.53,1.08)
                box(al,s*4.27,y,1.097,.81,1.58,.06)
        for y in (18,42,66):shop(-11,y,6.14,7.8,4.26)
        shop(9,66,7,6,4.33)
        for x in range(-14,15,2):
            box(al,x,83,4.55,.12,.25,9.1)
        for z in (2.97,5.93,8.87):box(al,0,83,z,30,.22,.131)
        shop(3,78,8,5.6,3.86)
        for j in (-1,1):
            box(steel,j*3.02,23,.81,.64,.44,1.62)
            box(al,j*3.02,23,1.67,.69,.47,.1)
        return [(7.91,12.99,1.56,0,30),(2.81,23.81,1.59,-90,32),
                (12.05,33.03,1.61,-90,36)],'flat'



class Atlanta:
    """B. A low tiled spine with gate rooms alternating with retail frontage."""
    shifts=(.162,.143,.188)

    @staticmethod
    def ceiling():
        # Narrow central aisle of square lay-in panels with transverse lights.
        box(inset,0,41,3.789,28,108,.16)
        for i in range(-6,6):
            for j in range(-14,135):
                x,y=.69*(i+.5),.69*(j+.5)
                m=coffer
                if j%5==1 and i in (-4,-3,2,3):m=lamp
                elif j%8==5 and i in (-5,4):m=steel
                box(m,x,y,3.662,.676,.678,.083)
        for s in (-1,1):
            box(al,4.15*s,41,3.486,.32,107,.43)
            box(diffuser,4.334*s,41,3.514,.038,107,.052)
            for y in range(-9,91,4):
                box(facet,s*9.14,y,3.58,9.73,3.98,.16)
                for j in range(3):
                    box(al,s*(5.6+3.2*j),y,3.49,.53,3.88,.035)
                    for k in (-1,0,1):
                        column(diffuser,s*(5.6+3.2*j),y+1.17*k,3.453,.028,.08,12)
            for y in range(-8,89,8):
                column(wall,4.61*s,y,0,3.5,.31)
                column(steel,4.61*s,y,.003,.18,.33)
                # Short, projecting gate flags with a horizontal trim.
                box(steel,s*3.52,y,2.99,1.08,.167,.62)
                box(al,s*3.52,y,3.47,.19,.065,.37)
                box(al,s*3.52,y,3.28,1.11,.18,.051)
            # Ribbon glazing with solid corner returns, inset below a spandrel.
            for a,b in ((-12,14.3),(17.7,94)) if s>0 else ((-12,94),):
                for z,h,m in ((.275,.55,wall),(.573,.045,al),(2.96,.093,al),(3.29,.59,inset)):
                    box(m,13.55*s,(a+b)/2,z,.35,b-a,h)
                for j in range(round((b-a)/1.68)+1):
                    v=a+j*(b-a)/round((b-a)/1.68)
                    box(steel,13.52*s,v,1.77,.174,.095,2.38)
        for x in (-3.94,3.94):
            box(al,x,40,3.58,.14,101,.097)
            for y in range(-9,91,2):
                column(lamp,x,y,3.498,.044,.048,12)
        # Head clearance stays the same through each wayfinding portal.
        for y in (12,38,64):
            for x in (-1.9,1.9):
                column(steel,x,y,3.29,.35,.024)
            box(steel,0,y,2.973,4.69,.155,.738)
            box(al,0,y-.084,3.179,4.69,.034,.035)
            for x in (-1.88,0,1.88):
                box(al,x,y-.084,2.887,.024,.034,.561)
        # The angled bank of flight monitors belongs to the architecture.
        for y in (8.9,40.6,71.6):
            for i in range(7):
                v=y+.542*i
                member(steel,(4.55,v,2.39),(4.34,v,3.288),.531,.117)
                member(glass,(4.49,v,2.415),(4.29,v,3.247),.484,.054)
                box(al,4.41,v,3.34,.09,.08,.4)

    @staticmethod
    def interiors():
        box(carpet,0,41,-.058,27.2,108,.116)
        for i in range(-6,6):
            for j in range(-12,127):
                x,y=.72*(i+.5),.72*(j+.5)
                box(stone if abs(i+.5)<5 else tile,x,y,-.014,.714,.714,.048)
        for y in range(6,90,8):
            for x in (-2.88,0,2.88):
                face(basalt,(x-1.43,y,.012),(x,y-1.43,.012),(x+1.43,y,.012),(x,y+1.43,.012))
                face(tile,(x-.68,y,.014),(x,y-.68,.014),(x+.68,y,.014),(x,y+.68,.014))
        for y in (8,32,56,80):
            shop(-7.56,y+1.92,5.52,10.8,3.34)
            shop(7.12,y+19.33,5.41,4.31,3.36)
            for s in (-1,1):
                v=y+(11 if s<0 else -5)
                for k in (0,3.06,6.12):
                    bench(s*9.07,v+k,10,180)
                    bench(s*9.07,v+k+.851,10)
        shop(2.41,83,10,6,3.46)
        jetway(16,3.33,2.75,13.55)
        box(wall,13.5,16,3.227,.42,3.52,.54)
        desk(10.9,19.67,3.33,skin=coffer)
        box(al,12.5,19.82,1.76,.37,3.85,3.52)
        for y in (14.23,15.68,17.51):
            belt((10.7,y),(8.14,y),(5.5,y))
        reader(11.03,15.28)
        # A separate holdroom at the B pier windows.
        bench(9.35,23,7,90)
        bench(10.19,23,7,-90)
        for y in (22,24):box(steel,8.11,y,.38,.5,.62,.76)
        return [(2.14,1.25,1.58,0,32),(5.12,16.92,1.55,-90,39),
                (10.22,28.63,1.46,-90,27)],'city'


class Seattle:
    """N satellite. High sinuous ribbon, glazed clerestories and rounded mezzanine."""
    shifts=(.191,.165,.194)

    @staticmethod
    def ceiling():
        # The roof runs as a continuous wave along the main spine.
        def z(y):return 10.25+1.75*cos((y-7)*pi/17)
        for y in range(-11,92):
            h=z(y)
            k=z(y+1)
            for s in (-1,1):
                a,b=.24*s,6.09*s
                face(coffer,(a,y,h),(b,y,h),(b,y+1,k),(a,y+1,k))
                for i in range(32):
                    x=(.32+i*.184)*s
                    member(al,(x,y,h-.065),(x,y+1,k-.065),.116,.072)
                if y%3==1:
                    for x in (s*1.46,s*4.76):column(lamp,x,y,h-.148,.051,.052)
                face(diffuser,(b,y,h),(b,y,6),(b,y+1,6),(b,y+1,k))
                box(spar,b,y,6+(h-6)/2,.13,.085,h-6)
            face(joint,(-.24,y,h),(.24,y,h),(.24,y+1,k),(-.24,y+1,k))
        for s in (-1,1):
            box(spar,6.15*s,40,5.54,.47,102,1.22)
            for y in range(-8,90,8):
                column(facet,s*5.84,y,.005,z(y),.376,32)
                column(al,s*5.84,y,.02,.44,.384)
                box(al,10.45*s,y,5.28,8.54,.21,.46)
            for y in range(-10,91,2):
                box(facet,10.54*s,y,5.63,8.51,1.97,.13)
                for j in range(6):
                    box(al,10.54*s,y+j*.318-.809,5.54,8.5,.054,.085)
                if s==1 and y==20:continue
                box(al,14.55*s,y,2.756,.158,.072,5.51)
            for a,b in ((-11,18.21),(21.79,91)):
                for h in (.21,2.46,4.82):
                    box(spar,14.54*s,(a+b)/2,h,.13,b-a,.086)
            box(diffuser,6.41*s,40,4.853,.08,102,.078)
        for y in range(-8,91,16):
            box(spar,0,y,6.25,12.24,.41,.44)
        # A curved soffit sweeps out over the seating at the marketplace.
        for j in range(30):
            y=j*.5+10
            reach=4.53-1.52*cos(j*pi/15)
            box(spar,-8.7+reach/2,y,4.21,reach,.504,.53)
            box(lamp,-8.7+reach-.12,y,3.94,.07,.509,.027)
        # Split-level lounge with a bullnose balcony.
        box(coffer,-10.13,35,4.38,9,92,.7)
        for y in (5,37,69):
            column(spar,-6.19,y,4.01,.74,1.95,40)
            column(glass,-6.19,y,4.75,.94,1.91,40)
            column(al,-6.19,y,5.69,.074,1.93,40)

    @staticmethod
    def interiors():
        box(carpet,0,40,-.066,29.43,104,.13)
        # Inlaid curves through the central court.
        for y in range(-10,90):
            def edge(v):return .95*sin(v*pi/12)
            for left,right,mat in ((-5,-1.6,pale),(-1.6,.96,tile),(.96,5,stone)):
                face(mat,(left+edge(y),y,0),(right+edge(y),y,0),
                     (right+edge(y+1),y+1,0),(left+edge(y+1),y+1,0))
        for y in range(0,85,16):
            shop(-8.85,y+3,5.65,9.27,3.89)
            if y not in (16,32):bar(12.69,y+3,5)
        for y in (4,9,28,33,46,51,60,65):
            bench(9.15,y,8,180,wall)
            bench(9.15,y+.85,8,0,wall)
        # Sculptural branching reading lights at the gate lounge edge.
        for y in (12,26,50,63):
            column(trim,6.75,y,0,3.72,.061)
            for d in range(7):
                a=d*2.4
                x,v,h=6.75+.51*cos(a),y+.51*sin(a),2.66+d*.285
                member(trim,(6.75,y,h-.69),(x,v,h),.053,.052)
                column(al,x,v,h-.036,.112,.118)
                column(lamp,x,v,h-.042,.014,.11)
        jetway(20,3.56,3.04,14.53)
        box(al,14.41,20,3.69,.48,3.88,.73)
        desk(10.51,23.87,3.72,skin=facet)
        for y in (18.21,20,21.81):
            belt((11.6,y),(8.96,y),(6.27,y))
        reader(11.87,19.67)
        for y in (37,59):
            lounge(-2.65,y,1.41)
        # Short transverse sign blades over the seating area.
        for y in (14,25,45,61):
            box(steel,5.15,y,3.15,2.07,.16,.76)
            box(al,5.15,y,3.56,2.18,.18,.09)
            box(al,5.79,y,4.27,.085,.085,1.41)
            box(al,5.79,y,4.97,.91,.13,.11)
        # Glass lift tower at the marketplace, behind the open seating.
        box(glass,.43,39,5.22,2.91,3.09,10.43)
        for x in (-1.01,1.87):
            for v in (37.46,40.54):box(al,x,v,5.24,.113,.113,10.48)
        for z in range(1,11):box(al,.43,39,z,3.08,3.21,.097)
        shop(4,83,8,6,4.72)
        return [(1.16,7.77,1.61,0,29),(2.06,22.43,1.58,-90,32),
                (9.66,37.18,1.63,-90,33)],'peaks'


studies={'ORD1C':Chicago,'DFWD':Dallas,'ATLB':Atlanta,'SEAN':Seattle}
