"""An old rocking chair with turned spindles, a patchwork cushion and a cobweb."""

import math

from bedroom import cushion, patchwork
from haunted import cobweb
from kit import wood
from shop import HERE, put, spot


def build(kit):
    oak = wood("dark oak", roughness=0.5)
    n = kit.pick(12, 9, 6)
    for s in (-1, 1):
        x = s * 0.44
        curve = [(x, -0.84, 0.17), (x, -0.45, 0.06), (x, 0.0, 0.045), (x, 0.45, 0.08), (x, 0.86, 0.23)]
        put(kit, HERE, kit.tube(curve, [0.045, 0.05, 0.045], n, kit.pick(20, 12, 5)), oak, tint=0.45)
        for y, top in ((-0.42, 1.12), (0.38, 0.62)):
            put(kit, spot((x, y, 0.07)), kit.lathe([(0.0, 0.0), (0.04, 0.0), (0.045, 0.14), (0.06, 0.2), (0.04, 0.26), (0.05, 0.46), (0.05, top - 0.06), (0.0, top - 0.06)], n + 4, sharp=60), oak, tint=0.5)
        put(kit, spot((x, -0.06, 1.15), (3, 0, 0)), kit.box((0.13, 0.9, 0.06), 0.028, kit.pick(3, 2, 1)), oak, tint=0.6)
        # The back posts lean, and end in balls.
        put(kit, HERE, kit.tube([(s * 0.42, 0.36, 0.56), (s * 0.44, 0.46, 1.2), (s * 0.45, 0.62, 1.88)], [0.055, 0.045, 0.045], n, kit.pick(10, 6, 3)), oak, tint=0.5)
        put(kit, HERE, kit.ball((0.14, 0.14, 0.14), n + 4), oak, (s * 0.45, 0.63, 1.93), tint=0.7)
    put(kit, HERE, kit.box((0.98, 0.94, 0.09), 0.04, kit.pick(3, 2, 1)), oak, (0, -0.03, 0.6), tint=0.55)
    for z, y, high in ((1.74, 0.585, 0.26), (0.92, 0.42, 0.12)):
        put(kit, spot((0, y, z), (-13, 0, 0)), kit.box((0.86, 0.06, high), 0.028, kit.pick(3, 2, 1)), oak, tint=0.6)
    for i in range(kit.pick(5, 5, 3)):
        x = (i - 2) * 0.15 if kit.detail != "low" else (i - 1) * 0.24
        put(kit, HERE, kit.tube([(x, 0.43, 0.94), (x, 0.48, 1.3), (x, 0.565, 1.64)], [0.024, 0.032, 0.024], kit.pick(9, 6, 4), kit.pick(8, 5, 3)), oak, tint=0.4 + 0.08 * (i % 2))
    for y in (-0.42, 0.38):
        put(kit, spot((0, y, 0.34), (0, 90, 0)), kit.rod(0.03, 0.84, n, 0.01), oak, tint=0.45)
    put(kit, spot((0, -0.04, 0.72), (0, 0, 3)), cushion(kit, (0.84, 0.8, 0.2), kit.pick(26, 18, 10)), patchwork(("#d9573f", "#f0b54a", "#5f9aa0", "#f3e4c4"), 0.26, 0.01), tint=0.6)
    # In the corner between a post and the top rail, along the slope of the back.
    cobweb(kit, spot((0.42, 0.52, 1.62), (13, 180, 0)), 0.34)
