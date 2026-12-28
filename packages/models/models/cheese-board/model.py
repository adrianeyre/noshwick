"""A thick wedge of yellow cheese with round holes and an orange rind, on a wooden board."""

import math

from mathutils import Matrix

from city import cut
from kit import plain, wood


def build(kit):
    oak = wood("oak")
    kit.add(kit.box((1.06, 0.78, 0.09), 0.035, 3), oak, at=(0, 0, 0.045), tint=0.5)
    kit.add(kit.lathe([(0.028, -0.05), (0.028, 0.05), (0.055, 0.05), (0.055, -0.05), (0.028, -0.05)], 20, sharp=50), wood("dark oak"), at=(0.45, -0.29, 0.046), tint=0.4, density=0.7)
    # Seen from above, a slice of a round cheese: its tip on the left and its rind on the right.
    steps, base, high = kit.pick(14, 8, 5), 0.09, 0.5
    reach, half = 0.92, math.radians(21)
    arc = [(-0.47 + reach * math.cos(-half + 2 * half * i / steps), reach * math.sin(-half + 2 * half * i / steps)) for i in range(steps + 1)]
    outline = [(-0.47, 0.0), *arc]
    count = len(outline)
    vertices = [(x, y, base) for x, y in outline] + [(x, y, base + high) for x, y in outline]
    faces = [tuple(reversed(range(count))), tuple(range(count, 2 * count))] + [(i, (i + 1) % count, count + (i + 1) % count, count + i) for i in range(count)]
    data = kit.triangulated(kit.soften(kit.mesh(vertices, faces, smooth=False), 0.028, 3))
    holes = [(0.12, -0.155, 0.4, 0.085), (0.31, -0.28, 0.22, 0.07), (-0.1, -0.125, 0.26, 0.06), (0.26, -0.27, 0.48, 0.05), (0.05, -0.19, 0.18, 0.045),
             (0.15, 0.17, 0.3, 0.085), (0.33, 0.29, 0.46, 0.06), (-0.06, 0.15, 0.46, 0.055), (0.18, 0.05, 0.59, 0.09), (0.34, -0.12, 0.59, 0.065), (-0.12, 0.0, 0.59, 0.05), (0.32, 0.17, 0.59, 0.05)]
    cutters = []
    for x, y, z, r in holes if kit.detail != "low" else holes[:2] + holes[5:6] + holes[8:9]:
        ball = kit.ball((r * 2,) * 3, kit.pick(22, 20, 32))
        ball.transform(Matrix.Translation((x, y, z)))
        cutters.append(ball)
    body = kit.modified(cut(kit, data, cutters), ("WEIGHTED_NORMAL", {"keep_sharp": True}))
    kit.add(body, plain("#f9c640", 0.5, 7.0, 0.003), tint=0.6)
    # The rind follows the round side.
    rind = [(-0.47 + r * math.cos(a), r * math.sin(a)) for r, way in ((reach + 0.026, 1), (reach - 0.03, -1)) for a in [way * (-half * 1.01 + 2.02 * half * i / steps) for i in range(steps + 1)]]
    count = len(rind)
    vertices = [(x, y, base) for x, y in rind] + [(x, y, base + high + 0.008) for x, y in rind]
    faces = [tuple(reversed(range(count))), tuple(range(count, 2 * count))] + [(i, (i + 1) % count, count + (i + 1) % count, count + i) for i in range(count)]
    kit.add(kit.triangulated(kit.soften(kit.mesh(vertices, faces, smooth=False), 0.014, 2)), plain("pumpkin", 0.5), tint=0.5)
