"""Two plump paper bags of cement, one lying across the other, with a little spilt powder."""

import math

from mathutils import Matrix

from bedroom import cushion
from kit import material, plain
from shop import put, spot


@material
def paper(n, colour="#d9c3a0", band="sky", first=0.13, second=0.2):
    """Brown paper with two printed bands across it. The bag's own x axis is kept in `mask`, from 0 to 1."""
    at = n.attribute("local", vector=True)
    along = n.math("ABSOLUTE", n.math("SUBTRACT", n.attribute("mask"), 0.5))
    creases = n.noise(at, 5.0, 4.0, 0.6)
    shade = n.mix(n.smooth(creases, 0.4, 0.7, 0.0, 0.35), colour, n.darker(colour, 0.78))
    inside = n.smooth(along, first, first - 0.006)
    shade = n.mix(inside, shade, band)
    ring = n.math("MULTIPLY", n.smooth(along, second - 0.03, second - 0.024), n.smooth(along, second, second - 0.006))
    shade = n.mix(ring, shade, band)
    return n.finish(shade, 0.85, height=creases, bump=0.012, edges=0.25)


def bag(kit, base, size, look, tint):
    data = cushion(kit, size, kit.pick(26, 15, 8), 0.06, 0.42)
    half = size[0] / 2
    mask = [(v.co.x + half) / size[0] for v in data.vertices]
    kit.add(data, look, matrix=base, mask=mask, tint=tint, grain=0)
    # The sewn ends.
    for side in (-1, 1):
        put(kit, base, kit.box((0.07, size[1] * 0.86, 0.03), 0.01, 1), plain("#c4ab84", 0.85), (side * (half - 0.015), 0, 0), tint=0.6)
        if kit.detail == "high":
            for i in range(12):
                put(kit, base, kit.box((0.012, 0.03, 0.037), 0.004, 1), plain("cream", 0.8), (side * (half - 0.02), (i - 5.5) * size[1] * 0.066, 0), density=0.6)


def build(kit):
    bag(kit, spot((0.0, 0.03, 0.13), (0, 0, 3)), (1.04, 0.7, 0.27), paper(), 0.45)
    bag(kit, spot((0.01, -0.02, 0.365), (0, 0, -9)), (1.02, 0.66, 0.27), paper(), 0.6)
    # Powder that has leaked from the lower one.
    heap = [(0.0, 0.05), (0.06, 0.04), (0.12, 0.018), (0.17, 0.0)]
    kit.add(kit.lathe(heap, 28), plain("#b9b4ae", 0.95, 30.0, 0.004), at=(0.36, -0.3, 0), scale=(1.0, 0.7, 1), tint=0.6)
