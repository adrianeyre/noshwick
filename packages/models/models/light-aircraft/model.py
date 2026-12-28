"""A little sunny aeroplane with one propeller, high wings and striped wheel covers."""

import math

from airport import moved, panel, plane_sign, prop, side_skin
from city import glass, shell, stripes, wheels
from kit import metal, paint, plain
from school import bar
from shop import put, spot

BODY = [
    (-1.86, 1.18, 0.3, 0.3, 0.9),
    (-1.78, 1.18, 0.44, 0.43, 0.85),
    (-1.4, 1.2, 0.54, 0.52, 0.82),
    (-1.05, 1.24, 0.58, 0.56, 0.8),
    (-0.75, 1.42, 0.6, 0.76, 0.76),
    (-0.4, 1.48, 0.61, 0.84, 0.72),
    (0.25, 1.48, 0.58, 0.82, 0.74),
    (0.7, 1.4, 0.48, 0.62, 0.8),
    (1.3, 1.34, 0.3, 0.38, 0.9),
    (1.95, 1.36, 0.15, 0.22, 0.95),
    (2.22, 1.4, 0.05, 0.1, 1.0),
]


def build(kit):
    sun, cream, blue, dark, chrome = paint("sunshine", 0.25, edges=0.35), paint("cream", 0.27, edges=0.35), paint("sky", 0.27, edges=0.35), plain("charcoal", 0.55), metal("steel", 0.24)
    hull = shell(kit, BODY, sun, around=52)
    # A blue band along the body, then the cabin's windows.
    for side in (-1, 1):
        band = kit.plate([(-1.9, 1.02), (-1.9, 1.24), (0.2, 1.22), (2.3, 1.42), (2.3, 1.32), (0.2, 1.0)], 0.7, 0.01, 1)
        panel(kit, BODY, moved(band, (side * 0.45, 0, 0), (0, 0, 90)), blue, 0.01, 52, tint=0.55)
        for shape in ([(-0.5, 1.56), (-0.44, 2.0), (-0.1, 2.0), (-0.1, 1.56)], [(-0.02, 1.56), (-0.02, 2.0), (0.32, 1.98), (0.56, 1.62), (0.56, 1.56)]):
            view = moved(kit.plate(shape, 0.7, 0.05, 3), (side * 0.62, 0, 0), (0, 0, 90))
            panel(kit, BODY, view, glass("#3f6f8c"), 0.02, 52, tint=0.6)
        put(kit, side_skin(hull, -0.14, 1.42, side, 0.012), kit.box((0.12, 0.03, 0.03), 0.012, 2), chrome, tint=0.6)
        for y in (-0.53, -0.06):
            put(kit, side_skin(hull, y, 1.32, side, 0.004), kit.box((0.014, 0.02, 0.62), 0.004, 1), dark, tint=0.4, density=0.5)
        # Struts and the main wheels, in rounded covers.
        bar(kit, [(side * 0.54, -0.35, 1.0), (side * 1.72, -0.42, 2.18)], 0.04, chrome)
        put(kit, spot(), kit.tube([(side * 0.42, 0.0, 0.86), (side * 0.78, 0.0, 0.62), (side * 0.92, 0.0, 0.3)], [0.055, 0.045], segments=14, along=10), chrome, tint=0.5)
        put(kit, spot((side * 0.95, 0.02, 0.36)), kit.ball((0.25, 0.84, 0.36), 32), blue, tint=0.55)
        put(kit, spot((side * 1.08, -0.02, 0.36)), kit.box((0.02, 0.4, 0.05), 0.008, 1), cream, tint=0.7)
        # The tailplane.
        put(kit, spot((side * 0.55, 2.0, 1.44)), kit.box((1.06, 0.5, 0.07), 0.032, 4), sun, tint=0.55)
        put(kit, spot((side * 1.0, 2.0, 1.44)), kit.box((0.2, 0.51, 0.08), 0.034, 4), blue, tint=0.55)
    screen = moved(kit.box((1.0, 0.6, 0.6), 0.08, 4), (0, -0.92, 1.92))
    panel(kit, BODY, screen, glass("#3f6f8c"), 0.02, 52, tint=0.6)
    put(kit, spot((0, -0.86, 1.88), (-32, 0, 0)), kit.box((0.05, 0.08, 0.62), 0.02, 2), sun, tint=0.6)
    wheels(kit, 0.24, 0.17, [(0.95, 0.02), (-0.95, 0.02)], hub="cream", cap="barn red")
    wheels(kit, 0.21, 0.15, [(0.05, -1.45)], hub="cream", cap="barn red")
    bar(kit, [(0, -1.45, 0.8), (0, -1.45, 0.42)], 0.045, chrome)
    put(kit, spot((0, -1.42, 0.31)), kit.ball((0.22, 0.6, 0.3), 28), blue, tint=0.55)
    # One long wing over the cabin, with blue tips, flaps and lamps.
    wing = spot((0, -0.28, 2.3))
    put(kit, wing, kit.box((4.7, 0.98, 0.17), 0.075, 6), cream, tint=0.6)
    for side in (-1, 1):
        put(kit, wing @ spot((side * 2.54, 0, 0.0)), kit.box((0.7, 0.99, 0.18), 0.08, 6), blue, tint=0.55)
        put(kit, wing @ spot((side * 2.02, 0, 0)), kit.box((0.12, 0.992, 0.182), 0.08, 6), sun, tint=0.6)
        put(kit, wing @ spot((side * 1.35, 0.34, 0.086)), kit.box((1.1, 0.02, 0.012), 0.004, 1), dark, tint=0.4, density=0.5)
        put(kit, wing @ spot((side * 2.86, -0.25, 0)), kit.ball((0.08, 0.14, 0.09), 16), paint("#e2402f" if side < 0 else "leaf", 0.12, edges=0), tint=0.7)
        plane_sign(kit, wing @ spot((side * 1.35, -0.06, 0.088), (-90, 0, 0)), 0.5, blue, 0.02)
    # The nose: an intake on each side of the propeller, and an exhaust.
    for side in (-1, 1):
        put(kit, spot((side * 0.26, -1.85, 1.28)), kit.box((0.2, 0.06, 0.14), 0.05, 4), dark, tint=0.4)
        bar(kit, [(side * 0.3, -1.4, 0.76), (side * 0.32, -1.1, 0.66)], 0.04, chrome)
    prop(kit, spot((0, -1.98, 1.18), (0, 90, 0)), 0.86, cream, 2, "barn red")
    # The fin.
    fin = [(1.5, 1.52), (1.78, 1.72), (2.0, 2.36), (2.1, 2.44), (2.28, 2.44), (2.32, 2.34), (2.28, 1.34), (1.9, 1.34)]
    put(kit, spot((0, 0, 0), (0, 0, 90)), kit.plate(fin, 0.1, 0.045, 4), blue, tint=0.55)
    for side in (-1, 1):
        face = spot((side * 0.052, 2.1, 1.98), (0, 0, 90 * side))
        put(kit, face, kit.rod(0.14, 0.02, 32, 0.006), sun, turn=(90, 0, 0), tint=0.6)
