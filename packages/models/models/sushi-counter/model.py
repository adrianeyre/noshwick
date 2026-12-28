"""The counter where the sushi is made: a glass case of fish, stacks of plates, knives, and a curtain above."""

import random

from harbour import fish
from kit import metal, paint, plain, wood
from kitchen import chrome
from mathutils import Matrix
from shop import HERE, put, spot, stock
from sushi import bamboo, dish, glaze, lacquer, lantern, nigiri, noren, roll


def build(kit):
    kit.double_sided = True
    oak, dark = wood("oak"), wood("dark oak")
    w, d = 4.3, 1.5
    put(kit, HERE, kit.box((w, d - 0.1, 0.12), 0.02, 2), dark, (0, 0.05, 0.06), tint=0.4)
    put(kit, HERE, kit.box((w - 0.06, d - 0.14, 1.0), 0.02, 2), dark, (0, 0.05, 0.6), tint=0.45)
    # Split bamboo covers the front and sides.
    count = kit.pick(38, 23, 7)

    # Fewer canes are wider, and then flat, so that they stay in front of the counter instead of bulging out of it.
    wide = w / count * 0.5
    flat = min(1, 0.094 / wide)

    def cane(b):
        put(kit, b, kit.rod(wide, 0.9, 12, 0.02), bamboo(), tint=0.5)

    places = [spot((-w / 2 + w * (i + 0.5) / count, -d / 2 + 0.13, 0.6)) @ Matrix.Scale(flat, 4, (0, 1, 0)) for i in range(count)]
    side = round(count * 0.32)
    places += [spot((x * (w / 2 - 0.02), -d / 2 + 0.2 + (d - 0.3) * (i + 0.5) / side, 0.6)) @ Matrix.Scale(flat, 4, (1, 0, 0)) for x in (-1, 1) for i in range(side)]
    stock(kit, cane, places[0::2])
    stock(kit, cane, places[1::2])
    top = 1.18
    put(kit, HERE, kit.box((w + 0.2, d + 0.5, 0.1), 0.035, 3), oak, (0, -0.1, top - 0.05), tint=0.55)
    put(kit, HERE, kit.box((w + 0.06, 0.06, 0.09), 0.02, 2), lacquer(), (0, -d / 2 - 0.29, top - 0.12), tint=0.5)
    # The cold case: a steel tray of ice and fish, with rails where its glass is.
    cy = 0.04
    put(kit, HERE, kit.box((2.5, 0.74, 0.14), 0.03, 2), chrome(0.3), (-0.6, cy, top + 0.07), tint=0.5)
    shuffle = random.Random(3)
    ice = [((-1.7 + 0.2 * i, cy - 0.24 + 0.16 * j, top + 0.14 + shuffle.uniform(-0.01, 0.02)), shuffle.uniform(0.2, 0.26)) for i in range(12) for j in range(4)]
    put(kit, HERE, kit.blob(ice, 0.032, 2, kit.pick(2400, 800, 120)), plain("#e3f3f8", 0.22, 9.0, 0.008), tint=0.7)
    for back, belly, spots in (("#ee8a6a", "#fbe3d0", (-1.45, -0.05)), ("#5f9fc4", "#f0f4f2", (-1.0, 0.36))):
        stock(kit, lambda b, back=back, belly=belly: fish(kit, b, 0.62, back, belly, 0.8), [spot((x, cy, top + 0.2), (0, 0, -84)) for x in spots])
    stock(kit, lambda b: nigiri(kit, b, "tuna", 0.42, 0.6), [spot((-0.52, cy - 0.22 + 0.2 * i, top + 0.21), (0, 0, 8)) for i in range(3)])
    steel = chrome(0.25)
    for x in (-1.83, 0.63):
        for y in (-0.35, 0.35):
            put(kit, HERE, kit.tube([(x, cy + y, top + 0.1), (x, cy + y, top + 0.52)], [0.022, 0.022], 10, 1), steel, tint=0.5)
        put(kit, HERE, kit.tube([(x, cy - 0.35, top + 0.52), (x, cy + 0.35, top + 0.52)], [0.022, 0.022], 10, 1), steel, tint=0.5)
    for y in (-0.35, 0.35):
        put(kit, HERE, kit.tube([(-1.84, cy + y, top + 0.52), (0.64, cy + y, top + 0.52)], [0.022, 0.022], 10, 1), steel, tint=0.5)
    # Ready to serve, along the front.
    dish(kit, spot((-1.2, -0.72, top)), 0.24, "#c9382c", high=0.05, segments=36)
    nigiri(kit, spot((-1.2, -0.72, top + 0.025), (0, 0, 20)), "salmon", 0.44, 0.7)
    dish(kit, spot((0.05, -0.72, top)), 0.24, "#3f7fb8", high=0.05, segments=36)
    for x, y, filling in ((-0.07, -0.04, "cucumber"), (0.08, -0.05, "salmon"), (0.0, 0.08, "egg")):
        roll(kit, spot((0.05 + x, -0.72 + y, top + 0.025)), 0.07, 0.14, filling, 22)
    # A board with a knife, a tower of plates, and a tub of rice.
    put(kit, HERE, kit.box((0.72, 0.5, 0.06), 0.02, 2), wood("#e2b67c"), (1.18, -0.32, top + 0.03), tint=0.6)
    put(kit, spot((1.2, -0.4, top + 0.075), (90, 0, 6)), kit.plate([(-0.26, 0.03), (0.12, 0.04), (0.12, -0.04), (-0.16, -0.045)], 0.014, 0.004, 1), metal("steel", 0.25, 0.8), tint=0.6)
    put(kit, HERE, kit.tube([(1.31, -0.39, top + 0.08), (1.52, -0.37, top + 0.08)], [0.026, 0.03], 12, 2), wood("dark oak"), tint=0.5)
    put(kit, spot((1.16, -0.2, top + 0.06), (0, 0, 4)), kit.box((0.4, 0.15, 0.1), 0.04, 3), plain("#f58a5e", 0.3), (0, 0, 0.05), tint=0.5)
    plates = ("#c9382c", "#3f7fb8", "#f2b632", "#3f8f7c")
    for i in range(kit.pick(8, 6, 4)):
        put(kit, spot((1.82, -0.5, top + 0.05 * i * (8 / kit.pick(8, 6, 4)) * 0.75), (0, 0, 37 * i)), kit.lathe([(0.0, 0.0), (0.11, 0.0), (0.2, 0.045), (0.205, 0.06), (0.0, 0.05)], 32, sharp=50), glaze(plates[i % 4]), tint=0.5)
    put(kit, HERE, kit.lathe([(0.0, 0.0), (0.27, 0.0), (0.3, 0.36), (0.26, 0.36), (0.25, 0.27), (0.0, 0.29)], 36, sharp=50), wood("#d9a868"), (1.6, 0.24, top), tint=0.5, grain=2)
    for z in (0.08, 0.27):
        put(kit, HERE, kit.ring(0.28 + 0.08 * z, 0.018, 36, 8), paint("#c58440", 0.35, 0.4), (1.6, 0.24, top + z), tint=0.5, density=0.7)
    # A frame above holds a curtain, menus and two lanterns.
    for x in (-1, 1):
        put(kit, HERE, kit.box((0.13, 0.13, 1.82), 0.02, 2), dark, (x * (w / 2 - 0.02), 0.62, top + 0.86), tint=0.5)
        put(kit, HERE, kit.box((0.1, 0.98, 0.1), 0.02, 2), dark, (x * (w / 2 - 0.02), 0.16, 2.9), tint=0.55)
    for y in (0.62, -0.3):
        put(kit, HERE, kit.box((w + 0.22, 0.11, 0.13), 0.022, 2), dark, (0, y, 2.92), tint=0.6)
    noren(kit, spot((0, -0.3, 2.78)), 3.0, 0.52, "#b8342b", flaps=5)
    for x in (-1, 1):
        lantern(kit, spot((x * 1.86, -0.3, 2.3)), 0.2, 0.46, "#fbe3b4", 6, 28)
        put(kit, HERE, kit.tube([(x * 1.86, -0.3, 2.74), (x * 1.86, -0.3, 2.88)], [0.012, 0.012], 6, 1), dark, density=0.5)
    # Menu boards hang from the back beam.
    for i in range(kit.pick(9, 9, 4)):
        n = kit.pick(9, 9, 4)
        x = -1.75 + 3.5 * i / (n - 1)
        put(kit, HERE, kit.box((0.26, 0.03, 0.66), 0.01, 1), wood("#e2b67c"), (x, 0.56, 2.5), tint=0.4 + 0.08 * (i % 4))
        if kit.detail != "low":
            put(kit, HERE, kit.ball((0.13, 0.02, 0.13), 16), plain(("#f58a5e", "#c93a45", "#8cc152", "#f7c545")[i % 4], 0.5), (x, 0.545, 2.66), tint=0.5)
            for j in range(3):
                put(kit, HERE, kit.box((0.03, 0.014, 0.1), 0.004, 1), plain("#34303a", 0.6), (x - 0.03 + 0.06 * (j % 2), 0.543, 2.49 - 0.1 * j), (0, 12 * (-1) ** j, 0), tint=0.4, density=0.7)
