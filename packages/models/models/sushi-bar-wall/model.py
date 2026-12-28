"""A length of the Sushi bar's wall: paper windows, a doorway with a curtain, a shelf and lanterns under a tiled eave."""

from kit import paint, plain, wood
from shop import HERE, put, spot
from sushi import bamboo, glaze, lantern, noren, shoji, tiled_roof


def build(kit):
    dark, oak = wood("dark oak"), wood("oak")
    put(kit, HERE, kit.box((7.96, 0.3, 3.9), 0.02, 1), plain("#f6e3bd", 0.9, 24.0, 0.003), (0, 0.24, 1.95), tint=0.5)
    # Boards along the foot.
    count = kit.pick(26, 26, 13)
    for i in range(count):
        put(kit, HERE, kit.box((7.96 / count - 0.012, 0.08, 1.02), 0.014, 1), oak, (-3.98 + 7.96 * (i + 0.5) / count, 0.07, 0.55), tint=0.35 + 0.1 * (i * 7 % 4), grain=2)
    put(kit, HERE, kit.box((7.98, 0.2, 0.16), 0.03, 2), dark, (0, 0.04, 0.08), tint=0.45)
    for z in (1.12, 3.02):
        put(kit, HERE, kit.box((7.98, 0.2, 0.14), 0.025, 2), dark, (0, 0.05, z), tint=0.55)
    for x in (-3.9, -1.2, 1.2, 3.9):
        put(kit, HERE, kit.box((0.18, 0.24, 3.3), 0.03, 2), dark, (x, 0.03, 1.65), tint=0.5)
    for x in (-1, 1):
        for i in (-1, 1):
            shoji(kit, spot((x * 2.55 + i * 0.64, 0.05 + 0.03 * i, 2.07)), 1.26, 1.78, 3, 4)
    # The doorway.
    put(kit, HERE, kit.box((2.24, 0.12, 2.86), 0.01, 1), plain("#5a3a2c", 0.8), (0, 0.1, 1.5), tint=0.3)
    for x in (-0.62, 0.62):
        shoji(kit, spot((x, 0.02, 1.5)), 1.0, 2.74, 3, 6)
    noren(kit, spot((0, -0.13, 2.92)), 2.1, 0.86, "#b8342b", flaps=4)
    # Shelves with jars under the windows.
    for side in (-1, 1):
        put(kit, HERE, kit.box((2.3, 0.3, 0.07), 0.018, 2), oak, (side * 2.55, -0.12, 0.86), tint=0.6)
        for i, colour in enumerate(("#3f7fb8", "#c9382c", "#f2b632", "#3f8f7c", "#fbf1dc")):
            r = 0.11 + 0.02 * (i % 2)
            h = (0.24, 0.16, 0.3, 0.2, 0.26)[i]
            put(kit, HERE, kit.lathe([(0.0, 0.0), (r * 0.7, 0.0), (r, h * 0.3), (r * 0.95, h * 0.72), (r * 0.5, h * 0.92), (r * 0.6, h), (0.0, h * 0.96)], 26, sharp=70), glaze(colour), (side * 2.55 - 0.88 + 0.44 * i, -0.12, 0.895), tint=0.5)
    # The eave, on bamboo rafters.
    slate = paint("#5f6b78", 0.42, edges=0.3)
    tiled_roof(kit, spot((0, -0.42, 3.66), (30, 0, 0)), 7.9, 1.05, 3, slate)
    put(kit, HERE, kit.box((7.96, 0.24, 0.2), 0.05, 3), slate, (0, 0.39, 4.28), tint=0.6)
    for i in range(kit.pick(12, 12, 6)):
        n = kit.pick(12, 12, 6)
        x = -3.7 + 7.4 * i / (n - 1)
        put(kit, HERE, kit.tube([(x, 0.3, 3.99), (x, -0.4, 3.585)], [0.04, 0.04], 10, 1), bamboo(), tint=0.5)
    for x in (-3.2, -1.62, 1.62, 3.2):
        lantern(kit, spot((x, -0.22, 2.86)), 0.23, 0.52, ribs=7, segments=30)
        put(kit, HERE, kit.tube([(x, -0.22, 3.36), (x, -0.22, 3.68)], [0.013, 0.013], 6, 1), dark, density=0.5)
