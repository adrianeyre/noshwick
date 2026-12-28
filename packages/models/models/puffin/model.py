"""A puffin with a bright striped bill, white cheeks and orange feet."""

import math

from creatures import eyes, plumage
from kit import paint, plain
from snow import nub


def build(kit):
    black, white = plumage("#332f3b", "#565160", 16.0), plumage("#f8f3ea", "#ffffff", 16.0)
    back = [((0, 0.06, 0.42), (0.52, 0.5, 0.62)), ((0, 0.16, 0.28), (0.4, 0.44, 0.36)), ((0, 0.02, 0.68), (0.34, 0.34, 0.32)), ((0, 0.02, 0.83), (0.36, 0.38, 0.33))]
    kit.add(kit.blob(back, 0.014, 8, kit.pick(3000, 1100, 190)), black, tint=0.5, grain=2)
    kit.add(kit.blob([((0, -0.07, 0.4), (0.46, 0.38, 0.52)), ((0, -0.05, 0.24), (0.36, 0.34, 0.26))], 0.014, 8, kit.pick(2000, 700, 90)), white, tint=0.6, grain=2)
    for side in (-1, 1):
        kit.add(nub(kit, (0.16, 0.26, 0.24), 22), white, at=(side * 0.115, -0.055, 0.83), turn=(0, 0, side * 24), tint=0.7)
        wing = nub(kit, (0.09, 0.32, 0.5), 22)
        for v in wing.vertices:
            v.co.y += 0.1 * (0.25 - v.co.z)
        kit.add(wing, black, at=(side * 0.265, 0.08, 0.42), turn=(10, side * 9, 0), tint=0.35)
        if kit.detail != "low":
            kit.add(kit.ball((0.03, 0.09, 0.32), 12), plumage("#565160", "#7b7587", 16.0), at=(side * 0.305, 0.05, 0.42), turn=(10, side * 9, 0), tint=0.6)
        x = side * 0.125
        kit.add(kit.tube([(x, 0.0, 0.17), (x, -0.02, 0.03)], [0.045, 0.036], 12, 3), paint("#f07a1c", 0.45, edges=0), tint=0.5)
        web = [(-0.035, 0.05), (-0.11, -0.16), (-0.05, -0.145), (0.0, -0.19), (0.05, -0.145), (0.11, -0.16), (0.035, 0.05)]
        kit.add(kit.plate(web, 0.035, 0.012, 2), paint("#f07a1c", 0.45, edges=0), at=(x, -0.03, 0.02), turn=(-90, 0, 0), tint=0.6)
    # A tall flat bill in three colours: slate, a yellow line, then red.
    for first, last, colour in ((0.0, 0.36, "#55607a"), (0.36, 0.48, "sunshine"), (0.48, 1.0, "barn red")):
        rows = kit.pick(7, 5, 2)
        points, radii = [], []
        for i in range(rows + 1):
            s = first + (last - first) * i / rows
            points.append((0, -0.17 - 0.25 * s, 0.81 - 0.05 * s * s))
            radii.append(max(0.012, 0.118 * (1 - s**2.2) ** 0.62))
        bill = kit.tube(points, radii, kit.pick(18, 14, 8), rows)
        for v in bill.vertices:
            v.co.x *= 0.45
        kit.add(bill, paint(colour, 0.32, edges=0.2), tint=0.55, density=1.8)
    for side in kit.pick((-1, 1), (-1, 1), ()):
        kit.add(kit.ball((0.05, 0.05, 0.04), 12), paint("sunshine", 0.4, edges=0), at=(side * 0.06, -0.175, 0.765), density=0.7)
    eyes(kit, [((side * 0.118, -0.155, 0.89), (side * 0.75, -1, 0.05)) for side in (-1, 1)], 0.72)
    for i in (-1, 0, 1) if kit.detail != "low" else (0,):
        kit.add(kit.ball((0.09, 0.2, 0.03), 12), black, at=(i * 0.06, 0.36, 0.2), turn=(28, 0, -i * 14), tint=0.35)
