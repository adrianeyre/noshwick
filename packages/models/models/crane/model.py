"""The Landmark: a tower crane in red and cream, with a cab, a jib on cables, and a crate of bricks on its hook."""

import math

from mathutils import Matrix

from building_site import beacon, beam, cab, concrete, iron, jib, lattice, pole, poles, warning
from city import lamp
from kit import metal, paint, plain, wood
from school import bolt
from shop import put, spot

MAST = -1.0
SIDE = 1.35
FOOT, HEAD = 1.0, 9.4
JIB = 10.55


def build(kit):
    red, cream, steel, dark = paint("barn red", 0.3, edges=0.5), paint("cream", 0.35, edges=0.45), metal("steel", 0.3), plain("charcoal", 0.5)
    # A broad concrete base with striped edges, which reaches as far as the jib does.
    kit.add(kit.box((7.4, 3.4, 0.5), 0.07, 4), concrete(), at=(0, 0, 0.25), tint=0.5)
    for y in (-1, 1):
        kit.add(kit.box((7.1, 0.06, 0.24), 0.02, 2), warning(width=0.24), at=(0, y * 1.69, 0.27), tint=0.5)
    for x in (-1, 1):
        kit.add(kit.box((0.06, 3.1, 0.24), 0.02, 2), warning(width=0.24), at=(x * 3.69, 0, 0.27), tint=0.5)
    # A steel cross under the mast, with blocks of ballast on it.
    kit.add(kit.box((3.5, 0.42, 0.3), 0.04, 3), red, at=(MAST, 0, 0.66), tint=0.45)
    kit.add(kit.box((0.42, 3.1, 0.3), 0.04, 3), red, at=(MAST, 0, 0.66), tint=0.45)
    for sx in (-1, 1):
        for sy in (-1, 1):
            for level, tint in enumerate((0.45, 0.6)):
                kit.add(kit.box((0.86, 0.72, 0.42), 0.06, 4), concrete("#d8d0c2"), at=(MAST + sx * 1.16, sy * 1.12, 0.72 + level * 0.44), tint=tint)
            kit.add(kit.tube([(MAST + sx * 1.16 - 0.1, sy * 1.12, 1.36), (MAST + sx * 1.16 - 0.08, sy * 1.12, 1.48), (MAST + sx * 1.16 + 0.08, sy * 1.12, 1.48), (MAST + sx * 1.16 + 0.1, sy * 1.12, 1.36)], [0.025, 0.025], segments=8, along=12), steel, tint=0.5)
            beam(kit, (MAST + sx * 1.5, sy * 0.0, 0.78), (MAST + sx * 0.6, sy * 0.6, 2.4), 0.13, 0.13, red, 0.03, 0.5)
    # The mast: red sections with a cream one at every third.
    sections = 6
    high = (HEAD - FOOT + 0.2) / sections
    for i in range(sections):
        base = Matrix.Translation((MAST, 0, FOOT - 0.2 + high * i))
        look = cream if i % 3 == 2 else red
        lattice(kit, base, high, SIDE, 2, 0.095, 0.05, look, ((16, 9, 5), (10, 6, 4)), ends=False)
        if kit.detail != "low":
            for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                kit.add(kit.box((0.27, 0.27, 0.13), 0.03, 2), iron(), at=(MAST + x * SIDE / 2, y * SIDE / 2, FOOT - 0.2 + high * i), tint=0.5, density=0.6)
        for a, b in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))):
            pole(kit, (MAST + a[0] * SIDE / 2, a[1] * SIDE / 2, FOOT - 0.2 + high * i), (MAST + b[0] * SIDE / 2, b[1] * SIDE / 2, FOOT - 0.2 + high * i), 0.06, look, (12, 7, 4), 0.45)
    # A ladder up the middle of the mast.
    for y in (-0.2, 0.2):
        pole(kit, (MAST, y, FOOT), (MAST, y, HEAD), 0.028, steel, (8, 5, 3))
    rungs = kit.pick(34, 24, 0)
    poles(kit, [((MAST, -0.2, FOOT + 0.2 + (HEAD - FOOT - 0.3) * i / rungs), (MAST, 0.2, FOOT + 0.2 + (HEAD - FOOT - 0.3) * i / rungs)) for i in range(rungs)], 0.02, steel, (6, 4, 3), capped=False)
    # The turntable, and a platform with a rail round it.
    kit.add(kit.box((1.95, 1.95, 0.16), 0.05, 3), iron(), at=(MAST, 0, HEAD + 0.02), tint=0.45)
    kit.add(kit.lathe([(0.0, 0.0), (0.92, 0.0), (0.95, 0.03), (0.95, 0.2), (0.86, 0.23), (0.86, 0.38), (0.0, 0.38)], 64, sharp=50), steel, at=(MAST, 0, HEAD + 0.1), tint=0.5)
    if kit.detail != "low":
        bolt(kit, [spot((MAST + 0.9 * math.cos(a), 0.9 * math.sin(a), HEAD + 0.3)) for a in [2 * math.pi * i / 24 for i in range(24)]], 0.035)
    kit.add(kit.box((1.5, 1.4, 0.42), 0.07, 4), red, at=(MAST, 0, HEAD + 0.68), tint=0.5)
    # The cab hangs beside the mast and looks along the jib.
    base = Matrix.Translation((MAST + 0.55, -1.14, HEAD - 0.12)) @ Matrix.Rotation(math.pi / 2, 4, "Z")
    cab(kit, base, (1.15, 1.5, 1.72), cream, sill=0.3, roof=red, lean=0.12)
    kit.add(kit.box((1.2, 0.5, 0.2), 0.04, 3), red, at=(MAST + 0.3, -0.7, HEAD + 0.72), tint=0.5)
    # The jib to the right, and a shorter one to the left with the weights on it.
    jib(kit, MAST + 0.5, 3.72, JIB, 0.86, 0.95, 5, red, 0.075, 0.042)
    kit.add(kit.box((0.1, 1.0, 0.34), 0.03, 2), cream, at=(3.72, 0, JIB + 0.05), tint=0.6)
    lamp(kit, (3.79, 0, JIB + 0.05), 0.09, colour="#e2402f", turn=(0, 90, 0))
    for y in (-0.43, 0.43):
        beam(kit, (MAST - 0.5, y, JIB), (-3.7, y, JIB), 0.14, 0.2, red, 0.03, 0.5)
    kit.add(kit.box((1.9, 1.0, 0.06), 0.014, 1), iron(), at=(-2.6, 0, JIB + 0.1), tint=0.5)
    for i in range(3):
        kit.add(kit.box((0.32, 1.5, 1.3), 0.06, 4), concrete("#d8d0c2"), at=(-3.5 + 0.36 * i, 0, JIB - 0.42), tint=0.4 + 0.12 * i)
    kit.add(kit.box((0.62, 0.72, 0.5), 0.07, 4), cream, at=(-2.15, 0, JIB + 0.38), tint=0.5)
    if kit.detail != "low":
        kit.add(kit.rod(0.27, 0.8, 32, 0.03), steel, at=(-2.5, 0, JIB + 0.4), turn=(90, 0, 0), tint=0.5)
    for y in (-0.52, 0.52):
        pole(kit, (-3.65, y, JIB + 0.85), (MAST - 0.7, y, JIB + 0.85), 0.03, paint("sunshine", 0.35), (10, 6, 4))
        for x in (-3.65, -2.65, MAST - 0.7):
            pole(kit, (x, y, JIB + 0.1), (x, y, JIB + 0.85), 0.03, paint("sunshine", 0.35), (10, 6, 4))
    # The head of the crane, from which cables hold both jibs.
    peak = 14.55
    for x, y in ((-0.55, -0.45), (0.55, -0.45), (0.55, 0.45), (-0.55, 0.45)):
        beam(kit, (MAST + x, y, HEAD + 0.8), (MAST + x * 0.12, y * 0.2, peak), 0.13, 0.13, cream, 0.03, 0.55)
    for s in (0.35, 0.6, 0.8):
        r = 1 - 0.88 * s
        z = HEAD + 0.8 + (peak - HEAD - 0.8) * s
        for a, b in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))):
            flat = 1 - 0.8 * s
            pole(kit, (MAST + a[0] * 0.55 * r, a[1] * 0.45 * flat, z), (MAST + b[0] * 0.55 * r, b[1] * 0.45 * flat, z), 0.04, cream, (10, 6, 4))
    kit.add(kit.box((0.5, 0.42, 0.26), 0.07, 4), red, at=(MAST, 0, peak + 0.04), tint=0.5)
    beacon(kit, (MAST, 0, peak + 0.16), 0.13, "barn red")
    for end, y in (((1.4, JIB + 0.98), 0.0), ((3.3, JIB + 0.98), 0.0), ((-3.4, JIB + 0.14), -0.4), ((-3.4, JIB + 0.14), 0.4)):
        pole(kit, (MAST, y * 0.3, peak + 0.02), (end[0], y, end[1]), 0.034, dark, (10, 6, 4))
        kit.add(kit.box((0.24, 0.12, 0.2), 0.04, 2), iron(), at=(end[0], y, end[1]), tint=0.5)
    # The trolley, the ropes, the hook and its load.
    hook = 2.55
    kit.add(kit.box((0.8, 1.02, 0.2), 0.05, 3), iron(), at=(hook, 0, JIB - 0.14), tint=0.5)
    for x in (-0.28, 0.28):
        for y in (-0.43, 0.43):
            kit.add(kit.rod(0.11, 0.09, 22, 0.02), steel, at=(hook + x, y, JIB - 0.12), turn=(90, 0, 0), tint=0.6)
    for x in (-0.16, 0.16):
        pole(kit, (hook + x, 0, JIB - 0.2), (hook + x, 0, 5.9), 0.028, dark, (8, 5, 3))
    kit.add(kit.box((0.56, 0.3, 0.62), 0.1, 5), warning(width=0.13), at=(hook, 0, 5.7), tint=0.5)
    kit.add(kit.rod(0.2, 0.36, 28, 0.03), steel, at=(hook, 0, 5.78), turn=(90, 0, 0), tint=0.5)
    kit.add(kit.tube([(hook, 0, 5.42), (hook, 0, 5.2), (hook + 0.14, 0, 5.06), (hook + 0.12, 0, 4.88), (hook - 0.04, 0, 4.82), (hook - 0.17, 0, 4.92)], [0.06, 0.06, 0.07, 0.065, 0.055, 0.03], segments=14, along=26), steel, tint=0.6)
    crate = 3.0
    for x in (-0.72, 0.72):
        for y in (-0.52, 0.52):
            pole(kit, (hook, 0, 4.88), (hook + x, y, crate + 0.95), 0.03, dark, (8, 5, 3))
    kit.add(kit.box((1.6, 1.2, 0.14), 0.03, 2), wood("oak"), at=(hook, 0, crate), tint=0.4)
    for z in (0.2, 0.47, 0.74):
        for y in (-0.57, 0.57):
            kit.add(kit.box((1.6, 0.07, 0.2), 0.02, 2, 0.003), wood("oak"), at=(hook, y, crate + z), tint=0.4 + 0.3 * z)
        for x in (-0.77, 0.77):
            kit.add(kit.box((0.07, 1.08, 0.2), 0.02, 2, 0.003), wood("oak"), at=(hook + x, 0, crate + z), tint=0.7 - 0.3 * z)
    for x in (-0.76, 0.76):
        for y in (-0.56, 0.56):
            kit.add(kit.box((0.13, 0.13, 0.96), 0.025, 2), wood("dark oak"), at=(hook + x, y, crate + 0.46), tint=0.5)
    for i in range(5):
        for k in range(3):
            kit.add(kit.box((0.27, 0.32, 0.2), 0.025, 2), paint("#c4644a", 0.85, edges=0.5), at=(hook - 0.58 + 0.29 * i, -0.35 + 0.35 * k, crate + 0.8 + 0.05 * ((i * 2 + k) % 3)), turn=(0, 0, (i * 5 + k * 7) % 9 - 4), tint=0.3 + 0.1 * ((i + k * 2) % 5))
    # At the foot: a control box, and a fence with a gate at the right-hand end.
    kit.add(kit.box((0.62, 0.42, 0.95), 0.05, 4), cream, at=(0.75, 0.9, 0.98), tint=0.5)
    kit.add(kit.box((0.44, 0.05, 0.56), 0.03, 3), red, at=(0.75, 0.68, 1.06), tint=0.6)
    yellow = paint("sunshine", 0.35, edges=0.45)
    posts = [(3.45, -1.45), (3.45, 0.0), (3.45, 1.45), (2.0, 1.45), (2.0, -1.45)]
    for x, y in posts:
        pole(kit, (x, y, 0.5), (x, y, 1.42), 0.05, yellow, (12, 7, 4))
    for z in (0.95, 1.36):
        for (x1, y1), (x2, y2) in zip([posts[4], *posts], posts[:4]):
            pole(kit, (x1, y1, z), (x2, y2, z), 0.036, yellow, (10, 6, 4))
