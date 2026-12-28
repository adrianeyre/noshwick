"""A bus shelter with glass walls, a curved roof, a wooden seat, a route map and a round bus sign."""

import math

from city import dome, glass, stone
from kit import metal, paint, plain, wood


def bus_sign(kit, at, size=1.0):
    """A round sign that faces -y with a small bus on it."""
    x, y, z = at
    kit.add(kit.rod(0.24 * size, 0.05, 40, 0.012), paint("barn red", 0.3), at=at, turn=(90, 0, 0), tint=0.6)
    kit.add(kit.rod(0.19 * size, 0.056, 40, 0.008), paint("cream", 0.35), at=at, turn=(90, 0, 0), tint=0.7)
    kit.add(kit.box((0.22 * size, 0.02, 0.17 * size), 0.02, 3), paint("sky", 0.3), at=(x, y - 0.03, z + 0.01 * size), tint=0.5)
    for i in (-1, 0, 1):
        kit.add(kit.box((0.05 * size, 0.012, 0.06 * size), 0.006, 1), paint("cream", 0.3), at=(x + i * 0.063 * size, y - 0.038, z + 0.035 * size), density=1.5, tint=0.9)
    for i in (-1, 1):
        kit.add(kit.rod(0.026 * size, 0.022, 14, 0.004), plain("charcoal", 0.6), at=(x + i * 0.06 * size, y - 0.032, z - 0.08 * size), turn=(90, 0, 0), density=1.5)


def build(kit):
    green, steel = paint("deep leaf", 0.35, edges=0.6), metal("steel", 0.28)
    kit.add(kit.box((2.96, 1.46, 0.1), 0.03, 3), stone("#cfc3ae"), at=(0, 0, 0.05), tint=0.5)
    for x in (-1.32, 1.32):
        for y in (-0.42, 0.56):
            kit.add(kit.box((0.09, 0.09, 2.1), 0.025, 3), green, at=(x, y, 1.12), tint=0.5)
            kit.add(kit.box((0.17, 0.17, 0.06), 0.02, 2), green, at=(x, y, 0.12), tint=0.4)
    kit.add(kit.box((0.09, 0.09, 2.1), 0.025, 3), green, at=(0, 0.56, 1.12), tint=0.5)

    # Glass at the back and on one side, held by rails.
    for x in (-0.66, 0.66):
        kit.add(kit.box((1.2, 0.025, 1.5), 0.006, 1), glass("#7fb3bd", "#cfe9ea"), at=(x, 0.56, 1.22), tint=0.6)
        for z in (0.45, 1.99):
            kit.add(kit.box((1.26, 0.055, 0.055), 0.014, 2), green, at=(x, 0.56, z), tint=0.6)
    kit.add(kit.box((0.025, 0.86, 1.5), 0.006, 1), glass("#7fb3bd", "#cfe9ea"), at=(-1.32, 0.07, 1.22), tint=0.6)
    for z in (0.45, 1.99):
        kit.add(kit.box((0.055, 0.92, 0.055), 0.014, 2), green, at=(-1.32, 0.07, z), tint=0.6)

    # A poster on the other side: a sun over hills, so that it needs no words.
    kit.add(kit.box((0.1, 0.84, 1.55), 0.03, 3), green, at=(1.32, 0.07, 1.22), tint=0.45)
    for side in (-1, 1):
        kit.add(kit.box((0.02, 0.7, 1.4), 0.006, 1), paint("duck egg", 0.4), at=(1.32 + side * 0.048, 0.07, 1.22), tint=0.7)
        kit.add(kit.rod(0.17, 0.02, 32, 0.003), paint("sunshine", 0.4), at=(1.32 + side * 0.052, 0.12, 1.55), turn=(0, 90, 0), tint=0.7)
        steps = kit.steps(16, 6)
        for start, high, colour in ((0.0, 0.42, "leaf"), (1.6, 0.26, "deep leaf")):
            hill = [(-0.34, 0.0), (0.34, 0.0)] + [(0.34 - 0.68 * i / steps, high + 0.09 * math.sin(start + 4.4 * i / steps)) for i in range(steps + 1)]
            kit.add(kit.plate(hill, 0.012, 0.002, 1), paint(colour, 0.4), at=(1.32 + side * (0.056 if high > 0.3 else 0.062), 0.07, 0.53), turn=(0, 0, 90), tint=0.6)

    # The roof is a shallow arch with a rounded edge.
    steps = kit.steps(18, 6)
    top = [(0.74 * math.cos(math.pi * i / steps), 0.2 * math.sin(math.pi * i / steps)) for i in range(steps + 1)]
    outline = [*top, (-0.74, -0.09), (0.74, -0.09)]
    kit.add(kit.plate(outline, 2.92, 0.035, 3), paint("cream", 0.35), at=(0, 0, 2.23), turn=(0, 0, 90), tint=0.6)
    for y in (-0.745, 0.745):
        kit.add(kit.box((2.95, 0.05, 0.12), 0.02, 2), green, at=(0, y * 0.985, 2.19), tint=0.6)
    bus_sign(kit, (-0.95, -0.77, 2.24), 0.9)

    # The seat, and a route map with a line of stops.
    for i, y in enumerate((0.12, 0.25, 0.38)):
        kit.add(kit.box((2.0, 0.115, 0.05), 0.018, 2), wood("oak"), at=(-0.15, y, 0.56), tint=0.35 + 0.15 * i)
    for x in (-0.95, 0.65):
        kit.add(kit.box((0.06, 0.38, 0.05), 0.014, 2), steel, at=(x, 0.25, 0.51))
        kit.add(kit.box((0.06, 0.07, 0.42), 0.014, 2), steel, at=(x, 0.25, 0.3))
    kit.add(kit.box((0.62, 0.03, 0.46), 0.012, 2), paint("cream", 0.35), at=(0.66, 0.525, 1.45), tint=0.8)
    line = [(0.42, 0.505, 1.36), (0.55, 0.505, 1.38), (0.62, 0.505, 1.52), (0.76, 0.505, 1.54), (0.9, 0.505, 1.42)]
    kit.add(kit.tube(line, [0.012, 0.012], segments=6, along=24), paint("barn red", 0.4))
    for spot in line:
        kit.add(kit.ball((0.045, 0.025, 0.045), 12), paint("sky", 0.4), at=spot, density=1.4)
