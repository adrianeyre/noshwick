"""A mobile classroom on brick piers: blue boards, big windows with children's pictures, steps, a ramp and a felt roof."""

import math

from mathutils import Matrix

from city import awning, brick, glass, spread, stone, window
from city_buildings import cooler, door, facing, flower_box
from kit import metal, paint, plain, wood
from school import bar, lettering

WIDE, DEEP = 5.8, 3.3
FOOT, TOP = 0.5, 3.05
MIDDLE = 0.42


def picture(kit, matrix, kind):
    """A child's painting taped to the inside of a window."""
    put = lambda x, z, y=-0.012: matrix @ Matrix.Translation((x, y, z))
    lie = Matrix.Rotation(math.pi / 2, 4, "X")
    kit.add(kit.box((0.36, 0.014, 0.3), 0.004, 1), plain("cream", 0.8), matrix=matrix, tint=0.8)
    if kit.detail == "low":
        return
    if kind == 0:
        kit.add(kit.rod(0.055, 0.012, 16, 0.003), plain("sunshine", 0.7), matrix=put(-0.09, 0.07) @ lie)
        kit.add(kit.box((0.32, 0.012, 0.07), 0.003, 1), plain("leaf", 0.7), matrix=put(0, -0.105))
        kit.add(kit.box((0.1, 0.012, 0.1), 0.003, 1), plain("barn red", 0.7), matrix=put(0.08, -0.03, -0.014))
    elif kind == 1:
        for i in range(5):
            a = 2 * math.pi * i / 5
            kit.add(kit.rod(0.035, 0.012, 12, 0.003), plain("blossom", 0.7), matrix=put(0.055 * math.cos(a), 0.03 + 0.055 * math.sin(a)) @ lie)
        kit.add(kit.rod(0.03, 0.014, 12, 0.003), plain("sunshine", 0.7), matrix=put(0, 0.03, -0.016) @ lie)
        kit.add(kit.box((0.018, 0.012, 0.12), 0.003, 1), plain("deep leaf", 0.7), matrix=put(0, -0.085))
    else:
        for i, colour in enumerate(("barn red", "sunshine", "sky")):
            kit.add(kit.box((0.22 - 0.06 * i, 0.012, 0.045), 0.003, 1), plain(colour, 0.7), matrix=put(0, 0.05 - 0.055 * i))


def build(kit):
    blue, cream, white = wood("#78b4d6", painted=True, roughness=0.55), paint("cream", 0.38, edges=0.5), paint("#fbf6ea", 0.4)
    front, back = MIDDLE - DEEP / 2, MIDDLE + DEEP / 2
    # It stands on piers, with a dark skirt behind them.
    kit.add(kit.box((WIDE - 0.3, DEEP - 0.3, FOOT), 0.01, 1), plain("charcoal", 0.9), at=(0, MIDDLE, FOOT / 2 + 0.01), density=0.3)
    for x in (-2.6, -0.87, 0.87, 2.6):
        for y in (front + 0.2, back - 0.2):
            kit.add(kit.box((0.5, 0.4, FOOT), 0.015, 1), brick("#b5654c"), at=(x, y, FOOT / 2), tint=0.5)
    kit.add(kit.box((WIDE + 0.1, DEEP + 0.1, 0.16), 0.03, 2), cream, at=(0, MIDDLE, FOOT + 0.06), tint=0.55)
    kit.add(kit.box((WIDE - 0.06, DEEP - 0.06, TOP - FOOT), 0.01, 1), blue, at=(0, MIDDLE, (FOOT + TOP) / 2), tint=0.4, density=0.5)
    # Boards that overlap a little.
    rows = kit.pick(11, 11, 6)
    each = (TOP - FOOT - 0.12) / rows
    for i in range(rows):
        z = FOOT + 0.14 + each * (i + 0.5)
        tint = 0.42 + 0.05 * (i * 2 % 5)
        for y, turn in ((front, 1), (back, -1)):
            kit.add(kit.box((WIDE - 0.02, 0.045, each + 0.014), 0.012, 1), blue, at=(0, y, z), turn=(-turn * 3.2, 0, 0), tint=tint, density=0.8)
        for x, turn in ((-WIDE / 2, 1), (WIDE / 2, -1)):
            kit.add(kit.box((0.045, DEEP - 0.02, each + 0.014), 0.012, 1), blue, at=(x, MIDDLE, z), turn=(0, turn * 3.2, 0), tint=tint, density=0.8)
    for x in (-1, 1):
        for y in (front, back):
            kit.add(kit.box((0.18, 0.18, TOP - FOOT), 0.03, 2), white, at=(x * WIDE / 2, y, (TOP + FOOT) / 2 + 0.03), tint=0.6)
    # A roof with a gentle slope to each long side.
    rise, reach = 0.44, DEEP / 2 + 0.26
    slope, long = math.atan2(rise, reach), math.hypot(rise, reach)
    gable = [(-DEEP / 2, 0), (DEEP / 2, 0), (0, rise * DEEP / 2 / reach + 0.03)]
    for x in (-1, 1):
        kit.add(kit.plate(gable, 0.1, 0.01, 1), white, at=(x * (WIDE / 2 - 0.02), MIDDLE, TOP - 0.03), turn=(0, 0, 90), tint=0.55)
    for way in (-1, 1):
        lie = Matrix.Translation((0, MIDDLE + way * reach / 2, TOP + rise / 2 + 0.05)) @ Matrix.Rotation(-way * slope, 4, "X")
        kit.add(kit.box((WIDE + 0.46, long + 0.03, 0.12), 0.03, 2), plain("#6b7f8e", 0.9, 24.0, 0.004), matrix=lie, tint=0.5)
        for i in range(7):
            kit.add(kit.box((0.05, long + 0.02, 0.05), 0.016, 1), plain("#5b6d7b", 0.85), matrix=lie @ Matrix.Translation((-2.85 + i * 0.95, 0, 0.07)), tint=0.6, density=0.7)
        kit.add(kit.box((WIDE + 0.48, 0.09, 0.17), 0.03, 2), white, at=(0, MIDDLE + way * (reach + 0.01), TOP + 0.02), tint=0.65)
    kit.add(kit.tube([(-WIDE / 2 - 0.23, MIDDLE, TOP + rise + 0.11), (WIDE / 2 + 0.23, MIDDLE, TOP + rise + 0.11)], [0.075, 0.075], segments=14, along=2), plain("#5b6d7b", 0.8), tint=0.6)
    cooler(kit, (1.7, MIDDLE + 0.1, TOP + rise - 0.13), 0.66, 6)

    # Windows, with pictures inside those at the front.
    glazed = window(kit, 1.24, 0.98, bars=(2, 1), frame="cream")
    base = Matrix.Translation((0, MIDDLE, 0))
    fronts = [facing(0, x, 1.98, -front + 0.03) for x in (-2.02, -0.42)]
    spread(kit, glazed, fronts + [base @ facing(180, x, 1.98, DEEP / 2 + 0.03) for x in (-1.9, 0, 1.9)] + [base @ facing(270, 0, 1.98, WIDE / 2 + 0.03)])
    for i, place in enumerate(fronts):
        for k, x in enumerate((-0.31, 0.31)):
            picture(kit, place @ Matrix.Translation((x, -0.032, -0.14 + 0.05 * (k + i) % 0.1)) @ Matrix.Rotation(math.radians(-4 + 8 * ((i + k) % 2)), 4, "Y"), (i * 2 + k) % 3)
    if kit.detail == "low":
        for x in (-2.02, -0.42):
            kit.add(kit.box((1.24, 0.16, 0.2), 0.02, 1), plain("deep leaf", 0.8), at=(x, front - 0.2, 1.42), tint=0.6)
    else:
        flower_box(kit, 1.24, [facing(0, x, 1.34, -front + 0.08) for x in (-2.02, -0.42)], ("barn red", "sunshine", "cream"))

    # The door, with a porch, steps and rails.
    x = 1.75
    door(kit, (x, front - 0.03, FOOT + 0.12), 0, 0.94, 1.74, "sunshine")
    awning(kit, 1.5, 0.62, 0.24, (x, front - 0.02, 2.82), "barn red", "cream", 0.3)
    deck = wood("oak")
    kit.add(kit.box((1.5, 0.86, 0.1), 0.02, 2), deck, at=(x, front - 0.46, FOOT + 0.02), tint=0.5)
    for i, z in enumerate((0.34, 0.17)):
        kit.add(kit.box((1.36, 0.32, 0.09), 0.02, 2), deck, at=(x, front - 1.0 - i * 0.26, z), tint=0.45 + 0.1 * i)
    for side in (-0.7, 0.7):
        kit.add(kit.plate([(-0.44, 0.0), (0.44, 0.0), (0.44, 0.46), (0.3, 0.46), (-0.44, 0.12)], 0.06, 0.012, 1), deck, matrix=Matrix.Translation((x + side, front - 0.98, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Z"), tint=0.4)
        bar(kit, [(x + side, front - 0.1, 1.46), (x + side, front - 0.86, 1.46), (x + side, front - 1.36, 1.06)], 0.032, metal("steel", 0.28), along=16, segments=14)
        for y, low, high in ((-0.12, 0.5, 1.45), (-0.86, 0.5, 1.45), (-1.34, 0.05, 1.07)):
            bar(kit, [(x + side, front + y, low), (x + side, front + y, high)], 0.028, metal("steel", 0.28), segments=12)
    # A sign with sums on it.
    kit.add(kit.box((1.02, 0.06, 0.36), 0.03, 3), paint("barn red", 0.35), at=(-1.22, front - 0.06, 2.76), tint=0.55)
    if kit.detail != "low":
        lettering(kit, "CLASS 2", Matrix.Translation((-1.22, front - 0.1, 2.76)), 0.17, paint("cream", 0.4), 0.2, 0.02)
