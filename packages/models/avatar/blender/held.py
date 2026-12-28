"""What the Avatar holds in its right hand: where the fist is, and shapes and materials that several things share.

A thing is built around the middle of the fist, with z up along what is gripped, the front facing -y, and x to the
Avatar's left. grip() puts it in the hand. The hand is the same in every body shape and only moves, so nothing else is
measured. All of it follows the hand's bone, and stays rigid.
"""

import math

from kit import paint, plain
from mathutils import Matrix, Vector

TEXTURES = {"high": 512, "medium": 256, "low": 128}
# The radius of a handle that fills the fist.
HANDLE = 0.0135
# Metres from the wrist to the middle of the fist: along the fingers, towards the thumb and out from the palm.
FIST = (0.106, 0.004, 0.03)
# Degrees that a handle leans from straight across the palm towards the fingertips, as it does in a real fist.
LEAN = 20


def grip(kit):
    """Turns a place around the fist into one in the Avatar at rest."""
    hand = kit.bone("hand-r")
    along = (kit.bone("finger3-r") - hand).normalized()
    thumb = kit.bone("finger2-r") - kit.bone("finger5-r")
    thumb = (thumb - along * thumb.dot(along)).normalized()
    palm = along.cross(thumb)
    if palm.dot(Vector((0, -1, -0.6))) < 0:
        palm.negate()
    lean = math.radians(LEAN)
    up = thumb * math.cos(lean) + along * math.sin(lean)
    back = thumb * math.sin(lean) - along * math.cos(lean)
    spot = hand + along * FIST[0] + thumb * FIST[1] + palm * FIST[2]
    return Matrix.Translation(spot) @ Matrix((back.cross(up), back, up)).transposed().to_4x4()


class Holder:
    """Adds pieces of one thing to the hand. at, turn and scale are as in Kit.add, around the fist."""

    def __init__(self, kit):
        self.kit, self.place = kit, grip(kit)

    def add(self, mesh, surface, *, at=(0, 0, 0), turn=(0, 0, 0), scale=(1, 1, 1), matrix=None, part="held", **options):
        if matrix is None:
            x, y, z = (math.radians(each) for each in turn)
            matrix = Matrix.Translation(at) @ Matrix.Rotation(z, 4, "Z") @ Matrix.Rotation(y, 4, "Y") @ Matrix.Rotation(x, 4, "X") @ Matrix.Diagonal((*scale, 1))
        return self.kit.add(mesh, surface, part=part, bones="hand-r", matrix=self.place @ matrix, **options)

    def rod(self, low, high, radius, surface, *, segments=16, top=None, **options):
        """A bar along z from one height to another. top is its radius at the upper end, if that differs."""
        kit, top = self.kit, radius if top is None else top
        edge = min(radius, top) * 0.35
        profile = [(0.0, high), (top - edge, high), (top, high - edge), (radius, low + edge), (radius - edge, low), (0.0, low)]
        if kit.detail == "low":
            profile = [(0.0, high), (top, high), (radius, low), (0.0, low)]
        return self.add(kit.lathe(profile, kit.pick(segments, segments * 1.4, segments * 1.6), sharp=60), surface, **options)

    def turned(self, profile, surface, *, segments=28, sharp=50, **options):
        """A shape turned around z, from (radius, height) points. The low level takes every other point."""
        if self.kit.detail == "low" and len(profile) > 5:
            profile = [*profile[:-1:2], profile[-1]]
        return self.add(self.kit.lathe(profile, self.kit.pick(segments, segments * 1.2, segments * 1.3), sharp=sharp), surface, **options)

    def tube(self, points, radii, surface, *, segments=12, along=16, **options):
        return self.add(self.kit.tube(points, radii, segments=segments, along=along), surface, **options)

    def ball(self, size, surface, *, segments=22, **options):
        """An ellipsoid. The low level's has only as many sides as its size deserves."""
        size = (size,) * 3 if isinstance(size, (int, float)) else size
        if self.kit.detail != "low":
            return self.add(self.kit.ball(size, segments), surface, **options)
        across, down = (8, 6) if max(size) > 0.11 else (6, 4) if max(size) > 0.03 else (5, 3)
        rows = [[(math.sin(math.pi * i / down) * math.cos(2 * math.pi * j / across) * size[0] / 2, math.sin(math.pi * i / down) * math.sin(2 * math.pi * j / across) * size[1] / 2, math.cos(math.pi * i / down) * size[2] / 2) for j in range(across)] for i in range(down + 1)]
        return self.add(self.kit.clean(self.kit.mesh([p for row in rows for p in row], [(i * across + j, i * across + (j + 1) % across, (i + 1) * across + (j + 1) % across, (i + 1) * across + j) for i in range(down) for j in range(across)])), surface, **options)

    def plate(self, outline, thickness, surface, *, radius=0.003, **options):
        """A flat shape that faces the front, from (x, z) points."""
        return self.add(self.kit.plate(outline, thickness, radius), surface, **options)

    def cap(self, rows, surface, *, closed=True, faces="out", **options):
        """A surface through rows of points. faces is as in AvatarKit.add, but around the fist."""
        return self.add(self.kit.sheet([[Vector(p) for p in row] for row in rows], closed=closed), surface, faces=faces, **options)


# Materials.


timber = lambda colour="#a8703f": plain(colour, 0.6, 46.0, 0.0008)
gold = lambda: paint("#eab43f", 0.28, 0.6, 0.45)
silver = lambda: paint("#c9d0d6", 0.3, 0.6, 0.5)
iron = lambda: paint("#7b8794", 0.4, 0.55, 0.6)
