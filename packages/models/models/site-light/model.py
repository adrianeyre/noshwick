"""A tower of four floodlights on a yellow stand with three legs."""

import math

from mathutils import Matrix

from building_site import beam, iron, pole
from city import dome
from kit import metal, paint, plain
from shop import put, spot


def build(kit):
    yellow, dark = paint("sunshine", 0.32, edges=0.5), iron()
    # Four feet on a cross.
    for i in range(4):
        a = math.radians(45 + 90 * i)
        x, y = 0.86 * math.cos(a), 0.8 * math.sin(a)
        beam(kit, (0, 0, 0.32), (x, y, 0.07), 0.1, 0.1, yellow, 0.025, 0.5)
        kit.add(kit.rod(0.13, 0.06, 24, 0.018), dark, at=(x, y, 0.035), tint=0.5)
        pole(kit, (0.05 * math.cos(a), 0.05 * math.sin(a), 0.95), (x * 0.62, y * 0.62, 0.18), 0.026, dark, (10, 7, 4))
    kit.add(kit.box((0.5, 0.36, 0.42), 0.06, 4), yellow, at=(0, 0.0, 0.5), tint=0.55)
    kit.add(kit.box((0.3, 0.05, 0.2), 0.02, 2), dark, at=(0, -0.18, 0.52), tint=0.5)
    for x, colour in ((-0.07, "leaf"), (0.07, "barn red")):
        kit.add(kit.rod(0.032, 0.05, 16, 0.012), paint(colour, 0.25), at=(x, -0.2, 0.52), turn=(90, 0, 0), tint=0.6)
    # A mast in three sections, each thinner than the last.
    for low, high, r in ((0.6, 1.35, 0.075), (1.3, 1.95, 0.058), (1.9, 2.5, 0.042)):
        pole(kit, (0, 0, low), (0, 0, high), r, metal("steel", 0.32, 0.8), (22, 12, 6), 0.6)
        kit.add(kit.rod(r * 1.4, 0.07, 22, 0.015), dark, at=(0, 0, high - 0.03), tint=0.5)
    # The lamps, in two rows on a frame.
    head = spot((0, -0.02, 2.55), (12, 0, 0))
    for z in (-0.2, 0.2):
        beam(kit, (-0.7, 0.06, z), (0.7, 0.06, z), 0.05, 0.06, yellow, 0.014, 0.5, matrix=head)
    for x in (-0.05, 0.05):
        beam(kit, (x, 0.08, -0.24), (x, 0.08, 0.24), 0.05, 0.05, yellow, 0.014, 0.45, matrix=head)
    for x in (-0.39, 0.39):
        for z in (-0.2, 0.2):
            at = head @ spot((x, 0, z))
            put(kit, at, kit.box((0.66, 0.2, 0.36), 0.06, 5), dark, (0, -0.06, 0), tint=0.5)
            put(kit, at, kit.box((0.58, 0.05, 0.28), 0.04, 4), metal("steel", 0.2, 0.7), (0, -0.155, 0), tint=0.6)
            put(kit, at, kit.box((0.52, 0.04, 0.22), 0.05, 5), paint("#fff1b8", 0.12, edges=0), (0, -0.168, 0), tint=0.85, density=1.2)
            for i in range(kit.pick(5, 3, 0)):
                put(kit, at, kit.box((0.02, 0.09, 0.28), 0.006, 1), dark, (-0.22 + 0.44 * i / max(1, kit.pick(4, 2, 1)), 0.06, 0), tint=0.6, density=0.6)
    # The cable, coiled round a hook.
    kit.add(kit.tube([(0.0, 0.05, 2.3), (0.16, 0.1, 1.9), (0.1, 0.12, 1.4), (0.2, 0.12, 0.95), (0.16, 0.1, 0.65)], [0.018, 0.018], segments=8, along=26), plain("charcoal", 0.6), tint=0.5)
