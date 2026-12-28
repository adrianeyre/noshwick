"""A black iron frying pan on a gas ring, with two fried eggs, bacon and a tomato."""

import math

from mathutils import Matrix

from kit import paint, plain
from kitchen import cast_iron, chrome, gas_ring, pan_handle


def egg(kit, x, y, z, size, turn):
    """A fried egg: a wavy white with a browned rim and a round yolk."""
    count = kit.pick(48, 28, 14)
    wavy = lambda a: size * (1 + 0.1 * math.sin(3 * a + turn) + 0.06 * math.sin(5 * a + 2 * turn))
    vertices, faces = [(0, 0, 0.034)], []
    for share, high in ((0.6, 0.036), (0.9, 0.026), (1.0, 0.01), (1.0, 0.0)):
        vertices += [(wavy(2 * math.pi * i / count) * share * math.cos(2 * math.pi * i / count), wavy(2 * math.pi * i / count) * share * math.sin(2 * math.pi * i / count), high) for i in range(count)]
    for i in range(count):
        j = (i + 1) % count
        faces.append((0, 1 + i, 1 + j))
        for ring in range(3):
            a, b = 1 + ring * count, 1 + (ring + 1) * count
            faces.append((a + i, b + i, b + j, a + j))
    data = kit.mesh(vertices, faces)
    if data.polygons[0].normal.z < 0:
        data.flip_normals()
    kit.add(data, plain("cream", 0.35, 8.0, 0.002), at=(x, y, z), tint=0.7)
    kit.add(kit.ball((size * 0.8, size * 0.8, 0.13), 30), paint("#ffb21f", 0.1, edges=0), at=(x + size * 0.08, y, z + 0.035), tint=0.6)


def build(kit):
    iron, steel = cast_iron(), chrome()
    x, foot = -0.41, 0.2
    gas_ring(kit, x, 0, 0.52, foot)
    pan = [(0.0, 0.0), (0.5, 0.0), (0.54, 0.02), (0.655, 0.2), (0.68, 0.222), (0.683, 0.238), (0.665, 0.248), (0.645, 0.235), (0.53, 0.06), (0.5, 0.045), (0.0, 0.04)]
    kit.add(kit.lathe([(r, foot + z) for r, z in pan], 72, sharp=45), iron, at=(x, 0, 0), tint=0.5)
    # The bracket and the handle.
    kit.add(kit.box((0.1, 0.2, 0.07), 0.028, 3), iron, at=(x + 0.66, 0, foot + 0.19), turn=(0, -25, 0), tint=0.55)
    pan_handle(kit, [(x + 0.66, 0, foot + 0.2), (x + 0.86, 0, foot + 0.27), (x + 1.16, 0, foot + 0.35), (x + 1.48, 0, foot + 0.36)], paint("barn red", 0.3, edges=0.5), (x + 1.45, 0, foot + 0.42), 0.1)
    kit.add(kit.lathe([(0.05, 0.0), (0.068, 0.0), (0.068, 0.07), (0.05, 0.07)], 20, sharp=60), steel, matrix=Matrix.Translation((x + 0.8, 0, foot + 0.25)) @ Matrix.Rotation(math.radians(72), 4, "Y"), tint=0.6, density=0.8)
    inside = foot + 0.042
    egg(kit, x - 0.2, -0.18, inside, 0.215, 0.4)
    egg(kit, x + 0.13, 0.23, inside, 0.2, 2.1)
    # Wavy strips of bacon, each with a pale streak.
    for k, (dx, dy, turn) in enumerate(((0.21, -0.17, 62), (0.34, -0.09, 66))):
        steps = kit.pick(24, 14, 8)
        for y, wide, look, lift in ((0, 0.12, paint("#b8402f", 0.4, edges=0), 0), (0.018, 0.034, plain("#f3c9ae", 0.5), 0.006)):
            vertices, faces = [], []
            for i in range(steps + 1):
                t = i / steps
                z = 0.035 + 0.022 * math.sin(t * 15 + k)
                for side, up in ((-1, 0.0), (1, 0.0), (1, 0.022), (-1, 0.022)):
                    vertices.append((-0.23 + 0.46 * t, y + side * wide / 2, z + up + lift))
            for i in range(steps):
                a, b = i * 4, i * 4 + 4
                faces += [(a + j, a + (j + 1) % 4, b + (j + 1) % 4, b + j) for j in range(4)]
            faces += [(0, 3, 2, 1), (steps * 4, steps * 4 + 1, steps * 4 + 2, steps * 4 + 3)]
            data = kit.mesh(vertices, faces)
            data.set_sharp_from_angle(angle=math.radians(50))
            kit.add(data, look, at=(x + dx, dy, inside), turn=(0, 0, turn), tint=0.5)
    # Half a tomato.
    kit.add(kit.lathe([(0.0, 0.09), (0.1, 0.09), (0.12, 0.08), (0.125, 0.04), (0.08, 0.0), (0.0, 0.0)], 32, sharp=60), paint("barn red", 0.2, edges=0), at=(x - 0.27, 0.27, inside), tint=0.6)
    if kit.detail != "low":
        for i in range(5):
            a = 2 * math.pi * i / 5
            kit.add(kit.ball((0.055, 0.034, 0.02), 10), plain("#f5a04c", 0.4), at=(x - 0.27 + 0.062 * math.cos(a), 0.27 + 0.062 * math.sin(a), inside + 0.088), turn=(0, 0, math.degrees(a)), tint=0.7, density=0.7)
