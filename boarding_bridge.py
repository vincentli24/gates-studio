"""Fixed piers, swinging transfer tunnels and the docking cabin."""
from math import sin, cos, pi, hypot, atan2
from mathutils import Vector
from __main__ import box, column, member, mesh, face, finish, wall, steel, spar, al, joint, diffuser
from stands import GROUND, L1, SILL, CAB_OFFSET

shell = finish('Boarding bridge panels', .204)
band = finish('Bridge edge', .306)
bellows = finish('Flexible skirt', .056)
gasket = finish('Dock seal', .014)
window = finish('Cab window', .008, .078)
pane = finish('Bridge glazing', .021, .083)
# Map each pivot to its entrance X when the whole passenger path is modelled.
sockets = {}
CHORD = 1.57*cos(.79)   # pivot to the 2.22 m opening of the fixed link


def glaze():
    # Single optical surface per side so the far truss and inner handrail
    # read through the near one, even on a shallow view down the facade.
    tree = pane.node_tree
    output = next(n for n in tree.nodes if n.type=='OUTPUT_MATERIAL')
    shader = output.inputs[0].links[0].from_socket
    clear = tree.nodes.new('ShaderNodeBsdfTransparent')
    clear.inputs[0].default_value = (.70,.77,.84,1)
    add = tree.nodes.new('ShaderNodeAddShader')
    tree.links.new(shader,add.inputs[0])
    tree.links.new(clear.outputs[0],add.inputs[1])
    tree.links.new(add.outputs[0],output.inputs[0])


glaze()


def round_bar(mat,a,b,r,n=10):
    axis = (Vector(b)-Vector(a)).normalized()
    x = axis.orthogonal().normalized()*r
    y = axis.cross(x)
    arc = [x*cos(i*2*pi/n)+y*sin(i*2*pi/n) for i in range(n)]
    mesh(mat,[Vector(p)+v for p in (a,b) for v in arc],
         [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
         + [tuple(range(n-1,-1,-1)),tuple(range(n,n*2))])


def fixed_link(x,y,w,h,length):
    """Enclose the gate's existing portal and soffit with full-depth bays."""
    box(wall,x+length/2,y,-.18,length,w+.09,.32)
    if h>2.66:box(spar,x+length,y,(h+2.66)/2,.16,w,h-2.66)
    for sign in (-1,1):
        box(shell,x+length,y+sign*(w+2.22)/4,1.35,.16,(w-2.22)/2,2.7)
    n = max(4,round(length/1.83))
    for sign in (-1,1):
        v = y+sign*w/2
        face(pane,(x,v,.21),(x+length,v,.21),(x+length,v,h),(x,v,h))
        for z,d,m in ((-.26,.24,al),(.125,.29,spar),(h-.14,.25,spar),(h+.17,.12,band)):
            box(m,x+length/2,v,z,length,.16,d)
        box(band,x+length/2,v-sign*.15,.98,length,.059,.054)
        for i in range(n+1):
            u = x+length*i/n
            box(al,u,v,h/2,.081,.11,h)
            if not i%3:box(spar,u,v-sign*.09,.58,.044,.19,.81)
            if i<n:
                z1,z2 = (.25,h-.22) if i%2 else (h-.22,.25)
                member(spar,(u,v+sign*.08,z1),(u+length/n,v+sign*.08,z2),.092,.093)
    for i in range(n+1):
        box(al,x+i*length/n,y,-.36,.14,w,.15)
    for sign in (-1,1):
        box(steel,x+length/2,y+sign*w*.33,-.45,length,.16,.23)


def register(x, y, gate_x=None):
    sockets[x,y] = gate_x
    return x,y


def passage(x,y,cab,through):
    # Leave two apertures in the curved shell, aligned with the two tunnels.
    angle = atan2(cab[1]-y,cab[0]-x)
    column(wall,x,y,-.11,.16,1.66,64)
    column(al,x,y,2.55,.24,1.67,64)
    column(diffuser,x,y,2.52,.033,.61,32)
    def point(a,r,z):
        return x+r*cos(a),y+r*sin(a),z
    for a,b in ((angle+.776,pi-.79),(pi+.79,angle+2*pi-.776)):
        n = round((b-a)*19)
        for i in range(n):
            u,v=a+i*(b-a)/n,a+(i+1)*(b-a)/n
            member(shell,point(u,1.57,1.3),point(v,1.57,1.3),.12,2.51)
            for h,r,w,t,m in ((.16,1.48,.13,.22,steel), (.95,1.38,.054,.05,band),
                               (2.45,1.48,.13,.13,steel)):
                member(m,point(u,r,h),point(v,r,h),w,t)
            if not i%4:
                column(al,*point(u,1.49,.18),2.25,.026,8)
        for u in (a,b):column(steel,*point(u,1.55,0),2.55,.09,12)
    if through:
        for sign in (-1,1):
            box(wall,x-CHORD,y+sign*1.14,1.33,.21,.16,2.63)
    else:
        # Hangzhou's long inset view uses an extended, illuminated vestibule.
        for sign in (-1,1):
            box(wall,x-.77,y+sign*1.14,1.33,.87,.16,2.63)
            box(al,x-5.91,y+sign*1.48,.98,9.65,.056,.053)
        for i in range(5):
            for sign in (-1,1):
                box(diffuser,x-i*2-1.5,y+sign*.64,2.82,1.8,.092,.06)
    box(steel,x-1.16,y,2.78,.29,2.99,.41)
    box(diffuser,x-1.24,y,2.56,.17,1.61,.06)


def rotunda(x, y, active=False, interior=None):
    column(steel, x, y, GROUND, -GROUND, .45)
    column(al, x, y, GROUND, .24, .82)
    column(wall, x, y, -.58, .56, 1.29, 36)
    if interior:
        passage(x,y,interior,sockets[x,y] is not None)
        return
    for z, h, r, mat in ((-.18,.22,1.64,steel), (.04,2.76,1.53,shell),
                         (.09,.12,1.58,al), (2.74,.17,1.65,band)):
        column(mat, x, y, z, h, r, 40)
    for i in range(18):
        angle = pi*i/9
        column(al, x+1.53*cos(angle), y+1.53*sin(angle), .22, 2.5, .022, 6)
    # A closed, retracted head terminates each idle connector.
    if not active:
        sign = 1 if x>0 else -1
        box(steel, x+sign*1.14, y, 1.28, 1, 2.24, 2.8)
        box(al, x+sign*1.65, y, 1.29, .065, 2.08, 2.59)


def service_stairs(p, length, side, radius):
    """A landing outside the service door and a folding flight on two rollers."""
    top = length-2.82
    span = 5.95
    v = side*(radius+1.09)
    height = p(top,0,0)[2]-GROUND
    def pt(t,offset=0,z=0):
        x,y,_ = p(top-t*span,v+offset,0)
        return x,y,GROUND+(height-.19)*(1-t)+.19+z

    member(al,pt(0,0,-.08),p(top+1.39,v,-.08),1.03,.16)
    member(al,p(top+.68,v,0),p(top+.68,side*radius,0),1.23,.13)
    member(shell,p(top+.19,side*(radius+.18),1.16),
           p(top+1.16,side*(radius+.18),1.16),.14,2.32)
    member(window,p(top+.39,side*(radius+.259),1.46),
           p(top+.96,side*(radius+.259),1.46),.045,.81)
    for u in (top+.11,top+1.26):
        member(steel,p(u,side*radius,-.39),p(u,v+side*.41,-.12),.096,.14)
    for sign in (-1,1):
        offset = sign*.465
        member(shell,pt(0,offset,-.10),pt(1,offset,-.10),.085,.21)
        for i in range(7):
            member(band,pt(i/6,offset),pt(i/6,offset,1.01),.048,.048)
        for h in (.52,1.01):
            round_bar(band,pt(0,offset,h),pt(1,offset,h),.031)
            if sign==side:
                member(band,pt(0,offset,h),p(top+1.34,v+offset,h),.05,.05)
                member(band,p(top+1.34,side*radius,h),p(top+1.34,v+side*.465,h),.05,.05)
        member(band,p(top+1.34,v+offset,0),p(top+1.34,v+offset,1.02),.05,.05)
        round_bar(joint,pt(1,offset-.05,-.1),pt(1,offset+.05,-.1),.09)
    for i in range(1,24):
        member(spar,pt(i/24,-.46),pt(i/24,.46),.265,.06)
    member(al,pt(1,-.46),pt(1,.46),.29,.06)


def drive(p, length, radius):
    # Stationary upper sleeves straddle the tunnel. Both pistons stop at a
    # common steerable truck on the apron, independently of the deck slope.
    u = length-4.27
    bottom = GROUND-p(u,0,0)[2]
    def axle(m,z,r,w,h):
        member(m,p(u,-r,z),p(u,r,z),w,h)
    axle(steel,bottom+.8,1.74,.7,.22)
    axle(al,bottom+.99,1.72,.53,.175)
    axle(steel,-.49,radius+.31,.58,.29)
    axle(band,-.35,radius+.31,.62,.065)
    for sign in (-1,1):
        v = (radius+.245)*sign
        def mast(mat,v,z1,z2,w,d):
            member(mat,p(u-w/2,v,(z1+z2)/2),p(u+w/2,v,(z1+z2)/2),d,z2-z1)
        mast(steel,v,bottom+1.01,-1.03,.24,.24)
        mast(al,v+sign*.12,bottom+1.14,-1.25,.13,.036)
        mast(shell,v,-1.27,3.29,.355,.334)
        mast(wall,v,-1.32,-1.19,.409,.4)
        mast(spar,v,3.23,3.42,.41,.383)
        mast(wall,v,bottom+1,bottom+1.19,.364,.36)
        mast(shell,v-sign*.43,bottom+1.09,bottom+1.53,.58,.54)
        for z in (-.34,2.44):
            member(band,p(u,v,z),p(u,sign*(radius-.04),z),.48,.125)
        # Paired tyres on a transverse travel axis with hub, rim and rail.
        for wheel in (-.34,.34):
            t = v+wheel
            for r,w,m in ((.422,.39,joint),(.378,.437,steel),(.253,.449,al),(.162,.48,wall)):
                round_bar(m,p(u,t-w/2,bottom+.422),p(u,t+w/2,bottom+.422),r,20)
        for d in (-.59,.59):
            member(al,p(u+d,v-.65,bottom+.28),p(u+d,v+.65,bottom+.28),.067,.06)
            for g in (-.57,.57):
                member(al,p(u+d,v+g,bottom+.28),p(u,v+g,bottom+.91),.045,.048)
    # Loops from the utility rail to the carriage, with a free hanging bight.
    for v,d in ((-.73,1.81),(-.61,1.73),(.84,2.24)):
        def cable(i):
            t = pi*i/16
            return p(u+.79+.68*cos(t),v,-.46-d*sin(t))
        for i in range(16):round_bar(steel,cable(i),cable(i+1),.042,7)


def air_unit(p,length):
    # Condenser block suspended from the fixed outer rails, louvres on
    # both long faces and two recessed fans across the intake.
    a = length*.24
    b = a+3.92
    def rail(m,v,z,w,h):
        member(m,p(a,v,z),p(b,v,z),w,h)
    rail(shell,0,-1.58,1.85,1.16)
    for sign in (-1,1):
        for i in range(4):
            u = a+.13+i*1.22
            member(band,p(u,sign*.89,-1.13),p(u,sign*1.09,-.26),.087,.12)
        rail(al,sign*.937,-1.6,.06,.91)
        for i in range(9):rail(wall,sign*.976,-1.99+i*.096,.025,.037)
        for i in range(4):
            u = a+.07+i*1.27
            member(shell,p(u,.98*sign,-2.12),p(u,.98*sign,-1.03),.114,.14)
        v = sign*.445
        round_bar(steel,p(a+.05,v,-1.53),p(a-.058,v,-1.53),.41,24)
        round_bar(spar,p(a-.06,v,-1.53),p(a-.115,v,-1.53),.13)
        for i in range(7):
            t = 2*pi*i/7
            member(wall,p(a-.08,v,-1.53),p(a-.08,v+.36*sin(t),-1.53+.36*cos(t)),.095,.082)
    # Flexible preconditioned air hose folds back up to the telescopic tray.
    def duct(i):
        t = pi*i/26
        return p(b+.91-.87*cos(t),0,-1.56+.99*i/26-1.27*sin(t))
    for i in range(26):round_bar(spar if i%2 else al,duct(i),duct(i+1),.215 if i%2 else .24)


def stair_side(stand,pivot):
    # Use the reverse face for bridges nearly parallel to the aircraft nose.
    return 1 if stand.aircraft_coords(*pivot)[1]<-13 else -1


def tube(start, end, rise, glass, fixed=False, interior=False, stairs=-1, cooler=False):
    x, y = start
    dx, dy = end[0]-x, end[1]-y
    length = hypot(dx, dy)
    c, s = dx/length, dy/length
    def p(u,v,z):
        return (x+c*u-s*v, y+s*u+c*v, z+rise*u/length)
    def along(mat,a,b,v,z,w,h):
        member(mat,p(a,v,z),p(b,v,z),w,h)
    def across(mat,u,z,r,w,h):
        member(mat,p(u,-r,z),p(u,r,z),w,h)

    through = not fixed and sockets.get(start) is not None
    sections = 1 if fixed else (3 if length>21 else 2)
    first = 0 if fixed else 1.04
    last = length if fixed else length-1.01
    for k in range(sections):
        a = first+(last-first)*k/sections
        b = first+(last-first)*(k+1)/sections
        r = 1.09+.118*k
        roof = 2.46+.13*k
        base = -.175-.079*k
        along(shell,a,b,0,roof,2*r+.12,.165)
        along(wall,a,b,0,base/2,2*r+.1,-base)
        for sign in (-1,1):
            along(al,a,b,sign*(r-.35),base-.096,.14,.16)
            along(band,a,b,sign*(r-.18),roof+.119,.067,.075)
            along(band,a,b,sign*(r-.155),.966,.052,.046)
        if interior:along(diffuser,a,b,0,roof-.091,.21,.035)
        n = max(4,2*round((b-a)/3.14))
        for sign in (-1,1):
            v = sign*r
            if glass:
                face(pane,p(a,v,.065),p(b,v,.065),p(b,v,roof-.069),p(a,v,roof-.069))
            else:
                along(shell,a,b,v,roof/2,.075,roof)
            along(shell,a,b,v,(base+.156)/2,.147,.156-base)
            along(steel,a,b,v,.179,.14,.058)
            along(shell,a,b,v,roof-.046,.154,.23)
            for z in (.095,base,roof+.039):
                along(band,a,b,v+sign*.076,z,.071,.064)
            for i in range(n):
                u = a+(b-a)*i/n
                member(al,p(u,v,0),p(u,v,roof),.062,.062)
                if glass:
                    t = v-sign*.056
                    z1,z2 = (.165,roof-.155) if i%2 else (roof-.155,.165)
                    member(shell,p(u,t,z1),p(u+(b-a)/n,t,z2),.11,.104)
                else:
                    for j in range(1,7):
                        d = u+j*(b-a)/(7*n)
                        member(spar,p(d,v+sign*.036,.18),p(d,v+sign*.036,roof-.17),.023,.028)
            for u in (a+.082,b-.083):
                member(shell,p(u,v,base),p(u,v,roof+.082),.157,.164)
                member(wall,p(u,v+sign*.084,base),p(u,v+sign*.084,roof+.082),.045,.046)
            along(steel,a,b,v,base-.133,.12,.087)
        for i in range(n+1):
            across(al,a+(b-a)*i/n,base-.04,r,.105,.11)
        across(band,a+.091,roof+.111,r+.115,.18,.079)
        if k:
            if through:
                # Close the step between successively wider telescoping sections.
                across(shell,a,roof-.068,r,.085,.21)
                for sign in (-1,1):
                    member(shell,p(a,sign*(r-.059),0),p(a,sign*(r-.059),roof),.09,.169)
            for sign in (-1,1):
                along(shell,a-.14,a+.26,sign*r,base-.13,.29,.24)
                round_bar(steel,p(a+.045,sign*(r+.102),base-.135),
                          p(a+.045,sign*(r+.166),base-.135),.091)
    if fixed:return
    if through:
        # Return the wide end section to the narrower rotating cab.
        across(steel,last-.04,2.595,r,.125,.22)
        for sign in (-1,1):
            across_centre = sign*(r+1.055)/2
            along(al,last-.13,last+.07,across_centre,1.29,r-1.03,2.58)
        # Shallow threshold plates leading on/off the raised turntables.
        member(wall,p(1.56,0,.043),p(1.95,0,-.008),1.91,.026)
        member(wall,p(length-2.38,0,-.009),p(length-1.33,0,.10),2.08,.03)
    drive(p,length,r)
    service_stairs(p,length,stairs,r)
    if cooler:air_unit(p,length)
    # Retracting power festoons hung from the service track.
    if not glass:
        v = -stairs*(r+.135)
        along(spar,first,last-4.05,v,roof-.2,.102,.079)
        for i in range(4):
            def loop(j):
                t = j/16
                u = first+.3+(last-first-4.85)*(i+t)/4
                return p(u,v,roof-.29-(1.02+.2*i)*sin(pi*t)**.64)
            for j in range(16):round_bar(steel,loop(j),loop(j+1),.031,6)
            member(al,loop(0),p(first+.3+(last-first-4.85)*i/4,0,roof-.26),.124,.13)


def canopy(p):
    # A pleated hood flares towards the crown of the aircraft. The last
    # section follows the fore/aft taper and curvature of this A350 mesh.
    # Distances measured from the cab pivot at the left and right jambs.
    profile = ((.035,2.88,.155),(.38,2.82,.164),(.74,2.82,.172),
               (1.12,2.86,.173),(1.45,2.94,.182),(1.84,3.065,.19),
               (2.15,3.226,.201),(2.38,3.389,.215),(2.54,3.514,.219))
    rim = []
    for z,reach,taper in profile:rim.append((-1.16,z,reach+1.16*taper))
    for i in range(1,10):
        u = -1.16+i*.232
        rim.append((u,2.54+.035*(1-(u/1.16)**2),3.514-.219*u))
    for z,reach,taper in reversed(profile):rim.append((1.16,z,reach-1.16*taper))
    previous = None
    for j in range(15):
        t = j/14
        ridge = .066 if j%2 else 0
        points = [p(u*(1+ridge),1.76+(reach-1.76)*t,z+(z/2.54)*(ridge+.11*(1-t)))
                  for u,z,reach in rim]
        if previous:
            for i in range(len(points)-1):
                face(bellows,previous[i],previous[i+1],points[i+1],points[i])
        if j%2 or j==14:
            for a,b in zip(points,points[1:]):
                round_bar(gasket if j==14 else al,a,b,.077 if j==14 else .022,7)
        previous = points
    for sign in (-1,1):
        x = sign*1.247
        member(steel,p(x,1.77,.06),p(x,1.77,2.66),.1,.11)
        member(spar,p(x,1.83,.11),p(x,2.37,1.99),.047,.055)
        round_bar(steel,p(x-.07,1.92,.13),p(x+.07,1.92,.13),.114)
    # The rubber bumper, rather than the metal floor, meets the fuselage.
    for i in range(10):
        x = -1.18+i*.236
        member(gasket,p(x,2.48,.012),p(x,2.886-.151*x,.012),.24,.152)


def cabin(stand,cab,pivot=None):
    dz = GROUND+SILL
    def p(u,v,z):
        return (*stand.local(L1+u,v-CAB_OFFSET),dz+z)
    def cross(m,v,z,w,d,h):
        member(m,p(-w/2,v,z),p(w/2,v,z),d,h)
    for z,h,r,m in ((-.57,.18,1.43,steel),(-.39,.14,1.54,al),(-.25,.21,1.62,wall),
                    (-.04,.14,1.64,wall if pivot else band),(.10,2.46,1.54,shell),
                    (2.56,.09,1.6,steel),(2.65,.17,1.67,band),(2.82,.07,1.46,spar)):
        if pivot and m==shell:continue
        column(m,*cab,dz+z,h,r,56)
    # Corrugated sliding screen, tracks and a small vent on the roof.
    if pivot:
        # Angles in the aircraft frame. The tube rotates independently
        # of the hood, which always points across the fuselage towards 1L.
        approach=atan2(pivot[1]-cab[1],pivot[0]-cab[0])-stand.angle
        def rim(a,r,z):return p(r*cos(a),r*sin(a),z)
    for i in range(104):
        a = 2*pi*i/104
        if pivot:
            mid=a+pi/104
            if cos(mid-approach)>cos(.79) or sin(mid)>cos(.82):continue
            b=a+2*pi/104
            for mat,r,z,w,h in ((shell,1.54,1.33,.059,2.46),(steel,1.48,.19,.083,.18),
                                 (band,1.39,1.05,.065,.05)):
                member(mat,rim(a,r,z),rim(b,r,z),w,h)
            if i%7==0:member(al,rim(a,1.41,1.05),rim(a,1.53,.99),.04,.04)
        column(al,*p(1.538*cos(a),1.538*sin(a),.11),2.44,.023,6)
    column(wall,*cab,dz+2.89,.12,.49,32)
    column(shell,*cab,dz+3.01,.06,.58,32)
    if pivot:
        for sign in (-1,1):
            u=sign*1.19
            member(shell,p(u,1.01,1.31),p(u,1.76,1.31),.15,2.62)
        cross(steel,1.39,2.52,2.42,.75,.18)
        cross(wall,1.75,.014,2.35,1.52,.083)
        column(diffuser,*cab,dz+2.53,.034,.49,36)
    else:
        cross(shell,1.25,1.31,2.53,1.02,2.62)
    cross(band,1.29,2.63,2.64,1.11,.115)
    cross(steel,1.46,-.094,2.57,2.22,.185)
    cross(al,1.49,-.21,2.61,1.99,.064)
    for sign in (-1,1):
        u = sign*1.27
        # Operator's narrow observation window, rubber frame and sun visor.
        for m,d,w,h in ((al,0,.59,.901),(joint,.026,.53,.83),(window,.05,.434,.746)):
            member(m,p(u+sign*d,1.314-w/2,1.48),p(u+sign*d,1.314+w/2,1.48),.057,h)
        member(band,p(1.365*sign,.995,2.014),p(1.365*sign,1.65,2.014),.261,.07)
        member(wall,p(u,.88,.11),p(u,.88,2.53),.063,.069)
        member(steel,p(u*.86,.41,-.44),p(u*.88,2.24,-.24),.15,.17)
    cross(spar,-.04,-.763,1.85,1.57,.477)
    cross(wall,-.83,-.75,1.61,.042,.324)
    for i in range(6):cross(al,-.86,-.889+.052*i,1.59,.046,.024)
    for u in (-.55,.55):
        member(al,p(u,-.51,-.36),p(u,1.88,-.36),.11,.24)
        round_bar(steel,p(u,.81,-.67),p(u,1.95,-.31),.075)
    canopy(p)

def connect(code, stand):
    if stand and stand.start_x:
        end=register(stand.end_x,stand.gate_y)
        tube((stand.start_x,stand.gate_y),end,0,True,True)
    dock = None
    for (x,y),gate_x in sockets.items():
        active = stand and abs(stand.gate_y-y)<.01 and stand.x*x>0
        inside = active and (gate_x is not None or code=='HGH4')
        rotunda(x,y,active,stand.docking((x,y)) if inside else None)
        if active:
            assert dock is None
            dock = (x,y)
    if not stand:return
    assert dock, (code, sockets)
    cab = stand.docking(dock)
    through = sockets[dock] is not None
    tube(dock,cab,GROUND+SILL,code not in ('HKG1','PHX','LAX','DEN','NRT1','HND2','LHR2','PEK2'),
         interior=through or code=='HGH4',stairs=stair_side(stand,dock),
         cooler=code.startswith(('TFU','SZX','PEK','PVG','HGH','CAN','SIN','HKG','ICN','DXB','DOH')))
    cabin(stand,cab,dock if through else None)
    return dock
