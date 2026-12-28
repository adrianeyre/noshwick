"""Five steel girders painted with red primer, stacked on timber and chained together."""

import math

from building_site import poles
from kit import metal, paint, wood


def girder(kit, look, y, z, shift, tint):
    """An I beam that lies along x, with plates and bolt holes at its ends."""
    wide, high, thick = 0.38, 0.4, 0.055
    outline = [(-wide / 2, 0), (wide / 2, 0), (wide / 2, thick), (thick / 2 + 0.02, thick + 0.015), (thick / 2, thick + 0.04), (thick / 2, high - thick - 0.04), (thick / 2 + 0.02, high - thick - 0.015), (wide / 2, high - thick), (wide / 2, high), (-wide / 2, high), (-wide / 2, high - thick), (-thick / 2 - 0.02, high - thick - 0.015), (-thick / 2, high - thick - 0.04), (-thick / 2, thick + 0.04), (-thick / 2 - 0.02, thick + 0.015), (-wide / 2, thick)]
    kit.add(kit.plate(outline, 4.4, 0.012, 2), look, at=(shift, y, z), turn=(0, 0, 90), tint=tint)
    for side in (-1, 1):
        x = shift + side * 1.5
        kit.add(kit.box((0.03, wide - 0.02, high - thick * 2), 0.006, 1), look, at=(x, y, z + high / 2), tint=tint + 0.1, density=0.8)
        # A pale mark that says which one it is, and bolt holes through the web.
        for face in (-1, 1):
            kit.add(kit.box((0.3, 0.014, 0.14), 0.006, 1), paint("cream", 0.5), at=(shift + side * 1.85, y + face * (thick / 2 + 0.001), z + high / 2), tint=0.6, density=0.8)
            if kit.detail != "low":
                for k in range(3):
                    kit.add(kit.rod(0.026, 0.014, 14, 0.003), paint("charcoal", 0.6), at=(shift + side * 2.1, y + face * (thick / 2 + 0.002), z + 0.12 + 0.08 * k), turn=(90, 0, 0), tint=0.4)


def build(kit):
    red = paint("#c4483a", 0.48, edges=0.6)
    for x in (-1.3, 1.3):
        kit.add(kit.box((0.17, 1.36, 0.11), 0.02, 2), wood("dark oak"), at=(x, 0, 0.055), tint=0.4)
        kit.add(kit.box((0.14, 1.0, 0.07), 0.016, 2), wood("oak"), at=(x + 0.03, 0, 0.545), tint=0.6)
    for y, shift, tint in ((-0.44, 0.05, 0.45), (0.0, -0.06, 0.55), (0.44, 0.02, 0.4)):
        girder(kit, red, y, 0.11, shift, tint)
    for y, shift, tint in ((-0.24, -0.04, 0.6), (0.22, 0.08, 0.5)):
        girder(kit, red, y, 0.58, shift, tint)
    # A chain over the top at each end, made of links.
    steel = metal("steel", 0.3)
    path = [(-0.665, 0.1), (-0.665, 0.52), (-0.455, 0.75), (-0.455, 1.0), (0.435, 1.0), (0.435, 0.75), (0.665, 0.52), (0.665, 0.1)]
    for x in (-0.75, 0.75):
        links = []
        for a, b in zip(path, path[1:]):
            long = math.dist(a, b)
            count = max(1, round(long / kit.pick(0.085, 0.13, 0.4)))
            for i in range(count):
                start, end = ((a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s) for s in (i / count, (i + 0.86) / count))
                links.append(((x + (0.02 if i % 2 else -0.02), *start), (x + (0.02 if i % 2 else -0.02), *end)))
        poles(kit, links, 0.026, steel, (8, 5, 3), tint=0.5)
