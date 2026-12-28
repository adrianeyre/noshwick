"""A stout harbour tug with a tall orange funnel and tyres all round."""

import math

from city_buildings import resize
from harbour import Hull, coil, cordage, decking, life_ring, loft, pane, porthole, railing, steelwork, tyre
from kit import metal, paint, plain, rubber
from mathutils import Matrix, Vector


def build(kit):
    hull = Hull(kit, 5.0, 2.74, 1.62, nose=0.42, blunt=0.5, taper=0.22, belly=0.62, rake=0.08, lift=0.36, stern=0.06, back=0.07)
    hull.skin([(0.3, steelwork("barn red", 0.4)), (0.36, paint("cream", 0.35)), (1.0, steelwork("#3f4a63", 0.4))], 14)
    deck = 0.95
    hull.well(deck, paint("#6f8193", 0.45), decking("#b5653f", 0.2, 0), 0.09, rows=2)
    hull.cap(rubber("charcoal"), 0.14, 0.08, 1.0, 0.05)
    # A great roll of rope protects the bow.
    path = [hull.point(side, share, 0.86, -0.0) for side, share in [(-1, s) for s in (0.2, 0.13, 0.07, 0.025)] + [(1, 0.0)] + [(1, s) for s in (0.025, 0.07, 0.13, 0.2)]]
    path = [Vector((p.x * 1.03, p.y - 0.06, p.z)) for p in path]
    loft(kit, kit.curve(path, kit.steps(26, 10)), 0.17, cordage("#c79f66"), 16, strands=4, pitch=5.0, tint=0.5)
    white, orange, dark, steel = paint("#fdf6e8", 0.35), paint("pumpkin", 0.35, edges=0.45), plain("charcoal", 0.6), metal("steel", 0.35, 0.65)
    # The deckhouse, with the bridge on top of its front.
    y = 0.05
    kit.add(kit.box((1.62, 2.4, 1.0), 0.16, 5), white, at=(0, y, deck + 0.48), tint=0.55)
    kit.add(kit.box((1.78, 2.56, 0.09), 0.04, 3), orange, at=(0, y, deck + 1.0), tint=0.5)
    base = deck + 1.03
    by, bw, bd, bh = y - 0.52, 1.5, 1.22, 1.06
    kit.add(kit.box((bw, bd, bh), 0.14, 5), white, at=(0, by, base + bh / 2 - 0.02), tint=0.6)
    kit.add(kit.box((bw + 0.3, bd + 0.34, 0.12), 0.055, 3), orange, at=(0, by - 0.02, base + bh + 0.02), tint=0.5)
    for x in (-0.46, 0, 0.46):
        pane(kit, Matrix.Translation((x, by - bd / 2 + 0.0, base + 0.62)), 0.35, 0.46, "charcoal", 0.06, 0.05, rim=0.035)
    for side in (-1, 1):
        for along in (-0.27, 0.27):
            pane(kit, Matrix.Translation((side * (bw / 2), by + along, base + 0.62)) @ Matrix.Rotation(math.radians(90 * side), 4, "Z"), 0.36, 0.46, "charcoal", 0.06, 0.05, rim=0.035)
        for along in (-0.75, 0.05, 0.75):
            porthole(kit, Matrix.Translation((side * 0.81, y + along, deck + 0.55)) @ Matrix.Rotation(math.radians(90 * side), 4, "Y"), 0.13)
        life_ring(kit, Matrix.Translation((side * 0.87, y + 0.4, deck + 0.52)) @ Matrix.Rotation(math.pi / 2, 4, "Y"), 0.165, 0.055, 30, kit.detail == "high")
    kit.add(kit.box((0.5, 0.06, 0.82), 0.02, 2), orange, at=(0, y + 1.2, deck + 0.43), tint=0.5)
    # The funnel leans back.
    lean = Matrix.Translation((0, y + 0.62, base)) @ Matrix.Rotation(math.radians(-6), 4, "X")
    funnel = [(0.0, -0.05), (0.4, -0.05), (0.4, 0.05), (0.36, 0.08), (0.345, 1.14), (0.0, 1.14)]
    kit.add(kit.lathe(funnel, 40, sharp=50), orange, matrix=lean, tint=0.5, grain=2)
    kit.add(kit.lathe([(0.345, 0.55), (0.366, 0.56), (0.363, 0.84), (0.34, 0.85)], 40, sharp=50), paint("#fdf6e8", 0.35), matrix=lean, tint=0.6)
    kit.add(kit.lathe([(0.34, 1.02), (0.375, 1.04), (0.375, 1.22), (0.355, 1.25), (0.29, 1.25), (0.28, 1.1), (0.0, 1.1)], 40, sharp=50), dark, matrix=lean, tint=0.4)
    kit.add(kit.rod(0.035, 0.6, 12, 0.008), steel, matrix=lean @ Matrix.Translation((0.0, -0.4, 0.5)), tint=0.6)
    # The mast, with lamps and a flag.
    top = base + bh + 0.08
    kit.add(kit.tube([(0, by + 0.35, top - 0.05), (0, by + 0.42, 4.42)], [0.05, 0.03], 12, 2), steel, tint=0.5)
    kit.add(kit.box((0.72, 0.05, 0.05), 0.015, 2), steel, at=(0, by + 0.39, 3.86), tint=0.6)
    for x, colour in ((-0.33, "barn red"), (0.33, "leaf"), (0.0, "#fff3c4")):
        kit.add(kit.rod(0.055, 0.12, 16, 0.02), paint(colour, 0.15, edges=0), at=(x, by + 0.36, 3.95 if x else 4.15), tint=0.8)
    kit.add(kit.rod(0.13, 0.17, 22, 0.035), steel, at=(0.42, by - 0.5, top + 0.18), turn=(90, 0, 0), tint=0.5)
    kit.add(kit.rod(0.11, 0.02, 22, 0.006), paint("#fff3c4", 0.1, edges=0), at=(0.42, by - 0.59, top + 0.18), turn=(90, 0, 0), tint=0.9)
    kit.add(kit.box((0.05, 0.05, 0.14), 0.012, 1), steel, at=(0.42, by - 0.48, top + 0.05), tint=0.5)
    railing(kit, [(-0.74, y + 0.24, base), (-0.74, y + 1.13, base), (0.74, y + 1.13, base), (0.74, y + 0.24, base)], steel, 0.36, kit.pick(2, 2, 1), 0.02, posts=[(-0.74, y + 0.24, base), (-0.74, y + 1.13, base), (0, y + 1.13, base), (0.74, y + 1.13, base), (0.74, y + 0.24, base)])
    # The towing post and a coil at the stern.
    for x in (-0.2, 0.2):
        kit.add(kit.rod(0.085, 0.5, 20, 0.03), dark, at=(x, 1.62, deck + 0.24), tint=0.5)
    kit.add(kit.tube([(-0.36, 1.62, deck + 0.34), (0.36, 1.62, deck + 0.34)], [0.06, 0.06], 16, 1), dark, tint=0.6)
    coil(kit, (0.0, 2.02, deck), 0.06, 0.042, 3, layers=2, segments=22)
    coil(kit, (0.0, -1.62, deck), 0.06, 0.045, 3, layers=2, segments=22)
    for side in (-1, 1):
        for share in (0.3, 0.45, 0.6, 0.75, 0.9):
            tyre(kit, hull.on(side, share, 0.72, 0.07), 0.27, 0.15)
    for x in (-0.55, 0.55):
        tyre(kit, Matrix.Translation((x, 2.5 - 0.05, 1.12)) @ Matrix.Rotation(math.radians(-90), 4, "X"), 0.27, 0.15)
    resize(kit, 0.94)
