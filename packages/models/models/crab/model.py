"""A cheerful orange crab that holds up its claws."""

import math

from creatures import eyes
from kit import material, paint
from mathutils import Matrix, Vector


@material
def crust(n, colour, light):
    """A hard shell with pale freckles, lighter below."""
    at = n.attribute("local", vector=True)
    spots = n.add("ShaderNodeTexVoronoi", output="Distance", inputs={"Vector": at, "Scale": 13.0})
    shade = n.mix(n.smooth(n.noise(at, 3.0, 2.0), 0.35, 0.7, 0.0, 0.4), colour, n.darker(colour, 0.8))
    shade = n.mix(n.smooth(spots, 0.2, 0.1, 0.0, 0.5), shade, light)
    return n.finish(shade, 0.4, height=n.math("SUBTRACT", 1.0, spots), bump=0.003, creases=0.5)


def claw(kit, side, look, tip):
    kit.add(kit.tube([(side * 0.29, -0.1, 0.26), (side * 0.46, -0.17, 0.27), (side * 0.49, -0.22, 0.38)], [0.052, 0.06, 0.05], 14, 8), look, tint=0.5)
    base = Matrix.Translation((side * 0.485, -0.235, 0.5)) @ Matrix.Rotation(math.radians(side * 12), 4, "Y") @ Matrix.Rotation(math.radians(8), 4, "X")
    kit.add(kit.blob([((0, 0, -0.02), (0.2, 0.15, 0.24)), ((side * 0.035, 0, 0.06), (0.13, 0.12, 0.2))], 0.012, 4, kit.pick(700, 240, 30)), look, matrix=base, tint=0.65)
    # Two fingers that nearly meet.
    kit.add(kit.tube([(side * 0.05, 0, 0.08), (side * 0.085, 0, 0.16), (side * 0.045, 0, 0.225), (side * -0.005, 0, 0.235)], [0.058, 0.05, 0.034, 0.012], 14, kit.pick(10, 8, 12)), look, matrix=base, tint=0.65)
    kit.add(kit.tube([(side * -0.05, 0, 0.05), (side * -0.085, 0, 0.12), (side * -0.06, 0, 0.18), (side * -0.02, 0, 0.2)], [0.045, 0.036, 0.026, 0.01], 12, kit.pick(8, 6, 12)), look, matrix=base, tint=0.55)
    if kit.detail != "low":
        kit.add(kit.ball((0.045, 0.05, 0.04), 12), tip, matrix=base @ Matrix.Translation((side * 0.012, 0, 0.232)), tint=0.6)


def build(kit):
    red, pale = crust("#e8623a", "#ffc58d"), paint("#ffd9ae", 0.45, edges=0)
    shell = [((0, 0.02, 0.27), (0.74, 0.52, 0.3)), ((-0.18, -0.03, 0.28), (0.42, 0.42, 0.28)), ((0.18, -0.03, 0.28), (0.42, 0.42, 0.28))]
    kit.add(kit.blob(shell, 0.018, 8, kit.pick(2400, 900, 58)), red, tint=0.55)
    kit.add(kit.ball((0.62, 0.42, 0.2), 26), pale, at=(0, -0.02, 0.195), tint=0.6)
    for side in (-1, 1):
        for i in range(3):
            y, turn = -0.05 + 0.095 * i, (i - 0.6) * 24
            out = Vector((side * math.cos(math.radians(turn)), math.sin(math.radians(turn)), 0))
            root = Vector((side * (0.2 - 0.03 * i), y, 0.25))
            points = [root, root + out * 0.21 + Vector((0, 0, 0.09)), root + out * 0.3 + Vector((0, 0, -0.04)), root + out * 0.33 + Vector((0, 0, -0.238))]
            kit.add(kit.tube(points, [0.045, 0.042, 0.034, 0.012], 12, kit.pick(12, 8, 12)), red, tint=0.4 + 0.1 * i)
        claw(kit, side, red, pale)
        # Eyes on short stalks.
        kit.add(kit.tube([(side * 0.09, -0.2, 0.34), (side * 0.1, -0.235, 0.48)], [0.034, 0.028], 12, kit.pick(3, 2, 1)), red, tint=0.6)
        if kit.detail != "low":
            kit.add(kit.ball((0.13, 0.11, 0.135), 18), red, at=(side * 0.102, -0.225, 0.505), tint=0.65)
        if kit.detail != "low":
            kit.add(kit.ball((0.07, 0.03, 0.04), 12), paint("#f58f63", 0.5, edges=0), at=(side * 0.2, -0.262, 0.3), tint=0.6)
    eyes(kit, [((side * 0.104, -0.262, 0.515), (side * 0.15, -1, 0)) for side in (-1, 1)], 0.95)
    if kit.detail != "low":
        mouth = [(0.075 * math.cos(math.pi * i / 6), -0.279 - 0.004 * math.sin(math.pi * i / 6), 0.275 - 0.038 * math.sin(math.pi * i / 6)) for i in range(7)]
        kit.add(kit.tube(mouth, [0.01, 0.01], 8, 8), paint("#7c2a1c", 0.5, edges=0), density=0.8)
