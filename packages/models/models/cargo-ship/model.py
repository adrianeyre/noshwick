"""The Cargo ship: a stout, round-bowed ship piled high with containers, with a cream bridge and a tall red funnel."""

import math

from city import glass
from city_buildings import resize
from harbour import Hull, corrugated, decking, life_ring, loft, pane, porthole, railing, steelwork, torus
from kit import metal, paint, plain, rubber
from mathutils import Matrix, Vector
from shop import stock

LONG, WIDE, HIGH = 0.86, 0.8, 1.62


def box(kit, base, colour, mark):
    """One container on the deck, 1.62 m long. It lies along y."""
    look, dark, steel = steelwork(colour, 0.3), plain("charcoal", 0.6), metal("steel", 0.4, 0.65)
    w, h, d = LONG, WIDE, HIGH
    put = lambda data, mat, at=(0, 0, 0), turn=0.0, tint=0.5, density=1.0: kit.add(data, mat, matrix=base @ Matrix.Translation(at) @ Matrix.Rotation(turn, 4, "Z"), tint=tint, density=density)
    if kit.detail == "low":
        # From far away the frame is only a few pixels wide.
        put(kit.box((w - 0.03, d - 0.02, h), 0.01, 1), look, (0, 0, h / 2), tint=0.45)
        for x in (-1, 1):
            corrugated(kit, base @ Matrix.Translation((x * w / 2, 0, 0.05)) @ Matrix.Rotation(math.pi / 2 * x, 4, "Z"), d - 0.06, h - 0.1, look, 5, 0.03, tint=0.45)
        return
    for x in (-1, 1):
        for y in (-1, 1):
            put(kit.box((0.075, 0.075, h), 0.01, 1), look, (x * (w / 2 - 0.0375), y * (d / 2 - 0.0375), h / 2), tint=0.65)
            for z in (0.04, h - 0.04) if kit.detail == "high" else ():
                put(kit.box((0.09, 0.1, 0.08), 0.012, 1), dark, (x * (w / 2 - 0.042), y * (d / 2 - 0.046), z), tint=0.5, density=0.5)
        for z in (0.04, h - 0.035):
            put(kit.box((0.05, d - 0.15, 0.07), 0.01, 1), look, (x * (w / 2 - 0.025), 0, z), tint=0.6)
        corrugated(kit, base @ Matrix.Translation((x * (w / 2 - 0.012), 0, 0.07)) @ Matrix.Rotation(math.pi / 2 * x, 4, "Z"), d - 0.14, h - 0.13, look, kit.pick(12, 10, 5), 0.03, tint=0.45)
    for y in (-1, 1):
        for z in (0.04, h - 0.035):
            put(kit.box((w - 0.15, 0.05, 0.07), 0.01, 1), look, (0, y * (d / 2 - 0.025), z), tint=0.6)
    corrugated(kit, base @ Matrix.Translation((0, d / 2 - 0.012, 0.07)) @ Matrix.Rotation(math.pi, 4, "Z"), w - 0.14, h - 0.13, look, kit.pick(6, 5, 4), 0.03, tint=0.45)
    put(kit.box((w - 0.14, 0.04, h - 0.13), 0.01, 1), look, (0, -d / 2 + 0.035, h / 2), tint=0.5)
    corrugated(kit, base @ Matrix.Translation((0, 0.04 - d / 2, h - 0.012)) @ Matrix.Rotation(-math.pi / 2, 4, "X"), w - 0.09, d - 0.08, look, kit.pick(7, 6, 4), 0.02, tint=0.6)
    put(kit.box((0.016, 0.02, h - 0.14), 0.004, 1), dark, (0, -d / 2 + 0.012, h / 2), tint=0.4)
    for x in (-0.3, -0.12, 0.12, 0.3):
        put(kit.box((0.022, 0.022, h - 0.1), 0.006, 1), steel, (x, -d / 2 + 0.006, h / 2), tint=0.6, density=0.6)
    # A coloured band with a round mark on each side, solid down into the folds.
    for x in (-1, 1):
        side = base @ Matrix.Translation((x * (w / 2 - 0.028), 0, h / 2)) @ Matrix.Rotation(math.pi / 2 * x, 4, "Z")
        kit.add(kit.rod(0.2, 0.05, kit.pick(26, 24, 24), 0.004), plain(mark, 0.5), matrix=side @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.6)
        kit.add(kit.rod(0.115, 0.055, 20, 0.004), look, matrix=side @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.6)


def build(kit):
    hull = Hull(kit, 7.2, 4.2, 2.62, nose=0.4, blunt=0.5, taper=0.16, belly=0.66, rake=0.075, lift=0.3, stern=0.1, back=0.05)
    skin = steelwork("#2f5f94", 0.35)
    hull.skin([(0.34, steelwork("barn red", 0.45)), (0.4, paint("#fdf6e8", 0.4)), (0.88, skin), (0.94, paint("sunshine", 0.35)), (1.0, skin)], 20)
    deck = 1.72
    hull.well(deck, paint("#e6ded0", 0.5), decking("#b5653f", 0.24, 0), 0.1, rows=3)
    hull.cap(paint("#fdf6e8", 0.35), 0.15, 0.09, 1.0, 0.04)
    white, red, dark, steel = paint("#fdf6e8", 0.35), paint("barn red", 0.32, edges=0.45), plain("charcoal", 0.6), metal("steel", 0.35, 0.65)
    # A rubber rail along the sides.
    ring = hull.ring(0.62)
    loft(kit, [Vector((p.x * 1.004, p.y * 1.004, p.z)) for p in ring], 0.065, rubber("charcoal"), 10, closed=True, tint=0.5)

    # Hatches under the cargo.
    for wide, long, middle in ((3.4, 3.25, 0.05), (1.7, 1.62, -2.42)):
        kit.add(kit.box((wide, long, 0.3), 0.05, 3), steelwork("#6f8193", 0.3), at=(0, middle, deck + 0.13), tint=0.5)
    floor = deck + 0.28
    colours = [("barn red", "#fdf6e8"), ("sunshine", "#c93a2b"), ("#3d9a8b", "#fdf6e8"), ("pumpkin", "#fdf6e8"), ("#5fa8d8", "#fdf6e8"), ("#f3ead6", "#2f5f94")]
    # Three rows of stacks: narrower towards the bow, and not all of one height, so that the pile looks loaded by hand.
    piles = {
        0: [(-0.45, 2), (0.45, 2)],
        1: [(-1.33, 2), (-0.443, 3), (0.443, 3), (1.33, 2)],
        2: [(-1.33, 3), (-0.443, 3), (0.443, 4), (1.33, 3)],
    }
    plan = [[1, 4, 0, 3], [2, 0, 5, 1, 4, 3, 0, 2, 1, 5], [3, 1, 2, 4, 0, 5, 0, 2, 4, 1, 3, 0, 5]]
    places = [[] for _ in colours]
    for row, stacks in piles.items():
        order = iter(plan[row] * 2)
        y = (-2.42, -0.78, 0.86)[row]
        for x, tall in stacks:
            for level in range(tall):
                places[next(order)].append(Matrix.Translation((x, y, floor + level * (WIDE + 0.012))) @ (Matrix.Rotation(math.pi, 4, "Z") if (level + row) % 2 else Matrix.Identity(4)))
    for (colour, mark), spots in zip(colours, places):
        stock(kit, lambda base, colour=colour, mark=mark: box(kit, base, colour, mark), spots)

    # The bridge stands at the stern, with a wing on each side.
    y, w, d = 2.4, 2.9, 1.3
    levels = [(w, d, 1.3), (w - 0.3, d - 0.1, 0.95), (w - 0.2, d - 0.05, 1.0)]
    z = deck
    for index, (wide, deep, high) in enumerate(levels):
        kit.add(kit.box((wide, deep, high + 0.04), 0.09, 4), white, at=(0, y, z + high / 2), tint=0.55 + 0.05 * index)
        z += high
        kit.add(kit.box((wide + 0.22, deep + 0.24, 0.09), 0.036, 3), red if index == 2 else paint("#2f5f94", 0.4), at=(0, y, z + 0.01), tint=0.5)
    bridge = z - 1.0
    front = y - levels[2][1] / 2
    for x in (-1.0, -0.5, 0.0, 0.5, 1.0):
        pane(kit, Matrix.Translation((x, front, bridge + 0.58)), 0.38, 0.4, "#2f5f94", 0.07, 0.06, rim=0.04)
    for side in (-1, 1):
        for along in (-0.3, 0.3):
            pane(kit, Matrix.Translation((side * levels[2][0] / 2, y + along, bridge + 0.58)) @ Matrix.Rotation(math.radians(90 * side), 4, "Z"), 0.38, 0.4, "#2f5f94", 0.07, 0.06, rim=0.04)
        # The wing, on a bracket.
        kit.add(kit.box((0.62, 0.72, 0.09), 0.03, 2), white, at=(side * 1.62, y - 0.1, bridge + 0.0), tint=0.6)
        kit.add(kit.box((0.05, 0.72, 0.34), 0.018, 2), white, at=(side * 1.9, y - 0.1, bridge + 0.2), tint=0.65)
        for edge in (-1, 1):
            kit.add(kit.box((0.6, 0.05, 0.34), 0.018, 2), white, at=(side * 1.62, y - 0.1 + edge * 0.34, bridge + 0.2), tint=0.6)
        kit.add(kit.rod(0.07, 0.14, 16, 0.02), paint("barn red" if side < 0 else "leaf", 0.15, edges=0), at=(side * 1.84, y - 0.36, bridge + 0.44), tint=0.7)
        for along in (-0.38, 0.0, 0.38):
            porthole(kit, Matrix.Translation((side * w / 2, y + along, deck + 0.78)) @ Matrix.Rotation(math.radians(90 * side), 4, "Y"), 0.12)
        for along in (-0.32, 0.32):
            porthole(kit, Matrix.Translation((side * levels[1][0] / 2, y + along, deck + 1.8)) @ Matrix.Rotation(math.radians(90 * side), 4, "Y"), 0.12)
    # The back of the house: windows, a door and lifebelts.
    back = y + d / 2
    for x in (-0.9, 0.9):
        pane(kit, Matrix.Translation((x, back - 0.05, deck + 1.78)) @ Matrix.Rotation(math.pi, 4, "Z"), 0.42, 0.38, "#2f5f94", 0.06, 0.06, rim=0.04)
        life_ring(kit, Matrix.Translation((x, back + 0.06, deck + 0.78)) @ Matrix.Rotation(math.pi / 2, 4, "X"), 0.2, 0.066, 34, kit.detail == "high")
    for x in (-0.75, 0.0, 0.75):
        pane(kit, Matrix.Translation((x, y + levels[2][1] / 2, bridge + 0.58)) @ Matrix.Rotation(math.pi, 4, "Z"), 0.46, 0.4, "#2f5f94", 0.07, 0.06, rim=0.04)
    kit.add(kit.box((0.56, 0.06, 1.0), 0.02, 2), paint("#2f5f94", 0.4), at=(0, back + 0.0, deck + 0.52), tint=0.5)
    kit.add(kit.box((0.32, 0.03, 0.34), 0.03, 2), glass(), at=(0, back + 0.03, deck + 0.74), tint=0.6)

    # The funnel, with a cream band and a star, and black at its top.
    roof = z + 0.05
    lean = Matrix.Translation((0, y + 0.2, roof)) @ Matrix.Rotation(math.radians(-5), 4, "X")
    round_ = 44
    kit.add(kit.lathe([(0.0, -0.05), (0.5, -0.05), (0.5, 0.05), (0.45, 0.09), (0.43, 1.1), (0.0, 1.1)], round_, sharp=50), red, matrix=lean @ Matrix.Diagonal((0.9, 1.0, 1, 1)), tint=0.5, grain=2)
    kit.add(kit.lathe([(0.43, 0.38), (0.462, 0.39), (0.456, 0.78), (0.42, 0.79)], round_, sharp=50), white, matrix=lean @ Matrix.Diagonal((0.9, 1.0, 1, 1)), tint=0.6)
    kit.add(kit.lathe([(0.42, 0.96), (0.47, 0.98), (0.47, 1.2), (0.445, 1.24), (0.36, 1.24), (0.35, 1.06), (0.0, 1.06)], round_, sharp=50), dark, matrix=lean @ Matrix.Diagonal((0.9, 1.0, 1, 1)), tint=0.4)
    star = [(r * math.sin(math.pi * k / 5), r * math.cos(math.pi * k / 5)) for k in range(10) for r in ((0.15 if k % 2 == 0 else 0.068),)]
    for side in (-1, 1):
        kit.add(kit.plate(star, 0.06, 0.008, 1), paint("sunshine", 0.35), matrix=lean @ Matrix.Translation((side * 0.4, 0, 0.585)) @ Matrix.Rotation(math.pi / 2 * side, 4, "Z"), tint=0.6)
    # A radar mast ahead of it.
    my = y - 0.42
    kit.add(kit.tube([(0, my, roof - 0.05), (0, my, 6.86)], [0.06, 0.035], 14, 2), white, tint=0.5)
    kit.add(kit.box((0.8, 0.06, 0.06), 0.018, 2), white, at=(0, my, 6.0), tint=0.6)
    for x in (-0.37, 0.37):
        kit.add(kit.rod(0.055, 0.12, 16, 0.02), paint("#fff3c4", 0.15, edges=0), at=(x, my, 6.09), tint=0.8)
    kit.add(kit.rod(0.08, 0.12, 18, 0.02), steel, at=(0, my, 6.4), tint=0.5)
    kit.add(kit.box((0.86, 0.12, 0.1), 0.035, 3), white, at=(0, my, 6.5), turn=(0, 0, 18), tint=0.6)
    kit.add(kit.ball((0.13, 0.13, 0.13), 16), paint("barn red", 0.2, edges=0), at=(0, my, 6.9), tint=0.7)
    for side in (-1, 1):
        kit.add(kit.ball((0.42, 0.42, 0.46), 22), white, at=(side * 0.95, y + 0.24, roof + 0.2), tint=0.6)
        kit.add(kit.rod(0.13, 0.14, 18, 0.02), steel, at=(side * 0.95, y + 0.24, roof + 0.02), tint=0.5)
    railing(kit, [(-1.36, y - 0.62, roof), (-1.36, y + 0.62, roof), (1.36, y + 0.62, roof), (1.36, y - 0.62, roof), (-1.36, y - 0.62, roof)], steel, 0.32, 2, 0.02, posts=[(x, y + e * 0.62, roof) for x in (-1.36, -0.45, 0.45, 1.36) for e in (-1, 1)])

    # The bow: a mast with a lamp, two winches, and an anchor on each side.
    by = -3.05
    kit.add(kit.tube([(0, by + 0.12, deck), (0, by + 0.12, 4.1)], [0.07, 0.045], 14, 2), white, tint=0.5)
    kit.add(kit.rod(0.1, 0.16, 18, 0.03), paint("#fff3c4", 0.12, edges=0), at=(0, by + 0.02, 3.86), tint=0.8)
    kit.add(kit.ball((0.14, 0.14, 0.14), 16), paint("sunshine", 0.3, edges=0), at=(0, by + 0.12, 4.14), tint=0.6)
    for side in (-1, 1):
        iron = paint("#fdf6e8", 0.4, edges=0.3)
        hold = hull.on(side, 0.075, 0.74, 0.05)
        kit.add(kit.lathe([(0.0, 0.0), (0.13, 0.0), (0.2, -0.02), (0.22, -0.06)], 26, sharp=60), dark, matrix=hold, tint=0.4)
        kit.add(kit.box((0.09, 0.52, 0.08), 0.026, 2), iron, matrix=hold @ Matrix.Translation((0, -0.2, 0.04)), tint=0.6)
        steps = kit.pick(12, 8, 5)
        arm = [(0.3 * math.cos(math.pi * (1 + i / steps)), -0.2 + 0.28 * math.sin(math.pi * (1 + i / steps)), 0.05) for i in range(steps + 1)]
        kit.add(kit.tube(arm, [0.035, 0.055, 0.035], 10, steps), iron, matrix=hold, tint=0.6)
        torus(kit, hold @ Matrix.Translation((0, 0.08, 0.06)), 0.07, 0.024, iron, 20, 8, tint=0.6)
        # Portholes along the hull.
        for share in (0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9) if kit.detail != "low" else (0.35, 0.55, 0.75):
            porthole(kit, hull.on(side, share, 0.76, 0.012), 0.105, "#fdf6e8")
        for share in (0.36, 0.55, 0.74):
            kit.add(kit.box((0.2, 0.07, 0.06), 0.02, 2), dark, at=tuple(hull.point(side, share, 1.0, 0.07) + Vector((0, 0, 0.11))), turn=(0, 0, 90), tint=0.5)

    # Modelled at a comfortable size, and then made to fit a hole of the sixth Tier.
    resize(kit, 0.96)
