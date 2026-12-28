"""A hot dog cart with a striped umbrella and a giant hot dog on its front."""

import math

from city import stripes, wheels
from kit import metal, paint, plain, wood


def umbrella(kit, at, reach, rise, first, second, ribs=8, drop=0.12):
    """A parasol of coloured segments with a scalloped edge."""
    x0, y0, z0 = at
    rings, each = kit.pick(8, 5, 3), kit.pick(6, 4, 2)
    for rib in range(ribs):
        vertices, faces = [], []
        for ring in range(rings + 1):
            share = ring / rings
            for k in range(each + 1):
                angle = 2 * math.pi * (rib + k / each) / ribs
                sag = 1 - 0.045 * math.sin(math.pi * k / each) * share
                r = reach * share * sag + 0.012
                z = rise * (1 - share**1.7) - 0.02 * math.sin(math.pi * k / each) * share
                vertices.append((x0 + r * math.cos(angle), y0 + r * math.sin(angle), z0 + z))
        for k in range(each + 1):
            angle = 2 * math.pi * (rib + k / each) / ribs
            sag = 1 - 0.045 * math.sin(math.pi * k / each)
            r = reach * sag + 0.015
            vertices.append((x0 + r * math.cos(angle), y0 + r * math.sin(angle), z0 - drop * (0.55 + 0.45 * math.sin(math.pi * k / each)) - 0.02 * math.sin(math.pi * k / each)))
        for ring in range(rings + 1):
            for k in range(each):
                a = ring * (each + 1) + k
                faces.append((a, a + 1, a + each + 2, a + each + 1))
        data = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.014, "offset": 0.0}))
        data.set_sharp_from_angle(angle=math.radians(50))
        kit.add(data, plain(first if rib % 2 == 0 else second, 0.7, 45.0, 0.0008), tint=0.5, grain=0)
    kit.add(kit.ball((0.07, 0.07, 0.08), 16), paint("sunshine"), at=(x0, y0, z0 + rise + 0.03), tint=0.6)


def hot_dog(kit, at, turn, scale=1.0):
    """A sausage in a roll with a wavy line of mustard."""
    from mathutils import Matrix

    base = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Diagonal((scale, scale, scale, 1))
    roll = plain("#dc9a4c", 0.6, 12.0, 0.004)
    for y in (-0.07, 0.07):
        kit.add(kit.blob([((x, 0, 0), (0.2, 0.15, 0.17)) for x in (-0.24, -0.16, -0.08, 0, 0.08, 0.16, 0.24)], 0.014, 6, kit.pick(900, 300, 90)), roll, matrix=base @ Matrix.Translation((0, y, 0)), tint=0.55)
    kit.add(kit.tube([(-0.4, 0, 0.06), (-0.37, 0, 0.055), (0, 0, 0.05), (0.37, 0, 0.055), (0.4, 0, 0.06)], [0.012, 0.062, 0.068, 0.062, 0.012], segments=20, along=24), paint("#b8452c", 0.28), matrix=base, tint=0.5)
    wave = [(-0.3 + 0.6 * i / 16, 0.032 * (1 if i % 2 else -1), 0.121) for i in range(17)]
    kit.add(kit.tube(wave, [0.014, 0.014], segments=8, along=64), paint("sunshine", 0.25), matrix=base, tint=0.7)


def build(kit):
    red, cream, steel = paint("barn red", 0.3), paint("cream", 0.35), metal("steel", 0.25)
    kit.add(kit.box((0.92, 1.42, 0.62), 0.05, 4), red, at=(0, 0.0, 0.66), tint=0.5)
    for x in (-0.462, 0.462):
        kit.add(kit.box((0.02, 1.2, 0.4), 0.008, 1), stripes("cream", "barn red", 0.2, 0.4, 1), at=(x, 0.0, 0.66), tint=0.6)
    kit.add(kit.box((1.04, 1.56, 0.07), 0.028, 3), steel, at=(0, 0, 1.0), tint=0.6)
    # Lids, a hatch and bottles on the counter.
    for y in (-0.36, 0.06):
        kit.add(kit.box((0.62, 0.36, 0.05), 0.02, 3), steel, at=(0.08, y, 1.055), tint=0.75)
        kit.add(kit.tube([(0.0, y, 1.08), (0.02, y, 1.13), (0.14, y, 1.13), (0.16, y, 1.08)], [0.014, 0.014], segments=10, along=10), plain("charcoal", 0.5))
    for x, colour in ((-0.36, "barn red"), (-0.36, "sunshine")):
        y = -0.5 if colour == "barn red" else -0.36
        kit.add(kit.lathe([(0.0, 0.0), (0.05, 0.0), (0.054, 0.02), (0.054, 0.15), (0.04, 0.18), (0.018, 0.2), (0.008, 0.27), (0.0, 0.27)], 20, sharp=45), paint(colour, 0.25), at=(x, y, 1.035), tint=0.6)
    for i in range(3):
        kit.add(kit.box((0.17, 0.24, 0.012), 0.004, 1), plain("cream", 0.7), at=(-0.33, 0.42, 1.045 + i * 0.014), turn=(0, 0, 5 * i), tint=0.8)

    wheels(kit, 0.32, 0.12, [(0.53, 0.32), (-0.53, 0.32)], hub="sunshine", cap="barn red")
    kit.add(kit.rod(0.035, 1.1, 14), plain("charcoal", 0.5), at=(0, 0.32, 0.32), turn=(0, 90, 0), density=0.5)
    for x in (-0.36, 0.36):
        kit.add(kit.tube([(x, -0.58, 0.38), (x, -0.6, 0.03)], [0.034, 0.03], segments=12, along=2), steel)
        kit.add(kit.rod(0.055, 0.03, 18, 0.01), plain("charcoal", 0.7), at=(x, -0.6, 0.018))
        kit.add(kit.tube([(x, 0.68, 0.88), (x, 0.86, 0.94), (x, 0.93, 0.96)], [0.022, 0.022], segments=10, along=6), steel)
    kit.add(kit.rod(0.028, 0.86, 14), wood("oak"), at=(0, 0.93, 0.96), turn=(0, 90, 0), grain=2)

    kit.add(kit.box((0.86, 0.05, 0.4), 0.02, 2), cream, at=(0, -0.72, 0.68), tint=0.6)
    hot_dog(kit, (0, -0.83, 0.62), 0, 0.92)
    kit.add(kit.rod(0.024, 1.2, 14), steel, at=(0, 0.02, 1.6), tint=0.5)
    umbrella(kit, (0, 0.02, 1.98), 0.73, 0.27, "barn red", "cream")
