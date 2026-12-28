"""Three snowballs that have rolled together, with hand prints pressed into the largest."""

from mathutils import Vector

from shop import HERE
from snow import snow


def build(kit):
    ball = [((0, 0, 0.42), 0.84)] + [(Vector((0, 0, 0.42)) + way * 0.33, 0.2) for way in kit.on_surface(34, 4)]
    shape = kit.blob(ball, 0.016, 9, kit.pick(7000, 2400, 500))
    for v in shape.vertices:
        v.co.z = max(0.0, v.co.z)
    kit.add(shape, snow(), tint=0.6)
    for i, (x, y, size) in enumerate([(-0.3, -0.28, 0.2), (0.31, -0.27, 0.24), (0.27, 0.3, 0.17)]):
        small = kit.blob([((x, y, size * 0.45), size), ((x + 0.03, y, size * 0.6), size * 0.7)], 0.012, 4, kit.pick(1000, 340, 90))
        for v in small.vertices:
            v.co.z = max(0.0, v.co.z)
        kit.add(small, snow(), tint=0.5)
