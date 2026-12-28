"""A round blue helicopter with a glass nose, on skids, with its rotor turning."""

import math

from mathutils import Matrix

from airport import moved, panel, plane_sign, resized, side_skin
from city import glass, lamp, on_skin, shell
from kit import metal, paint, plain
from school import bar
from shop import put, spot

BODY = [
    (-1.98, 1.22, 0.1, 0.1, 1.0),
    (-1.88, 1.24, 0.42, 0.4, 1.0),
    (-1.55, 1.3, 0.76, 0.7, 0.98),
    (-1.0, 1.4, 0.95, 0.88, 0.95),
    (-0.3, 1.45, 0.98, 0.92, 0.93),
    (0.35, 1.5, 0.82, 0.8, 0.95),
    (0.8, 1.62, 0.44, 0.46, 1.0),
    (1.15, 1.72, 0.24, 0.26, 1.0),
    (1.7, 1.8, 0.17, 0.19, 1.0),
    (2.02, 1.84, 0.13, 0.14, 1.0),
    (2.08, 1.85, 0.05, 0.05, 1.0),
]


def build(kit):
    blue, cream, red, dark, chrome = paint("sky", 0.24, edges=0.35), paint("cream", 0.28, edges=0.35), paint("barn red", 0.28, edges=0.35), plain("charcoal", 0.55), metal("steel", 0.24)
    hull = shell(kit, BODY, blue, around=60)
    # The nose is glass, with a frame down its middle, and there is a door on each side.
    nose = moved(kit.box((2.4, 1.3, 1.02), 0.2, 5), (0, -1.72, 1.7))
    panel(kit, BODY, nose, dark, 0.014, 60)
    for side in (-1, 1):
        pane = moved(kit.box((1.2, 1.2, 0.92), 0.16, 5), (side * 0.635, -1.72, 1.7))
        panel(kit, BODY, pane, glass("#3f6f8c"), 0.03, 60, tint=0.6)
        frame = moved(kit.box((0.8, 0.82, 1.1), 0.14, 5), (side * 0.98, -0.5, 1.46))
        panel(kit, BODY, frame, cream, 0.012, 60, tint=0.6)
        view = moved(kit.box((0.8, 0.62, 0.46), 0.1, 5), (side * 0.98, -0.5, 1.7))
        panel(kit, BODY, view, glass("#3f6f8c"), 0.028, 60, tint=0.6)
        put(kit, side_skin(hull, -0.74, 1.36, side, 0.02), kit.box((0.15, 0.035, 0.04), 0.014, 2), chrome, tint=0.6)
        put(kit, side_skin(hull, 0.3, 1.62, side, 0.0), kit.rod(0.2, 0.05, 40, 0.012), glass("#3f6f8c"), turn=(90, 0, 0), tint=0.6)
        put(kit, side_skin(hull, 0.3, 1.62, side, 0.0), kit.ring(0.2, 0.03, 40, 8), cream, turn=(90, 0, 0), tint=0.6)
        # Skids.
        put(kit, spot(), kit.tube([(side * 0.86, -1.62, 0.26), (side * 0.86, -1.36, 0.075), (side * 0.86, -0.95, 0.055), (side * 0.86, -0.3, 0.055), (side * 0.86, 0.3, 0.055), (side * 0.86, 0.9, 0.055)], [0.055, 0.055], segments=16, along=26), dark, tint=0.5)
        for y in (-0.95, 0.25):
            put(kit, spot(), kit.tube([(side * 0.3, y, 0.76), (side * 0.66, y, 0.6), (side * 0.86, y, 0.07)], [0.05, 0.045], segments=14, along=12), chrome, tint=0.5)
        put(kit, spot((side * 0.86, -0.4, 0.42)), kit.box((0.3, 0.5, 0.04), 0.015, 2), dark, tint=0.5)
        bar(kit, [(side * 0.86, -0.4, 0.42), (side * 0.86, -0.4, 0.06)], 0.025, chrome)
        # The tailplane, with red ends.
        put(kit, spot((side * 0.42, 1.62, 1.84)), kit.box((0.6, 0.34, 0.06), 0.028, 3), cream, tint=0.6)
        put(kit, spot((side * 0.74, 1.64, 1.88)), kit.box((0.06, 0.42, 0.34), 0.028, 3), red, tint=0.6)
    lamp(kit, radius=0.12, matrix=on_skin(hull, 0, 0.98, lift=0.01))
    # The tail fin and its own small rotor.
    fin = [(1.62, 1.88), (1.86, 2.55), (2.16, 2.62), (2.18, 2.5), (2.06, 1.8)]
    put(kit, spot((0, 0, 0), (0, 0, 90)), kit.plate(fin, 0.12, 0.05, 4), red, tint=0.55)
    hub = spot((0.13, 2.0, 2.22), (0, 90, 0))
    put(kit, hub, kit.rod(0.075, 0.12, 24, 0.02), chrome, tint=0.6)
    for turn in (20, 110):
        put(kit, spot((0.18, 2.0, 2.22), (turn, 0, 0)), kit.box((0.022, 0.09, 0.4), 0.01, 2), cream, tint=0.6)
    # The engine cover, the mast and the rotor. Everything from the mast upwards turns.
    put(kit, spot((0, -0.05, 2.36)), kit.box((0.86, 1.36, 0.42), 0.18, 6), cream, tint=0.55)
    for side in (-1, 1):
        put(kit, spot((side * 0.425, 0.1, 2.36)), kit.box((0.04, 0.5, 0.17), 0.018, 2), dark, tint=0.4)
        put(kit, spot((side * 0.2, 0.68, 2.38), (90, 0, 0)), kit.rod(0.085, 0.22, 24, 0.02), chrome, tint=0.5)
    put(kit, spot((0, -0.05, 2.68)), kit.lathe([(0.0, 0.12), (0.12, 0.12), (0.2, 0.0), (0.24, -0.14)], 36, 50), dark, tint=0.5)
    put(kit, spot((0, -0.05, 2.86)), kit.rod(0.06, 0.4, 24, 0.01), chrome, tint=0.6)
    put(kit, spot((0, 0, 3.03)), kit.rod(0.19, 0.12, 36, 0.03), red, tint=0.6)
    put(kit, spot((0, 0, 3.12)), kit.lathe([(0.0, 0.07), (0.08, 0.055), (0.12, 0.0)], 28), chrome, tint=0.6)
    for turn in (0, 90, 180, 270):
        blade = spot((0, 0, 3.03), (0, 0, turn))
        put(kit, blade @ spot((0.32, 0, 0)), kit.box((0.5, 0.1, 0.05), 0.02, 2), chrome, tint=0.5)
        put(kit, blade @ spot((1.3, 0, 0), (5, 0, 0)), kit.box((1.74, 0.25, 0.04), 0.018, 2), cream, tint=0.6)
        put(kit, blade @ spot((1.98, 0, 0), (5, 0, 0)), kit.box((0.22, 0.256, 0.046), 0.018, 2), red, tint=0.6)
    resized(kit, 0.92)
