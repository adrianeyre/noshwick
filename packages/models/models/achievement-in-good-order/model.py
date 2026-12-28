"""An award: a wooden toy with every shape on its own peg, in order, and a golden tick."""

import math

from awards import Group, TOP, everything, gold, place, plinth
from kit import paint, wood


def rounded(kit, spots, soft):
    """The outline of a shape with round corners."""
    count, line = kit.pick(7, 4, 2), []
    for i, b in enumerate(spots):
        a, c = spots[i - 1], spots[(i + 1) % len(spots)]
        ends = []
        for other in (a, c):
            far = math.dist(b, other)
            ends.append((b[0] + (other[0] - b[0]) / far * soft, b[1] + (other[1] - b[1]) / far * soft))
        line += [tuple((1 - t) ** 2 * ends[0][d] + 2 * t * (1 - t) * b[d] + t * t * ends[1][d] for d in (0, 1)) for t in [k / count for k in range(count + 1)]]
    return line


def build(kit):
    plinth(kit, "deep leaf")
    group, shine = everything(kit), gold()
    oak = wood("oak", roughness=0.5)
    group.add(kit.box((0.8, 0.32, 0.075), 0.026, 4), oak, at=(0, -0.04, TOP + 0.034), tint=0.6)
    for x in (-0.36, 0.36):
        group.add(kit.rod(0.016, 0.012, 18), shine, at=(x * 1.08, -0.15, TOP + 0.074), tint=0.6, density=0.6)
    foot, thick = TOP + 0.072, 0.115
    size = 0.123
    square = rounded(kit, [(size, size), (-size, size), (-size, -size), (size, -size)], 0.035)
    three = rounded(kit, [(0.0, size * 1.32), (-size * 1.2, -size * 0.8), (size * 1.2, -size * 0.8)], 0.045)
    steps = kit.steps(64, 14)
    ring = [(size * 1.08 * math.cos(2 * math.pi * i / steps), size * 1.08 * math.sin(2 * math.pi * i / steps)) for i in range(steps)]
    # From one to three, from left to right.
    stacks = [(-0.275, three, 1, ("barn red",)), (0.0, ring, 2, ("sunshine", "sunshine")), (0.275, square, 3, ("sky", "sky", "sky"))]
    for x, line, count, colours in stacks:
        for i in range(count):
            look = paint(colours[i], 0.24, edges=0.2)
            z = foot + thick * (i + 0.5)
            group.add(kit.plate(line, thick - 0.006, 0.02, 4), look, matrix=place((x, -0.04, z), z=(-3, 4, -2)[i]) @ place(x=-90) @ place(y=180), tint=0.45 + 0.14 * i)
        top = foot + thick * count
        group.add(kit.rod(0.032, thick * count + 0.1, 28, 0.012), oak, at=(x, -0.04, foot + (thick * count + 0.09) / 2), tint=0.7)
        group.add(kit.ball((0.085, 0.085, 0.085), 28), shine, at=(x, -0.04, top + 0.115), tint=0.7)

    # The tick stands behind them, in a golden ring.
    seal = Group(kit, place((-0.13, 0.17, TOP + 0.72), x=-3))
    radius = 0.29
    face = [(0.0, 0.02), (radius * 0.86, 0.02), (radius * 0.88, 0.03), (radius * 0.96, 0.036), (radius, 0.024), (radius, -0.024), (radius * 0.96, -0.036), (0.0, -0.036)]
    seal.add(kit.lathe(face, 96, sharp=40, radius=0.003), shine, turn=(90, 0, 0), tint=0.5)
    seal.add(kit.lathe([(0.0, 0.0), (radius * 0.85, 0.0), (radius * 0.85, -0.01), (0.0, -0.01)], 80, sharp=60), paint("leaf", 0.2, edges=0.0), at=(0, -0.026, 0), turn=(90, 0, 0), tint=0.6)
    tick = [(-0.175, 0.012), (-0.118, 0.072), (-0.05, 0.004), (0.118, 0.172), (0.178, 0.112), (-0.05, -0.124)]
    seal.add(kit.plate(rounded(kit, list(reversed(tick)), 0.014), 0.06, 0.014, 4), paint("cream", 0.2, edges=0.0), at=(0.0, -0.04, -0.02), tint=0.7)
    if kit.detail != "low":
        count = 40
        seal.copies(kit.ball((0.022, 0.022, 0.022), 12), shine, [place((radius * 0.925 * math.cos(a), -0.036, radius * 0.925 * math.sin(a))) for a in [2 * math.pi * i / count for i in range(count)]], tint=0.8)
    group.add(kit.tube([(-0.13, 0.19, TOP - 0.01), (-0.13, 0.2, TOP + 0.2), (-0.13, 0.185, TOP + 0.46)], [0.05, 0.032, 0.04], segments=24, along=12), shine, tint=0.6)
    group.add(kit.lathe([(0.0, 0.03), (0.08, 0.028), (0.1, 0.012), (0.105, 0.0), (0.0, 0.0)], 40, sharp=60), shine, at=(-0.13, 0.2, TOP - 0.004), tint=0.6)
