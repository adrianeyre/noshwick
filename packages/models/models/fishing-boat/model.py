"""A sturdy blue fishing boat with an orange-roofed wheelhouse and a drum of net."""

import math

from harbour import Hull, coil, decking, float_ball, life_ring, pane, planks, railing, steelwork, tyre
from kit import metal, paint, wood
from mathutils import Matrix
from shop import spot


def crate(kit, at, colour, turn=0):
    kit.add(kit.box((0.56, 0.42, 0.24), 0.03, 2), paint(colour, 0.45), matrix=spot(at, (0, 0, turn)) @ Matrix.Translation((0, 0, 0.12)), tint=0.5)
    kit.add(kit.box((0.6, 0.46, 0.05), 0.018, 2), paint(colour, 0.45), matrix=spot(at, (0, 0, turn)) @ Matrix.Translation((0, 0, 0.23)), tint=0.7)


def build(kit):
    hull = Hull(kit, 5.1, 2.24, 1.62, nose=0.55, blunt=0.54, taper=0.16, belly=0.55, rake=0.13, lift=0.42, stern=0.1, back=0.05)
    strakes = hull.strakes(9)
    hull.skin([(0.27, planks("barn red", True)), (0.33, planks("cream", True)), (0.87, planks("#2f6fb0", True)), (1.0, planks("cream", True))], 16, strakes)
    deck = 0.8
    hull.well(deck, planks("cream", True), decking("#c9955c", 0.16, 0), 0.08, rows=3, mask=strakes)
    hull.cap(wood("dark oak"), 0.12, 0.06, 1.0, 0.03)
    white, orange, steel = paint("#fdf6e8", 0.35), paint("pumpkin", 0.35, edges=0.4), metal("steel", 0.35, 0.65)
    # The wheelhouse stands ahead of the middle.
    y, w, d, high = -0.62, 1.36, 1.3, 1.5
    kit.add(kit.box((w, d, high), 0.07, 4), white, at=(0, y, deck + high / 2 - 0.02), tint=0.6)
    top = deck + high
    kit.add(kit.box((w + 0.26, d + 0.36, 0.11), 0.05, 3), orange, at=(0, y - 0.04, top + 0.02), tint=0.5)
    kit.add(kit.box((w + 0.02, d + 0.02, 0.12), 0.03, 2), paint("#2f6fb0", 0.4), at=(0, y, deck + 0.05), tint=0.5)
    for x in (-0.33, 0.33):
        pane(kit, Matrix.Translation((x, y - d / 2 + 0.005, top - 0.4)), 0.46, 0.44, "#2f6fb0", 0.07)
    for side in (-1, 1):
        for along in (-0.3, 0.32):
            pane(kit, Matrix.Translation((side * (w / 2 - 0.005), y + along, top - 0.4)) @ Matrix.Rotation(math.radians(90 * side), 4, "Z"), 0.4, 0.44, "#2f6fb0", 0.07)
        life_ring(kit, Matrix.Translation((side * (w / 2 + 0.075), y + 0.02, deck + 0.62)) @ Matrix.Rotation(math.pi / 2, 4, "Y"), 0.17, 0.058, 30, kit.detail == "high")
    pane(kit, Matrix.Translation((0.3, y + d / 2 - 0.005, top - 0.4)) @ Matrix.Rotation(math.pi, 4, "Z"), 0.36, 0.44, "#2f6fb0", 0.07)
    kit.add(kit.box((0.5, 0.06, 1.12), 0.02, 2), wood("#2f6fb0", painted=True), at=(-0.3, y + d / 2 + 0.0, deck + 0.62), tint=0.5)
    kit.add(kit.ball((0.07, 0.07, 0.07), 12), metal("sunshine", 0.3), at=(-0.12, y + d / 2 + 0.05, deck + 0.6), tint=0.6)
    # On the roof: a search lamp, a horn and a small radar.
    kit.add(kit.rod(0.115, 0.15, 22, 0.03), steel, at=(0.36, y - 0.42, top + 0.24), turn=(90, 0, 0), tint=0.5)
    kit.add(kit.rod(0.095, 0.02, 22, 0.006), paint("#fff3c4", 0.1, edges=0), at=(0.36, y - 0.5, top + 0.24), turn=(90, 0, 0), tint=0.9)
    kit.add(kit.box((0.05, 0.05, 0.14), 0.012, 1), steel, at=(0.36, y - 0.4, top + 0.13), tint=0.5)
    kit.add(kit.rod(0.05, 0.2, 14, 0.01), white, at=(-0.36, y - 0.2, top + 0.16), tint=0.5)
    kit.add(kit.box((0.62, 0.11, 0.09), 0.035, 3), white, at=(-0.36, y - 0.2, top + 0.3), turn=(0, 0, 24), tint=0.6)
    # The mast and its boom, with a hook over the hold.
    my = y + d / 2 + 0.2
    kit.add(kit.tube([(0, my, deck), (0, my, 3.98)], [0.075, 0.05], 16, 2), wood("#c98f52"), tint=0.5)
    kit.add(kit.tube([(0, my + 0.06, 1.95), (0, 1.75, 3.05)], [0.055, 0.042], 14, 2), wood("#c98f52"), tint=0.6)
    kit.add(kit.box((0.7, 0.07, 0.07), 0.02, 2), wood("dark oak"), at=(0, my, 3.4), tint=0.5)
    wire = metal("#6d6670", 0.45, 0.5)
    bow = hull.point(1, 0.0, 1.0)
    for a, b in (((0, my, 3.85), (0, 1.72, 3.05)), ((0, my, 3.85), (0, bow.y + 0.12, bow.z + 0.05)), ((0.32, my, 3.4), (0.98, my + 0.2, 1.2)), ((-0.32, my, 3.4), (-0.98, my + 0.2, 1.2)), ((0, 1.72, 3.03), (0, 1.72, 2.35))):
        kit.add(kit.tube([a, b], [0.013, 0.013], 6, 1), wire, density=0.5)
    kit.add(kit.tube([(0, 1.72, 2.36), (0, 1.72, 2.26), (0.05, 1.72, 2.2), (0.0, 1.72, 2.13), (-0.06, 1.72, 2.19)], [0.024, 0.02], 10, 12), steel, tint=0.6)
    kit.add(kit.ball((0.11, 0.11, 0.11), 14), paint("barn red", 0.35, edges=0), at=(0, my, 4.02), tint=0.6)
    # A drum of net across the stern.
    ny, nz = 1.86, deck + 0.42
    for side in (-1, 1):
        kit.add(kit.rod(0.4, 0.07, 30, 0.02), orange, at=(side * 0.62, ny, nz), turn=(0, 90, 0), tint=0.5)
        kit.add(kit.box((0.09, 0.34, 0.46), 0.02, 2), steel, at=(side * 0.71, ny, deck + 0.2), tint=0.5)
    rolls = [((x * 0.13, ny, nz), (0.24, 0.66 + 0.05 * math.sin(x * 2.4), 0.66 + 0.05 * math.sin(x * 2.4))) for x in range(-4, 5)]
    kit.add(kit.blob([((x, ay, z), s) for (x, ay, z), s in rolls], 0.026, 2, kit.pick(2600, 900, 160)), steelwork("#3f9a86", 0.0, 0.85), tint=0.5)
    for i in range(5 if kit.detail != "low" else 0):
        a = math.radians(40 + 25 * i)
        float_ball(kit, Matrix.Translation((-0.44 + 0.22 * i, ny - 0.33 * math.cos(a), nz + 0.33 * math.sin(a))), 0.15, "sunshine")
    # Crates and a coil on the deck between.
    crate(kit, (-0.66, 0.74, deck), "#3f8fd0", 90)
    crate(kit, (-0.66, 0.74, deck + 0.26), "sunshine", 86)
    crate(kit, (0.68, 0.98, deck), "#3f8fd0", 90)
    coil(kit, (0.66, 0.42, deck), 0.05, 0.034, 3, layers=2, segments=22)
    # Rails round the bow, and tyres along the sides.
    ring = [hull.point(side, share, 1.0, 0.05) for side, share in ((-1, 0.3), (-1, 0.17), (-1, 0.07), (1, 0.0), (1, 0.07), (1, 0.17), (1, 0.3))]
    ring = [(0 if i == 3 else p.x, p.y + (0.05 if i == 3 else 0), p.z + 0.04) for i, p in enumerate(ring)]
    railing(kit, ring, steel, 0.36, kit.pick(2, 2, 1), 0.02)
    for side in (-1, 1):
        for share in (0.42, 0.62, 0.82):
            tyre(kit, hull.on(side, share, 0.7, 0.05), 0.22, 0.12)
        kit.add(kit.ball((0.05, 0.2, 0.09), 14), paint("cream", 0.4), matrix=hull.on(side, 0.13, 0.72, 0.01) @ Matrix.Rotation(math.pi / 2, 4, "Y"), tint=0.7)
