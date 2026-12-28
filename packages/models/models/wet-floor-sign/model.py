"""A folding yellow sign that warns of a wet floor."""

import math

from mathutils import Matrix

from kit import paint, plain


def build(kit):
    yellow, dark = paint("sunshine", 0.38, edges=0.4), plain("charcoal", 0.5)
    lean = math.radians(15.5)
    for side in (-1, 1):
        board = Matrix.Translation((0, 0, 1.0)) @ Matrix.Rotation(0 if side < 0 else math.pi, 4, "Z") @ Matrix.Rotation(-lean, 4, "X")
        # A tapered board on two feet, with a gap to hold it by.
        outline = [(-0.3, -1.02), (-0.17, -1.02), (-0.14, -0.94), (0.14, -0.94), (0.17, -1.02), (0.3, -1.02), (0.205, -0.1), (0.15, 0.0), (0.08, 0.0), (0.075, -0.055), (-0.075, -0.055), (-0.08, 0.0), (-0.15, 0.0), (-0.205, -0.1)]
        kit.add(kit.plate(outline, 0.035, 0.012, 2), yellow, matrix=board, tint=0.55)
        kit.add(kit.tube([(-0.12, 0, -0.012), (0.12, 0, -0.012)], [0.024, 0.024], segments=14, along=2), yellow, matrix=board, tint=0.6)
        face = board @ Matrix.Translation((0, -0.0185, 0))
        # A dark triangle with a figure who has slipped.
        for size, look, out in ((1.0, dark, 0.0), (0.83, paint("cream", 0.45), -0.004)):
            triangle = [(-0.19 * size, -0.54 - 0.13 * size), (0.19 * size, -0.54 - 0.13 * size), (0.0, -0.54 + 0.21 * size)]
            kit.add(kit.plate(triangle, 0.012, 0.005, 2), look, matrix=face @ Matrix.Translation((0, out, 0)), tint=0.6)
        ink = face @ Matrix.Translation((0, -0.012, 0))
        kit.add(kit.rod(0.026, 0.01, 20, 0.003), dark, matrix=ink @ Matrix.Translation((-0.012, 0, -0.44)) @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.6)
        for points, thick in (([(-0.012, -0.485), (0.03, -0.56)], 0.02), ([(0.03, -0.56), (-0.045, -0.585)], 0.014), ([(0.03, -0.565), (-0.03, -0.625)], 0.014), ([(-0.005, -0.495), (0.062, -0.475)], 0.011), ([(-0.005, -0.495), (-0.062, -0.52)], 0.011)):
            (ax, az), (bx, bz) = points
            long, angle = math.hypot(bx - ax, bz - az), math.atan2(bz - az, bx - ax)
            kit.add(kit.box((long + thick, 0.01, thick), 0.004, 2), dark, matrix=ink @ Matrix.Translation(((ax + bx) / 2, 0, (az + bz) / 2)) @ Matrix.Rotation(-angle, 4, "Y"), tint=0.6)
        for i, wide in enumerate((0.3, 0.36)):
            kit.add(kit.box((wide, 0.01, 0.03), 0.004, 1), dark, matrix=face @ Matrix.Translation((0, 0, -0.76 - 0.07 * i)), tint=0.6)
    kit.add(kit.box((0.03, 0.36, 0.022), 0.008, 2), dark, at=(-0.215, 0, 0.42), tint=0.5)
