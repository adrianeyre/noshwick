"""A pumpkin cabin case that stands on four little wheels, with its long handle pulled out."""

from airport import plane_sign, seam, tag
from kit import metal, paint, plain, rubber
from shop import HERE, put, spot


def build(kit):
    skin, dark, chrome = paint("pumpkin", 0.32, edges=0.5), plain("charcoal", 0.6), metal("steel", 0.25)
    put(kit, HERE, kit.box((0.82, 0.52, 1.08), 0.12, 5), skin, (0, 0, 0.68), tint=0.5)
    seam(kit, spot((0, 0.02, 0.68), (90, 0, 0)), (0.836, 1.096), 0.128, 0.045, dark)
    for x in (-0.28, -0.14, 0.0, 0.14, 0.28):
        put(kit, HERE, kit.box((0.055, 0.06, 0.84), 0.024, 3), skin, (x, -0.25, 0.68), tint=0.62)
        put(kit, HERE, kit.box((0.055, 0.05, 0.84), 0.022, 2), skin, (x, 0.25, 0.68), tint=0.62)
    put(kit, HERE, kit.rod(0.17, 0.06, 36, 0.012), paint("cream", 0.4), (0, -0.282, 0.72), (90, 0, 0), tint=0.6)
    plane_sign(kit, spot((0, -0.312, 0.72)), 0.25, paint("barn red", 0.4), 0.016, 30)
    for x in (-1, 1):
        for y in (-0.17, 0.17):
            put(kit, HERE, kit.rod(0.062, 0.07, 20, 0.018), rubber(), (x * 0.31, y, 0.062), (0, 90, 0), tint=0.5)
            put(kit, HERE, kit.box((0.1, 0.1, 0.1), 0.03, 2), dark, (x * 0.31, y, 0.125), tint=0.5)
        put(kit, HERE, kit.rod(0.02, 0.4, 14, 0.004), chrome, (x * 0.19, 0.17, 1.38), tint=0.6)
        put(kit, HERE, kit.box((0.09, 0.07, 0.04), 0.012, 2), dark, (x * 0.19, 0.17, 1.225), tint=0.5)
        put(kit, HERE, kit.rod(0.028, 0.05, 16, 0.008), chrome, (x * 0.42, 0.02, 0.8), (0, 90, 0), tint=0.6)
    put(kit, HERE, kit.box((0.46, 0.07, 0.07), 0.03, 3), dark, (0, 0.17, 1.57), tint=0.5)
    put(kit, HERE, kit.tube([(-0.13, -0.02, 1.2), (-0.1, -0.02, 1.27), (0.1, -0.02, 1.27), (0.13, -0.02, 1.2)], [0.024, 0.024], segments=12, along=12), dark, tint=0.5)
    put(kit, HERE, kit.tube([(0.1, -0.03, 1.26), (0.2, -0.16, 1.25), (0.24, -0.31, 1.18)], [0.011, 0.011], segments=8, along=10), dark, density=0.5)
    tag(kit, spot((0.24, -0.315, 1.16)), "cream")
