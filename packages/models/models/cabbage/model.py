"""A big green cabbage, with open outer leaves around a tight heart."""

import math
import random

from mathutils import Matrix, Vector

from plants import greenery


def cup(kit, open_out, wide, top, seed):
    """A leaf wrapped around a ball of radius 1, from its foot upwards. open_out bends its top away from the ball."""
    shuffle = random.Random(seed)
    phase = shuffle.uniform(0, 6)
    rows, columns = kit.pick(12, 7, 4), kit.pick(16, 9, 5)
    vertices, faces, mask = [], [], []
    for i in range(rows + 1):
        up = i / rows
        low = math.radians(-78 + top * up)
        half = math.radians(wide) * math.sin(math.pi * (0.13 + 0.62 * up)) ** 0.8
        for j in range(columns + 1):
            side = 2 * j / columns - 1
            edge = max(abs(side) ** 3, up**5)
            ruffle = 0.055 * edge * math.sin(side * 9 + up * 5 + phase) + 0.03 * edge * math.sin(side * 17 + phase)
            radius = 1 + open_out * up**2.6 + 0.07 * abs(side) ** 2.5 + ruffle
            low_here = low - math.radians(16) * abs(side) ** 2.4 * up
            angle = side * half / max(0.4, math.cos(low_here)) * 0.75
            vertices.append((radius * math.cos(low_here) * math.cos(angle), radius * math.cos(low_here) * math.sin(angle), radius * math.sin(low_here)))
            rib = math.exp(-((side / 0.07) ** 2))
            fork = max(math.exp(-(((abs(side) - (up - start) * 0.95) / 0.045) ** 2)) if up > start else 0 for start in (0.1, 0.3, 0.5, 0.7))
            mask.append(min(1.0, max(rib, 0.75 * fork)))
    wide_row = columns + 1
    for i in range(rows):
        for j in range(columns):
            a = i * wide_row + j
            faces.append((a, a + 1, a + wide_row + 1, a + wide_row))
    data = kit.mesh(vertices, faces)
    # Its outside must face away from the heart.
    if sum((v.normal.dot(v.co) for v in data.vertices)) < 0:
        data.flip_normals()
    places = {tuple(round(c, 4) for c in v): m for v, m in zip(vertices, mask)}
    return data, [places.get(tuple(round(c, 4) for c in v.co), 0.0) for v in data.vertices]


def build(kit):
    kit.double_sided = True
    shuffle = random.Random(9)
    heart = kit.ball((0.69, 0.69, 0.72), 28)
    kit.add(heart, greenery("#9fc65b", "#cfe08a", "#eef0b8"), at=(0, 0, 0.57), tint=0.5)
    layers = [
        (5, 0.36, 0.0, 74, 160, ("#8fbf57", "#b9d873", "#eef0b8"), 0.56),
        (5, 0.4, 0.07, 70, 143, ("#6fae4a", "#93c75d", "#dfeaa5"), 0.52),
        (6, 0.43, 0.3, 60, 116, ("#4b9440", "#74b34c", "#cfe295"), 0.46),
    ]
    for level, (count, size, open_out, wide, top, colours, z) in enumerate(layers):
        for i in range(count):
            data, mask = cup(kit, open_out, wide, top, 10 * level + i)
            turn = 360 * (i + 0.5 * level) / count + shuffle.uniform(-8, 8)
            matrix = Matrix.Translation((0, 0, z)) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Rotation(math.radians(shuffle.uniform(-5, 5)), 4, "X") @ Matrix.Scale(size, 4)
            kit.add(data, greenery(*colours), mask=mask, matrix=matrix, tint=shuffle.uniform(0.3, 0.7))
    kit.add(kit.rod(0.09, 0.14, 16), greenery("#a9b978", "#cdd6a0"), at=(0, 0, 0.09), tint=0.4)
