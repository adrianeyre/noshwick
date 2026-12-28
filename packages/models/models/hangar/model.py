"""A small round-topped hangar in cream and sky blue, with its doors ajar and a little aeroplane peeping out."""

import math

from airport import plane_sign, prop
from city import lamp, window
from kit import metal, paint, plain
from school import bar
from shop import put, spot

HALF, WALL, RISE = 2.86, 2.0, 2.24


def arc(kit, grow=0.0, steps=28):
    """The round roof's outline, from one eave to the other."""
    count = kit.pick(steps, 16, 9)
    return [((HALF + grow) * math.cos(math.pi * i / count), WALL + (RISE + grow) * math.sin(math.pi * i / count)) for i in range(count + 1)]


def shell(kit, outer, inner, long, look, at, tint=0.5):
    """An arch with a thickness, along y, that stands on straight walls."""
    ring = [(outer[0][0], 0.1), *outer, (outer[-1][0], 0.1)]
    under = [(inner[0][0], 0.1), *inner, (inner[-1][0], 0.1)]
    vertices, count = [], len(ring)
    for y in (-long / 2, long / 2):
        vertices += [(x, y, z) for x, z in ring] + [(x, y, z) for x, z in under]
    faces = []
    for i in range(count - 1):
        a, b, c, d = i, i + 1, count + i + 1, count + i
        e = 2 * count
        faces += [(a, b, c, d), (e + a, e + d, e + c, e + b), (a, e + a, e + b, b), (d, c, e + c, e + d)]
    faces += [(0, count, 3 * count, 2 * count), (count - 1, 3 * count - 1, 4 * count - 1, 2 * count - 1)]
    data = kit.triangulated(kit.mesh(vertices, faces))
    data.set_sharp_from_angle(angle=math.radians(32))
    put(kit, spot(at), data, look, tint=tint)


def build(kit):
    blue, cream, red, dark, chrome = paint("sky", 0.36, edges=0.4), paint("cream", 0.42, edges=0.4), paint("barn red", 0.35, edges=0.4), plain("charcoal", 0.65), metal("steel", 0.3, 0.9)
    put(kit, spot((0, 0, 0.06)), kit.box((5.96, 5.3, 0.12), 0.04, 2), paint("#cfc6b6", 0.75), tint=0.5)
    shell(kit, arc(kit), arc(kit, -0.14), 4.9, blue, (0, 0.05, 0))
    # Ribs, like the ridges of corrugated iron, with a red one at each end.
    for i in range(7):
        y = -2.36 + 0.803 * i
        shell(kit, arc(kit, 0.075), arc(kit, -0.02), 0.24 if i in (0, 6) else 0.13, red if i in (0, 6) else cream, (0, y, 0), 0.55)
    # The back wall, with windows.
    back = [(x, z) for x, z in arc(kit, -0.1)]
    put(kit, spot((0, 2.36, 0)), kit.plate([(back[0][0], 0.1), *back, (back[-1][0], 0.1)], 0.14, 0.02, 1), cream, tint=0.6)
    for x in (-1.4, 0, 1.4):
        for part in window(kit, 0.9, 0.8, "sky", bars=(2, 2), sill=False):
            part.data.transform(spot((x, 2.43, 1.6), (0, 0, 180)))
    # The front: a cream gable with a round badge, and two sliding doors that stand half open.
    gable = [(x, z) for x, z in arc(kit, -0.1) if z > 2.42]
    put(kit, spot((0, -2.36, 0)), kit.plate(gable, 0.16, 0.02, 1), cream, tint=0.6)
    put(kit, spot((0, -2.47, 2.42)), kit.box((5.4, 0.16, 0.16), 0.04, 3), red, tint=0.5)
    put(kit, spot((0, -2.46, 3.3)), kit.rod(0.62, 0.1, 64, 0.025), paint("sunshine", 0.35), turn=(90, 0, 0), tint=0.6)
    put(kit, spot((0, -2.46, 3.3)), kit.ring(0.62, 0.05, 64, 10), red, turn=(90, 0, 0), tint=0.5)
    plane_sign(kit, spot((0, -2.53, 3.28)), 0.94, red, 0.05, 0)
    put(kit, spot((0, 0.3, 0.13)), kit.box((5.4, 4.1, 0.03), 0.01, 1), plain("#8b8691", 0.8, 50.0, 0.002), tint=0.5)
    lining = [(x * 0.97, z * 0.97) for x, z in back]
    put(kit, spot((0, 2.27, 0)), kit.plate([(lining[0][0], 0.1), *lining, (lining[-1][0], 0.1)], 0.04, 0.01, 1), plain("#4c5a68", 0.8), tint=0.3, density=0.4)
    for side in (-1, 1):
        put(kit, spot((side * 1.98, -2.5, 1.24)), kit.box((1.5, 0.12, 2.2), 0.04, 3), blue, tint=0.55)
        for i in range(4):
            put(kit, spot((side * 1.98 - 0.51 + 0.34 * i, -2.57, 1.24)), kit.box((0.07, 0.05, 2.06), 0.02, 2), cream, tint=0.55)
        put(kit, spot((side * 1.98, -2.585, 1.24), (0, side * 33, 0)), kit.box((0.1, 0.04, 2.42), 0.016, 2), red, tint=0.5)
        put(kit, spot((side * 1.36, -2.61, 1.2)), kit.box((0.07, 0.06, 0.4), 0.024, 2), chrome, tint=0.6)
        lamp(kit, (side * 1.55, -2.5, 2.78), 0.14, turn=(110, 0, 0))
    # The aeroplane inside: only its nose, propeller and wings can be seen.
    put(kit, spot((0, -1.5, 1.16)), kit.ball((1.1, 2.2, 1.06), 44), paint("sunshine", 0.26), tint=0.55)
    put(kit, spot((0, -0.9, 1.74)), kit.ball((0.72, 1.0, 0.66), 32), paint("#4d7a94", 0.12, edges=0), tint=0.5)
    put(kit, spot((0, -1.2, 1.0)), kit.box((4.4, 0.7, 0.12), 0.05, 3), paint("sunshine", 0.26), tint=0.5)
    prop(kit, spot((0, -2.56, 1.16), (0, 35, 0)), 0.78, paint("cream", 0.28), 3, "barn red")
    for side in (-1, 1):
        put(kit, spot((side * 0.48, -1.6, 0.36)), kit.rod(0.23, 0.15, 28, 0.05), dark, turn=(0, 90, 0), tint=0.5)
        bar(kit, [(side * 0.48, -1.6, 0.36), (side * 0.34, -1.6, 0.9)], 0.04, chrome)
    # A small flag on the roof.
    bar(kit, [(1.2, -2.2, 4.0), (1.2, -2.2, 4.56)], 0.03, chrome)
