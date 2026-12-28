"""Scenery: a stretch of the shop's outer wall, with tall shelves and three round signs."""

from kit import paint, plain, wood
from shop import HERE, fruit, put, shelve, spot


def build(kit):
    wall, green, trim = plain("#f3e3c3", 0.75, 16.0, 0.002), paint("deep leaf", 0.4, edges=0.5), paint("barn red", 0.36, edges=0.4)
    oak, inside = wood("oak"), plain("cream", 0.7)
    kit.add(kit.box((7.98, 0.3, 4.2), 0.03, 2), wall, at=(0, 0.54, 2.1), tint=0.5)
    kit.add(kit.box((8.0, 0.36, 0.18), 0.04, 3), green, at=(0, 0.5, 4.26), tint=0.5)
    for z, look, tall in ((3.0, "leaf", 0.12), (2.84, "deep leaf", 0.08)):
        kit.add(kit.box((7.98, 0.04, tall), 0.01, 1), paint(look, 0.4), at=(0, 0.385, z), tint=0.55)
    # Shelves from the floor to above a shopper's head, in three bays.
    kit.add(kit.box((7.7, 0.94, 0.2), 0.03, 2), green, at=(0, -0.08, 0.1), tint=0.45)
    kit.add(kit.box((7.6, 0.04, 2.4), 0.01, 1), inside, at=(0, 0.36, 1.35), tint=0.5, density=0.4)
    for x in (-3.84, -1.28, 1.28, 3.84):
        kit.add(kit.box((0.1, 0.96, 2.6), 0.03, 3), green, at=(x, -0.08, 1.3), tint=0.55)
    kit.add(kit.box((7.78, 0.98, 0.09), 0.03, 3), green, at=(0, -0.08, 2.62), tint=0.55)
    rows = []
    heights = (0.2, 0.8, 1.4, 2.0)
    for level, z in enumerate(heights):
        for bay in range(3):
            x = -2.56 + 2.56 * bay
            kit.add(kit.box((2.46, 0.86, 0.05), 0.012, 1), oak, at=(x, -0.06, z), tint=0.4 + 0.1 * ((level + bay) % 3), density=0.5)
            kit.add(kit.box((2.46, 0.03, 0.075), 0.008, 1), trim, at=(x, -0.5, z + 0.004), tint=0.55)
            for i in range(kit.pick(5, 3, 0)):
                kit.add(kit.box((0.16, 0.012, 0.055), 0.004, 1), plain("sunshine" if (i + level + bay) % 3 == 0 else "cream", 0.5), at=(x - 0.9 + 1.8 * i / (kit.pick(5, 3, 2) - 1), -0.518, z + 0.004), tint=0.6)
            kinds = [(k * 5 + level * 3 + bay * 2) % 12 for k in range(4)]
            rows.append((spot((x, -0.46, z + 0.027), (0, 0, 0), 1.32), kinds))
    # Goods are drawn a third larger here, because they are only seen from the shop floor.
    shelve(kit, rows, 1.78, copies=1, blocks=True)
    # A round sign over each bay: an apple, a loaf and a wedge of cheese.
    for bay, x in enumerate((-2.56, 0, 2.56)):
        kit.add(kit.rod(0.5, 0.08, 56, 0.02), green, at=(x, 0.36, 3.6), turn=(90, 0, 0), tint=0.5)
        kit.add(kit.rod(0.43, 0.05, 52, 0.014), paint("cream", 0.4), at=(x, 0.31, 3.6), turn=(90, 0, 0), tint=0.7)
        if bay == 0:
            kit.add(kit.ball((0.46, 0.14, 0.44), 28), fruit("#cf2a20", "#ec7a3a"), at=(x, 0.27, 3.57), tint=0.5)
            kit.add(kit.ball((0.2, 0.06, 0.09), 14), plain("leaf", 0.5), at=(x + 0.09, 0.23, 3.82), turn=(0, -28, 0), tint=0.6)
        elif bay == 1:
            kit.add(kit.ball((0.58, 0.16, 0.34), 28), plain("#c98a43", 0.7, 12.0, 0.004), at=(x, 0.27, 3.58), tint=0.5)
            for i in (-1, 0, 1):
                kit.add(kit.ball((0.05, 0.05, 0.22), 12), plain("#f6dfae", 0.7), at=(x + 0.15 * i, 0.195 + 0.012 * abs(i), 3.62), turn=(0, 24, 0), tint=0.6)
        else:
            kit.add(kit.plate([(-0.3, -0.17), (0.3, -0.17), (0.3, 0.02), (-0.3, 0.2)], 0.12, 0.03, 3), plain("sunshine", 0.45), at=(x, 0.27, 3.6), tint=0.5)
            for px, pz, size in ((-0.12, 0.0, 0.1), (0.1, -0.07, 0.12), (0.2, 0.0, 0.07)):
                kit.add(kit.ball((size, 0.03, size), 14), plain("#d99a26", 0.6), at=(x + px, 0.205, 3.6 + pz), tint=0.5)
