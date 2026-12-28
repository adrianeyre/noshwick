"""A red double-decker bus with a cream band, a curved staircase window and an open door at the front."""

import math

from city import arch, body, glass, lamp, wells, wheels
from kit import metal, paint, plain


def build(kit):
    red, cream, dark, chrome = paint("barn red", 0.24, edges=0.4), paint("cream", 0.32), plain("charcoal", 0.55), metal("steel", 0.22)
    spots = [(0.98, -1.6), (-0.98, -1.6), (0.98, 1.5), (-0.98, 1.5)]
    front, back = -2.72, 2.72
    outline = [(front, 0.4), (front - 0.02, 1.7), (front + 0.12, 3.74), (front + 0.3, 3.92), (back - 0.2, 3.92), (back, 3.74), (back, 0.4)]
    body(kit, outline, 1.1, red, radius=0.14, taper=0.94, waist=2.1, cutters=wells(kit, 0.52, spots))
    kit.add(kit.box((1.8, 5.1, 0.26), 0.05, 2), dark, at=(0, 0, 0.42), density=0.3)
    wheels(kit, 0.45, 0.3, spots, hub="cream", cap="barn red")
    for x, y in spots:
        arch(kit, math.copysign(1.085, x), y, 0.505, 0.05, 0.08)
    # The roof: cream with ribs and a hatch.
    kit.add(kit.box((1.74, 4.7, 0.07), 0.034, 3), cream, at=(0, 0.06, 3.93), tint=0.7)
    for y in (-1.8, -0.9, 0, 0.9, 1.8):
        kit.add(kit.box((1.7, 0.07, 0.04), 0.018, 2), cream, at=(0, y + 0.06, 3.975), tint=0.55)
    kit.add(kit.box((0.6, 0.5, 0.08), 0.03, 3), cream, at=(0, 0.51, 3.98), tint=0.8)

    for side in (-1, 1):
        # Two rows of windows: a dark band with rounded panes on it.
        lean = side * math.degrees(math.atan2(1.1 * 0.06, 1.82))
        rows = ((1.62, 0.72, 1.1, 0), (3.12, 0.66, 1.066, lean))
        for row, (z, high, x, turn) in enumerate(rows):
            for i in range(6):
                y = -2.0 + i * 0.8
                if side > 0 and row == 0 and i == 0:
                    continue
                kit.add(kit.box((0.04, 0.72, high + 0.06), 0.02, 2), cream if row == 0 else red, at=(side * x, y + 0.02, z), turn=(0, -turn, 0), tint=0.7, density=0.7)
                kit.add(kit.box((0.05, 0.62, high - 0.04), 0.022, 3), glass(), at=(side * (x + 0.004), y + 0.02, z), turn=(0, -turn, 0), tint=0.6)
                if kit.detail != "low":
                    kit.add(kit.box((0.056, 0.6, 0.025), 0.008, 1), chrome, at=(side * (x + 0.006), y + 0.02, z + high * 0.2), turn=(0, -turn, 0), tint=0.6, density=0.6)
        kit.add(kit.box((0.05, 5.1, 0.2), 0.02, 2), cream, at=(side * 1.095, 0.02, 2.32), tint=0.7)
        kit.add(kit.box((0.035, 5.1, 0.05), 0.014, 2), metal("sunshine", 0.3), at=(side * 1.1, 0.02, 1.13), tint=0.6)
        # A picture along the side: balloons on a blue strip.
        kit.add(kit.box((0.03, 2.3, 0.4), 0.012, 2), paint("sky", 0.35), at=(side * 1.1, 0.0, 0.86), tint=0.6)
        for i, colour in enumerate(("sunshine", "cream", "pumpkin", "leaf", "sunshine", "cream", "pumpkin")):
            kit.add(kit.rod(0.105, 0.03, 24, 0.006), paint(colour, 0.35), at=(side * 1.112, -0.9 + i * 0.3, 0.86 + 0.06 * (-1) ** i), turn=(0, 90, 0), tint=0.7)
        # Mirrors on arms.
        kit.add(kit.tube([(side * 1.0, -2.66, 2.0), (side * 1.13, -2.84, 2.0), (side * 1.14, -2.86, 1.86)], [0.022, 0.02], segments=8, along=10), dark)
        kit.add(kit.box((0.14, 0.07, 0.3), 0.032, 3), dark, at=(side * 1.13, -2.86, 1.72), tint=0.6)
        lamp(kit, (side * 0.78, front - 0.03, 0.88), 0.15, turn=(90, 0, 0))
        kit.add(kit.box((0.18, 0.04, 0.07), 0.018, 2), paint("pumpkin", 0.15, edges=0), at=(side * 0.78, front - 0.02, 0.66), tint=0.7)
        lamp(kit, (side * 0.88, back + 0.02, 0.96), 0.1, "#e2402f", turn=(-90, 0, 0))
        lamp(kit, (side * 0.88, back + 0.02, 0.72), 0.08, "pumpkin", turn=(-90, 0, 0))

    # The folding door on the kerb side.
    kit.add(kit.box((0.04, 0.78, 1.6), 0.02, 3), dark, at=(1.098, -2.12, 1.24), tint=0.4)
    for y in (-2.31, -1.93):
        kit.add(kit.box((0.05, 0.35, 1.5), 0.022, 3), cream, at=(1.108, y, 1.24), tint=0.6)
        kit.add(kit.box((0.056, 0.25, 1.26), 0.022, 3), glass(), at=(1.112, y, 1.27), tint=0.6)
    # Front: a wide screen below, a wide window above and a lit sign between them.
    kit.add(kit.box((1.96, 0.06, 0.96), 0.09, 4), dark, at=(0, front - 0.012, 1.66), turn=(-0.6, 0, 0), tint=0.5)
    kit.add(kit.box((1.86, 0.07, 0.86), 0.08, 4), glass(), at=(0, front - 0.018, 1.66), turn=(-0.6, 0, 0), tint=0.6)
    kit.add(kit.box((0.035, 0.08, 0.88), 0.01, 1), dark, at=(0, front - 0.02, 1.66), density=0.6)
    for x in (-0.62, 0.34):
        kit.add(kit.tube([(x, front - 0.07, 1.25), (x + 0.32, front - 0.075, 1.68)], [0.014, 0.01], segments=6, along=2), dark, density=0.6)
    kit.add(kit.box((1.84, 0.07, 0.7), 0.08, 4), cream, at=(0, front + 0.058, 3.12), turn=(-3.9, 0, 0), tint=0.7)
    kit.add(kit.box((1.72, 0.08, 0.6), 0.07, 4), glass(), at=(0, front + 0.052, 3.12), turn=(-3.9, 0, 0), tint=0.6)
    kit.add(kit.box((0.035, 0.09, 0.6), 0.01, 1), dark, at=(0, front + 0.05, 3.12), turn=(-3.9, 0, 0), density=0.6)
    kit.add(kit.box((1.5, 0.07, 0.36), 0.04, 3), plain("charcoal", 0.4), at=(0, front - 0.005, 2.48), turn=(-3, 0, 0), tint=0.5)
    # Its sign shows a skyline in lights.
    for i, high in enumerate((0.1, 0.17, 0.13, 0.24, 0.16, 0.21, 0.11, 0.18, 0.13)):
        kit.add(kit.box((0.1, 0.03, high), 0.006, 1), paint("sunshine", 0.2, edges=0), at=(-0.52 + i * 0.13, front - 0.036, 2.355 + high / 2), turn=(-3, 0, 0), tint=0.8)
    kit.add(kit.box((0.92, 0.05, 0.24), 0.07, 3), dark, at=(0, front - 0.03, 0.88), tint=0.4)
    for i in range(4):
        kit.add(kit.box((0.84, 0.03, 0.02), 0.007, 1), chrome, at=(0, front - 0.056, 0.81 + i * 0.047), tint=0.6)
    # Back: two windows, an engine cover and bumpers.
    for z, high in ((1.72, 0.6), (3.12, 0.6)):
        kit.add(kit.box((1.66, 0.05, high + 0.1), 0.07, 4), cream, at=(0, back, z), tint=0.7)
        kit.add(kit.box((1.56, 0.06, high), 0.06, 4), glass(), at=(0, back + 0.004, z), tint=0.6)
    kit.add(kit.box((1.3, 0.04, 0.5), 0.03, 3), red, at=(0, back + 0.012, 0.96), tint=0.6)
    for i in range(5):
        kit.add(kit.box((1.04, 0.03, 0.028), 0.01, 1), dark, at=(0, back + 0.032, 0.82 + i * 0.07), density=0.7)
    for y, sign in ((front, -1), (back, 1)):
        kit.add(kit.box((2.16, 0.14, 0.18), 0.06, 3), cream, at=(0, y + sign * 0.02, 0.46), tint=0.5)
        kit.add(kit.box((0.5, 0.02, 0.13), 0.01, 2), paint("cream" if sign < 0 else "sunshine", 0.4), at=(0, y + sign * 0.095, 0.47), tint=0.8)
        for i, x in enumerate((-0.15, -0.05, 0.05, 0.15)):
            kit.add(kit.box((0.055, 0.012, 0.065), 0.003, 1), dark, at=(x, y + sign * 0.104, 0.47), density=0.6)
