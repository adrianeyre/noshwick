"""A leaf-green bicycle on its stand, with a basket, mudguards, a bell and a saddle bag."""

import math

from mathutils import Matrix, Vector

from kit import metal, paint, plain, rubber, wood
from school import bar


def wheel(kit, y):
    chrome = metal("steel", 0.25)
    lie, at = (0, 90, 0), (0, y, 0.4)
    kit.add(kit.ring(0.352, 0.046, 60, 14), rubber(), at=at, turn=lie, tint=0.5, density=0.8)
    kit.add(kit.ring(0.312, 0.024, 52, 8), chrome, at=at, turn=lie, tint=0.6)
    kit.add(kit.rod(0.045, 0.17, 18, 0.01), chrome, at=at, turn=lie, tint=0.5)
    count = kit.pick(16, 12, 8)
    for i in range(count):
        a = 2 * math.pi * i / count
        side = 0.045 if i % 2 else -0.045
        bar(kit, [(side, y + 0.035 * math.cos(a + 0.5), 0.4 + 0.035 * math.sin(a + 0.5)), (0, y + 0.3 * math.cos(a), 0.4 + 0.3 * math.sin(a))], kit.pick(0.007, 0.009, 0.012), chrome, segments=6 if kit.detail == "high" else 5, density=0.5)


def guard(kit, y, start, end, look):
    """A mudguard over a wheel, between two angles from the ground behind it."""
    steps, vertices, faces = kit.pick(22, 11, 7), [], []
    across = kit.pick(6, 3, 2)
    for i in range(steps + 1):
        a = math.radians(start + (end - start) * i / steps)
        for lift in (0.0, 0.014):
            for j in range(across + 1):
                x = -1 + 2 * j / across
                r = 0.44 - 0.03 * x * x + lift
                vertices.append((x * 0.07, y + r * math.cos(a), 0.4 + r * math.sin(a)))
    row = 2 * (across + 1)
    ring = [*range(across + 1), *range(row - 1, across, -1)]
    for i in range(steps):
        faces += [(i * row + a, i * row + b, (i + 1) * row + b, (i + 1) * row + a) for a, b in zip(ring, ring[1:] + ring[:1])]
    faces += [tuple(ring), tuple(steps * row + a for a in reversed(ring))]
    kit.add(kit.triangulated(kit.mesh(vertices, faces)), look, tint=0.55)


def build(kit):
    green, chrome, brown, dark = paint("leaf", 0.25, edges=0.4), metal("steel", 0.22), plain("dark oak", 0.55, 50.0), plain("charcoal", 0.6)
    front, back = -0.63, 0.6
    wheel(kit, front)
    wheel(kit, back)
    guard(kit, front, 30, 165, green)
    guard(kit, back, 15, 160, green)
    # The frame, with a low, curved top tube.
    crank, seat, head_low, head_top = (0, 0.06, 0.36), (0, 0.27, 0.86), (0, -0.43, 0.74), (0, -0.37, 0.98)
    bar(kit, [head_low, (0, -0.2, 0.52), crank], 0.036, green, along=12)
    bar(kit, [head_top, (0, -0.12, 0.72), (0, 0.17, 0.62)], 0.03, green, along=12)
    bar(kit, [crank, seat], 0.034, green)
    bar(kit, [(0, -0.45, 0.68), (0, -0.355, 1.03)], 0.044, green, tint=0.6)
    for x in (-0.075, 0.075):
        bar(kit, [(x, back, 0.4), (x * 0.8, 0.3, 0.37), (x * 0.3, 0.06, 0.36)], 0.019, green, along=8)
        bar(kit, [(x, back, 0.4), (x * 0.5, 0.25, 0.8)], 0.017, green, along=4)
        bar(kit, [(x, front, 0.4), (x, -0.5, 0.64), (x * 0.4, -0.455, 0.72)], 0.021, green, along=10)
    # Pedals and chain.
    kit.add(kit.lathe([(0.0, 0.012), (0.11, 0.012), (0.125, 0.0), (0.11, -0.012), (0.0, -0.012)], 32, sharp=50), chrome, at=(0.075, 0.06, 0.36), turn=(0, 90, 0), tint=0.6)
    if kit.detail != "low":
        kit.add(kit.tube([(0.075, 0.06, 0.475), (0.075, 0.6, 0.45), (0.075, 0.65, 0.4), (0.075, 0.6, 0.35), (0.075, 0.06, 0.245)], [0.01, 0.01], segments=6, along=20), dark, density=0.6)
    for side in (-1, 1):
        bar(kit, [(side * 0.09, 0.06, 0.36), (side * 0.12, 0.06 + side * 0.13, 0.36 - side * 0.09)], 0.017, chrome)
        kit.add(kit.box((0.14, 0.09, 0.034), 0.013, 2), dark, at=(side * 0.2, 0.06 + side * 0.13, 0.36 - side * 0.09), tint=0.5)
        # The handlebar.
        bar(kit, [(0, -0.37, 1.13), (side * 0.12, -0.4, 1.17), (side * 0.28, -0.34, 1.19), (side * 0.33, -0.18, 1.16)], 0.02, chrome, along=16)
        bar(kit, [(side * 0.315, -0.27, 1.18), (side * 0.345, -0.11, 1.145)], 0.033, brown, segments=16)
    bar(kit, [(0, -0.36, 1.0), (0, -0.37, 1.14)], 0.024, chrome)
    kit.add(kit.lathe([(0.0, 0.04), (0.03, 0.034), (0.046, 0.01), (0.048, 0.0), (0.0, 0.0)], 20, sharp=60), metal("sunshine", 0.2), at=(-0.17, -0.385, 1.2), tint=0.7)
    # The saddle and its bag.
    kit.add(kit.blob([((0, 0.38, 1.03), (0.26, 0.2, 0.09)), ((0, 0.28, 1.035), (0.18, 0.2, 0.08)), ((0, 0.19, 1.035), (0.1, 0.16, 0.075)), ((0, 0.12, 1.03), (0.075, 0.12, 0.07))], 0.014, 4, kit.pick(700, 260, 90)), brown, tint=0.5)
    bar(kit, [seat, (0, 0.31, 1.0)], 0.022, chrome)
    kit.add(kit.box((0.2, 0.11, 0.12), 0.035, 3), plain("barn red", 0.6), at=(0, 0.47, 0.93), turn=(-12, 0, 0), tint=0.5)
    # The basket is woven from two rows of rods.
    straw = wood("straw")
    low, high = ((0.15, 0.11), 0.83), ((0.2, 0.15), 1.08)
    middle = lambda z: -0.63 - (z - 0.83) * 0.12
    loop = lambda size, z: [(size[0] * math.copysign(abs(math.cos(a)) ** 0.6, math.cos(a)), middle(z) + size[1] * math.copysign(abs(math.sin(a)) ** 0.6, math.sin(a)), z) for a in [2 * math.pi * i / 16 for i in range(17)]]
    for share in kit.pick((0, 0.2, 0.4, 0.6, 0.8, 1.0), (0, 0.33, 0.66, 1.0), (0, 0.5, 1.0)):
        size = [a + (b - a) * share for a, b in zip(low[0], high[0])]
        kit.add(kit.tube(loop(size, 0.83 + 0.25 * share), [0.016 if share in (0, 1.0) else 0.011] * 2, segments=8, along=32), straw, tint=0.4 + 0.3 * share)
    for i in range(kit.pick(16, 12, 8)):
        a = 2 * math.pi * i / kit.pick(16, 12, 8)
        spot = lambda size, z: (size[0] * math.copysign(abs(math.cos(a)) ** 0.6, math.cos(a)), middle(z) + size[1] * math.copysign(abs(math.sin(a)) ** 0.6, math.sin(a)), z)
        bar(kit, [spot(low[0], 0.83), spot(high[0], 1.08)], 0.011, straw, segments=6, tint=0.6)
    kit.add(kit.box((0.3, 0.22, 0.025), 0.01, 1), straw, at=(0, middle(0.83), 0.83), tint=0.5)
    kit.add(kit.box((0.26, 0.05, 0.2), 0.012, 2), plain("sky", 0.6), at=(0, middle(1.0) - 0.03, 0.98), turn=(8, 0, 0), tint=0.5)
    kit.add(kit.box((0.24, 0.05, 0.22), 0.012, 2), plain("pumpkin", 0.6), at=(0.01, middle(1.0) + 0.04, 0.99), turn=(4, 0, 0), tint=0.5)
    # A lamp, a reflector and a stand with a leg on each side.
    kit.add(kit.lathe([(0.0, 0.05), (0.04, 0.05), (0.055, 0.03), (0.05, -0.02), (0.02, -0.06), (0.0, -0.06)], 22, sharp=60), chrome, at=(0, -0.5, 0.79), turn=(90, 0, 0), tint=0.6)
    kit.add(kit.rod(0.035, 0.02, 16, 0.006), paint("#e2402f", 0.15), at=(0, 1.02, 0.6), turn=(80, 0, 0), tint=0.7)
    for x in (-1, 1):
        bar(kit, [(x * 0.06, 0.62, 0.36), (x * 0.24, 0.74, 0.02), (x * 0.32, 0.74, 0.015)], 0.017, chrome, along=8)
