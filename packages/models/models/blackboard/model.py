"""A blackboard that turns in an oak frame on wheels, with a sum in chalk, a sponge and coloured chalks."""

import math

from mathutils import Matrix

from kit import metal, paint, plain, rubber, wood
from school import chalk, lettering, slate


def build(kit):
    oak, brass = wood("oak"), metal("sunshine", 0.3)
    tilt = Matrix.Translation((0, 0, 1.38)) @ Matrix.Rotation(math.radians(-9), 4, "X")
    put = lambda x, y, z: tilt @ Matrix.Translation((x, y, z))
    kit.add(kit.box((1.42, 0.045, 1.2), 0.008, 1), slate(), matrix=tilt, tint=0.5)
    for z in (-0.62, 0.62):
        kit.add(kit.box((1.56, 0.1, 0.1), 0.025, 3), oak, matrix=put(0, 0, z), tint=0.45 + z * 0.2, grain=0)
    for x in (-0.73, 0.73):
        kit.add(kit.box((0.1, 0.098, 1.2), 0.025, 3), oak, matrix=put(x, 0, 0), tint=0.6, grain=2)
        kit.add(kit.rod(0.05, 0.17, 20, 0.014), brass, matrix=put(x * 1.11, 0, 0) @ Matrix.Rotation(math.pi / 2, 4, "Y"), tint=0.6)
        # The stand: a post on each side, on a long foot with a wheel at each end.
        kit.add(kit.box((0.085, 0.12, 1.42), 0.025, 3), oak, at=(x * 1.155, 0, 0.87), tint=0.4, grain=2)
        kit.add(kit.box((0.1, 1.1, 0.11), 0.03, 3), oak, at=(x * 1.155, 0, 0.18), tint=0.55, grain=1)
        for y in (-0.48, 0.48):
            kit.add(kit.rod(0.068, 0.06, 24, 0.016), rubber(), at=(x * 1.155, y, 0.068), turn=(0, 90, 0), tint=0.5, density=0.7)
            kit.add(kit.rod(0.034, 0.075, 16, 0.008), brass, at=(x * 1.155, y, 0.068), turn=(0, 90, 0), tint=0.5, density=0.7)
    kit.add(kit.box((1.62, 0.06, 0.09), 0.02, 2), oak, at=(0, 0, 0.42), tint=0.5, grain=0)
    # A sum and a flower, drawn on both sides.
    for way in (0, 180):
        side = tilt @ Matrix.Rotation(math.radians(way), 4, "Z")
        lettering(kit, "2+3=5", side @ Matrix.Translation((0, -0.024, 0.28)), 0.27, chalk(), 0.14, 0.012, 0.3)
        lettering(kit, "ABC", side @ Matrix.Translation((-0.29, -0.024, -0.24)), 0.27, chalk("#ffe08a"), 0.14, 0.012, 0.3)
        for i in range(6):
            a = math.pi / 3 * i
            kit.add(kit.ring(0.055, 0.011, 16, 5), chalk("#ffc2b8"), matrix=side @ Matrix.Translation((0.42 + 0.105 * math.cos(a), -0.024, -0.2 + 0.105 * math.sin(a))) @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.6)
        kit.add(kit.rod(0.048, 0.014, 18, 0.004), chalk("#ffe08a"), matrix=side @ Matrix.Translation((0.42, -0.024, -0.2)) @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.6)
        kit.add(kit.tube([(0.42, -0.024, -0.31), (0.44, -0.024, -0.42), (0.41, -0.024, -0.53)], [0.012, 0.012], segments=6, along=6), chalk("#b8e08a"), matrix=side, tint=0.6)
    # The ledge.
    kit.add(kit.box((1.3, 0.2, 0.035), 0.012, 2), oak, matrix=put(0, -0.13, -0.6), tint=0.6, grain=0)
    kit.add(kit.box((1.3, 0.03, 0.07), 0.012, 2), oak, matrix=put(0, -0.22, -0.585), tint=0.5, grain=0)
    kit.add(kit.box((0.24, 0.12, 0.09), 0.03, 3), plain("sunshine", 0.95, 26.0, 0.006), matrix=put(-0.42, -0.125, -0.54), tint=0.6)
    for x, colour in ((0.02, "cream"), (0.2, "blossom"), (0.36, "sunshine"), (0.52, "sky")):
        kit.add(kit.rod(0.025, 0.12, 12, 0.006), chalk(colour), matrix=put(x, -0.13, -0.558) @ Matrix.Rotation(math.pi / 2, 4, "Y"), tint=0.6)
