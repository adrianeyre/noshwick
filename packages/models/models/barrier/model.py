"""A red and cream striped barrier on yellow feet, with two amber lamps on top."""

from building_site import beacon, iron, warning
from kit import paint


def build(kit):
    yellow = paint("sunshine", 0.35, edges=0.5)
    for z, high in ((0.73, 0.26), (0.38, 0.2)):
        kit.add(kit.box((2.16, 0.075, high), 0.026, 3), warning("barn red", "cream", 0.2), at=(0, 0, z), tint=0.5)
    for x in (-0.82, 0.82):
        kit.add(kit.box((0.12, 0.1, 0.92), 0.025, 3), yellow, at=(x, 0.06, 0.47), tint=0.55)
        kit.add(kit.plate([(-0.25, 0.0), (0.25, 0.0), (0.25, 0.07), (0.09, 0.16), (-0.09, 0.16), (-0.25, 0.07)], 0.2, 0.025, 3), yellow, at=(x, 0, 0), turn=(0, 0, 90), tint=0.5)
        for y in (-0.19, 0.19):
            kit.add(kit.box((0.23, 0.1, 0.03), 0.012, 1), iron(), at=(x, y, 0.016), tint=0.4)
        beacon(kit, (x, 0.05, 0.92), 0.075)
        if kit.detail != "low":
            for z in (0.38, 0.73):
                kit.add(kit.rod(0.032, 0.03, 16, 0.01), iron(), at=(x, -0.045, z), turn=(90, 0, 0), tint=0.7)
