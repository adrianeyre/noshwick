"""The trolley that runs along beneath the jib of the working crane, with four wheels and two pulleys."""

from building_site import iron
from kit import metal, paint


def build(kit):
    yellow, steel = paint("sunshine", 0.32, edges=0.5), metal("steel", 0.3)
    for y in (-0.58, 0.58):
        kit.add(kit.box((1.56, 0.1, 0.26), 0.035, 3), yellow, at=(0, y, 0.36), tint=0.5)
        for x in (-0.55, 0.55):
            kit.add(kit.rod(0.15, 0.1, 28, 0.025), steel, at=(x, y * 0.92, 0.46), turn=(90, 0, 0), tint=0.5)
            kit.add(kit.rod(0.05, 0.2, 14, 0.015), iron(), at=(x, y, 0.42), turn=(90, 0, 0), tint=0.6)
    for x in (-0.5, 0.5):
        kit.add(kit.box((0.16, 1.2, 0.16), 0.03, 3), yellow, at=(x, 0, 0.3), tint=0.45)
    kit.add(kit.box((1.0, 0.5, 0.1), 0.03, 2), iron(), at=(0, 0, 0.26), tint=0.5)
    for x in (-0.17, 0.17):
        kit.add(kit.lathe([(0.0, -0.06), (0.2, -0.06), (0.16, 0.0), (0.2, 0.06), (0.0, 0.06)], 32, sharp=40), steel, at=(x, 0, 0.21), turn=(90, 0, 0), tint=0.55)
    for y in (-0.1, 0.1):
        kit.add(kit.box((0.66, 0.05, 0.26), 0.02, 2), iron(), at=(0, y, 0.2), tint=0.45)
