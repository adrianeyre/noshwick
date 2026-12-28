"""A patchwork blanket, dropped in a heap that something could hide under."""

import math

from bedroom import patchwork
from kit import plain

QUILT = ("#4f9dde", "#f7b733", "#e0685c", "#7cbf9d")


def heap(u, v):
    """A soft mound with folds that run down to a wavy hem."""
    angle, share = 2 * math.pi * u, v
    # The hem is a rounded rectangle, and folds grow towards it.
    c, s = math.cos(angle), math.sin(angle)
    square = (abs(c) ** 3 + abs(s) ** 3) ** (-1 / 3)
    fold = math.sin(angle * 9 + 0.6 * math.sin(angle * 2)) * 0.6 + math.sin(angle * 5 + 1.3) * 0.4
    reach = share * square * (1 + 0.045 * fold * share**2)
    height = 0.66 * max(0.0, 1 - share**2.5) ** 0.75 + 0.035
    height *= 1 + 0.1 * math.sin(angle * 3 + 1.0) * math.sin(math.pi * share)
    height += 0.05 * fold * math.sin(math.pi * min(1, share * 1.04)) ** 1.5
    return (0.955 * reach * c, 0.755 * reach * s, max(0.035, height))


def spread(data):
    """Notes where each point is when the blanket lies flat: as far from its middle as the way there over the folds."""
    cloth = data.attributes.new("cloth", "FLOAT_VECTOR", "POINT")
    for index, vertex in enumerate(data.vertices):
        angle = math.atan2(vertex.co.y / 0.755, vertex.co.x / 0.955)
        reach, way, before = math.hypot(vertex.co.x, vertex.co.y), 0.0, None
        for step in range(41):
            x, y, z = heap(angle / (2 * math.pi), step / 40)
            here = (math.hypot(x, y), z)
            if before:
                share = min(1.0, max(0.0, (reach - before[0]) / max(1e-6, here[0] - before[0])))
                way += math.dist(before, here) * share
                if share < 1:
                    break
            before = here
        turn = math.atan2(vertex.co.y, vertex.co.x)
        cloth.data[index].vector = (way * math.cos(turn), way * math.sin(turn), 0)
    return data


def build(kit):
    # Wider and wider rings, closer together near the hem, where it bends most.
    around, rings = kit.pick(132, 66, 30), kit.pick(30, 15, 8)
    levels = [math.sin(math.pi / 2 * j / rings) for j in range(rings + 1)]
    vertices = [heap(i / around, max(0.001, level)) for level in levels for i in range(around)]
    hem = len(vertices)
    vertices += [(x * 1.0, y * 1.0, 0.004) for x, y, _ in vertices[-around:]]
    faces = [(j * around + i, j * around + (i + 1) % around, (j + 1) * around + (i + 1) % around, (j + 1) * around + i) for j in range(rings) for i in range(around)]
    faces += [(rings * around + i, rings * around + (i + 1) % around, hem + (i + 1) % around, hem + i) for i in range(around)]
    kit.add(spread(kit.clean(kit.mesh(vertices, faces))), patchwork(QUILT, 0.4, 0.012, True), tint=0.6)
    # A bound edge.
    ring = [heap(i / around, 1.0) for i in range(around + 1)]
    kit.add(kit.tube([(x * 1.008, y * 1.008, 0.034) for x, y, _ in ring[:: kit.pick(1, 1, 1)]], [0.034, 0.034], segments=kit.pick(10, 12, 16), along=around * kit.pick(1, 2, 4)), plain("cream", 0.88, 30.0, 0.001), tint=0.6)
