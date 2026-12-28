"""The part of the working crane that turns: a long jib, a short one with weights, a cab, and the head whose cables hold
them. Its tower is 12 m to the left of its middle, and the jib points along x. It starts 11.6 m above the ground."""

import math

from mathutils import Matrix

from building_site import beacon, beam, cab, concrete, iron, jib, pole
from city import lamp
from kit import metal, paint, plain

MAST = -12
CHORD, PEAK = 1.75, 6.1
TIP, TAIL = MAST + 32.8, MAST - 8.8


def build(kit):
    yellow, cream, dark = paint("sunshine", 0.32, edges=0.5), paint("cream", 0.35, edges=0.45), plain("charcoal", 0.5)
    slim = ((10, 6, 4), (7, 4, 3))
    kit.add(kit.lathe([(0.0, 0.0), (0.78, 0.0), (0.84, 0.05), (0.84, 0.26), (0.0, 0.26)], 48, sharp=50), iron(), at=(MAST, 0, 0), tint=0.5)
    kit.add(kit.box((1.6, 1.6, 0.5), 0.07, 4), yellow, at=(MAST, 0, 0.5), tint=0.5)
    kit.add(kit.box((1.1, 1.1, 1.1), 0.05, 3), yellow, at=(MAST, 0, 1.25), tint=0.55)
    # The cab is under the jib, in front of the mast, where the driver sees the hook.
    cab(kit, Matrix.Translation((MAST + 1.5, 0, 0.12)) @ Matrix.Rotation(math.pi / 2, 4, "Z"), (1.4, 1.4, 1.62), cream, sill=0.3, roof=yellow, lean=0.12)
    # The long jib gets lighter towards its end.
    jib(kit, MAST + 0.6, MAST + 16.6, CHORD, 1.1, 1.15, 10, yellow, 0.075, 0.042, slim)
    jib(kit, MAST + 16.6, TIP, CHORD, 1.1, 1.15, 10, yellow, 0.06, 0.036, slim)
    kit.add(kit.box((0.14, 1.3, 0.4), 0.04, 3), cream, at=(TIP + 0.05, 0, CHORD + 0.05), tint=0.6)
    lamp(kit, (TIP + 0.14, 0, CHORD + 0.05), 0.11, colour="#e2402f", turn=(0, 90, 0))
    # The short jib, with a walkway, a winch and blocks of concrete.
    for y in (-0.5, 0.5):
        beam(kit, (MAST - 0.6, y, CHORD), (TAIL, y, CHORD), 0.16, 0.24, yellow, 0.035, 0.5)
    for i in range(8):
        x = MAST - 1.1 - i * 1.05
        beam(kit, (x, -0.5, CHORD), (x, 0.5, CHORD), 0.08, 0.12, yellow, 0.02, 0.45)
    kit.add(kit.box((5.0, 0.8, 0.05), 0.012, 1), iron(), at=(MAST - 3.4, 0, CHORD + 0.12), tint=0.5)
    for i in range(5):
        kit.add(kit.box((0.42, 1.7, 1.55), 0.07, 4), concrete("#d8d0c2"), at=(TAIL + 0.3 + 0.47 * i, 0, CHORD - 0.5), tint=0.4 + 0.07 * i)
    kit.add(kit.box((0.9, 0.86, 0.66), 0.08, 4), cream, at=(MAST - 5.0, 0, CHORD + 0.48), tint=0.5)
    kit.add(kit.rod(0.3, 0.84, 30, 0.03), metal("steel", 0.3), at=(MAST - 4.1, 0, CHORD + 0.5), turn=(90, 0, 0), tint=0.5)
    rail = paint("#fbf6ea", 0.4)
    for y in (-0.6, 0.6):
        for z in (0.55, 1.0):
            pole(kit, (MAST - 0.9, y, CHORD + z), (MAST - 6.2, y, CHORD + z), 0.03, rail, (8, 5, 3))
        for i in range(5):
            pole(kit, (MAST - 0.9 - 1.325 * i, y, CHORD + 0.1), (MAST - 0.9 - 1.325 * i, y, CHORD + 1.0), 0.03, rail, (8, 5, 3))
    # The head.
    low = CHORD + 0.1
    corners = [(-0.5, -0.5), (0.5, -0.5), (0.5, 0.5), (-0.5, 0.5)]
    for x, y in corners:
        beam(kit, (MAST + x, y, low), (MAST + x * 0.14, y * 0.2, PEAK), 0.14, 0.14, yellow, 0.03, 0.55)
    for s in (0.3, 0.55, 0.76):
        r, q, z = 1 - 0.86 * s, 1 - 0.8 * s, low + (PEAK - low) * s
        for a, b in zip(corners, corners[1:] + corners[:1]):
            pole(kit, (MAST + a[0] * r, a[1] * q, z), (MAST + b[0] * r, b[1] * q, z), 0.042, yellow, (9, 6, 4))
    kit.add(kit.box((0.5, 0.42, 0.24), 0.07, 4), yellow, at=(MAST, 0, PEAK + 0.02), tint=0.5)
    beacon(kit, (MAST, 0, PEAK + 0.12), 0.11, "barn red")
    for x, z, ys in ((MAST + 11.8, CHORD + 1.2, (0.0,)), (MAST + 25.4, CHORD + 1.2, (0.0,)), (TAIL + 1.2, CHORD + 0.2, (-0.5, 0.5))):
        for y in ys:
            pole(kit, (MAST, y * 0.3, PEAK), (x, y, z), 0.045, dark, (8, 5, 3))
            kit.add(kit.box((0.3, 0.14, 0.24), 0.05, 2), iron(), at=(x, y, z), tint=0.5)
