"""An old-fashioned street lamp with a lantern on each side and a hanging basket under each arm."""

import math
import random

from mathutils import Matrix, Vector

from city import bowl, dome, spread
from kit import material, metal, paint, plain


@material
def lantern_glass(n):
    """Cream glass that is brighter in the middle, as if lit from within."""
    middle = n.attribute("mask")
    shade = n.mix(n.smooth(middle, 0.0, 1.0), "#f3cf7e", "#fff6d8")
    return n.finish(shade, 0.14, creases=0.15)


def lantern(kit, positions):
    iron, gold = paint("#2f4a45", 0.38, edges=0.7), metal("sunshine", 0.3)
    parts = []
    parts.append(kit.add(kit.lathe([(0.0, 0.0), (0.05, 0.0), (0.06, 0.04), (0.115, 0.06), (0.125, 0.08), (0.12, 0.1), (0.0, 0.1)], 32, sharp=40), iron, tint=0.5))
    sides = 6
    # A lathe never uses fewer than eight sides, so the panes are laid out by hand.
    vertices, faces = [], []
    for r, z in ((0.115, 0.1), (0.15, 0.26), (0.185, 0.42)):
        vertices += [(r * math.cos(2 * math.pi * i / sides), r * math.sin(2 * math.pi * i / sides), z) for i in range(sides)]
    for ring in range(2):
        faces += [(ring * sides + i, ring * sides + (i + 1) % sides, (ring + 1) * sides + (i + 1) % sides, (ring + 1) * sides + i) for i in range(sides)]
    glass = kit.mesh(vertices, faces, smooth=False)
    mask = [1.0 if abs(v.co.z - 0.26) < 0.01 else 0.25 for v in glass.vertices]
    parts.append(kit.add(glass, lantern_glass(), mask=mask, tint=0.7))
    for i in range(sides):
        angle = 2 * math.pi * i / sides
        ends = [(0.118 * math.cos(angle), 0.118 * math.sin(angle), 0.095), (0.188 * math.cos(angle), 0.188 * math.sin(angle), 0.425)]
        parts.append(kit.add(kit.tube(ends, [0.012, 0.012], segments=8, along=2), iron, tint=0.5, density=0.8))
    roof = [(0.0, 0.42), (0.205, 0.42), (0.222, 0.435), (0.215, 0.455), (0.16, 0.5), (0.1, 0.56), (0.075, 0.6), (0.085, 0.615), (0.075, 0.64), (0.0, 0.65)]
    parts.append(kit.add(kit.lathe(roof, 36, sharp=40), iron, tint=0.6))
    parts.append(kit.add(kit.ball((0.055, 0.055, 0.07), 16), gold, at=(0, 0, 0.67), tint=0.6))
    spread(kit, parts, positions)


def basket(kit, shuffle, positions):
    parts = [kit.add(kit.lathe([(0.0, -0.13), (0.07, -0.12), (0.13, -0.075), (0.16, 0.0), (0.0, 0.0)], 28, sharp=60), plain("#8a5a36", 0.9, 25.0, 0.012), tint=0.5)]
    parts.append(kit.add(kit.blob([((0, 0, 0.0), (0.33, 0.33, 0.2)), ((0.1, 0.04, -0.04), 0.14), ((-0.1, -0.05, -0.05), 0.15), ((0.02, -0.11, -0.03), 0.13), ((-0.02, 0.11, -0.05), 0.14)], 0.02, 3, kit.pick(1300, 450, 120)), plain("deep leaf", 0.8, 22.0, 0.02), tint=0.6))
    colours = ("blossom", "barn red", "cream", "sunshine")
    for index, way in enumerate(kit.on_surface(kit.pick(46, 30, 9), seed=4)):
        if way.z < -0.45:
            continue
        spot = Vector((way.x * 0.175, way.y * 0.175, way.z * 0.105))
        parts.append(kit.add(kit.ball((0.062, 0.062, 0.03), 8), plain(colours[index % 4], 0.6), matrix=Matrix.Translation(spot) @ way.to_track_quat("Z", "Y").to_matrix().to_4x4(), tint=shuffle.random(), density=0.7))
    for i in range(3):
        angle = 2 * math.pi * i / 3 + 0.4
        parts.append(kit.add(kit.tube([(0.15 * math.cos(angle), 0.15 * math.sin(angle), 0.0), (0, 0, 0.3)], [0.006, 0.006], segments=5, along=2), metal(), density=0.5))
    spread(kit, parts, positions)


def build(kit):
    shuffle = random.Random(3)
    iron, gold = paint("#2f4a45", 0.38, edges=0.7), metal("sunshine", 0.3)
    foot = [(0.0, 0.0), (0.275, 0.0), (0.285, 0.015), (0.285, 0.1), (0.265, 0.12), (0.25, 0.13), (0.235, 0.2), (0.2, 0.34), (0.165, 0.44), (0.18, 0.465), (0.185, 0.49), (0.165, 0.52), (0.12, 0.56), (0.105, 0.66)]
    shaft = [(0.088, 1.6), (0.1, 1.62), (0.105, 1.65), (0.09, 1.69), (0.08, 1.72), (0.066, 2.9), (0.085, 2.93), (0.09, 2.965), (0.07, 3.0), (0.056, 3.03), (0.05, 3.7)]
    kit.add(kit.lathe(foot + shaft, 48, sharp=45), iron, tint=0.5, grain=2)
    kit.add(kit.lathe([(0.052, 3.68), (0.09, 3.72), (0.1, 3.76), (0.06, 3.82), (0.035, 3.85), *bowl(0.03, 3.86, 0.066, 3.94, kit.pick(6, 4, 2)), *dome(0.066, 3.941, 0.012, 4.03, kit.pick(6, 4, 2)), (0.008, 4.17), (0.0, 4.18)], 32, sharp=60), gold, tint=0.6)
    for z in (0.51, 1.65, 2.965):
        kit.add(kit.ring({0.51: 0.155, 1.65: 0.1, 2.965: 0.086}[z], 0.014, 36, 8), gold, at=(0, 0, z + 0.005), tint=0.6)
    if kit.detail != "low":
        flute = kit.add(kit.tube([(0, -0.098, 0.7), (0, -0.09, 1.58)], [0.011, 0.01], segments=8, along=2), iron, tint=0.7, density=0.7)
        kit.repeat(flute, [Matrix.Rotation(2 * math.pi * i / 8, 4, "Z") for i in range(1, 8)])

    # An arm on each side, with a scroll beneath it.
    for side in (-1, 1):
        kit.add(kit.tube([(0, 0, 3.12), (side * 0.25, 0, 3.05), (side * 0.52, 0, 3.12), (side * 0.7, 0, 3.32)], [0.034, 0.03, 0.026], segments=14, along=18), iron, tint=0.5)
        scroll = [(side * 0.06, 0, 2.72), (side * 0.22, 0, 2.78), (side * 0.36, 0, 2.93), (side * 0.32, 0, 3.02), (side * 0.24, 0, 2.99), (side * 0.25, 0, 2.93)]
        kit.add(kit.tube(scroll, [0.022, 0.018, 0.014], segments=10, along=24), iron, tint=0.6)
        kit.add(kit.ball((0.05, 0.05, 0.05), 14), gold, at=(side * 0.255, 0, 2.955), tint=0.6)
    lantern(kit, [Matrix.Translation((side * 0.7, 0, 3.32)) for side in (1, -1)])
    basket(kit, shuffle, [Matrix.Translation((side * 0.56, 0, 2.78)) @ Matrix.Rotation(1.2 * side, 4, "Z") for side in (1, -1)])
