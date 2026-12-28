"""The big board that says when every aeroplane leaves, on two legs, with a clock on top."""

import math

from airport import plane_sign, resized
from kit import metal, paint, plain
from shop import put, spot


def mark(kit, made, name, make, look, place):
    """Draws a mark once, and copies it from then on."""
    if name in made:
        part, first = made[name]
        kit.repeat(part, [place @ first])
    else:
        made[name] = (put(kit, place, make(), look, tint=0.7, density=0.5), place.inverted())


def build(kit):
    made = {}
    blue, dark, chrome, cream = paint("sky", 0.32, edges=0.45), plain("charcoal", 0.55), metal("steel", 0.28, 0.9), paint("cream", 0.35)
    for x in (-1, 1):
        put(kit, spot((x * 1.35, 0, 0.07)), kit.box((0.72, 1.16, 0.14), 0.05, 4), dark, tint=0.5)
        put(kit, spot((x * 1.35, 0, 0.75)), kit.rod(0.12, 1.4, 32, 0.02), chrome, tint=0.6)
        put(kit, spot((x * 1.35, 0, 0.19)), kit.rod(0.2, 0.12, 32, 0.03), blue, tint=0.5)
    put(kit, spot((0, 0, 1.98)), kit.box((4.22, 0.42, 2.04), 0.12, 5), blue, tint=0.5)
    for turn in (0, 180):
        face = spot((0, 0, 1.98), (0, 0, turn)) @ spot((0, -0.21, 0))
        put(kit, face, kit.box((3.98, 0.06, 1.8), 0.05, 3), dark, tint=0.35)
        put(kit, face @ spot((0, -0.03, 0.72)), kit.box((3.84, 0.03, 0.28), 0.02, 2), paint("sunshine", 0.35), tint=0.6)
        plane_sign(kit, face @ spot((-1.66, -0.05, 0.72)), 0.25, dark, 0.02, 45)
        for x, long in ((-0.95, 0.72), (0.2, 0.9), (1.4, 0.5)):
            put(kit, face @ spot((x, -0.046, 0.72)), kit.box((long, 0.02, 0.07), 0.01, 1), dark, tint=0.4)
        # Rows of flaps, whose marks stand for a time, a place and whether it is on time.
        if kit.detail == "low":
            for row in range(5):
                z = 0.42 - 0.25 * row
                for x, long, colour in ((-1.4, 0.66, "sunshine"), (-0.05, 1.3, "cream"), (1.35, 0.7, ("leaf", "leaf", "barn red", "leaf", "pumpkin")[row])):
                    put(kit, face @ spot((x, -0.04, z)), kit.box((long, 0.02, 0.14), 0.004, 1), paint(colour, 0.35, edges=0), tint=0.6)
            continue
        flap = put(kit, face @ spot((-1.77, -0.034, 0.42)), kit.box((0.148, 0.02, 0.2), 0.014, 1), paint("#4a4657", 0.4, edges=0), tint=0.6)
        back = (face @ spot((-1.77, -0.034, 0.42))).inverted()
        kit.repeat(flap, [face @ spot((-1.77 + 0.161 * column, -0.034, 0.42 - 0.25 * row)) @ back for row in range(5) for column in range(23) if (row, column) != (0, 0) and column not in (4, 17)])
        for row in range(5):
            z = 0.42 - 0.25 * row
            marks = [(c, "sunshine") for c in range(4)] + [(5 + c, "cream") for c in range(6 + (row * 3) % 5)] + [(18 + c, ("leaf", "leaf", "barn red", "leaf", "pumpkin")[row]) for c in range(5 - row % 2)]
            for column, colour in marks:
                x = -1.77 + 0.161 * column
                shape = (row * 7 + column * 5) % 4
                look = paint(colour, 0.35, edges=0)
                # Marks that look like letters from a distance: a bar, and one or two more across it.
                mark(kit, made, ("bar", colour), lambda: kit.box((0.026, 0.012, 0.13), 0.003, 1), look, face @ spot((x - (0.026 if shape % 2 else 0), -0.048, z)))
                for dz in ((0.05, -0.05) if shape < 2 else (0.0,)):
                    mark(kit, made, ("cross", colour), lambda: kit.box((0.078, 0.012, 0.026), 0.003, 1), look, face @ spot((x + 0.004, -0.049, z + dz)))
            put(kit, face @ spot((0, -0.049, z)), kit.box((3.84, 0.01, 0.008), 0.002, 1), dark, tint=0.2, density=0.3)
    # The clock.
    put(kit, spot((0, 0, 3.12)), kit.box((0.4, 0.3, 0.3), 0.06, 3), blue, tint=0.45)
    put(kit, spot((0, 0, 3.24)), kit.rod(0.36, 0.34, 56, 0.05), paint("barn red", 0.3, edges=0.4), turn=(90, 0, 0), tint=0.5)
    for turn in (0, 180):
        face = spot((0, 0, 3.24), (0, 0, turn)) @ spot((0, -0.172, 0))
        put(kit, face, kit.rod(0.3, 0.03, 48, 0.008), cream, turn=(90, 0, 0), tint=0.7)
        for i in range(12 if kit.detail != "low" else 4):
            angle = math.pi * 2 * i / (12 if kit.detail != "low" else 4)
            put(kit, face @ spot((0.245 * math.sin(angle), -0.018, 0.245 * math.cos(angle)), (0, math.degrees(angle), 0)), kit.box((0.02, 0.012, 0.05), 0.004, 1), dark, tint=0.4)
        for turned, long, wide in ((40, 0.2, 0.026), (-62, 0.14, 0.034)):
            put(kit, face @ spot((0, -0.024, 0), (0, turned, 0)) @ spot((0, 0, long / 2 - 0.02)), kit.box((wide, 0.014, long), 0.006, 1), dark, tint=0.4)
        put(kit, face @ spot((0, -0.03, 0)), kit.rod(0.03, 0.03, 18, 0.008), paint("barn red", 0.3), turn=(90, 0, 0), tint=0.6)
    resized(kit, 0.92)
