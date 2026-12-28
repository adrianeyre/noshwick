"""A guitar in its case, which lies flat: dark with a cream edge, brass catches and stickers."""

import math

from airport import plane_sign
from kit import metal, paint, plain
from shop import HERE, put, spot


def outline(kit, grow=0.0):
    """The case seen from above, with its neck towards +x."""
    half = [(-1.17, 0.0), (-1.1, 0.3), (-0.82, 0.46), (-0.5, 0.42), (-0.24, 0.31), (0.0, 0.34), (0.2, 0.29), (0.36, 0.17), (0.62, 0.135), (0.86, 0.16), (1.1, 0.17), (1.17, 0.12), (1.18, 0.0)]
    line = kit.curve([(x, y, 0) for x, y in half], kit.pick(40, 24, 14))
    points = [(p.x, p.y) for p in line]
    points += [(x, -y) for x, y in reversed(points[1:-1])]
    long = [(x * (1 + grow / 1.18), y * (1 + grow / 0.3)) for x, y in points]
    return long


def build(kit):
    skin, trim, brass, dark = paint("#7a4a63", 0.5, edges=0.5), plain("cream", 0.55), metal("sunshine", 0.3), plain("charcoal", 0.6)
    flat = lambda z: spot((0, 0, z), (90, 0, 0))
    put(kit, flat(0.27), kit.plate(outline(kit), 0.52, 0.07, 4), skin, tint=0.5)
    put(kit, flat(0.31), kit.plate(outline(kit, 0.01), 0.055, 0.02, 2), trim, tint=0.6)
    # A softer, raised panel on the lid.
    put(kit, flat(0.535), kit.plate([(x * 0.93 - 0.01, y * 0.72) for x, y in outline(kit)], 0.03, 0.012, 2), skin, tint=0.62)
    for x, y in ((-0.98, -0.41), (-0.5, -0.43), (0.12, -0.33), (0.75, -0.155)):
        put(kit, HERE, kit.box((0.11, 0.05, 0.15), 0.014, 2), brass, (x, y, 0.32), tint=0.6)
    put(kit, HERE, kit.tube([(-0.36, -0.36, 0.3), (-0.33, -0.46, 0.3), (-0.13, -0.46, 0.3), (-0.1, -0.32, 0.3)], [0.03, 0.03], segments=12, along=14), dark, tint=0.5)
    put(kit, HERE, kit.rod(0.19, 0.016, 36, 0.005), paint("sunshine", 0.45), (-0.72, 0.02, 0.555), tint=0.6)
    plane_sign(kit, spot((-0.72, 0.02, 0.565), (-90, 0, 50)), 0.3, paint("barn red", 0.45), 0.016)
    put(kit, HERE, kit.box((0.3, 0.17, 0.014), 0.005, 1), paint("sky", 0.45), (-0.12, 0.03, 0.556), (0, 0, -16), tint=0.6)
    put(kit, HERE, kit.box((0.3, 0.05, 0.018), 0.005, 1), paint("cream", 0.45), (-0.12, 0.03, 0.556), (0, 0, -16), tint=0.7)
    # A music note.
    note = spot((0.72, 0.0, 0.556), (0, 0, -90))
    put(kit, note, kit.rod(0.045, 0.014, 20, 0.004), paint("cream", 0.45), (-0.04, -0.08, 0), tint=0.7)
    put(kit, note, kit.box((0.02, 0.2, 0.014), 0.004, 1), paint("cream", 0.45), (0.0, 0.015, 0), tint=0.7)
    put(kit, note, kit.box((0.08, 0.035, 0.014), 0.004, 1), paint("cream", 0.45), (0.035, 0.095, 0), (0, 0, -20), tint=0.7)
