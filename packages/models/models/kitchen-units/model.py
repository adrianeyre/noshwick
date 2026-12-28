"""Scenery: a run of cupboards against a tiled wall, with wall cupboards, shelves of cups and plates, and hanging spoons."""

import math

from mathutils import Matrix

from kit import paint, plain, wood
from kitchen import ceramic, chrome, drawer, feet, jar, panel_door, small_cup, splashback, standing_plate


def build(kit):
    blue, cream, oak, steel = wood("sky", painted=True), wood("cream", painted=True), wood("oak", roughness=0.45), chrome()
    top, back = 2.0, 0.9
    kit.add(kit.box((5.6, 0.2, 5.0), 0.04, 3), plain("#f6dfb4", 0.85), at=(0, back, 2.5), tint=0.5)
    feet(kit, 5.4, 1.5, high=0.18, y=0.05)
    kit.add(kit.box((5.56, 1.56, 1.66), 0.03, 2), blue, at=(0, 0.02, 1.0), tint=0.45)
    kit.add(kit.box((5.6, 1.86, 0.16), 0.05, 4), oak, at=(0, -0.05, top - 0.08), tint=0.6)
    for i in range(4):
        x = -2.06 + 1.373 * i
        drawer(kit, Matrix.Translation((x, -0.79, 1.61)), 1.29, 0.36, cream, 0.5)
        panel_door(kit, Matrix.Translation((x, -0.79, 0.8)), 1.29, 1.14, blue, 0.17, "right" if i % 2 == 0 else "left", 0.38)
    splashback(kit, 0, 0.785, 2.72, 5.5, 1.4, "cream", "sky", 0.46)
    # Wall cupboards on both sides, with open shelves between.
    for side in (-1, 1):
        kit.add(kit.box((1.8, 0.8, 1.46), 0.03, 2), blue, at=(side * 1.88, 0.42, 4.2), tint=0.45)
        for k in (-1, 1):
            panel_door(kit, Matrix.Translation((side * 1.88 + k * 0.45, 0.0, 4.2)), 0.86, 1.38, blue, 0.14, "right" if k < 0 else "left", 0.34, inset=cream)
        kit.add(kit.box((1.88, 0.92, 0.09), 0.035, 3), cream, at=(side * 1.88, 0.4, 4.96), tint=0.6)
    for z in (3.62, 4.3):
        kit.add(kit.box((1.94, 0.64, 0.09), 0.025, 2), oak, at=(0, 0.48, z), tint=0.6)
    for i in range(3):
        standing_plate(kit, (-0.6 + 0.6 * i, 0.6, 4.345), 0.52, "cream", ("barn red", "sunshine", "leaf")[i])
        small_cup(kit, (-0.6 + 0.6 * i, 0.42, 3.665), 0.15, 0.27, ("sunshine", "barn red", "sky")[i], -25)
    # Hooks and spoons over the worktop.
    kit.add(kit.tube([(-0.9, 0.68, 3.38), (0.9, 0.68, 3.38)], [0.022, 0.022], segments=12, along=2), steel, tint=0.6)
    for i in range(4):
        x = -0.6 + 0.4 * i
        kit.add(kit.tube([(x, 0.66, 3.4), (x, 0.66, 2.86)], [0.02, 0.026], segments=10, along=3), steel, tint=0.6)
        if i % 2:
            kit.add(kit.ball((0.2, 0.07, 0.26), 18), steel, at=(x, 0.65, 2.78), tint=0.55)
        else:
            kit.add(kit.box((0.2, 0.035, 0.3), 0.03, 2), steel, at=(x, 0.65, 2.76), tint=0.55)
    # On the worktop: jars, a board and a plant.
    for i, (colour, lid) in enumerate((("#f3dfb5", "barn red"), ("#a4502c", "sunshine"), ("#e8b04a", "sky"))):
        jar(kit, (-2.35 + 0.55 * i, 0.3, top), 0.23, 0.72 - 0.08 * i, colour, lid)
    kit.add(kit.box((0.8, 0.06, 1.0), 0.03, 3), wood("dark oak"), at=(1.0, 0.66, top + 0.5), turn=(-8, 0, 0), tint=0.6)
    kit.add(kit.lathe([(0.0, 0.0), (0.18, 0.0), (0.25, 0.34), (0.28, 0.35), (0.28, 0.42), (0.23, 0.42), (0.22, 0.34), (0.0, 0.34)], 32, sharp=50), paint("pumpkin", 0.6), at=(2.1, 0.2, top), tint=0.5)
    for i in range(kit.pick(14, 10, 7)):
        a, r = 2.4 * i, 0.06 + 0.013 * i
        kit.add(kit.ball((0.3, 0.16, 0.05), 12), plain("leaf", 0.6), at=(2.1 + (r + 0.05) * math.cos(a), 0.2 + (r + 0.05) * math.sin(a), top + 0.68 - 0.018 * i), turn=(0, -30, math.degrees(a)), tint=0.3 + 0.05 * (i % 6))
