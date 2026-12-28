"""An award: a globe of the night sky, with golden stars that are joined into pictures."""

import math

from mathutils import Matrix, Vector

from awards import Group, TOP, everything, gold, place, plinth, star
from kit import material


@material
def night(n):
    at = n.attribute("local", vector=True)
    clouds = n.noise(at, 2.6, 4.0, 0.8)
    shade = n.mix(n.smooth(clouds, 0.35, 0.72), "#16264f", "#2f5b9b")
    shade = n.mix(n.smooth(clouds, 0.62, 0.8, 0.0, 0.5), shade, "#6fa9d8")
    for scale, size in ((16.0, 0.085), (31.0, 0.1)):
        dots = n.add("ShaderNodeTexVoronoi", output="Distance", inputs={"Vector": at, "Scale": scale})
        shade = n.mix(n.smooth(dots, size, size * 0.55), shade, "#fff3cf")
    return n.finish(shade, 0.14, creases=0.2)


def build(kit):
    plinth(kit, "#24407a")
    group, shine = everything(kit), gold()
    stem = [(0.0, 0.0), (0.19, 0.0), (0.19, 0.02), (0.12, 0.04), (0.06, 0.075), (0.045, 0.12), (0.075, 0.145), (0.05, 0.17), (0.0, 0.17)]
    group.add(kit.lathe(stem, 56, sharp=50), shine, at=(0, 0, TOP - 0.004), tint=0.6)
    radius, middle = 0.365, TOP + 0.6
    globe = Group(kit, place((0, 0, middle), y=20))
    globe.add(kit.ball((radius * 2,) * 3, 80), night(), tint=0.5)

    def on(turn, up, out=0.0):
        a, b = math.radians(turn - 90), math.radians(up)
        return Vector((math.cos(a) * math.cos(b), math.sin(a) * math.cos(b), math.sin(b))) * (radius + out)

    # The Plough on the front, a crown on the right, a kite on the left and a house behind.
    pictures = [
        ([(-52, 30), (-34, 36), (-19, 28), (-4, 22), (0, 2), (24, 3), (27, 25)], [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 3)]),
        ([(-42, -14), (-22, -10), (-12, -30), (-33, -37), (-20, -52)], [(0, 1), (1, 2), (2, 3), (3, 0), (2, 4)]),
        ([(52, -12), (60, 10), (70, -4), (82, 12), (88, -10)], [(0, 1), (1, 2), (2, 3), (3, 4), (4, 0)]),
        ([(150, 0), (150, 25), (170, 42), (190, 25), (190, 0)], [(0, 1), (1, 2), (2, 3), (3, 4), (4, 0)]),
        ([(-120, 10), (-100, 30), (-85, 5), (-105, -20)], [(0, 1), (1, 2), (2, 3), (3, 0)]),
        ([(20, -28), (42, -36), (30, -50)], [(0, 1), (1, 2)]),
    ]
    for spots, lines in pictures:
        for index, (turn, up) in enumerate(spots):
            out = on(turn, up, 0.004)
            matrix = Matrix.Translation(out) @ out.to_track_quat("-Y", "Z").to_matrix().to_4x4()
            size = 0.056 if index % 3 == 0 else 0.044
            globe.add(star(kit, size, size * 0.42, 0.5, soft=0.003), shine, matrix=matrix, tint=0.75, density=1.4)
        if kit.detail != "low":
            for a, b in lines:
                ends = [on(*spots[a], 0.003), on(*spots[b], 0.003)]
                half = (ends[0] + ends[1]).normalized() * (radius + 0.003)
                globe.add(kit.tube([ends[0], half, ends[1]], [0.0055, 0.0055], segments=8, along=10), shine, tint=0.6, density=0.8)
    # The rings that it turns in.
    hoop = [(0.405 + r, z) for r, z in [(0, -0.022), (0.026, -0.022), (0.03, -0.016), (0.03, 0.016), (0.026, 0.022), (0, 0.022), (-0.004, 0.016), (-0.004, -0.016), (0, -0.022)]]
    globe.add(kit.lathe(hoop, 104, sharp=50), shine, turn=(90, 0, 0), tint=0.55)
    for side in (-1, 1):
        globe.add(kit.rod(0.02, 0.09, 20), shine, at=(0, 0, side * (radius + 0.02)), tint=0.6)
        globe.add(kit.ball((0.07, 0.07, 0.07), 26), shine, at=(0, 0, side * (radius + 0.105)), tint=0.7)
    arm = [(-0.02, 0.0, TOP + 0.15), (0.0, 0.0, TOP + 0.17), (0.0, 0.0, TOP + 0.2)]
    group.add(kit.tube(arm, [0.05, 0.045, 0.04], segments=24, along=6), shine, tint=0.6)
