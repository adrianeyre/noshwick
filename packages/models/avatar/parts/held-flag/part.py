"""A pennant that ripples from a pole: orange, with Nosh's crust in cream."""

import math

from held import TEXTURES, Holder, gold, timber  # noqa: F401
from kit import plain
from mathutils import Matrix, Vector
from tailor import cloth, loop
from wardrobe import crimped

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.rod(-0.12, 0.46, 0.0115, timber("#d3a263"), segments=14, density=0.8)
    hold.ball(0.034, gold(), at=(0, 0, 0.47), segments=16)
    across, down = kit.pick(16, 9, 5), kit.pick(6, 4, 2)
    # It flies away from the head, to the Avatar's right.
    def spot(s, t, lift=0.0):
        half = 0.105 * (1 - 0.86 * s)
        wave = 0.022 * math.sin(s * 7.2) * min(1, s * 3)
        return Vector((-0.012 - 0.27 * s, wave + lift, 0.335 - 0.012 * s + half * (1 - 2 * t)))
    for way in (-1, 1):
        hold.cap([[spot(j / across, i / down, way * 0.003) for j in range(across + 1)] for i in range(down + 1)], cloth("#ee7a2c", 60.0), closed=False, faces=Vector((0, way, 0)), density=1.1, tint=0.55, shelter=0.4)
    edge = [spot(j / across, 0) for j in range(across + 1)] + [spot(1 - j / across, 1) for j in range(across + 1)]
    hold.add(loop(kit, edge, 0.0052), cloth("#b8481c", 60.0), density=0.7, shelter=0.4)
    if kit.detail != "low":
        for way in (-1, 1):
            crust = crimped(kit, 0.034, 0.0065, 9)
            middle = spot(0.3, 0.5, way * 0.007)
            hold.add(crust, plain("#f8ecd0", 0.6), matrix=Matrix.Translation(middle) @ Matrix.Rotation(math.radians(18), 4, "Z") @ Matrix.Rotation(math.radians(90), 4, "X"), density=1.3)
