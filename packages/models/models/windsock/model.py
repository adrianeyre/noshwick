"""A striped windsock on a pole, which shows pilots which way the wind blows."""

import math

from kit import metal, paint, plain
from school import base_plate, canvas
from shop import put, spot


def build(kit):
    red, cream, chrome = canvas("barn red"), canvas("cream"), metal("steel", 0.3, 0.9)
    put(kit, spot((-0.72, 0, 0.09)), kit.rod(0.42, 0.18, 44, 0.05), paint("#d8cdbb", 0.7, edges=0.4), tint=0.5)
    put(kit, spot((-0.72, 0, 0.2)), kit.rod(0.13, 0.08, 28, 0.02), chrome, tint=0.5)
    # The pole wears stripes at its foot.
    put(kit, spot((-0.72, 0, 2.05)), kit.rod(0.055, 3.75, 24, 0.01), paint("cream", 0.35, edges=0.4), tint=0.6)
    for z in (0.5, 1.0, 1.5):
        put(kit, spot((-0.72, 0, z)), kit.rod(0.062, 0.24, 24, 0.006), paint("barn red", 0.35), tint=0.5)
    put(kit, spot((-0.72, 0, 3.94)), kit.ball((0.13, 0.13, 0.13), 20), paint("sunshine", 0.3), tint=0.6)
    # The ring that turns, then the sock in five bands that narrow and droop.
    put(kit, spot((-0.55, 0, 3.46), (0, 90, 0)), kit.ring(0.42, 0.024, 44, 8), chrome, tint=0.6)
    for z in (-0.4, 0.4):
        put(kit, spot(), kit.tube([(-0.72, 0, 3.46 + z * 0.9), (-0.55, 0, 3.46 + z)], [0.02, 0.02], segments=8, along=1), chrome, tint=0.5)
    path = [(-0.55, 3.46, 0.42), (-0.2, 3.46, 0.385), (0.15, 3.42, 0.35), (0.5, 3.34, 0.31), (0.82, 3.22, 0.27), (1.08, 3.04, 0.23)]
    around, fine = kit.steps(44, 10), kit.pick(5, 3, 1)
    for i, (a, b) in enumerate(zip(path, path[1:])):
        vertices, faces = [], []
        for lift in (0.0, -0.018):
            for step in range(fine + 1):
                share = step / fine
                x, z, r = [p + (q - p) * share for p, q in zip(a, b)]
                before = path[max(0, i - 1)]
                after = path[min(len(path) - 1, i + 2)]
                slope = [math.atan2(p[1] - q[1], q[0] - p[0]) for p, q in ((before, b), (a, after))]
                tilt = slope[0] + (slope[1] - slope[0]) * share
                # It swells a little between its seams.
                r = (r + lift) * (1 + 0.03 * math.sin(math.pi * share))
                for k in range(around):
                    angle = 2 * math.pi * k / around
                    vertices.append((x + r * math.sin(angle) * math.sin(tilt), r * math.cos(angle), z + r * math.sin(angle) * math.cos(tilt)))
        row = fine + 1
        for step in range(fine):
            for k in range(around):
                n = (k + 1) % around
                p, q = step * around, (step + 1) * around
                inner = row * around
                faces += [(p + k, p + n, q + n, q + k), (inner + p + k, inner + q + k, inner + q + n, inner + p + n)]
        for step in (0, fine):
            p, inner = step * around, row * around + step * around
            faces += [(p + k, inner + k, inner + (k + 1) % around, p + (k + 1) % around) for k in range(around)]
        data = kit.triangulated(kit.mesh(vertices, faces))
        data.set_sharp_from_angle(angle=math.radians(50))
        put(kit, spot(), data, red if i % 2 == 0 else cream, tint=0.55)
