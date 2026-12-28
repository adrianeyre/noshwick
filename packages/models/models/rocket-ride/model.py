"""A rocket that children ride for a coin, on a round base that rocks it."""

import math

from mathutils import Matrix

from city import dome, glass
from kit import metal, paint, plain
from shop import HERE, put, spot


def build(kit):
    red, cream, blue, gold = paint("barn red", 0.22, edges=0.4), paint("cream", 0.28, edges=0.4), paint("sky", 0.25, edges=0.4), paint("sunshine", 0.28, edges=0.4)
    steel, dark = metal("steel", 0.25, 0.85), plain("charcoal", 0.55)
    # The base, with lamps round its edge.
    base = kit.box((1.26, 1.84, 0.26), 0.12, 5)
    kit.add(base, blue, at=(0, 0, 0.15), tint=0.5)
    kit.add(kit.box((1.3, 1.88, 0.07), 0.035, 3), gold, at=(0, 0, 0.045), tint=0.5)
    kit.add(kit.box((1.04, 1.62, 0.03), 0.014, 2), cream, at=(0, 0, 0.285), tint=0.6)
    lamps = [(side * 0.635, y, 90 * side) for side in (-1, 1) for y in (-0.6, -0.2, 0.2, 0.6)] + [(x, side * 0.925, 0 if side < 0 else 180) for side in (-1, 1) for x in (-0.36, 0, 0.36)]
    for i, (x, y, turn) in enumerate(lamps):
        kit.add(kit.ball((0.09, 0.09, 0.09), 14), paint("cream" if i % 2 else "sunshine", 0.12, edges=0), at=(x, y, 0.17), tint=0.7)
    # The arm that rocks it.
    kit.add(kit.lathe([(0.0, 0.0), (0.26, 0.0), (0.22, 0.06), (0.11, 0.12), (0.09, 0.3), (0.0, 0.3)], 32), steel, at=(0, 0.08, 0.28), tint=0.5)

    # The rocket points forward and up.
    tilt = spot((0, 0.1, 0.98), (90 - 26, 0, 0))
    out = lambda z: 0.36 * max(0.0, 1 - ((z - 0.02) / (1.02 if z > 0.02 else 1.5)) ** 2) ** 0.75
    heights = [-0.72 + 1.7 * i / 26 for i in range(27)]
    nose = 0.5
    skin = [(0.0, -0.72), *[(out(z), z) for z in heights if z <= nose]]
    put(kit, tilt, kit.lathe([*skin, (0.0, nose)], 56, sharp=60), cream, tint=0.55)
    put(kit, tilt, kit.lathe([(0.0, nose - 0.01), *[(out(z) + 0.006, z) for z in (nose - 0.01, nose, 0.56, 0.62, 0.69, 0.76, 0.83, 0.9, 0.95, 0.985, 1.0)], (0.0, 1.005)], 56, sharp=60), red, tint=0.5)
    for z in (nose - 0.02, -0.42):
        put(kit, tilt, kit.ring(out(z) + 0.004, 0.022, 56, 10), gold, (0, 0, z), tint=0.6)
    put(kit, tilt, kit.ball((0.09, 0.09, 0.09), 16), gold, (0, 0, 1.01), tint=0.7)
    # The engine and its flame.
    put(kit, tilt, kit.lathe([(0.0, -0.7), (0.2, -0.7), (0.25, -0.86), (0.22, -0.86), (0.14, -0.74), (0.0, -0.74)], 36, sharp=50), steel, tint=0.5)
    for size, look, z in ((0.36, "pumpkin", -0.84), (0.22, "sunshine", -0.93)):
        put(kit, tilt, kit.ball((size, size, size * 0.85), 24), paint(look, 0.3, edges=0), (0, 0, z), tint=0.6)
    # Fins at both sides, above and below.
    fin = [(0.2, -0.2), (0.3, -0.3), (0.52, -0.56), (0.55, -0.82), (0.46, -0.84), (0.2, -0.66)]
    for turn in (0, 90, 180, 270):
        scale = 0.92 if turn in (0, 180) else 0.8
        put(kit, tilt @ spot((0, 0, 0), (0, 0, turn)), kit.plate([(x * scale, z) for x, z in fin], 0.07, 0.03, 4), red if turn != 90 else blue, tint=0.5)
    # Portholes, a padded seat with a back, and handlebars.
    for side in (-1, 1):
        for z, size in ((0.34, 0.085), (-0.24, 0.085)):
            face = tilt @ Matrix.Translation((side * out(z), 0, z)) @ Matrix.Rotation(side * math.pi / 2, 4, "Y")
            put(kit, face, kit.ring(size, 0.022, 32, 10), gold, tint=0.6)
            put(kit, face, kit.ball((size * 1.9, size * 1.9, 0.05), 20), glass(), tint=0.6)
    put(kit, tilt, kit.box((0.46, 0.13, 0.44), 0.06, 5), plain("barn red", 0.5), (0, 0.33, 0.02), tint=0.5)
    put(kit, tilt, kit.box((0.46, 0.32, 0.12), 0.06, 5), plain("barn red", 0.5), (0, 0.47, -0.24), (12, 0, 0), tint=0.55)
    put(kit, tilt, kit.tube([(0, 0.26, 0.36), (0, 0.5, 0.34)], [0.028, 0.026], segments=12, along=2), steel, tint=0.5)
    put(kit, tilt, kit.tube([(-0.22, 0.52, 0.27), (-0.12, 0.52, 0.34), (0.12, 0.52, 0.34), (0.22, 0.52, 0.27)], [0.024, 0.024], segments=12, along=12), steel, tint=0.55)
    for side in (-1, 1):
        put(kit, tilt, kit.ball((0.11, 0.08, 0.08), 16), dark, (side * 0.235, 0.52, 0.262), (0, side * 38, 0), tint=0.6)
    # The coin box at the back corner.
    kit.add(kit.box((0.26, 0.2, 0.86), 0.04, 3), red, at=(0.44, 0.76, 0.6), tint=0.5)
    kit.add(kit.box((0.2, 0.03, 0.26), 0.014, 2), steel, at=(0.44, 0.655, 0.82), tint=0.6)
    kit.add(kit.box((0.02, 0.02, 0.09), 0.004, 1), dark, at=(0.44, 0.636, 0.86), tint=0.5)
    kit.add(kit.rod(0.05, 0.02, 24, 0.006), gold, at=(0.44, 0.636, 0.75), turn=(90, 0, 0), tint=0.7)
