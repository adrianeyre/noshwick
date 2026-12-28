"""A pineapple with a tall crown of leaves."""

import math

from mathutils import Matrix, Vector

from kit import material
from plants import blade, greenery


@material
def skin(n):
    """The mask is 1 at the middle of each scale."""
    at = n.attribute("local", vector=True)
    middle = n.attribute("mask")
    shade = n.mix(n.smooth(n.noise(at, 5.0, 2.0), 0.3, 0.7), "#e0932b", "#f0b43c")
    shade = n.mix(n.smooth(middle, 0.35, 0.0, 0.0, 0.75), shade, "#8b6a26")
    shade = n.mix(n.smooth(middle, 0.82, 0.98, 0.0, 0.8), shade, "#8a5423")
    return n.finish(shade, 0.55, height=n.noise(at, 30.0, 2.0), bump=0.002, creases=0.5)


def body(share):
    """Its radius at a share of its height."""
    return 0.285 * max(0.0, 1 - abs(2 * share - 0.96) ** 2.7) ** 0.5


def build(kit):
    kit.double_sided = True
    high, rows, columns = 0.68, 9, 12
    fine, tall = kit.pick(columns * 8, columns * 5, columns * 2), kit.pick(52, 27, 12)
    vertices, faces, mask = [], [], []
    for i in range(tall + 1):
        share = 0.012 + 0.976 * i / tall
        for j in range(fine):
            # Scales sit where two families of spirals cross.
            a = j / fine * columns
            b = share * rows * 1.05
            u, v = (a + b) % 1.0, (a - b) % 1.0
            rise = (math.sin(math.pi * u) * math.sin(math.pi * v)) ** 0.7
            radius = body(share) + (0.024 * rise if kit.detail != "low" else 0.012)
            angle = 2 * math.pi * j / fine
            vertices.append((radius * math.cos(angle), radius * math.sin(angle), high * share))
            mask.append(rise if kit.detail != "low" else 0.6)
    for i in range(tall):
        faces += [(i * fine + j, i * fine + (j + 1) % fine, (i + 1) * fine + (j + 1) % fine, (i + 1) * fine + j) for j in range(fine)]
    faces += [tuple(reversed(range(fine))), tuple(range(tall * fine, (tall + 1) * fine))]
    data = kit.triangulated(kit.mesh(vertices, faces))
    places = {tuple(round(c, 4) for c in v): m for v, m in zip(vertices, mask)}
    kit.add(data, skin(), mask=[places.get(tuple(round(c, 4) for c in v.co), 0.5) for v in data.vertices], tint=0.5, density=1.2)

    # The crown: broad leaves that curl out at its foot, and upright ones in its middle.
    layers = [(9, 0.3, 0.085, 34, 0.0), (8, 0.36, 0.08, 52, 0.02), (6, 0.4, 0.07, 66, 0.05), (4, 0.4, 0.055, 80, 0.07)]
    for level, (count, long, wide, up, lift) in enumerate(layers):
        spot = Vector((4 * level, 0, -40))
        data, veins = blade(kit, long, wide, 0.05, 0.34 - 0.07 * level, 7, 0.35)
        part = kit.add(data, greenery("#3f7d3a", "#7cb04b", "#a9cc72"), mask=veins, at=spot, tint=0.35 + 0.12 * level, template=True)
        turns = [360 * (i + 0.5 * (level % 2)) / count + 7 * math.sin(i * 4 + level) for i in range(count)]
        kit.repeat(part, [Matrix.Translation((0, 0, high - 0.03 + lift)) @ Matrix.Rotation(math.radians(t), 4, "Z") @ Matrix.Translation((0.03, 0, 0)) @ Matrix.Rotation(-math.radians(up + 5 * math.sin(t)), 4, "Y") @ Matrix.Translation(-spot) for t in turns])
