"""Distant geometry for the longitudinal cameras. Dimensions are artistic estimates."""
from math import cos, sin, pi, sqrt
from random import Random
from __main__ import (box, member, column, face, mesh, finish, steel, spar, stone,
                      al, wall, border, diffuser, facet, seats, strip)


# Reuse each building's own ceiling, side glazing, trusses and column pitches
# along the axis. The second value describes the passenger route through it.
PIERS = {
    'HKG1': (92, (-1.34, 1.34)), 'PEK3': (84, (-4.1, 4.1)),
    'BKK': (84, ()),
    'BKKS1': (84, (-1.6, 1.6)), 'CDG2E': (84, (-2.4,)),
    'MAD4S': (84, (0,)), 'BCN1': (84, (-4.5, 4.5)),
    'LHR2': (84, (1.55, 3.25)), 'LHR5': (84, ()),
    'NRT3': (84, ()), 'HND3': (84, (-3.4,)), 'ICN1': (84, (-.9, .9)),
    'ICN2': (84, (0,)), 'FCOE': (84, (2.8,)), 'DEL3': (84, (-1.8, 1.8)),
    'DOH': (84, (-2.25, 2.25)), 'SIN3': (84, (-4.2,)), 'LAX': (84, ()),
    'BOM2': (84, ()), 'SIN2': (84, (3.8,)),
}

# Open views through end glazing. The perimeter follows the vault or eave.
# (bays, crown height, spring height, outward rake, airfield tower X)
ENDS = {
    'PEK2': (12, 8.65, 3.83, 0, -28), 'YNJ': (15, 3.68, 3.68, 0, 19),
    'CDG2F': (20, 9.95, 2.83, 4.3, None), 'LHR3': (9, 5.15, 5.15, 0, -11),
    'TPE1': (10, 6.21, 9.23, -.8, 24), 'DEN': (7, 7.45, 7.45, 1.8, None),
    'PHX': (11, 5.97, 5.97, .45, -19), 'JFK1': (14, 6.12, 4.94, 0, 9),
    'NRT1': (9, 7.36, 5, 2.3, -22), 'NRT2': (12, 6.72, 5.74, -.4, 26),
    'HND1': (10, 5.54, 5.54, 0, 13), 'HND2': (8, 6.91, 5.12, 1.15, -24),
    'SIN1': (14, 6, 6, 0, None), 'SIN4': (7, 7.64, 7.64, 1.1, 27),
}


def through(code, groups):
    length, walks = PIERS[code]
    hk = code == 'HKG1'
    for (label, mat), (vertices, faces) in list(groups.items()):
        if label.startswith(('02 ', '03 ') if hk else '01 '):
            mesh(mat, [(x, y + length, z) for x, y, z in vertices], faces)
    # Continue the ground plane and the lines that lead towards the vanishing point.
    box(stone, 0, 114, -.115, 29, 88, .209)
    for side in (-1, 1):
        for x in (2.55, 2.72, 6.54) if hk else (5.2, 7.08):
            box(border, side*x, 115, -.004, .065, 86, .01)
        for y in range(77 if side < 0 else 84, 149, 17):
            u = side * (9.4 if hk else 10.1)
            box(wall, u, y, 1.56, 4.5, 6, 3.12)
            box(steel, u, y-3, 1.4, 3.8, .08, 2.6)
            box(diffuser, u, y, 3.13, 4.84, 6.3, .092)
            box(al, u, y, 3.32, 4.84, 6.3, .29)
            for v in (y+5, y+7, y+9):box(seats, u, v, .51, 4.42, .6, .74)
    for x in walks:
        for y in (94, 135):
            box(steel, x, y, .06, 1.4, 33, .14)
            for side in (-1, 1):
                box(spar, x+side*.68, y, .53, .077, 33, 1.07)
                box(steel, x+side*.68, y, 1.08, .094, 33, .047)
    if code in ('LHR5', 'LAX', 'ICN2', 'BOM2', 'PEK3'):
        for x in (-6, 6):column(al, x, 80, 0, 4.2, .33)
        box(steel, 0, 80, 4.3, 29, 4.5, .54)
        for z in (4.62, 5.63):box(al, 0, 77.8, z, 29, .08, .067)
        for x in range(-14, 15):column(spar, x, 77.8, 4.53, 1.08, .025, 8)
    return 156


def glazing(code):
    bays, crown, spring, rake, tower = ENDS[code]
    width = 12.31 if code == 'PEK2' else 14.1
    def point(i, t):
        u = 2*i/bays-1
        height = spring+(crown-spring)*sqrt(max(0, 1-u*u))
        if code=='DEN':height += .084*width*u
        return (width*u, 71-rake*(1-t), height*t)
    for i in range(bays+1):
        member(steel, point(i, 0), point(i, 1), .096, .19)
        if not i:continue
        for t in (0, .4, 1):
            member(spar, point(i-1, t), point(i, t), .116, .066)
        if code in ('CDG2F', 'NRT1', 'TPE1'):
            member(al, point(i-1, i%2), point(i, 1-i%2), .068, .076)
    for side in (-1, 1):
        for row in range(3):
            box(seats, side*7.5, 61+1.65*row, .53, 5.3, .64, .77)
    if tower is not None:
        column(wall, tower, 166, -5, 16, 1.08)
        for z, r, h, m in [(10,1.65,1.2,al),(11,2.8,1.6,steel),(12.6,3,.33,spar),(12.9,.095,2,al)]:
            column(m, tower, 166, z, h, r, 12)
    return 72


def build(code, groups, terrain):
    if code=='PVG1':
        # Both directions are modelled with the T1 cable net and gate bays.
        end=162
        box(finish('Far pier',.052),0,-97,7.5,65,.15,22)
    else:
        end = through(code, groups) if code in PIERS else glazing(code)
    # Separate runway, opposing buildings and skyline behind the open bays.
    rng = Random(code)
    haze = finish('Distant sky', .129)
    hills = finish('Distant ridge', .069)
    box(haze, 0, 285, 34, 192, .2, 90)
    box(facet, 0, end+60, -5.2, 100, 134, .3)
    relief = {'hills':4, 'peaks':8, 'city':1}.get(terrain, 1.9)
    phase = rng.random()*pi
    def ridge(x):
        return 1+relief*(.78+.33*sin(x*.23+phase)+.46*cos(x*.095)+.08*sin(x*1.3))
    for x in range(-90, 90):
        face(hills,(x,251,-5),(x+1,251,-5),(x+1,251,ridge(x+1)),(x,251,ridge(x)))
    for x in range(-45, 46, 10):
        y = end+rng.uniform(30, 60)
        column(steel,x,y,-5,11,.095,8)
        box(al,x,y,6,2.4,.23,.16)
        height = rng.uniform(3.5, 8.4)
        box(wall,x,211,height*.5-5,10,10,height)
        box(spar,x,211,height-5,10,11,.22)
