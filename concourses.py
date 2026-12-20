"""Parametric gate concourses in metres. Run inside model.py in Blender.
These interpret architectural features, not measured building plans.
"""
from math import pi, sin, cos, sqrt
from __main__ import (box, member, column, face, mesh, triangle, V, steel, spar, wall,
                      al, glass, joint, strip, facet, coffer, diffuser, outside, border)
SIDES=(-1,1)


def polyline(mat,points,w,d):
    pts=list(points)
    for a,b in zip(pts,pts[1:]):
        member(mat,a,b,w,d)


def canopy(z,columns=20,rows=42,glazing=None,ribs=0,panels=True):
    """Panelize a continuous soffit; keep wire reveals independent from the curve."""
    for i in range(columns):
        x=-14.4+28.8*i/columns
        u=x+28.8/columns
        for j in range(rows):
            y=-12+j*84/rows
            v=y+84/rows
            a,b,c,d=[(X,Y,z(X,Y)) for X,Y in ((x,y),(u,y),(u,v),(x,v))]
            mat=glazing(i,j) if glazing else coffer
            face(mat,a,b,c,d)
            if panels:
                member(joint,a,b,.024,.024)
                member(joint,a,d,.025,.025)
            if ribs and j%ribs==0:
                member(al,a,b,.14,.31)


def rail(z,x,w=.09,mat=diffuser,lower=.11):
    for y in range(-12,72,2):
        member(mat,(x,y,z(x,y)-lower),(x,y+2,z(x,y+2)-lower),w,.055)


def ring(mat,x,y,z,rx,ry,w,d,n=32):
    polyline(mat,((x+rx*cos(t*pi*2/n),y+ry*sin(t*pi*2/n),z) for t in range(n+1)),w,d)


def facade(z,pitch=2,slope=0,bracing='',n=4):
    """Curtain wall in the gate passage, with continuous sloping glass fins."""
    for s in SIDES:
        def pt(y,t):
            h=z(14*s,y)
            return (s*(14.13+slope*t*h),y,.31+(h-.31)*t)
        box(steel,s*14.11,30,.16,.37,84,.32)
        box(spar,s*14.11,30,.327,.43,84,.043)
        for i in range(round(84/pitch)):
            y=-12+i*pitch
            v=y+pitch
            a,b=pt(y,0),pt(y,1)
            member(steel,a,b,.084,.16)
            member(al,(a[0]-.09*s,y,a[2]),(b[0]-.09*s,y,b[2]),.042,.037)
            for j in range(1,n+1):
                member(steel,pt(y,j/n),pt(v,j/n),.125,.058)
            if slope:
                face(wall,b,pt(v,1),(s*14.03,v,z(14*s,v)),(s*14.03,y,b[2]))
            if bracing=='cross':
                for j in range(2):
                    member(al,pt(y,j/2),pt(v,(j+1)/2),.033,.032)
                    member(al,pt(v,j/2),pt(y,(j+1)/2),.033,.032)
            elif bracing=='diagonal':
                for j in range(2):
                    member(spar,pt(y if (i+j)%2 else v,j/2),pt(v if (i+j)%2 else y,(j+1)/2),.095,.097)
            elif bracing=='fin':
                member(spar,(a[0]-.24*s,y,.25),(b[0]-.24*s,y,b[2]),.098,.17)
                for j in range(n):
                    t=pt(y,j/n)
                    member(al,t,(t[0]-.32*s,y,t[2]),.042,.057)
            if i%4==0 and bracing=='bow':
                for sign in SIDES:
                    member(al,pt(y,.48),pt(y+pitch*sign,1),.067,.073)
                member(al,pt(y,0),pt(y,.48),.15,.15)
    box(outside,0,70,5.9,29,.38,12)
    for x in range(-14,15,2):box(steel,x,69.7,5.8,.13,.18,11.6)
    for h in range(2,12,2):box(steel,0,69.7,h,28,.18,.09)


def piers(z,form='round',x=11.8,pitch=12,r=.33,head=2.45):
    for s in SIDES:
        u=x*s
        for y in range(0,69,pitch):
            h=z(u,y)
            bottom=h-head if form in ('fork','tree','fan','inclined') else h
            if form=='square':
                box(wall,u,y,h/2,.8,.77,h)
                for k in SIDES:box(al,u-.4*s,y+k*.33,h/2,.04,.045,h)
            elif form=='inclined':
                for k in SIDES:
                    member(spar,(u,y,.18),(u-1.77*s,y+2.83*k,z(u-1.77*s,y+2.83*k)),.39,.46)
            else:
                column(wall,u,y,0,bottom,r,36)
                for base in (.15,bottom-.12):column(al,u,y,base,.048,r+.012)
                if form in ('fork','tree','fan'):
                    column(steel,u,y,bottom-.053,.19,r*1.09)
                    for k in SIDES:
                        for dx in ((-2.15,1.55) if form=='tree' else (-2.3,) if form=='fan' else (0,)):
                            dst=u+s*dx
                            v=y+2.7*k
                            end=(dst,v,z(dst,v)-.023)
                            member(al,(u,y,bottom),end,.208,.25)
                            column(steel,dst,v,end[2]-.1,.145,.21,16)
            column(steel,u,y,.017,.12,r+.06)


def build(code):
    if code=='PEK3':
        # Slatted wing roof. Opposed triangular lanterns project above the ribs.
        def z(x,y):return 8.8-.016*x*x+.42*sin(pi*y/21)
        canopy(z,24,42,lambda i,j:joint,panels=False)
        for i in range(-70,71):rail(z,i*.2,.132,al if i%6 else spar,.09)
        for x in (-8,-3,3,8):
            for y in range(0,67,9):
                a=(x-1.32,y,z(x-1.32,y)-.24)
                b=(x+1.32,y,z(x+1.32,y)-.24)
                c=(x,y+5.4,z(x,y+5.4)-.24)
                face(diffuser,a,b,c)
                polyline(spar,(a,b,c,a),.14,.15)
                member(al,((a[0]+b[0])/2,y,a[2]),c,.075,.074)
        facade(z,2.4,0,'',3)
        for y in (0,24,36,48):
            for sign in SIDES:member(al,(13.51,y,3.18+sign*3.03),(13.51,y+10,3.18-sign*3.03),.153,.17)
        piers(z,'round',13.21,12,.31)
    elif code=='PVG1':
        # The hanging white compression members stop short of the floor.
        def z(x,y):return 8.34-.012*x*x
        canopy(z,24,42,lambda i,j:facet if i%2 else coffer)
        for i in range(-56,57):rail(z,.25*i,.038,steel,.02)
        for y in range(-8,70,4):
            for i in range(-4,5):
                x=i*2.92
                h=z(x,y)
                box(joint,x,y,h-.08,.76,.66,.098)
                box(diffuser,x,y,h-.14,.52,.46,.025)
                length=1.12+1.14*cos(x*.145)**2
                column(spar,x,y,h-length,length-.11,.094,16)
                column(al,x,y,h-length-.06,.09,.115,12)
                if i<4:member(steel,(x,y,h-length),(x+2.92,y,z(x+2.92,y)-1.12-1.14*cos((x+2.92)*.145)**2),.081,.085)
        facade(z,1.5,.32,'fin',5)
        piers(z,'round',12.9,12,.44)
        for s in SIDES:
            for y in range(0,70,12):
                member(steel,(s*12.9,y,3.95),(s*9,y+4,5.5),.21,.2)
                member(steel,(s*12.9,y,3.95),(s*9,y-4,5.5),.21,.2)
    elif code=='TFU':
        def z(x,y):return 8.7-.016*x*x+.45*cos(y*.34)*cos(x*.13)
        canopy(z,28,42,lambda i,j:diffuser if 12<=i<16 else coffer)
        for s in SIDES:
            rail(z,s*2.11,.15,al)
            rail(z,s*10.29,.065,strip)
            for y in range(0,69,4):
                for x in (4.5,8,12):
                    column(diffuser,x*s,y,z(x*s,y)-.052,.08,.087,16)
        facade(z,2.4,0,'fin',3)
        piers(z,'fan',12.7,12,.39)
    elif code=='YNJ':
        # Gate 7. Joint lines run across the holdroom, alongside the light boxes.
        def z(x,y):return 3.68
        box(facet,0,30,3.76,28.8,84,.16)
        for i in range(-40,240):
            box(joint,0,i*.30,3.673,28.8,.012,.017)
        for x in range(-12,13,6):
            box(joint,x,30,3.667,.015,84,.016)
            for y in range(9,54,3):
                box(steel,x+2,y+.15,3.66,1.33,.29,.037)
                box(diffuser,x+2,y+.15,3.642,1.23,.24,.021)
                for v in range(-4,5):box(al,x+2+v*.134,y+.15,3.63,.012,.24,.011)
                column(steel,x+.91,y-.43,3.59,.08,.058,12)
                if y%2:
                    for j in range(12):box(al,x+3.5+j*.04,y+.12,3.618,.016,.57,.08)
        facade(z,1.37,0,'',2)
        piers(z,'square',11.77,12)
    elif code=='PEK2':
        # International hold area with barrel-vaulted bays over the upper gates.
        def arc(i,y):
            a=pi*i/64
            return (12.31*cos(a),y,3.83+4.82*sin(a))
        for i in range(64):
            face(coffer,arc(i,-12),arc(i,72),arc(i+1,72),arc(i+1,-12))
            member(al,arc(i,-12),arc(i,72),.051,.12)
        for y in range(-12,72,2):
            for i in range(64):
                member(spar if y%8==0 else al,arc(i,y),arc(i+1,y),.37 if y%8==0 else .064,.46 if y%8==0 else .09)
        for s in SIDES:
            box(wall,s*12.34,30,3.32,.33,84,1.1)
            for y in range(0,68,4):
                box(diffuser,s*12.13,y,3.42,.19,.38,.12)
                if y%8:continue
                for k in SIDES:
                    member(al,(s*12.13,y,3.85),(s*12.13,y+k*3.81,0),.19,.19)
                box(spar,s*12.12,y,3.82,.35,.64,.48)
        facade(lambda x,y:3.85,1.5,0,'',2)
        # Low suspended ceiling, round vents and downlights at bus gate 08.
        box(facet,4.5,18,3.85,10.5,26,1.18)
        for y in range(5,32):
            box(joint,4.5,y,3.25,10.5,.015,.02)
            for x in range(10):
                if y==5:box(joint,x,18,3.25,.014,26,.018)
                if x%2==0 and y%2==0:
                    column(diffuser,x+.5,y+.5,3.205,.055,.124,18)
                if x%4==1 and y%5==0:
                    ring(al,x+.55,y+.55,3.18,.28,.28,.043,.079,24)
        for y in (9,17,25):column(al,6.72,y,0,3.26,.472,40)
    elif code[:3] in ('MAD','BCN','CDG','LHR','FCO'):
        europe(code)
    elif code[:3] in ('HND','NRT','ICN','TPE'):
        japan_korea(code)
    elif code[:3] in ('DEN','JFK','PHX','LAX'):
        america(code)
    else:
        south(code)


def traverse(z,y,drop,w,d,mat=al):
    polyline(mat,((x,y,z(x,y)-drop) for x in range(-14,15)),w,d)


def truss(z,y,deep=.96):
    traverse(z,y,.08,.24,.18)
    traverse(z,y,deep,.15,.17)
    for i in range(-14,14):
        member(spar,(i,y,z(i,y)-(.08 if i%2 else deep)),
               (i+1,y,z(i+1,y)-(deep if i%2 else .08)),.069,.073)


def oculus(x,y,h,r):
    ring(al,x,y,h-.21,r,r,.155,.36)
    ring(spar,x,y,h-.37,r-.09,r-.09,.13,.028)
    column(diffuser,x,y,h-.165,.021,r-.08,36)
    for t in range(8):
        a=t*pi/4
        member(al,(x,y,h-.19),(x+r*cos(a),y+r*sin(a),h-.19),.043,.037)


def europe(code):
    if code=='MAD4S':
        # Undulating bamboo-lined roof on inclined bifurcated legs.
        def z(x,y):return 8.61+1.29*cos(x*pi/6)
        canopy(z,48,28,lambda i,j:facet,panels=False)
        for i in range(-82,83):
            x=i*.174
            box(al,x,30,z(x,0)-.047,.116,84,.12)
        for y in range(0,72,12):
            traverse(z,y,.32,.27,.49)
            for s in SIDES:
                x=6*s
                column(steel,x,y,0,.22,.49)
                column(spar,x,y,.22,2.52,.285)
                for k in SIDES:
                    end=x+3.42*k
                    member(al,(x,y,2.54),(end,y,z(end,y)-.46),.352,.37)
            for x in (-12,0,12):
                oculus(x,y+6,z(x,y)-.42,1.58 if x==0 else 1.25)
        facade(z,2.4,0,'fin',4)
    elif code=='BCN1':
        def z(x,y):return 7.05+.55*cos(x*.22)
        canopy(z,32,42,lambda i,j:diffuser if i in (4,27) else coffer)
        for y in range(0,70,6):
            traverse(z,y,.14,.21,.29)
            for s in SIDES:
                for i in range(4):
                    box(diffuser,(i+.5)*3.55*s,y-.18,z((i+.5)*3.55,y)-.22,2.65,.11,.043)
        for s in SIDES:rail(z,5.45*s,.058,strip)
        piers(z,'round',10.75,12,.225)
        facade(z,1.75,0,'fin',2)
    elif code=='CDG2F':
        # 2F glass departure finger. The curved ribs continue down the window line.
        def z(x,y):return 2.83+7.12*sqrt(max(0,1-(x/14.44)**2))
        canopy(z,48,42,lambda i,j:outside if i%8 else diffuser,panels=False)
        for y in range(-12,72,2):
            traverse(z,y,.02,.074,.10,steel)
            if y%6==0:
                traverse(z,y,.28,.17,.22,spar)
                traverse(z,y,.74,.11,.16,al)
                for i in range(-14,14):
                    member(al,(i,y,z(i,y)-.28),(i+1,y,z(i+1,y)-.74),.046,.046)
        for i in range(-14,15):
            rail(z,i,.064,steel,.062)
            if i%3==0:
                for y in range(-12,72,2):
                    member(al,(i,y,z(i,y)-.06),(i+1,y+2,z(i+1,y)-.06),.038,.045)
        facade(z,2,-.13,'cross',2)
        piers(z,'inclined',13.44,12,.19)
    elif code=='CDG2E':
        # Satellite S3 / L gates, distinct from the tube of the K pier.
        def z(x,y):return 7.6-.008*x*x
        canopy(z,36,42,lambda i,j:diffuser if i in (6,29) else facet)
        for y in range(-12,72,6):
            traverse(z,y,.20,.34,.4)
            for k in range(-3,4):box(diffuser,k*4,y-.04,z(k*4,y)-.41,2.82,.1,.032)
        for i in range(-46,47):rail(z,.3*i,.084,al,.075)
        for s in SIDES:rail(z,4*s,.27,diffuser,.49)
        piers(z,'square',10.5,15)
        facade(z,2.4,0,'fin',3)
    elif code=='LHR5':
        def z(x,y):return 10.4-.019*x*x
        canopy(z,32,42,lambda i,j:diffuser if i in (6,7,24,25) else coffer)
        for y in range(-12,72,6):truss(z,y,1.1)
        for s in SIDES:
            for i in (2,6,10):rail(z,s*i,.11,spar,.34)
            for y in range(0,70,12):
                u=s*11.3
                member(wall,(u,y,.01),(s*12.38,y,5.4),.55,.68)
                for k in SIDES:
                    member(al,(s*12.38,y,5.36),(s*9.64,y+k*6,z(9.64,y)-1.01),.31,.32)
                    member(steel,(u,y,1.45),(s*13.93,y+k*2,5.2),.11,.13)
                column(spar,s*12.38,y,5.1,.48,.45)
        facade(z,2,0,'fin',4)
    elif code=='LHR2':
        def z(x,y):return 8.28+1.12*cos((x+1)*pi/5.1)
        canopy(z,48,28,lambda i,j:diffuser if i in (6,7,22,23,39,40) else coffer)
        for y in range(-12,72,6):
            traverse(z,y,.18,.28,.38)
            traverse(z,y,.41,.32,.05,spar)
        for i in range(-28,29):rail(z,i*.5,.071,al,.09)
        facade(z,2,0,'bow',4)
        piers(z,'tree',10,12,.29,3.12)
    elif code=='LHR3':
        def z(x,y):return 5.25-.31*max(0,cos(x*.67))
        canopy(z,24,42,lambda i,j:diffuser if i%5==1 and j%4==1 else facet)
        for s in SIDES:
            for i in (2,7,12):
                rail(z,s*i,.55,steel,.14)
                rail(z,s*i,.104,strip,.18)
        for y in range(0,71,6):traverse(z,y,.09,.18,.21)
        facade(z,1.5,0,'',3)
        piers(z,'square',10,12,.29)
    elif code=='FCOE':
        def z(x,y):return 8.9-.011*x*x
        canopy(z,24,42,lambda i,j:outside if 9<=i<15 else coffer)
        for y in range(-12,72,4):
            truss(z,y,.79)
            for s in SIDES:
                member(spar,(0,y,z(0,y)),(s*3.6,y+4,z(3.6,y)),.097,.1)
        for x in (-7.21,-3.6,3.6,7.21):
            rail(z,x,.25,al,.34)
            rail(z,x,.113,diffuser,.894)
        facade(z,2.4,.105,'fin',4)
        piers(z,'fork',10.7,12,.32)
    else:
        raise ValueError(code)


def baffles(x,y,h,length,number,gap):
    for i in range(number):
        u=x+(i-(number-1)*.5)*gap
        box(al,u,y,h,.068,length,.23)


def floor_lane(x,w,mat=facet):
    box(mat,x,30,.016,w,84,.009)
    for s in SIDES:box(al,x+s*w*.5,30,.023,.043,84,.004)


def japan_korea(code):
    if code.startswith('HND'):
        # Low gate rooms beneath the pier roof. Keep the floor and fascias
        # separate from the JAL/ANA signs drawn in the editor.
        h={'HND1':5.54,'HND2':6.91,'HND3':5.08}[code]
        def z(x,y):return h-(.009*x*x if code=='HND2' else 0)
        if code=='HND3':
            canopy(z,18,56,lambda i,j:facet if i%6==0 else coffer)
            for y in range(-12,72,3):
                for i in range(-4,5):
                    column(steel,i*3.2,y,h-.071,.086,.18,20)
                    column(diffuser,i*3.2,y,h-.076,.019,.093,16)
                    if i%2 and y%2:ring(al,i*3.2+1.31,y,h-.073,.244,.244,.055,.13,16)
            for x in (-7.2,-2.34,2.34,7.2):
                rail(z,x,.57,wall,.18)
                rail(z,x,.081,strip,.215)
            for s in SIDES:
                for y in (15,54):
                    box(glass,10.93*s,y,2.49,.63,1.18,4.98)
                    for k in SIDES:box(al,10.93*s,y+.59*k,2.49,.71,.083,4.98)
            facade(z,2.4,0,'',3)
        elif code=='HND2':
            canopy(z,24,42,lambda i,j:diffuser if i in (4,19) else coffer)
            for y in range(-12,72,4):
                traverse(z,y,.19,.28,.35)
                for x in (-9,-3,3,9):box(diffuser,x,y,z(x,y)-.38,4.15,.13,.035)
            piers(z,'round',11.9,12,.324)
            facade(z,1.75,.13,'fin',3)
            for s in SIDES:
                for k in range(6):rail(z,s*(2.24+k*.19),.082,al,.1)
                box(steel,s*11.84,30,3.29,.62,9.48,.91)
                box(diffuser,s*11.5,30,2.879,.14,9.21,.041)
        else:
            canopy(z,24,56,lambda i,j:diffuser if i%4==0 and j%2==0 else facet)
            facade(z,2,0,'bow',3)
            piers(z,'square',11.6,12)
            for y in range(0,70,6):
                for x in (-6.4,0,6.4):oculus(x,y,5.36,1.32 if x==0 else .66)
            for s in SIDES:rail(z,s*9.42,.18,diffuser)
        for s in SIDES:floor_lane(s*7.94,4.92,steel)
    elif code=='NRT3':
        # Exposed services and the running track painted into the floor.
        def z(x,y):return 6.4
        canopy(z,24,14,lambda i,j:steel)
        for y in range(-12,72,6):truss(z,y,1.04)
        for side in SIDES:
            for i in range(5):
                x=(4.5+i*.514)*side
                box(al if i%2 else wall,x,30,5.11,.45,84,.41 if i%2 else .64)
                for y in range(0,72,4):box(steel,x,y,5.11,.49,.09,.69)
            for i in (1.9,8.7,12.15):
                for y in range(0,72,4):
                    x=i*side
                    member(al,(x,y,4.68),(x,y,6.35),.047,.047)
                    box(steel,x,y,4.57,.24,3.27,.21)
                    box(strip,x,y,4.45,.18,3.19,.043)
        piers(z,'square',10.4,12)
        facade(z,1.5,0,'cross',3)
        floor_lane(0,4.56,wall)
        for k in (-1,0,1):box(diffuser,1.12*k,30,.024,.047,84,.006)
        for y in range(0,67,6):
            for sign in SIDES:
                for d in SIDES:
                    member(diffuser,(sign*.55,y+sign*.62,.025),(sign*.55+d*.22,y+sign*.33,.025),.06,.009)
    elif code=='NRT2':
        def z(x,y):return 6.72-.005*x*x
        canopy(z,24,42,lambda i,j:coffer if (i+j)%2 else facet)
        for x in (-11,-6,-1,1,6,11):
            rail(z,x,.48,steel,.17)
            for y in range(-12,72,3):box(diffuser,x,y,z(x,y)-.214,.24,2.31,.034)
        for y in range(-12,72,6):traverse(z,y,.24,.32,.46)
        facade(z,2.4,0,'bow',3)
        piers(z,'round',9.86,12,.44)
    elif code=='NRT1':
        def z(x,y):return 7.36-.012*x*x+.24*cos(y*pi/6)
        canopy(z,24,42,lambda i,j:diffuser if 10<=i<=13 else coffer)
        for y in range(-12,72,6):
            truss(z,y,.84)
            for i in SIDES:
                member(spar,(i*2.4,y,z(2.4,y)-.2),(0,y+3,z(0,y+3)-.13),.15,.15)
                member(spar,(i*2.4,y+6,z(2.4,y+6)-.2),(0,y+3,z(0,y+3)-.13),.15,.15)
        facade(z,2,.09,'diagonal',3)
        piers(z,'fork',11.6,12,.33,1.86)
    elif code=='ICN2':
        def z(x,y):return 8.64+.83*cos(x*.71)-.009*x*x
        canopy(z,36,42,lambda i,j:diffuser if 16<=i<20 else facet)
        for k in range(-56,57):
            if abs(k)>6:rail(z,k*.25,.111,al,.26+.19*cos(k*.55))
        for y in range(0,72,6):
            traverse(z,y,.38,.108,.25)
            if y in (12,36,54):continue
            for s in SIDES:
                for dx in (-2,2):
                    member(spar,(10.7*s,y,3.88),((10.7+dx)*s,y+3,z((10.7+dx)*s,y+3)),.205,.215)
                column(wall,s*10.7,y,0,4.15,.32,32)
        facade(z,1.75,0,'fin',4)
        for s in SIDES:floor_lane(s*4.29,.53,wall)
    elif code=='ICN1':
        def z(x,y):return 9.29-.02*x*x
        canopy(z,24,42,lambda i,j:outside if i in (4,5,18,19) else coffer)
        for y in range(-12,72,6):
            truss(z,y,1.25)
            for s in SIDES:
                member(spar,(s*13,y,1.2),(s*10,y,6.25),.196,.233)
        facade(z,2.4,.14,'cross',4)
        piers(z,'round',12.83,12,.47)
        for s in SIDES:rail(z,5.4*s,.19,diffuser,1.38)
    elif code=='TPE1':
        def z(x,y):return 6.21+.016*x*x
        canopy(z,36,42,lambda i,j:diffuser if i in (4,5,30,31) else coffer)
        for y in range(0,72,4):
            traverse(z,y,.22,.27,.39)
            for i in (-1,1):member(spar,(i*8,y,4.9),(i*13.9,y,8.84),.18,.23)
        for x in range(-7,8):
            for y in range(0,72,4):box(diffuser,x,y+2,z(x,y)-.32,.08,2.1,.061)
        facade(z,2,-.14,'fin',5)
        piers(z,'inclined',11.61,12,.42)
    else:
        raise ValueError(code)


def america(code):
    if code=='LAX':
        # TBIT's west-facing wave sections with a vertical clerestory at
        # each break. The gate holdroom and retail spine have different eaves.
        def z(x,y):return 7.28+1.22*cos(x*pi/14)
        for y in range(-12,72,12):
            for j in range(16):
                a,b=pi*j/32,pi*(j+1)/32
                def p(x,t):return (x,y+12*sin(t),z(x,y)+4*(1-cos(t)))
                for x in range(-14,14,2):
                    u,v,w,r=p(x,a),p(x+2,a),p(x+2,b),p(x,b)
                    face(coffer if j<15 else outside,u,v,w,r)
                    member(al,u,r,.117,.173)
                    if j%3==0:member(steel,u,v,.074,.089)
                    if j==15:
                        face(diffuser,r,w,(x+2,y+12,z(x+2,y)),(x,y+12,z(x,y)))
                        member(spar,r,(x,y+12,z(x,y)),.095,.13)
            traverse(z,y,.3,.79,.51)
        for x in (-10,-4,4,10):rail(z,x,.093,diffuser,.85)
        facade(z,2,.16,'fin',4)
        piers(z,'fan',12.9,12,.47,3.46)
    elif code=='DEN':
        def z(x,y):return 7.45+.084*x
        canopy(z,32,42,lambda i,j:outside if i>27 else facet)
        for y in range(-12,72,4):
            traverse(z,y,.148,.235,.34)
            for x in (-8,0,8):
                member(diffuser,(x-2.72,y,z(x-2.72,y)-.325),(x+2.72,y,z(x+2.72,y)-.325),.087,.022)
        for s in SIDES:
            box(wall,s*13.87,30,3.9,.34,84,.87)
            box(spar,s*13.84,30,3.41,.43,84,.072)
        for y in range(-12,72,6):
            baffles(0,y,5.59,5.79,26,.22)
            for s in SIDES:member(steel,(s*2.53,y,5.64),(s*2.53,y,7.91),.032,.032)
        facade(z,2.4,0,'',4)
        piers(z,'square',10.74,12)
    elif code=='PHX':
        def z(x,y):return 5.97
        canopy(z,24,42)
        for i in range(-3,4):
            x=i*4.11
            baffles(x,30,5.53,84,19,.164)
            for s in SIDES:rail(z,x+s*1.63,.061,diffuser,.49)
        for y in range(0,72,9):traverse(z,y,.32,.62,.61)
        facade(z,2,.072,'fin',3)
        piers(z,'fork',11.52,12,.29,1.97)
    elif code=='JFK1':
        def z(x,y):return 6.12-.006*x*x
        canopy(z,20,42,lambda i,j:facet if i%2 else coffer)
        for y in range(0,72,3):
            for x in range(-12,13,3):
                h=z(x,y)
                ring(steel,x,y,h-.134,.241,.241,.065,.134,12)
                column(diffuser,x,y,h-.154,.079,.174,20)
        for s in SIDES:rail(z,5.57*s,.42,steel,.3)
        piers(z,'round',10.81,12,.44)
        facade(z,2.4,0,'',3)
    else:
        raise ValueError(code)


def petal(x,y,h,angle,r,mat):
    end=(x+r*cos(angle),y+r*sin(angle),h)
    def edge(side):
        for i in range(11):
            f=i/10
            d=sin(pi*f)*side*r*.215
            yield (x+(end[0]-x)*f+d*sin(angle),y+(end[1]-y)*f-d*cos(angle),h-.095*sin(pi*f))
    a,b=list(edge(1)),list(edge(-1))
    for i in range(10):face(mat,a[i],a[i+1],b[i+1],b[i])
    for line in (a,b):polyline(al,line,.052,.068)


def south(code):
    if code=='BKK':
        # Membrane bays alternate with glazed vaults. Deep composite arch
        # trusses land on the sill, eliminating the conventional window wall.
        def arch(y,i):
            a=i*pi/40
            return (14.35*cos(a),y,.44+10.45*sin(a))
        for y in range(-12,72,6):
            clear=y%12==0
            for i in range(40):
                p,q=arch(y,i),arch(y,i+1)
                r,t=arch(y+6,i+1),arch(y+6,i)
                if not clear:face(coffer,p,q,r,t)
                elif 7<=i<33:face(diffuser,p,q,r,t)
                member(steel if clear else al,p,t,.076,.095)
                if clear:
                    member(al,arch(y+3,i),arch(y+3,i+1),.089,.104)
                    if i%3==0:member(al,p,r,.033,.041)
                def arch_rib(v):return v[0]*.935,v[1],v[2]*.926
                member(al,p,q,.29,.283)
                member(spar,arch_rib(p),arch_rib(q),.183,.244)
                member(al,p,arch_rib(q),.09,.098)
                member(al,p,arch_rib(p),.114,.12)
        for s in SIDES:
            box(wall,s*14,30,.285,.89,84,.58)
            box(al,s*5.87,30,6.4,.78,84,.33)
            box(diffuser,s*5.87,30,6.22,.2,84,.042)
            for y in range(0,72,6):column(al,s*5.87,y,6.45,3.34,.04,8)
        box(outside,0,70,5.32,29,.29,10.7)
        for i in range(-7,8):box(steel,i*2,69.66,5.27,.17,.14,10.66)
    elif code=='BKKS1':
        def z(x,y):return 10.03-.022*x*x
        canopy(z,36,42,lambda i,j:facet,panels=False)
        for i in range(-64,65):rail(z,i*.218,.109,al,.12)
        for y in range(-12,67,6):
            for i in range(-3,3):
                for d in SIDES:
                    x=i*4.75
                    polyline(spar,((x+4.75*n/10,y+3+d*(n*.6-3),z(x+4.75*n/10,y)-.31) for n in range(11)),.158,.32)
        facade(z,2,.13,'bow',3)
        piers(z,'tree',11.4,12,.38,3.59)
    elif code=='BOM2':
        # Fluted mushroom capitals beneath a field of diamond coffers.
        def z(x,y):return 8.98
        canopy(z,12,14,panels=False)
        for x in (-7.2,7.2):
            for y in range(0,70,12):
                column(wall,x,y,0,4.24,.53,40)
                for k in range(32):
                    def point(step,m):
                        t=step/8
                        a=m*pi/16
                        r=.522+4.34*t**3+.079*(m%2)*t
                        return x+r*cos(a),y+r*sin(a),4.16+4.28*t
                    for n in range(8):
                        face(spar if k%2 else al,point(n,k),point(n,k+1),point(n+1,k+1),point(n+1,k))
        for i in range(-7,8):
            x=i*1.96
            for j in range(-5,36):
                y=j*2
                diamond=[(x+.96*cos(k*pi/2),y+.98*sin(k*pi/2),8.51) for k in range(4)]
                inner=[(x+.31*cos(k*pi/2),y+.31*sin(k*pi/2),8.94) for k in range(4)]
                for k in range(4):face(al if k%2 else spar,diamond[k-1],diamond[k],inner[k],inner[k-1])
                face(diffuser,*inner)
                polyline(steel,diamond+[diamond[0]],.034,.08)
        facade(z,1.75,-.052,'fin',5)
    elif code=='DEL3':
        def z(x,y):return 7.28-.009*x*x
        canopy(z,24,56,lambda i,j:diffuser if i%7==1 and j%2==0 else coffer)
        for y in range(-12,72,6):truss(z,y,.85)
        for x in (-8.57,-4.14,4.14,8.57):
            rail(z,x,.34,wall,1.09)
            rail(z,x,.19,diffuser,1.15)
        facade(z,2.1,0,'',3)
        piers(z,'round',10.41,12,.49)
    elif code=='DOH':
        def z(x,y):return 8.54+.98*sin(x*.573)
        canopy(z,48,56,lambda i,j:outside if 21<=i<=26 else facet)
        for k in range(-27,28):
            if abs(k)>3:rail(z,k*.518,.04,al)
        for j in range(-8,47):
            a=j*1.5
            member(spar,(-1.82,a,z(-1.82,a)),(1.82,a+1.47,z(1.82,a)),.16,.23)
            for s in SIDES:
                column(diffuser,s*5.32,a,z(s*5.32,a)-.65,.18,.26,24)
                column(al,s*5.32,a,z(s*5.32,a)-.47,.49,.037,8)
        facade(z,2.4,0,'fin',4)
        piers(z,'round',9.35,12,.58)
    elif code=='SIN3':
        def z(x,y):return 9.87
        canopy(z,16,21,lambda i,j:outside if (j+i)%3 else diffuser)
        for y in range(-12,72,4):
            box(steel,0,y,9.64,28.6,.15,.37)
            for i in range(-8,8):
                x=(i+.5)*1.75
                for j in range(3):
                    v=y+.72+1.3*j
                    slope=sin(v*2.36+i*1.63)*.56
                    member(al if (j+i)%2 else spar,(x,v-.55,8.67+slope),(x,v+.55,8.67-slope),1.56,.061)
                    column(steel,x,v,8.65,1.23,.029,8)
        facade(z,2,0,'fin',5)
        piers(z,'round',11.12,12,.57)
    elif code=='SIN4':
        def z(x,y):return 7.64
        canopy(z,24,42,panels=False)
        for y in range(-10,70,8):
            for x in (-10,-3.36,3.36,10):
                for k in range(5):
                    petal(x,y,7.51,pi*k*.4+.17,3.14,diffuser if k%2 else outside)
                column(al,x,y,7.11,.52,.19,16)
        for x in (-6.72,0,6.72):rail(z,x,.073,diffuser)
        piers(z,'square',12.17,12)
        facade(z,2,0,'',3)
    elif code=='SIN2':
        def z(x,y):return 7.4+.17*cos(y*.45)
        canopy(z,32,28,lambda i,j:steel)
        for i in range(-55,56):
            x=i*.25
            polyline(al,((x,y,6.35+.47*sin(y*.44+x*.76)+.239*cos(x*.97)) for y in range(-12,73)),.093,.42)
        for x in (-8,-3,3,8):rail(z,x,.066,diffuser,1.94)
        piers(z,'round',10.06,12,.41)
        facade(z,2.4,0,'fin',3)
    elif code=='SIN1':
        def z(x,y):return 5.98+.22*sin(.48*x)
        canopy(z,24,56,lambda i,j:coffer if i%4 else facet)
        for y in range(-12,72,4):
            traverse(z,y,.156,.45,.33,wall)
            traverse(z,y,.347,.16,.043,diffuser)
        for x in (-8.27,-6.18,6.18,8.27):rail(z,x,.16,steel,.34)
        facade(z,1.75,0,'',3)
        piers(z,'square',11.07,12)
    else:
        raise ValueError(code)
