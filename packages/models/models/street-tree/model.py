"""A cherry tree in blossom, planted in the pavement with an iron grating and a guard round its trunk."""

import math

from mathutils import Matrix, Vector

from city import spread, stone, tiles
from kit import material, paint, plain

# The crown's clumps: where each is, and how far it reaches.
CLUMPS = [((0.0, 0.0, 3.35), (0.95, 0.95, 0.85)), ((0.68, -0.3, 2.85), (0.72, 0.7, 0.6)), ((-0.66, -0.36, 2.9), (0.74, 0.72, 0.62)), ((0.1, 0.72, 2.9), (0.76, 0.7, 0.62)), ((-0.1, -0.76, 2.72), (0.66, 0.62, 0.52)), ((0.55, 0.45, 3.3), (0.7, 0.68, 0.62)), ((-0.6, 0.42, 3.3), (0.7, 0.68, 0.62)), ((0.0, -0.25, 3.8), (0.72, 0.7, 0.62))]


@material
def bark(n):
    """Cherry bark: smooth and reddish, with rings round the trunk."""
    at = n.attribute("local", vector=True)
    rings = n.noise(n.stretch(at, (9.0, 1.2, 1.2)), 2.0, 3.0, 0.4)
    shade = n.mix(n.smooth(rings, 0.35, 0.65), "#6a3f33", "#96604a")
    return n.finish(shade, 0.7, height=rings, bump=0.012, creases=0.5)


def build(kit):
    kit.double_sided = True
    iron = plain("#4a4652", 0.5)
    # A square of kerb, soil and a grating of bars.
    for turn in range(4):
        spot = Matrix.Rotation(math.pi / 2 * turn, 4, "Z")
        kit.add(kit.box((1.36, 0.12, 0.1), 0.025, 3), stone("#cfc3ae"), matrix=spot @ Matrix.Translation((0.06, -0.68, 0.05)), tint=0.5)
    kit.add(kit.box((1.26, 1.26, 0.04), 0.004, 1), plain("#6b4a34", 0.95, 14.0, 0.01), at=(0, 0, 0.02), density=0.5)
    if kit.detail != "low":
        bar = kit.add(kit.box((0.42, 0.035, 0.025), 0.008, 1), iron, at=(0.4, 0, 0.065), density=0.8)
        kit.repeat(bar, [Matrix.Rotation(2 * math.pi * i / 24, 4, "Z") for i in range(1, 24)])
    for r in (0.24, 0.42, 0.6):
        kit.add(kit.ring(r, 0.018, 48, 8), iron, at=(0, 0, 0.068), tint=0.6)
    # The guard: hoops and slim rails that lean out at the top.
    rail = kit.add(kit.tube([(0.27, 0, 0.05), (0.27, 0, 1.0), (0.3, 0, 1.2), (0.36, 0, 1.3)], [0.014, 0.014], segments=8, along=10), paint("deep leaf", 0.4))
    spread(kit, [rail], [Matrix.Rotation(2 * math.pi * i / 10, 4, "Z") for i in range(10)])
    for z in (0.3, 1.02):
        kit.add(kit.ring(0.27, 0.02, 40, 8), paint("deep leaf", 0.4), at=(0, 0, z), tint=0.6)

    skin = bark()
    kit.add(kit.tube([(0, 0, 0), (0.02, 0.0, 0.5), (-0.03, 0.02, 1.3), (0.02, 0, 2.1), (0.0, 0, 3.1)], [0.19, 0.14, 0.125, 0.12, 0.06], segments=24, along=24), skin, tint=0.5)
    for start, middle, end in (((0, 0, 1.75), (0.3, -0.14, 2.2), (0.7, -0.3, 2.8)), ((0, 0, 1.6), (-0.3, -0.16, 2.15), (-0.68, -0.36, 2.85)), ((0, 0, 1.85), (0.05, 0.3, 2.3), (0.1, 0.68, 2.85)), ((0, 0, 1.9), (-0.04, -0.3, 2.3), (-0.08, -0.7, 2.65))):
        kit.add(kit.tube([start, middle, end], [0.085, 0.065, 0.035], segments=14, along=12), skin, tint=0.5)

    pinks = [("#d9698a", "#ea8aa4"), ("#ec92ac", "#f6b4c4"), ("#f7bccb", "#fde3e6")]
    for index, (centre, reach) in enumerate(CLUMPS):
        core = kit.ball(tuple(r * 1.86 for r in reach), 24)
        kit.add(core, plain("#e58aa4", 0.9), at=centre, density=0.15, tint=0.45)
    # Every clump has its own blossom, but none is made where another clump would hide it.
    for index, (centre, reach) in enumerate(CLUMPS):
        before = len(kit.copies)
        tiles(kit, centre, reach, pinks, kit.pick(400, 210, 62), kit.pick(0.2, 0.27, 0.45), seed=index + 1)
        for copy in kit.copies[before:]:
            spot = copy.matrix_world @ copy.data.vertices[0].co
            for other, (middle, size) in enumerate(CLUMPS):
                if other != index and sum(((spot[k] - middle[k]) / size[k]) ** 2 for k in range(3)) < 0.72:
                    kit.copies.remove(copy)
                    copy.hide_render = True
                    break
