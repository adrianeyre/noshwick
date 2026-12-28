"""An airport trolley that carries two cases and a hat, with a red handle to push it by."""

from airport import case, plane_sign, resized
from kit import metal, paint, plain, rubber
from school import bar
from shop import put, spot


def build(kit):
    chrome, red, dark = metal("steel", 0.26, 0.85), paint("barn red", 0.3), plain("charcoal", 0.6)
    # The frame: two long bars, slats between them, and a back that leans.
    for x in (-1, 1):
        bar(kit, [(x * 0.42, -0.94, 0.3), (x * 0.56, -0.4, 0.3), (x * 0.6, 0.5, 0.34), (x * 0.6, 0.72, 0.7), (x * 0.6, 0.84, 1.5)], 0.04, chrome, 24)
        put(kit, spot((x * 0.6, 0.62, 0.14)), kit.rod(0.14, 0.1, 28, 0.03), rubber(), turn=(0, 90, 0), tint=0.5)
        put(kit, spot((x * 0.6, 0.62, 0.14)), kit.rod(0.07, 0.115, 20, 0.01), chrome, turn=(0, 90, 0), tint=0.6)
        bar(kit, [(x * 0.6, 0.62, 0.14), (x * 0.6, 0.55, 0.34)], 0.035, chrome)
        put(kit, spot((x * 0.6, 0.86, 1.6)), kit.ball((0.13, 0.13, 0.13), 20), dark, tint=0.5)
    put(kit, spot((0, -0.82, 0.13)), kit.rod(0.13, 0.12, 28, 0.03), rubber(), turn=(0, 90, 0), tint=0.5)
    for x in (-0.09, 0.09):
        put(kit, spot((x, -0.82, 0.19)), kit.box((0.03, 0.14, 0.24), 0.012, 2), chrome, tint=0.5)
    for i in range(6):
        y = -0.88 + 0.27 * i
        bar(kit, [(-0.44 - 0.03 * i, y, 0.3), (0.44 + 0.03 * i, y, 0.3)], 0.024, chrome, segments=10)
    put(kit, spot((0, -0.95, 0.33)), kit.box((0.94, 0.05, 0.16), 0.022, 3), red, tint=0.6)
    for z, y in ((0.75, 0.74), (1.05, 0.79), (1.35, 0.835)):
        bar(kit, [(-0.6, y, z), (0.6, y, z)], 0.024, chrome, segments=10)
    bar(kit, [(-0.62, 0.87, 1.6), (0.62, 0.87, 1.6)], 0.062, red, tint=0.6)
    # A sign on the back.
    put(kit, spot((0, 0.87, 1.1), (-9, 0, 0)), kit.box((0.86, 0.04, 0.5), 0.03, 3), paint("sunshine", 0.35), tint=0.6)
    plane_sign(kit, spot((0, 0.9, 1.1), (-9, 0, 180)), 0.4, dark, 0.02, 90)
    # Its luggage.
    case(kit, spot((0, -0.14, 0.33), (0, 0, 3)), "deep leaf", (1.08, 1.2, 0.46), "cream", straps="sunshine")
    case(kit, spot((0.03, -0.08, 0.81), (0, 0, -8)), "pumpkin", (0.96, 0.86, 0.34), "cream")
    hat = spot((-0.05, -0.02, 1.17), (0, 0, 20))
    straw = plain("straw", 0.85, 20.0, 0.004)
    put(kit, hat, kit.lathe([(0.0, 0.2), (0.12, 0.195), (0.17, 0.16), (0.18, 0.02), (0.34, 0.01), (0.37, 0.03), (0.36, 0.0), (0.0, 0.0)], 40, sharp=60), straw, tint=0.6)
    put(kit, hat, kit.lathe([(0.186, 0.03), (0.183, 0.09)], 40), plain("barn red", 0.6), tint=0.5)
    resized(kit, 0.93)
