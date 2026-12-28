"""An old little pine in a blue tray, with a trunk that leans one way and back again."""

import math

from city import tiles
from garden import stones
from kit import material, plain
from shop import HERE, put
from sushi import glaze


@material
def bark(n):
    at = n.attribute("local", vector=True)
    lines = n.noise(n.stretch(at, (1.0, 5.0, 5.0)), 3.0, 4.0, 0.8)
    return n.finish(n.mix(n.smooth(lines, 0.35, 0.7), "#6b4430", "#a87a55"), 0.85, height=lines, bump=0.02, creases=0.5)


def build(kit):
    kit.double_sided = True
    blue = glaze("#2f6f9f")
    put(kit, HERE, kit.box((1.5, 0.95, 0.24), 0.05, 4), blue, (0, 0, 0.19), tint=0.5)
    put(kit, HERE, kit.box((1.6, 1.05, 0.08), 0.035, 3), blue, (0, 0, 0.31), tint=0.65)
    for x in (-1, 1):
        for y in (-1, 1):
            put(kit, HERE, kit.box((0.26, 0.18, 0.1), 0.03, 2), blue, (x * 0.55, y * 0.32, 0.05), tint=0.45)
    lumps = [((x * 0.24, 0, 0.32), (0.5, 0.82, 0.12)) for x in (-2, -1, 0, 1, 2)] + [((-0.12, 0.05, 0.36), (0.75, 0.55, 0.18)), ((0.45, -0.15, 0.34), (0.4, 0.4, 0.13))]
    put(kit, HERE, kit.blob(lumps, 0.03, 4, kit.pick(1100, 400, 90)), plain("#6d9a3f", 0.95, 26.0, 0.012), tint=0.5)
    stones(kit, [((0.48, -0.22, 0.4), (0.26, 0.2, 0.2), 20), ((0.62, -0.05, 0.38), (0.16, 0.14, 0.12), 60), ((-0.55, -0.24, 0.38), (0.18, 0.15, 0.13), 10)], 3)
    trunk = bark()
    line = [(-0.22, 0.05, 0.3), (-0.14, 0.03, 0.5), (0.16, 0.0, 0.72), (0.2, 0.02, 0.92), (-0.02, 0.05, 1.12), (-0.04, 0.04, 1.3)]
    put(kit, HERE, kit.tube(line, [0.17, 0.12, 0.1, 0.085, 0.06, 0.04], 16, 26, ridges=lambda a, t: 1 + 0.12 * (1 - t) * math.cos(a * 5)), trunk, tint=0.5)
    for a, b, c in (((0.14, 0, 0.7), (0.34, -0.05, 0.78), (0.52, -0.05, 0.86)), ((0.17, 0.02, 0.93), (-0.12, -0.05, 0.92), (-0.48, -0.03, 0.98)), ((-0.1, 0.03, 0.55), (-0.34, 0.05, 0.62), (-0.5, 0.1, 0.68))):
        put(kit, HERE, kit.tube([a, b, c], [0.06, 0.045, 0.03], 12, 8), trunk, tint=0.55)
    # Flat clouds of needles, each lying over a dark core.
    core = plain("#2f5b30", 0.9)
    clouds = [((0.55, -0.05, 0.93), (0.33, 0.29, 0.15), 11), ((-0.52, -0.03, 1.06), (0.35, 0.32, 0.16), 12), ((-0.04, 0.03, 1.38), (0.4, 0.36, 0.2), 13), ((-0.55, 0.12, 0.74), (0.26, 0.24, 0.12), 14), ((0.26, 0.22, 1.12), (0.27, 0.24, 0.13), 15)]
    for centre, reach, seed in clouds:
        put(kit, HERE, kit.ball([r * 1.82 for r in reach], 16), core, centre, tint=0.4, density=0.4)
        count = round(kit.pick(330, 150, 46) * reach[0] / 0.35)
        tiles(kit, centre, reach, (("#2f6b34", "#4b8f3d"), ("#3f8038", "#6bab46"), ("#5a9a3f", "#93c653")), count, kit.pick(0.105, 0.145, 0.24), seed, low=-0.75)
