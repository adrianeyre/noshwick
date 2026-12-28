"""A coil of thick mooring rope, laid in three rounds with its end across the top."""

import math

from mathutils import Matrix

from harbour import coil, rope
from kit import plain


def build(kit):
    radius = 0.07
    coil(kit, (0, 0, 0), 0.115, radius, 3, layers=2, segments=34, tint=0.45, matrix=Matrix.Rotation(math.radians(-50), 4, "Z"), tuck=True)
    coil(kit, (0, 0, radius * 3.6), 0.2, radius, 2, segments=34, tint=0.6, matrix=Matrix.Rotation(math.radians(140), 4, "Z"), tuck=True)
    # The loose end lies across the coil, with a spliced eye.
    top = radius * 5.6
    rope(kit, [(0.26, 0.31, top - 0.17), (0.2, 0.24, top + 0.01), (0.02, 0.06, top + 0.03), (-0.13, -0.12, top + 0.01), (-0.2, -0.25, top + 0.02)], radius, along=16, tint=0.6)
    eye = [(-0.2 + 0.115 * math.sin(a), -0.35 - 0.12 * math.cos(a) * -1, top + 0.02) for a in [2 * math.pi * i / 12 for i in range(12)]]
    rope(kit, eye, radius * 0.86, closed=True, along=22, tint=0.65)
    # Red twine binds the splice.
    red = plain("barn red", 0.7)
    for i in range(3 if kit.detail != "low" else 1):
        kit.add(kit.ring(radius * 1.02, 0.016, 18, 6), red, at=(-0.178 + 0.012 * i, -0.19 + 0.03 * i, top + 0.018), turn=(90, 0, -28), tint=0.6)
