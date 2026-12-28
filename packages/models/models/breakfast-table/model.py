"""A round table with a checked cloth, a cake on a stand, two cups and a jug of flowers."""

import math

from mathutils import Matrix

from city import dome
from kit import paint, plain, wood
from kitchen import ceramic, checked, chrome, cloth, crumb


def build(kit):
    oak = wood("oak", roughness=0.5)
    top = 1.27
    # One turned leg on three feet.
    leg = [(0.0, 0.25), (0.2, 0.25), (0.22, 0.32), (0.13, 0.42), (0.17, 0.6), (0.21, 0.74), (0.12, 0.95), (0.18, 1.1), (0.4, 1.16), (0.0, 1.18)]
    kit.add(kit.lathe(leg, 36, sharp=60), oak, tint=0.5, grain=2)
    for i in range(4):
        a = math.radians(45 + 90 * i)
        foot = [(0.1, 0.38), (0.4, 0.33), (0.68, 0.16), (0.88, 0.075)]
        kit.add(kit.tube([(r * math.cos(a), r * math.sin(a), z) for r, z in foot], [0.12, 0.1, 0.085, 0.075], segments=18, along=18), oak, tint=0.55)
    kit.add(kit.rod(1.36, 0.1, 64, 0.03), oak, at=(0, 0, top - 0.06), tint=0.6)
    cloth(kit, 2.88, 2.88, 0.42, top, checked(width=0.24), corner=1.0, waves=0.045)
    # The cake: two layers with jam and cream, and a slice missing.
    x, y = 0.12, 0.2
    kit.add(kit.lathe([(0.0, 0.0), (0.2, 0.0), (0.21, 0.02), (0.07, 0.06), (0.06, 0.12), (0.46, 0.145), (0.49, 0.16), (0.49, 0.18), (0.0, 0.17)], 56, sharp=45), ceramic(), at=(x, y, top), tint=0.7)
    steps = kit.pick(40, 24, 12)
    start, sweep = math.radians(-60), math.radians(312)
    for low, high, r, look, mask in ((0.17, 0.27, 0.37, crumb("#f3cf83", "#c98a45"), 0.35), (0.268, 0.3, 0.375, paint("#c22a3a", 0.25, edges=0), 0), (0.298, 0.325, 0.372, plain("cream", 0.5), 0), (0.323, 0.42, 0.37, crumb("#f3cf83", "#c98a45"), 0.35), (0.418, 0.455, 0.38, plain("blossom", 0.45), 0)):
        rim = [(0.0, 0.0)] + [(r * math.cos(start + sweep * i / steps), r * math.sin(start + sweep * i / steps)) for i in range(steps + 1)]
        count = len(rim)
        vertices = [(px, py, low) for px, py in rim] + [(px, py, high) for px, py in rim]
        faces = [tuple(reversed(range(count))), tuple(range(count, 2 * count))] + [(i, (i + 1) % count, count + (i + 1) % count, count + i) for i in range(count)]
        kit.add(kit.triangulated(kit.soften(kit.mesh(vertices, faces, smooth=False), 0.009, 1)), look, at=(x, y, top), mask=mask, tint=0.6)
    for i in range(7):
        a = start + math.radians(22) + sweep * 0.88 * i / 6
        kit.add(kit.ball((0.075, 0.075, 0.075), 16), paint("barn red", 0.14, edges=0), at=(x + 0.29 * math.cos(a), y + 0.29 * math.sin(a), top + 0.48), tint=0.6, density=0.8)
    # Cups on saucers, with tea.
    for cx, cy, colour, turn in ((-0.72, -0.48, "sky", 200), (0.78, -0.62, "sunshine", -30)):
        kit.add(kit.lathe([(0.0, 0.015), (0.1, 0.0), (0.23, 0.035), (0.235, 0.05), (0.0, 0.03)], 40, sharp=50), ceramic(), at=(cx, cy, top), tint=0.7)
        kit.add(kit.lathe([(0.08, 0.03), (0.13, 0.08), (0.155, 0.2), (0.16, 0.22), (0.145, 0.22), (0.14, 0.17)], 36, sharp=60), ceramic(colour), at=(cx, cy, top), tint=0.5)
        kit.add(kit.lathe([(0.0, 0.18), (0.143, 0.18)], 28), paint("#a8622c", 0.12, edges=0), at=(cx, cy, top), density=0.7)
        a = math.radians(turn)
        loop = [(0.13, 0.19), (0.215, 0.185), (0.22, 0.1), (0.125, 0.075)]
        kit.add(kit.tube([(cx + r * math.cos(a), cy + r * math.sin(a), top + z) for r, z in loop], [0.02, 0.02], segments=10, along=16), ceramic(colour), tint=0.5)
    # A jug of daisies.
    jx, jy = -0.62, 0.55
    kit.add(kit.lathe([(0.0, 0.0), (0.12, 0.0), (0.17, 0.1), (0.15, 0.22), (0.11, 0.29), (0.14, 0.34), (0.12, 0.33), (0.0, 0.26)], 36, sharp=60), ceramic("sky"), at=(jx, jy, top), tint=0.6)
    for i in range(6):
        a, r = 1.05 * i, 0.15 if i else 0.0
        fx, fy, fz = jx + r * math.cos(a), jy + r * math.sin(a), top + 0.44 + 0.03 * (i % 3)
        kit.add(kit.tube([(jx, jy, top + 0.26), (fx, fy, fz)], [0.011, 0.011], segments=6, along=3), plain("deep leaf", 0.7), density=0.5)
        way = Matrix.Translation((fx, fy, fz)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Rotation(math.radians(28 if i else 0), 4, "Y")
        kit.add(kit.ball((0.06, 0.06, 0.045), 12), paint("sunshine", 0.5), matrix=way @ Matrix.Translation((0, 0, 0.012)), tint=0.6, density=0.8)
        if kit.detail == "low":
            kit.add(kit.lathe([(0.0, 0.01), (0.09, 0.0)], 32), plain("cream", 0.6), matrix=way, tint=0.7)
            continue
        petals = kit.pick(9, 7, 5)
        for k in range(petals):
            kit.add(kit.ball((0.075, 0.04, 0.014), 8), plain("cream", 0.6), matrix=way @ Matrix.Rotation(2 * math.pi * k / petals, 4, "Z") @ Matrix.Translation((0.055, 0, 0)), tint=0.7, density=0.6)
