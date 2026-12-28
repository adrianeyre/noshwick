"""A frame of branches with a deer's hide laced into it to dry."""

from harbour import shift
from kit import plain
from shop import HERE, put, spot
from stoneage import RED, hide, lashing, outline, painting, pole


def build(kit):
    for s in (-1, 1):
        pole(kit, (s * 1.05, 0.08, 0), (s * 1.0, 0, 2.3), 0.055)
        pole(kit, (s * 1.0, 0.0, 1.9), (s * 1.05, 0.72, 0), 0.045)
        for z in (0.42, 2.08):
            lashing(kit, (s * 1.02, 0.02, z), 0.08)
    for z in (0.42, 2.08):
        pole(kit, (-1.22, 0, z), (1.22, 0, z), 0.05)
    shape = outline([(-0.12, 2.0), (0.12, 2.0), (0.3, 1.84), (0.72, 1.95), (0.8, 1.76), (0.56, 1.5), (0.6, 1.0), (0.82, 0.72), (0.7, 0.54), (0.34, 0.68), (0.1, 0.52), (0.0, 0.46), (-0.1, 0.52), (-0.34, 0.68), (-0.7, 0.54), (-0.82, 0.72), (-0.6, 1.0), (-0.56, 1.5), (-0.8, 1.76), (-0.72, 1.95), (-0.3, 1.84)], kit.pick(4, 3, 1))
    put(kit, HERE, kit.plate(shape, 0.045, 0.02, 2), hide("#c8935c", "#a06a41"), (0, -0.01, 0), tint=0.55)
    inner = [(x * 0.8, 1.22 + (z - 1.22) * 0.8) for x, z in shape]
    put(kit, HERE, kit.plate(inner, 0.05, 0.02, 2), hide("#ddb27e", "#c8935c"), (0, -0.014, 0), tint=0.6)
    for x, z, tx, tz in ((0.74, 1.9, 1.0, 2.04), (-0.74, 1.9, -1.0, 2.04), (0.77, 0.6, 1.02, 0.46), (-0.77, 0.6, -1.02, 0.46), (0.57, 1.25, 1.02, 1.25), (-0.57, 1.25, -1.02, 1.25), (0.1, 1.98, 0.1, 2.08), (-0.1, 1.98, -0.1, 2.08), (0.05, 0.5, 0.05, 0.42), (0.3, 0.7, 0.3, 0.42), (-0.3, 0.7, -0.3, 0.42), (0.3, 1.84, 0.3, 2.08), (-0.3, 1.84, -0.3, 2.08)):
        put(kit, HERE, kit.tube([(x, -0.01, z), (tx, -0.01, tz)], [0.015, 0.015], 6, 1), plain("#f0dfba", 0.9), density=0.6)
    painting(kit, spot((0.0, -0.046, 1.3)), "deer", 0.62, RED)
    painting(kit, spot((-0.02, -0.046, 0.86)), "bull", 0.52, "#6d4a35")
    shift(kit, y=-0.345)
