"""The Bedroom's Landmark: a giant painted wardrobe. Clothes hang in the open middle, between two tall doors with stars.
A moon and stars stand on its cornice, and a suitcase and hat boxes on its top."""

import math

from bedroom import bands, checks, dots, folded, foot, heart, knob, panel, silver, star
from kit import metal, paint, plain, wood
from school import canvas
from shop import put, spot

WIDE, DEEP = 6.5, 2.9
FLOOR, TOP = 1.72, 6.05


def body(kit, blue, cream, oak):
    kit.add(kit.box((WIDE + 0.24, DEEP + 0.2, 0.3), 0.08, 5), cream, at=(0, 0.1, 0.42), tint=0.55, grain=0)
    for x in (-2.9, -1.0, 1.0, 2.9):
        for y in (-1.1, 1.3):
            foot(kit, (x, y, 0), 0.25, 0.3, oak)
    # Sides, inner walls, back, floor and ceiling.
    for x in (-WIDE / 2 + 0.1, WIDE / 2 - 0.1):
        kit.add(kit.box((0.2, DEEP, TOP - 0.4), 0.05, 4), blue, at=(x, 0.1, 0.5 + (TOP - 0.4) / 2), tint=0.5, grain=2)
    for x in (-1.02, 1.02):
        kit.add(kit.box((0.14, DEEP - 0.1, TOP - FLOOR), 0.03, 3), blue, at=(x, 0.12, (TOP + FLOOR) / 2), tint=0.55, grain=2)
    kit.add(kit.box((WIDE - 0.2, 0.12, TOP - 0.5), 0.03, 2), blue, at=(0, DEEP / 2 + 0.04, 0.55 + (TOP - 0.5) / 2), tint=0.45, grain=2)
    kit.add(kit.box((1.94, 0.06, TOP - FLOOR), 0.01, 1), plain("#f2d9a8", 0.8), at=(0, DEEP / 2 - 0.06, (TOP + FLOOR) / 2), tint=0.55)
    kit.add(kit.box((WIDE - 0.3, DEEP - 0.1, 0.16), 0.03, 3), oak, at=(0, 0.1, FLOOR - 0.06), tint=0.55, grain=0)
    # Behind the doors and drawers it is solid, because nobody can see in.
    for x in (-2.1, 2.1):
        kit.add(kit.box((2.0, DEEP - 0.3, TOP - FLOOR), 0.02, 1), blue, at=(x, 0.18, (TOP + FLOOR) / 2), tint=0.4, density=0.3)
    kit.add(kit.box((WIDE - 0.3, DEEP - 0.3, 1.1), 0.02, 1), blue, at=(0, 0.18, 1.1), tint=0.4, density=0.3)
    # Panels on the sides and the back.
    for side in (-1, 1):
        for z, high in ((1.12, 0.84), (2.95, 2.3), (5.2, 1.7)):
            face = spot((side * (WIDE / 2 - 0.02), 0.1, z), (0, 0, side * 90))
            panel(kit, face, DEEP - 0.5, high, cream, blue, 0.07, 0.13)
        for z, size in ((2.95, 0.62), (5.2, 0.5)):
            kit.add(kit.plate(star(size), 0.05, 0.016, 2), paint("sunshine", 0.35), at=(side * (WIDE / 2 + 0.035), 0.1, z), turn=(0, 0, 90), tint=0.6)
    for x in (-2.1, 0.0, 2.1):
        panel(kit, spot((x, DEEP / 2 + 0.08, 3.4), (0, 0, 180)), 1.96, 5.1, cream, blue, 0.07, 0.13)
        kit.add(kit.plate(heart(0.8) if x == 0 else star(0.5), 0.05, 0.016, 2), paint("barn red" if x == 0 else "sunshine", 0.35), at=(x, DEEP / 2 + 0.14, 3.8), turn=(0, 0, 180), tint=0.6)


def fronts(kit, blue, cream, oak):
    brass = metal("sunshine", 0.25, 0.85)
    front = -DEEP / 2 + 0.1
    # Three wide drawers along the foot.
    for x in (-2.1, 0.0, 2.1):
        panel(kit, spot((x, front, 1.12)), 2.02, 0.98, cream, wood("blossom", painted=True), 0.14, 0.13, 0.035)
        for side in (-1, 1):
            knob(kit, spot((x + side * 0.55, front - 0.07, 1.12)), 0.115, brass)
    # Doors: the left has a quilted star, the right a mirror.
    for side in (-1, 1):
        x = side * 2.1
        put(kit, spot((x, front, (TOP + FLOOR) / 2 + 0.03)), kit.box((2.02, 0.14, TOP - FLOOR - 0.02), 0.04, 4), blue, tint=0.55, grain=2)
        door = spot((x, front - 0.07, (TOP + FLOOR) / 2 + 0.03))
        for px, pz, w, h in ((0, 2.02, 1.98, 0.2), (0, -2.02, 1.98, 0.2), (-0.89, 0, 0.2, 3.86), (0.89, 0, 0.2, 3.86)):
            put(kit, door, kit.box((w, 0.1, h), 0.035, 4), cream, (px, -0.03, pz), tint=0.6, grain=0 if w > h else 2)
        # An arch in each door.
        steps = kit.steps(32, 10)
        arch = lambda half, low, high: [(-half, low), (half, low), *[(half * math.cos(math.pi * i / steps), high + half * math.sin(math.pi * i / steps)) for i in range(steps + 1)]]
        put(kit, door, kit.plate(arch(0.66, -1.72, 1.0), 0.07, 0.02, 3), wood("sunshine", painted=True), (0, -0.02, 0), tint=0.55, grain=2)
        if side > 0:
            put(kit, door, kit.plate(arch(0.55, -1.61, 1.0), 0.06, 0.008, 1), silver(2.0, 5.6, ((-0.4, 0.2), (-0.86, 0.08))), (0, -0.036, 0), tint=0.5, density=0.6)
        else:
            put(kit, door, kit.plate(arch(0.55, -1.61, 1.0), 0.06, 0.012, 2), wood("#3f7fbf", painted=True), (0, -0.036, 0), tint=0.5, grain=2)
            for px, pz, size in ((0, 0.72, 0.38), (-0.22, 0.05, 0.17), (0.25, -0.12, 0.13), (0.0, -0.55, 0.24), (-0.27, -0.95, 0.12), (0.23, -1.12, 0.18), (0.27, 0.27, 0.1)):
                put(kit, door, kit.plate(star(size), 0.05, 0.014, 2), paint("sunshine" if size > 0.15 else "cream", 0.32), (px, -0.08, pz), tint=0.65)
        # A long handle and three hinges.
        hx = -side * 0.89
        put(kit, door, kit.tube([(hx, -0.07, -0.42), (hx, -0.2, -0.34), (hx, -0.22, -0.05), (hx, -0.2, 0.24), (hx, -0.07, 0.32)], [0.04, 0.05, 0.055, 0.05, 0.04], segments=16, along=26), brass, tint=0.6)
        for pz in (-1.6, 0.0, 1.6):
            put(kit, door, kit.rod(0.055, 0.34, 18, 0.015), brass, (side * 1.03, -0.05, pz), tint=0.5)


def dress(kit, base, outline, thick, look, trim=None):
    """A piece of clothing on a hanger, seen side on: an outline with soft edges."""
    put(kit, base, kit.plate(outline, thick, thick * 0.42, 4), look, tint=0.55, density=0.9)
    if trim:
        low = min(z for _, z in outline)
        wide = max(x for x, z in outline if z < low + 0.1)
        put(kit, base, kit.box((wide * 2.02, thick * 1.08, 0.11), 0.045, 3), trim, (0, 0, low + 0.07), tint=0.6)


def inside(kit, oak):
    steel = metal("steel", 0.28, 0.8)
    kit.add(kit.box((1.9, DEEP - 0.3, 0.1), 0.03, 3), oak, at=(0, 0.14, 5.25), tint=0.55, grain=0)
    kit.add(kit.rod(0.055, 1.92, 22, 0.01), steel, at=(0, -0.45, 5.0), turn=(0, 90, 0), tint=0.5)
    shirt = [(-0.36, 0), (0.36, 0), (0.37, 1.1), (0.6, 0.72), (0.76, 0.86), (0.48, 1.44), (0.14, 1.56), (-0.14, 1.56), (-0.48, 1.44), (-0.76, 0.86), (-0.6, 0.72), (-0.37, 1.1)]
    frock = [(-0.78, 0), (0.78, 0), (0.3, 1.2), (0.36, 1.62), (0.5, 1.72), (0.4, 1.98), (0.14, 2.06), (-0.14, 2.06), (-0.4, 1.98), (-0.5, 1.72), (-0.36, 1.62), (-0.3, 1.2)]
    coat = [(-0.55, 0), (0.55, 0), (0.44, 1.3), (0.62, 0.8), (0.8, 0.9), (0.56, 1.9), (0.16, 2.06), (-0.16, 2.06), (-0.56, 1.9), (-0.8, 0.9), (-0.62, 0.8), (-0.44, 1.3)]
    row = [
        (coat, 0.2, canvas("barn red"), None), (frock, 0.17, dots("sunshine", "cream", 0.26, 0.22), plain("barn red", 0.8)),
        (shirt, 0.15, bands("cream", "sky", 0.22, 0.5, 2), None), (frock, 0.17, plain("blossom", 0.85, 24.0, 0.0015), plain("cream", 0.85)),
        (coat, 0.2, canvas("#3f6fa8"), None), (shirt, 0.15, checks("deep leaf", "cream", 0.24), None),
    ]
    for i, (outline, thick, look, trim) in enumerate(row):
        x = -0.77 + 0.31 * i
        tall = max(z for _, z in outline)
        # Turned so that a little of each front shows.
        base = spot((x, -0.42, 4.78 - tall), (0, 0, -58 + 4 * (i % 3)), 1.0)
        dress(kit, base, outline, thick, look, trim)
        kit.add(kit.tube([(x, -0.42, 4.74), (x, -0.42, 4.95), (x, -0.39, 5.05), (x, -0.45, 5.085), (x, -0.5, 5.04)], [0.018, 0.018], segments=8, along=16), steel, tint=0.6)
    # Jumpers on the shelf, and shoes and a box on the floor.
    for x, stack in ((-0.48, ("sky", "sunshine", "barn red")), (0.46, ("leaf", "cream"))):
        z = 5.3
        for colour in stack:
            folded(kit, spot((x, -0.62, z)), (0.82, 0.9, 0.2), plain(colour, 0.88, 24.0, 0.0015))
            z += 0.2
    kit.add(kit.box((0.86, 0.9, 0.42), 0.03, 3), dots("sky", "cream", 0.2, 0.22), at=(0.46, -0.5, FLOOR + 0.23), tint=0.5)
    kit.add(kit.box((0.92, 0.96, 0.14), 0.03, 3), plain("cream", 0.6), at=(0.46, -0.5, FLOOR + 0.44), tint=0.6)
    for x in (-0.66, -0.26):
        boot = [((x, -0.55, FLOOR + 0.18), (0.3, 0.62, 0.3)), ((x, -0.32, FLOOR + 0.42), (0.3, 0.34, 0.7)), ((x, -0.74, FLOOR + 0.15), (0.29, 0.3, 0.24))]
        kit.add(kit.blob(boot, 0.02, 6, kit.pick(1500, 500, 130)), paint("sunshine", 0.3, edges=0), tint=0.55)
        kit.add(kit.box((0.31, 0.7, 0.07), 0.03, 3), plain("barn red", 0.6), at=(x, -0.56, FLOOR + 0.05), tint=0.5)


def crown(kit, blue, cream, oak):
    z = TOP + 0.08
    kit.add(kit.box((WIDE + 0.16, DEEP + 0.14, 0.18), 0.05, 4), cream, at=(0, 0.09, z), tint=0.55, grain=0)
    kit.add(kit.box((WIDE + 0.32, DEEP + 0.3, 0.16), 0.06, 5), oak, at=(0, 0.06, z + 0.16), tint=0.6, grain=0)
    # A curved pediment with a moon among stars.
    count, half = kit.steps(48, 14), WIDE / 2 - 0.1
    low = z + 0.22
    curve = [(half * (1 - 2 * i / count), low + 0.14 + 0.78 * (0.5 + 0.5 * math.cos(math.pi * (1 - 2 * i / count))) ** 1.5) for i in range(count + 1)]
    front = -DEEP / 2 + 0.02
    kit.add(kit.plate([(-half, low), (half, low), *curve], 0.2, 0.05, 4), blue, at=(0, front, 0), tint=0.55, grain=0)
    kit.add(kit.tube([(x, front - 0.0, height + 0.01) for x, height in curve[:: kit.pick(4, 2, 1)]], [0.09, 0.09], segments=16, along=kit.pick(48, 48, 56)), cream, tint=0.6)
    gold = paint("sunshine", 0.3)
    angles = [math.radians(a) for a in range(52, 309, kit.pick(8, 16, 32))]
    outer = [(0.33 * math.cos(a), 0.33 * math.sin(a)) for a in angles]
    # Both arcs meet at the moon's tips.
    inner = [math.radians(76.4 + 207.2 * i / (len(angles) - 1)) for i in range(len(angles))]
    hollow = [(0.14 + 0.2675 * math.cos(a), 0.2675 * math.sin(a)) for a in reversed(inner)]
    kit.add(kit.plate(outer + hollow, 0.09, 0.025, 3), gold, at=(-0.05, front - 0.12, low + 0.47), turn=(0, -18, 0), tint=0.65)
    for x, height, size in ((0.3, 0.55, 0.14), (-0.75, 0.36, 0.17), (0.85, 0.34, 0.17), (-1.5, 0.22, 0.12), (1.55, 0.21, 0.12)):
        kit.add(kit.plate(star(size), 0.07, 0.018, 2), gold, at=(x, front - 0.12, low + height), tint=0.65)
    # Luggage on top, behind the pediment.
    leather, strap = canvas("#a8643a"), plain("#6b3d24", 0.6)
    case = spot((-1.6, 0.35, z + 0.24), (0, 0, 6))
    put(kit, case, kit.box((1.9, 1.3, 0.62), 0.09, 5), leather, (0, 0, 0.31), tint=0.55)
    for x in (-0.55, 0.55):
        put(kit, case, kit.box((0.14, 1.34, 0.66), 0.03, 3), strap, (x, 0, 0.31), tint=0.5)
    put(kit, case, kit.tube([(-0.2, -0.66, 0.3), (-0.17, -0.79, 0.32), (0.17, -0.79, 0.32), (0.2, -0.66, 0.3)], [0.035, 0.04, 0.035], segments=12, along=16), strap, tint=0.6)
    for x, y, r, high, colour, band in ((0.75, 0.4, 0.62, 0.52, "blossom", "cream"), (2.1, 0.35, 0.56, 0.62, "leaf", "sunshine")):
        kit.add(kit.lathe([(0.0, 0.0), (r, 0.0), (r, high * 0.75), (0.0, high * 0.75)], 56, sharp=50, radius=0.02), plain(colour, 0.6), at=(x, y, z + 0.24), tint=0.55)
        kit.add(kit.lathe([(0.0, high), (r * 1.03, high), (r * 1.05, high * 0.72), (r, high * 0.72)], 56, sharp=50, radius=0.02), plain(band, 0.6), at=(x, y, z + 0.24), tint=0.6)
        for side in (-1, 1):
            kit.add(kit.ball((0.42, 0.2, 0.13), 22), plain("barn red", 0.6), at=(x + side * 0.19, y, z + 0.26 + high), turn=(0, side * -12, 0), tint=0.6)
        kit.add(kit.ball((0.14, 0.17, 0.14), 18), plain("barn red", 0.6), at=(x, y, z + 0.27 + high), tint=0.7)


def build(kit):
    blue, cream, oak = wood("sky", painted=True, roughness=0.5), wood("cream", painted=True, roughness=0.5), wood("oak", roughness=0.5)
    body(kit, blue, cream, oak)
    fronts(kit, blue, cream, oak)
    inside(kit, oak)
    crown(kit, blue, cream, oak)
