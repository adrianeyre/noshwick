"""A round-cornered shield held by the bar behind it: blue and cream quarters, a riveted rim and a golden boss."""

import math

from held import TEXTURES, Holder, gold, iron, timber  # noqa: F401
from kit import paint
from mathutils import Vector
from tailor import leather, loop

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.rod(-0.07, 0.07, 0.0125, leather("#6b3f2a", 0.55), segments=14)
    for z in (-0.068, 0.068):
        hold.tube([(0, 0, z), (0, -0.045, z)], [0.011, 0.012], iron(), segments=10, along=2, density=0.7)
    # Rows from the middle to the edge. It bulges forwards.
    around, rings = kit.pick(48, 28, 16), kit.pick(7, 4, 2)
    def edge(a):
        x, z = math.sin(a), math.cos(a)
        return Vector((x * 0.155 * (1 - 0.16 * max(0, -z) ** 1.5 + 0.1 * max(0, z) * abs(x)), 0, z * (0.165 if z > 0 else 0.21)))
    place = lambda a, t, lift=0.0: edge(a) * t + Vector((0, -0.052 - 0.045 * (1 - t * t) - lift, 0))
    turns = [2 * math.pi * j / around for j in range(around)]
    for k, colour in enumerate(("#3f6fc4", "#f1e6cc", "#3f6fc4", "#f1e6cc")):
        own = [math.pi / 2 * (k + j / (around // 4)) for j in range(around // 4 + 1)]
        hold.cap([[place(a, 0.02 + 0.98 * i / rings) for a in own] for i in range(rings + 1)], paint(colour, 0.42), closed=False, faces=Vector((0, -1, 0)), density=1.0, tint=0.55)
    hold.cap([[place(a, 0.02 + 0.98 * i / 2, -0.012) for a in turns] for i in range(3)], timber("#8a5f3a"), faces=Vector((0, 1, 0)), density=0.5, tint=0.4)
    rim = [place(a, 1.0, -0.004) for a in turns]
    hold.add(loop(kit, rim, kit.pick(0.0115, 0.012, 0.013)), gold(), density=1.0, tint=0.6)
    hold.ball((0.088, 0.05, 0.088), gold(), at=(0, -0.098, 0), segments=24, density=1.4)
    if kit.detail != "low":
        for k in range(8):
            hold.ball(0.014, iron(), at=place(math.pi / 8 + math.pi / 4 * k, 0.86, 0.002), segments=10, density=1.0)
