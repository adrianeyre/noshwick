"""Parts that the City's buildings share: flat roofs, machinery on them, doors and flower boxes."""

import math

from mathutils import Matrix

from city import dome, glass, spread, stone
from kit import metal, paint, plain, wood


def resize(kit, share):
    """Makes a finished building larger or smaller, so that it can be modelled at a comfortable size."""
    for part in [*kit.masters, *kit.copies]:
        part.matrix_world = Matrix.Scale(share, 4) @ part.matrix_world


def facing(turn, x, z, out):
    """A place on a wall: 0 is the front, 90 the right, 180 the back and 270 the left. x runs along the wall."""
    return Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Translation((x, -out, z))


def panel_box(kit, size, radius=0.01, steps=1):
    """A thin box on a wall. From far away only its front is made, which saves most of its triangles."""
    if kit.detail != "low":
        return kit.box(size, radius, steps)
    w, d, h = (s / 2 for s in size)
    data = kit.mesh([(-w, -d, -h), (w, -d, -h), (w, -d, h), (-w, -d, h)], [(0, 1, 2, 3)], smooth=False)
    if data.polygons[0].normal.y > 0:
        data.flip_normals()
    return data


def flat_roof(kit, wide, deep, z, wall, coping="#eadfc8", high=0.3, thick=0.16, floor="#8f8a8c"):
    """A flat roof with a low wall round it. The top of the wall is at z + high."""
    kit.add(kit.box((wide - 0.06, deep - 0.06, 0.1), 0.004, 1), plain(floor, 0.95, 30.0, 0.006), at=(0, 0, z - 0.02), tint=0.5, density=0.7)
    for side in (-1, 1):
        kit.add(kit.box((wide, thick, high), 0.012, 1), wall, at=(0, side * (deep - thick) / 2, z + high / 2), tint=0.5)
        kit.add(kit.box((thick, deep - thick * 2, high), 0.012, 1), wall, at=(side * (wide - thick) / 2, 0, z + high / 2), tint=0.5)
        kit.add(kit.box((wide + 0.1, thick + 0.1, 0.09), 0.026, 2), stone(coping), at=(0, side * (deep - thick) / 2, z + high), tint=0.6)
        kit.add(kit.box((thick + 0.098, deep - thick * 2, 0.088), 0.026, 2), stone(coping), at=(side * (wide - thick) / 2, 0, z + high), tint=0.6)


def cooler(kit, at, size=0.8, turn=0):
    """A machine for cool air, with a fan in its top."""
    x, y, z = at
    kit.add(kit.box((size, size * 0.86, size * 0.62), 0.035, 3), paint("#d5d9da", 0.45), at=(x, y, z + size * 0.36), turn=(0, 0, turn), tint=0.5)
    kit.add(kit.box((size * 0.9, size * 0.7, 0.08), 0.01, 1), plain("charcoal", 0.7), at=(x, y, z + 0.03), turn=(0, 0, turn), density=0.4)
    top = z + size * 0.67
    kit.add(kit.lathe([(0.0, 0.005), (size * 0.32, 0.005), (size * 0.32, 0.03), (size * 0.37, 0.03), (size * 0.38, 0.0)], 32, sharp=50), plain("charcoal", 0.6), at=(x, y, top), tint=0.4)
    if kit.detail != "low":
        for i in range(4):
            kit.add(kit.box((size * 0.6, 0.045, 0.012), 0.004, 1), metal(), at=(x, y, top + 0.022), turn=(0, 0, turn + 45 * i + 10), tint=0.6)
    a = math.radians(turn)
    for i in range(4):
        out, up = size * 0.435, z + size * (0.22 + 0.09 * i)
        kit.add(kit.box((size * 0.7, 0.02, size * 0.035), 0.006, 1), plain("charcoal", 0.6), at=(x + math.sin(a) * out, y - math.cos(a) * out, up), turn=(0, 0, turn), density=0.6)


def vent(kit, at, high=0.5, colour="steel"):
    """A pipe with a cowl."""
    x, y, z = at
    kit.add(kit.rod(0.09, high, 20, 0.01), metal(colour), at=(x, y, z + high / 2), tint=0.5)
    kit.add(kit.lathe([(0.0, 0.0), (0.16, 0.0), (0.165, 0.02), *dome(0.16, 0.04, 0.0, 0.13, kit.pick(6, 4, 2))], 28, sharp=60), metal(colour), at=(x, y, z + high + 0.02), tint=0.6)


def door(kit, at, turn=0, wide=0.8, high=1.5, colour="barn red", pane=True, frame="cream"):
    """A door that stands out from a wall at `at`, which is the middle of its foot."""
    base = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, "Z")
    put = lambda x, y, z: base @ Matrix.Translation((x, y, z))
    for side in (-1, 1):
        kit.add(kit.box((0.09, 0.14, high + 0.09), 0.02, 2), paint(frame), matrix=put(side * (wide / 2 + 0.03), -0.03, high / 2 + 0.03), tint=0.6)
    kit.add(kit.box((wide + 0.2, 0.17, 0.11), 0.025, 2), paint(frame), matrix=put(0, -0.04, high + 0.06), tint=0.6)
    kit.add(kit.box((wide, 0.07, high), 0.016, 2), paint(colour, 0.35), matrix=put(0, -0.02, high / 2), tint=0.5)
    if pane:
        kit.add(kit.box((wide * 0.62, 0.05, high * 0.52), 0.03, 3), glass(), matrix=put(0, -0.045, high * 0.64), tint=0.6)
        kit.add(kit.box((wide * 0.62, 0.05, high * 0.2), 0.018, 2), paint(colour, 0.35), matrix=put(0, -0.045, high * 0.2), tint=0.7)
    else:
        for z in (0.27, 0.72):
            kit.add(kit.box((wide * 0.66, 0.05, high * 0.36), 0.018, 2), paint(colour, 0.35), matrix=put(0, -0.045, high * z), tint=0.65)
    kit.add(kit.ball((0.075, 0.075, 0.075), 16), metal("sunshine", 0.25), matrix=put(wide * 0.39, -0.09, high * 0.47), tint=0.6)
    kit.add(kit.box((wide + 0.3, 0.3, 0.08), 0.022, 2), stone("#cfc3ae"), matrix=put(0, -0.1, 0.04), tint=0.5)


def flower_box(kit, wide, matrices, colours=("blossom", "barn red", "cream")):
    """A window box full of flowers, which hangs in front of a sill at y = 0."""
    parts = [kit.add(kit.box((wide, 0.2, 0.16), 0.03, 2), wood("dark oak"), at=(0, -0.13, 0.0), tint=0.6)]
    count = max(3, round(wide / 0.17))
    balls = [((-wide / 2 + wide * (i + 0.5) / count, -0.14 - 0.03 * (i % 2), 0.12), (0.26, 0.24, 0.2)) for i in range(count)]
    parts.append(kit.add(kit.blob(balls, 0.03, 3, kit.pick(700, 220, 60)), plain("deep leaf", 0.8, 22.0, 0.02), tint=0.6))
    for i in range(count * kit.pick(3, 2, 1)):
        x = -wide / 2 + wide * (i + 0.5) / (count * kit.pick(3, 2, 1))
        head = kit.box((0.09, 0.09, 0.07)) if kit.detail == "low" else kit.ball((0.085, 0.085, 0.07), 10)
        parts.append(kit.add(head, plain(colours[i % len(colours)], 0.6), at=(x, -0.16 - 0.06 * math.sin(i * 2.4), 0.2 + 0.035 * math.cos(i * 1.7)), tint=0.6, density=0.8))
    spread(kit, parts, matrices)
