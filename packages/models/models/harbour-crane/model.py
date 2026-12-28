"""A tall yellow dockside crane on four legs, with a crate on its hook."""

import math

from city import glass
from harbour import decking, railing, steelwork
from kit import metal, paint, plain, rubber, wood
from mathutils import Matrix, Vector


def beam(kit, a, b, size, look, tint=0.5):
    """A square bar between two points."""
    a, b = Vector(a), Vector(b)
    way = b - a
    turn = way.to_track_quat("Z", "Y").to_matrix().to_4x4()
    kit.add(kit.box((size, size, way.length), size * 0.16, 2), look, matrix=Matrix.Translation((a + b) / 2) @ turn, tint=tint)


def build(kit):
    yellow, dark, steel = steelwork("sunshine", 0.35), plain("charcoal", 0.6), metal("steel", 0.4, 0.65)
    # Four legs on wheels.
    corners = [(x, y) for x in (-1, 1) for y in (-1, 1)]
    for x, y in corners:
        kit.add(kit.box((0.5, 0.86, 0.34), 0.06, 3), yellow, at=(x * 1.45, y * 1.28, 0.42), tint=0.45)
        for along in (-0.22, 0.22):
            kit.add(kit.rod(0.2, 0.22, 26, 0.03), rubber(), at=(x * 1.45, y * 1.28 + along, 0.2), turn=(0, 90, 0), tint=0.5)
            kit.add(kit.rod(0.09, 0.28, 16, 0.02), steel, at=(x * 1.45, y * 1.28 + along, 0.2), turn=(0, 90, 0), tint=0.6)
        beam(kit, (x * 1.45, y * 1.28, 0.5), (x * 0.92, y * 0.92, 2.9), 0.3, yellow, 0.5)
    for x in (-1, 1):
        beam(kit, (x * 1.27, -1.16, 1.3), (x * 1.27, 1.16, 1.3), 0.17, yellow, 0.6)
        beam(kit, (x * 1.27, -1.16, 1.3), (x * 0.96, 0.95, 2.75), 0.11, yellow, 0.55)
    for y in (-1, 1):
        beam(kit, (-1.2, y * 1.11, 1.65), (1.2, y * 1.11, 1.65), 0.17, yellow, 0.6)
    # A ladder up one leg.
    foot, head = Vector((1.62, 0.82, 0.3)), Vector((1.06, 0.62, 2.95))
    for side in (-0.13, 0.13):
        kit.add(kit.tube([foot + Vector((0, side, 0)), head + Vector((0, side, 0))], [0.022, 0.022], 8, 1), steel, tint=0.6)
    for i in range(1, 11) if kit.detail != "low" else range(2, 11, 3):
        spot = foot + (head - foot) * (i / 11)
        kit.add(kit.tube([spot - Vector((0, 0.13, 0)), spot + Vector((0, 0.13, 0))], [0.017, 0.017], 6, 1), steel, tint=0.6)
    # The platform and the ring that the top turns on.
    kit.add(kit.box((2.36, 2.36, 0.2), 0.04, 2), yellow, at=(0, 0, 2.95), tint=0.5)
    kit.add(kit.box((2.2, 2.2, 0.05), 0.012, 1), decking("#8d9099", 0.18, 0), at=(0, 0, 3.05), tint=0.4)
    r = 1.12
    railing(kit, [(0.95, -r, 3.06), (-r, -r, 3.06), (-r, r, 3.06), (r, r, 3.06), (r, 0.9, 3.06)], steel, 0.44, kit.pick(2, 2, 1), 0.024)
    kit.add(kit.lathe([(0.0, 3.04), (0.74, 3.04), (0.76, 3.07), (0.76, 3.17), (0.7, 3.2), (0.62, 3.2), (0.62, 3.32), (0.0, 3.32)], 44, sharp=50), dark, tint=0.45)
    # The house, with a cab at its front corner and a weight at its back.
    kit.add(kit.box((1.42, 1.72, 0.92), 0.09, 4), yellow, at=(0, 0.24, 3.76), tint=0.55)
    kit.add(kit.box((1.5, 0.42, 0.72), 0.07, 3), dark, at=(0, 1.2, 3.68), tint=0.4)
    for i in range(3):
        kit.add(kit.box((0.16, 0.02, 0.56), 0.006, 1), paint("sunshine", 0.4), at=(-0.44 + 0.44 * i, 1.415, 3.68), turn=(0, 28, 0), tint=0.6)
    for side in (-1, 1) if kit.detail != "low" else ():
        for i in range(4):
            kit.add(kit.box((0.03, 0.62, 0.05), 0.01, 1), dark, at=(side * 0.712, 0.38, 3.55 + 0.13 * i), tint=0.5)
    kit.add(kit.box((0.72, 0.76, 0.98), 0.07, 4), paint("#fdf6e8", 0.35), at=(-0.52, -0.86, 3.74), tint=0.6)
    kit.add(kit.box((0.6, 0.05, 0.56), 0.03, 2), glass(), at=(-0.52, -1.235, 3.87), tint=0.6)
    for side in (-1, 1):
        kit.add(kit.box((0.05, 0.5, 0.5), 0.03, 2), glass(), at=(-0.52 + side * 0.352, -0.88, 3.9), tint=0.6)
    kit.add(kit.box((0.84, 0.9, 0.08), 0.034, 3), paint("barn red", 0.4), at=(-0.52, -0.87, 4.26), tint=0.5)
    # The jib: two long rails that narrow to a pulley, laced with thin bars.
    low, tip = Vector((0.36, -0.28, 4.0)), Vector((0.36, -1.45, 6.82))
    side_ = Vector((0.24, 0, 0))
    up = Vector((0, 0.36, 0.15))
    at = lambda share, x, back: low + (tip - low) * share + side_ * x * (1 - 0.6 * share) + up * back * (1 - 0.62 * share)
    for x in (-1, 1):
        for back in (0, 1):
            a, b = at(0, x, back), at(1, x, back)
            kit.add(kit.tube([a, b], [0.052, 0.042], 10, 1), yellow, tint=0.55)
    count = kit.pick(8, 6, 4)
    for i in range(count):
        a, b = i / count, (i + 1) / count
        for x in (-1, 1):
            kit.add(kit.tube([at(a, x, i % 2), at(b, x, 1 - i % 2)], [0.026, 0.026], 8, 1), yellow, tint=0.6, density=0.7)
        for back in (0, 1):
            kit.add(kit.tube([at(a, -1 if i % 2 else 1, back), at(b, 1 if i % 2 else -1, back)], [0.024, 0.024], 8, 1), yellow, tint=0.6, density=0.7)
    kit.add(kit.rod(0.19, 0.12, 26, 0.02), steel, at=tuple(tip + Vector((0, 0.02, 0.08))), turn=(0, 90, 0), tint=0.6)
    kit.add(kit.rod(0.06, 0.34, 14, 0.01), dark, at=tuple(tip + Vector((0, 0.02, 0.08))), turn=(0, 90, 0), tint=0.5)
    kit.add(kit.ball((0.12, 0.12, 0.12), 14), paint("barn red", 0.2, edges=0), at=tuple(tip + Vector((0, 0.06, 0.32))), tint=0.7)
    # A mast behind it holds the cables.
    peak = Vector((0.36, 0.62, 5.5))
    for x in (-0.24, 0.24):
        beam(kit, (0.36 + x, 0.2, 4.15), (0.36 + x * 0.35, peak.y, peak.z), 0.09, yellow, 0.5)
        beam(kit, (0.36 + x, 1.0, 4.15), (0.36 + x * 0.35, peak.y, peak.z), 0.08, yellow, 0.5)
    kit.add(kit.rod(0.12, 0.26, 20, 0.02), steel, at=tuple(peak + Vector((0, 0, 0.03))), turn=(0, 90, 0), tint=0.6)
    wire = metal("#5a5560", 0.45, 0.5)
    for x in (-0.05, 0.05):
        kit.add(kit.tube([peak + Vector((x, 0, 0.12)), tip + Vector((x, 0.12, 0.2))], [0.014, 0.014], 6, 1), wire, density=0.5)
    # The hook carries a crate.
    hang = tip + Vector((0, -0.15, 0))
    kit.add(kit.tube([hang + Vector((0, 0, 0.08)), hang + Vector((0, 0, -2.6))], [0.016, 0.016], 6, 1), wire, density=0.5)
    kit.add(kit.box((0.2, 0.13, 0.26), 0.04, 3), paint("barn red", 0.35), at=tuple(hang + Vector((0, 0, -2.66))), tint=0.5)
    crate = hang + Vector((0, 0, -3.62))
    for x in (-1, 1):
        for y in (-1, 1):
            kit.add(kit.tube([hang + Vector((0, 0, -2.76)), crate + Vector((x * 0.28, y * 0.28, 0.3))], [0.013, 0.013], 6, 1), wire, density=0.5)
    kit.add(kit.box((0.62, 0.62, 0.58), 0.02, 2), decking("oak", 0.145, 2), at=tuple(crate), tint=0.5)
    for x in (-1, 1):
        for y in (-1, 1):
            kit.add(kit.box((0.1, 0.1, 0.62), 0.016, 2), wood("dark oak"), at=tuple(crate + Vector((x * 0.28, y * 0.28, 0))), tint=0.5)
