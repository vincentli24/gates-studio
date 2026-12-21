"""Taoyuan T1 A pier. A6 hold room with a three-bay coffered ceiling."""
from math import pi, sin, cos
from __main__ import (al, box, coffer, column, diffuser, face, facet, finish, glass,
                      member, spar, steel, stone, wall)
from boarding_bridge import pane
from floorplans import bench, belt, jetway, doorway

PITCH = 3.6
H = 6.24
END = 10*PITCH
shifts = (.085,.155,.076)
offsets = {"hall": .113}
luminous = finish('Recessed tubes',.91)
plaster = finish('Plasterboard',.087)
reflector = finish('Light well',.209)
blind = finish('Sun screen',.106)
cover = finish('Seat shells',.024)


def light_well(x,y):
    # A deep reveal around each pair of luminaires. Return all four sides
    # of the opening so the bays remain legible from the window camera.
    box(plaster,x,y,H+.56,1.83,1.83,.084)
    for sign in (-1,1):
        u,v = x+sign*.935,y+sign*.935
        box(reflector,u,y,H+.26,.08,1.955,.54)
        box(reflector,x,v,H+.26,1.8,.08,.54)
        box(steel,u,y,H-.01,.047,1.92,.048)
        box(steel,x,v,H-.01,1.92,.047,.048)
        box(luminous,x+sign*.52,y,H+.458,.29,1.72,.091)
        box(plaster,x+sign*1.357,y,H+.068,.797,3.54,.136)
        box(plaster,x,y+sign*1.357,H+.068,1.92,.797,.136)
        # Slotted air grilles run across the grid in both directions.
        box(facet,x+sign*1.51,y,H-.014,.35,2.36,.037)
        box(facet,x,y+sign*1.51,H-.014,2.36,.35,.037)
        for i in range(-9,10):
            box(al,x+sign*1.51,y+i*.122,H-.036,.355,.034,.025)
            box(al,x+i*.122,y+sign*1.51,H-.036,.034,.355,.025)


def ceiling():
    box(coffer,0,END/2,H+.676,10.94,END,.11)
    for i in range(10):
        y = i*PITCH+PITCH/2
        for x in (-PITCH,0,PITCH):
            light_well(x,y)
        for x in (-1.8,1.8):
            column(diffuser,x,y-1.8,H-.056,.09,.077,12)
        box(al,0,y-1.8,H+.029,10.8,.092,.104)
    for x in (-5.4,-1.8,1.8,5.4):
        box(al,x,END/2,H+.029,.09,END,.104)
    # Three stacked bands: apron view, roller shade and high transom.
    for i in range(12):
        y = i*3
        box(steel,5.4,y,H/2,.19,.158,H)
        if i%3==0:box(plaster,5.26,y,H/2,.38,.42,H)
        if y==6:continue
        face(pane,(5.43,y,.43),(5.43,y+3,.43),(5.43,y+3,H),(5.43,y,H))
        box(steel,5.4,y+1.5,.235,.35,3,.47)
        box(al,5.28,y+1.5,.49,.48,3,.059)
        box(steel,5.39,y+1.5,4.96,.18,3,.105)
        box(steel,5.4,y+1.5,5.6,.113,.083,1.26)
        bottom = 4.69 if i in (5,6,7,8) else 2.54
        box(blind,5.285,y+1.5,(4.89+bottom)/2,.039,2.81,4.89-bottom)
        box(al,5.246,y+1.5,bottom,.058,2.84,.065)
        box(al,5.24,y+1.5,4.91,.19,2.89,.169)
        if i%3!=2 and i!=6:
            box(wall,5.094,y+1.5,.49,.45,1.94,.98)
            for j in range(-9,10):
                box(steel,5.08,y+1.5+j*.088,.982,.326,.04,.02)
    box(wall,5.4,7.5,4.76,.32,3,3.04)
    box(steel,5.4,36,H/2,.19,.158,H)
    # Abstract relief band on the landside mezzanine. Leave the artwork
    # and all gate numerals out of the interchangeable background.
    box(wall,-5.54,18,3.16,.28,36,6.32)
    box(steel,-5.12,18,3.44,.71,36,.87)
    box(diffuser,-4.93,18,3.006,.071,36,.052)
    for i in range(12):
        y = i*3
        box(facet,-5.32,y+1.5,1.52,.11,2.94,2.98)
        box(al,-5.21,y,1.52,.17,.106,3.04)
        box(plaster,-5.18,y+1.5,5.06,.37,2.964,2.33)
        for k in range(5):
            t = y+.52+k*.48
            a = .78+.36*sin(i+2*k)
            member(spar,(-4.95,t-.21,4.18),(-4.95,t,4.18+a),.088,.078)
            member(spar,(-4.95,t,4.18+a),(-4.95,t+.18,4.73+a),.087,.079)
        if i%3==0:
            column(facet,-4.93,y,0,3.11,.396)
            column(al,-4.93,y,.01,.19,.425)
        if i in (3,4,7,8):
            box(al,-5.049,y+1.5,1.48,.27,1.95,2.96)
            for k in range(-6,7):box(spar,-4.88,y+1.5+.141*k,1.48,.108,.061,2.86)


def gate():
    # Recessed podium and two flanking doors at the short end.
    box(plaster,0,END+.18,H/2,10.8,.355,H)
    for x in (-4.94,-2.47,2.47,4.94):
        box(spar,x,35.16,1.75,.78,1.66,3.5)
        box(al,x,35.15,.139,.815,1.73,.26)
        box(facet,x,34.32,2.56,.79,.02,.034)
    box(wall,0,35.07,3.13,10.8,1.76,.69)
    for s in (-1,1):
        x = s*3.71
        box(steel,x,34.167,3.051,1.59,.12,.352)
        for d in (-1,1):
            box(glass,x+d*.422,34.419,1.342,.8,.09,2.684)
            box(al,x+d*.044,34.328,1.342,.043,.123,2.684)
            box(al,x+d*.823,34.328,1.342,.059,.123,2.684)
            box(spar,x+d*.42,34.35,1.07,.825,.045,.074)
        box(luminous,x,34.185,2.737,1.75,.169,.04)
        box(facet,2.12*s,35.91,4.86,.146,.212,2.81)
        box(steel,s*.64,34.04,2.976,1.23,.15,.707)
        box(glass,s*.64,33.952,2.976,1.179,.043,.647)
        box(steel,s*1.42,34.158,2.95,.165,.082,.202)
        box(steel,s*.81,33.47,1.28,.069,.076,.34)
        box(steel,s*.81,33.47,1.467,.61,.11,.36)
    box(steel,0,33.485,.14,3.33,.79,.261)
    box(plaster,0,33.485,.655,3.48,.83,.934)
    box(al,0,33.485,1.126,3.57,1.01,.084)
    for x in (-.58,.58):box(facet,x,33.06,.64,.017,.046,.92)
    for x in (-1.86,1.86):belt((x,33.09),(x,30.92),(x,28.66))


def interiors():
    box(stone,0,18,-.112,10.88,36,.224)
    for x in (-3.72,-.98,.98,3.72):box(facet,x,18,.001,.027,36,.003)
    for i in range(1,20):box(facet,0,i*1.8,.001,10.8,.017,.003)
    jetway(7.5,2.92,3.11,5.29,13.85,portal=doorway)
    gate()
    # Longitudinal seats, two clear aisles and a cross aisle at the windows.
    for y,n in ((10.8,7),(16.21,7),(23.44,8)):
        bench(-3.82,y,n,-90)
        for s in (-1,1):bench(.42*s,y,n,-s*90,cover)
        for s in (-1,1):bench(3.52+.42*s,y,n,-s*90)
    # Curved lift surround on the room side of the entrance.
    for i in range(24):
        a,b = pi*i/24,pi*(i+1)/24
        p,q = [(-4.63+1.39*sin(t),6.74+1.39*cos(t)) for t in (a,b)]
        face(glass,(*p,0),(*q,0),(*q,3.13),(*p,3.13))
        for h in (.18,2.63,2.97):member(al,(*p,h),(*q,h),.059,.138)
        if not i%4:column(steel,*p,0,3.1,.034,8)
    return [(-1.94,6.12,1.69,0,26),
            (.18,26.61,1.57,0,24),
            (1.45,19.66,1.62,-90,26)], 'city'
