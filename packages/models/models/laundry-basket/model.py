"""A wicker laundry basket with handles, too full to close."""

import math

from mathutils import Matrix

from bedroom import bands, checks, dots, wicker
from kit import plain


def oval(kit, profile, look, segments=72, tint=0.5, **extra):
    data = kit.lathe(profile, segments, sharp=50)
    data.transform(Matrix.Diagonal((1.0, 0.72, 1, 1)))
    return kit.add(data, look, tint=tint, **extra)


def build(kit):
    cane, dark = wicker(), wicker("#d8a24e", 0.09)
    oval(kit, [(0.0, 0.03), (0.72, 0.03), (0.74, 0.0), (0.78, 0.02), (0.88, 1.08), (0.83, 1.08), (0.8, 0.9), (0.0, 0.9)], cane)
    count = kit.pick(1, 1, 1)
    for z, r, thick in ((0.05, 0.775, 0.045), (1.08, 0.862, 0.06), (0.72, 0.85, 0.032)):
        data = kit.ring(r, thick, 72, 12)
        data.transform(Matrix.Diagonal((1.0, 0.735, 1, 1)))
        kit.add(data, dark, at=(0, 0, z), tint=0.55 * count)
    for side in (-1, 1):
        kit.add(kit.tube([(side * 0.86, -0.17, 0.98), (side * 0.935, -0.13, 1.13), (side * 0.945, 0, 1.19), (side * 0.935, 0.13, 1.13), (side * 0.86, 0.17, 0.98)], [0.04, 0.042, 0.045, 0.042, 0.04], segments=14, along=20), dark, tint=0.6)
    # Clothes in soft bundles, melted into one shape for each colour.
    bundles = [
        (bands("cream", "sky", 0.15, 0.5, 0), [((-0.42, -0.06, 1.1), (0.62, 0.6, 0.42)), ((-0.25, 0.14, 1.18), (0.55, 0.5, 0.36)), ((-0.55, 0.12, 1.05), (0.4, 0.5, 0.34))]),
        (plain("barn red", 0.88, 18.0, 0.003), [((0.12, -0.14, 1.16), (0.58, 0.56, 0.42)), ((0.02, 0.1, 1.28), (0.5, 0.46, 0.34)), ((0.25, -0.22, 1.08), (0.44, 0.42, 0.36))]),
        (plain("sunshine", 0.88, 18.0, 0.003), [((0.48, 0.08, 1.1), (0.56, 0.62, 0.42)), ((0.36, 0.26, 1.16), (0.46, 0.4, 0.34)), ((0.6, -0.1, 1.04), (0.36, 0.4, 0.32))]),
    ]
    for look, balls in bundles:
        kit.add(kit.blob(balls, 0.022, 5, kit.pick(2200, 700, 200)), look, tint=0.55)
    # A sleeve and a sock hang over the front.
    sleeve = [(0.05, -0.4, 1.24), (0.07, -0.61, 1.17), (0.09, -0.69, 0.98), (0.1, -0.685, 0.72)]
    squash = Matrix.Translation((0, -0.66, 0)) @ Matrix.Diagonal((1, 0.55, 1, 1)) @ Matrix.Translation((0, 0.66, 0))
    kit.add(kit.tube(sleeve, [0.13, 0.125, 0.11, 0.1], segments=22, along=22), plain("barn red", 0.88, 18.0, 0.003), matrix=squash, tint=0.55)
    kit.add(kit.tube([(0.1, -0.685, 0.76), (0.1, -0.685, 0.69)], [0.112, 0.112], segments=22, along=2), plain("cream", 0.88), matrix=squash, tint=0.6)
    sock = [(-0.42, -0.36, 1.2), (-0.44, -0.56, 1.14), (-0.45, -0.63, 0.96), (-0.45, -0.625, 0.78), (-0.38, -0.635, 0.7), (-0.27, -0.645, 0.67)]
    kit.add(kit.tube(sock, [0.085, 0.085, 0.08, 0.085, 0.085, 0.06], segments=20, along=28), dots("leaf", "cream", 0.1, 0.25), matrix=squash, tint=0.6)
    kit.add(kit.ball((0.42, 0.38, 0.14), 24), checks("sky", "cream", 0.12), at=(0.28, 0.06, 1.38), turn=(6, 10, 20), tint=0.6)
