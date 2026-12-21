"""A350 stand layouts. Units in metres in each concourse's own plan.
The longitudinal station of the nose and the first-door threshold are distinct.
Dimensions are for illustration. See models/README.md for the references.
"""
from math import cos, sin, hypot
from dataclasses import dataclass

GROUND = -5.02
L1 = 6.82
SILL = 5.08
# The transfer cab swings about this point, clear of the tapered nose.
CAB_OFFSET = 5.45


@dataclass(frozen=True)
class Stand:
    x: float
    y: float
    angle: float
    gate_y: float
    # Only closed gate rooms without a pre-existing fixed link need a pier.
    start_x: float = 0
    end_x: float = 0

    def local(self, station, lateral):
        c, s = cos(self.angle), sin(self.angle)
        return (self.x + station*c - lateral*s, self.y + station*s + lateral*c)

    def aircraft_coords(self, x, y):
        c, s = cos(self.angle), sin(self.angle)
        dx, dy = x-self.x, y-self.y
        return (c*dx+s*dy, c*dy-s*dx)

    def docking(self, pivot):
        cab = self.local(L1, -CAB_OFFSET)
        # Check in aircraft coordinates, irrespective of concourse orientation.
        u, v = self.aircraft_coords(*pivot)
        length = hypot(u-L1, v+CAB_OFFSET)
        assert 11 < length < 35, (self, length)
        assert u < 0 and v < -3.9, (self, u, v)
        return cab


# Nose X/Y, aft bearing (radians), fixed-link centre Y, optional link endpoints.
# The stand stretches into +X except for the reversed view at PEK T2 and TFU T2.
STANDS = {
    'HKG1': Stand(31.4, 15.3, .46, 3),
    'PEK3C': Stand(35.2, 32.8, .37, 17),
    'PEK3': Stand(35, 36.3, -.38, 17),
    'ORD1C': Stand(35, 29, .42, 14),
    'DFWD': Stand(36, 35, -.47, 18),
    'ATLB': Stand(34, 28.5, .24, 16),
    'SEAN': Stand(38, 38.5, -.32, 20),
    'PEK2': Stand(-32, 46, 3.33, 60, -11.72, -21),
    'SZX3': Stand(36, -40.3, .45, -57),
    'PVG1': Stand(40, 31, -.22, 15.47),
    'TFU': Stand(35, 21.9, -.29, 2),
    'TFU114': Stand(37, 39.3, -.25, 26),
    'TFU127': Stand(40, 64.55, -.24, 50),
    'TFU216': Stand(-35.5, 62.7, 3.44, 74),
    'HGH4': Stand(37, 50.2, .37, 34),
    'CAN2': Stand(36.7, 41.2, -.52, 24),
    'PKXA': Stand(37.25, 47.5, .22, 36),
    'HND3': Stand(34.8, 41.1, .38, 27.44),
    'HND2': Stand(34, 26.05, .39, 11.16, 11.7, 22),
    'NRT1': Stand(35, 30.95, -.51, 16.51),
    'NRT2': Stand(36, 40.9, .3, 28),
    'ICN1': Stand(38, 42.2, -.44, 26, 10.54, 23),
    'FRA1B': Stand(34, 39.8, -.33, 26),
    'CDG2E': Stand(33, 31.7, -.49, 15.31, 12, 22.5),
    'CDG2F': Stand(37, 47.2, -.33, 20),
    'BCN1': Stand(38, 28, .29, 16.46, 12.72, 23.7),
    'FCOE': Stand(36, 31.9, -.51, 16.62, 12.7, 23.3),
    'LHR2': Stand(33.7, 32.6, .53, 16),
    'LHR5': Stand(35, 35.7, -.46, 15),
    'LAX': Stand(35.3, 55.8, .32, 45.71, 13.12, 24),
    'DEN': Stand(39, 36.6, -.51, 27, 12.8, 23),
    'PHX': Stand(37, 47.3, .13, 32, 12.1, 23),
    'BKK': Stand(40, 32.8, .28, 16.16),
    'TPE1': Stand(31, 22, -.43, 7.5),
    'BKKS1': Stand(34, 39, -.21, 25, 11.23, 22),
    'BOM2': Stand(34, 34.7, .43, 18),
    'DEL3': Stand(38, 41.3, -.43, 27, 11.9, 23),
    'DXBB': Stand(36, 39.1, .48, 27),
    'DOH': Stand(36, 25.8, .26, 15.77),
    'KULH': Stand(36, 45.9, -.36, 27),
    'SIN1': Stand(34, 39.6, -.45, 20.12, 12.45, 22),
    'SIN3': Stand(35.75, 35.5, .48, 16.08, 12, 23),
    'SIN4': Stand(33, 22.7, .22, 11.51, 11.77, 21),
}
