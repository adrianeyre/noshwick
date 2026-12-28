"""A wooden noodle cart with a tiled roof, a split curtain, two pots and a lantern."""

import math

from city import place
from kit import metal, paint, plain, wood
from kitchen import chrome, pot
from mathutils import Matrix
from shop import HERE, put, spot, stock
from sushi import glaze, lantern, noren


def wheel(kit, base):
    """A spoked cart wheel that faces +x."""
    oak, iron = wood("oak"), metal("#6d6670", 0.45, 0.6)
    way = base @ Matrix.Rotation(math.pi / 2, 4, "Y")
    put(kit, way, kit.lathe([(0.47, -0.055), (0.58, -0.055), (0.58, 0.055), (0.47, 0.055), (0.47, -0.055)], 48, sharp=50, radius=0.012), oak, tint=0.5)
    put(kit, way, kit.lathe([(0.575, -0.06), (0.61, -0.06), (0.61, 0.06), (0.575, 0.06)], 48, sharp=50), iron, tint=0.5)
    put(kit, way, kit.rod(0.12, 0.2, 22, 0.025), oak, tint=0.6)
    put(kit, way, kit.rod(0.055, 0.24, 16, 0.02), iron, tint=0.6)
    for i in range(kit.pick(10, 10, 6)):
        put(kit, way @ spot(turn=(0, 0, 36 * i if kit.detail != "low" else 60 * i)), kit.tube([(0.1, 0, 0), (0.49, 0, 0)], [0.036, 0.028], 10, 1), oak, tint=0.4 + 0.05 * (i % 4))


def noodles(kit, base):
    """A bowl of noodles with an egg and spring onion."""
    put(kit, base, kit.lathe([(0.0, 0.0), (0.09, 0.0), (0.1, 0.03), (0.17, 0.1), (0.2, 0.19), (0.19, 0.195), (0.17, 0.15), (0.0, 0.14)], 36, sharp=60), glaze("#cf3a2e"), tint=0.5)
    put(kit, base, kit.lathe([(0.0, 0.165), (0.182, 0.16)], 28), plain("#e2a75a", 0.2), tint=0.5)
    if kit.detail != "low":
        for i in range(kit.pick(6, 4, 0)):
            r = 0.035 + 0.02 * i
            put(kit, base, kit.ring(r, 0.012, 22, 6), plain("#f6dc95", 0.4), (0.012 * math.cos(i * 2), 0.012 * math.sin(i * 2), 0.172), (4 * math.sin(i), 4 * math.cos(i), 0), tint=0.5, density=0.7)
    put(kit, base, kit.ball((0.13, 0.1, 0.05), 16), plain("#fffaf0", 0.35), (0.07, -0.04, 0.18), tint=0.7)
    put(kit, base, kit.ball((0.07, 0.06, 0.05), 14), plain("#f7a92e", 0.35), (0.07, -0.04, 0.19), tint=0.6)


def build(kit):
    oak, dark, red = wood("oak"), wood("dark oak"), wood("barn red", painted=True)
    w, d = 2.5, 1.35
    # The body stands on two wheels at the right and two legs at the left.
    put(kit, HERE, kit.box((w, d, 0.1), 0.02, 2), dark, (0, 0, 0.42), tint=0.45)
    put(kit, HERE, kit.box((w - 0.06, d - 0.06, 0.78), 0.02, 2), oak, (0, 0, 0.84), tint=0.5)
    count = kit.pick(8, 8, 5)
    for i in range(count):
        for y in (-1, 1):
            put(kit, HERE, kit.box((w / count - 0.03, 0.035, 0.6), 0.012, 1), red if i % 2 else oak, (-w / 2 + w * (i + 0.5) / count, y * (d / 2 - 0.02), 0.82), tint=0.45 + 0.1 * (i % 3))
    put(kit, HERE, kit.box((w + 0.16, d + 0.2, 0.09), 0.025, 3), dark, (0, 0, 1.25), tint=0.55)
    put(kit, HERE, kit.box((w + 0.1, 0.42, 0.06), 0.018, 2), oak, (0, -d / 2 - 0.24, 1.2), tint=0.6)
    for x in (-1.0, 0, 1.0):
        put(kit, HERE, kit.tube([(x, -d / 2 + 0.02, 0.92), (x, -d / 2 - 0.36, 1.18)], [0.03, 0.03], 10, 1), dark, tint=0.5)
    for y in (-1, 1):
        wheel(kit, spot((0.62, y * (d / 2 + 0.12), 0.61), (0, 0, 90)))
        put(kit, HERE, kit.box((0.12, 0.12, 0.44), 0.02, 2), dark, (-1.08, y * 0.52, 0.22), tint=0.5)
        # Shafts to pull it by.
        put(kit, HERE, kit.tube([(-1.1, y * 0.52, 0.55), (-1.42, y * 0.5, 0.6), (-1.62, y * 0.46, 0.72)], [0.045, 0.04], 12, 8), oak, tint=0.5)
    put(kit, HERE, kit.tube([(-1.6, -0.5, 0.71), (-1.6, 0.5, 0.71)], [0.036, 0.036], 12, 1), oak, tint=0.6)
    # Posts and a roof with two slopes.
    for x in (-1, 1):
        for y in (-1, 1):
            put(kit, HERE, kit.box((0.09, 0.09, 1.34), 0.018, 2), dark, (x * (w / 2 - 0.05), y * (d / 2 - 0.05), 1.93), tint=0.5)
    for y in (-1, 1):
        put(kit, HERE, kit.box((w, 0.08, 0.1), 0.016, 2), dark, (0, y * (d / 2 - 0.05), 2.56), tint=0.6)
    rise, reach = 0.6, d / 2 + 0.42
    slope = math.degrees(math.atan2(rise, reach))
    long = math.hypot(rise, reach)
    rows = 5
    for turn in (0, 180):
        side = place(turn=turn) @ spot((0, -reach, 2.62), (slope, 0, 0))
        planks_ = kit.pick(rows, rows, 3)
        for i in range(planks_):
            put(kit, side, kit.box((w + 0.72, long / planks_ * 1.18, 0.05), 0.014, 2), red, (0, (i + 0.5) * long / planks_, 0.02 + 0.008 * i), (-3, 0, 0), tint=0.4 + 0.07 * (i % 3), grain=0)
    put(kit, HERE, kit.box((w + 0.8, 0.2, 0.13), 0.04, 3), dark, (0, 0, 2.62 + rise + 0.04), tint=0.55)
    for x in (-1, 1):
        gable = [(-reach + 0.32, 0.0), (0.0, rise - 0.12), (reach - 0.32, 0.0)]
        put(kit, spot((x * (w / 2 - 0.02), 0, 2.61), (0, 0, 90)), kit.plate(gable, 0.05, 0.012, 1), oak, tint=0.55)
    noren(kit, spot((0, -d / 2 - 0.02, 2.44)), 2.1, 0.44, "#2f5f93", flaps=4)
    lantern(kit, spot((-1.22, -d / 2 - 0.2, 1.72)), 0.2, 0.46, ribs=6, segments=30)
    put(kit, HERE, kit.tube([(-1.22, -d / 2 - 0.2, 2.16), (-1.22, -d / 2 - 0.2, 2.62)], [0.012, 0.012], 6, 1), dark, density=0.5)
    # On the counter: two pots, bowls, and a ladle.
    top = 1.295
    pot(kit, (0.66, 0.16, top), 0.27, 0.36, "#3f7fb8")
    put(kit, spot((-0.02, 0.18, top)), kit.lathe([(0.0, 0.0), (0.24, 0.0), (0.26, 0.03), (0.26, 0.4), (0.275, 0.42), (0.25, 0.43), (0.24, 0.36), (0.0, 0.35)], 36, sharp=50), chrome(0.25), tint=0.5)
    put(kit, spot((-0.02, 0.18, top)), kit.lathe([(0.0, 0.37), (0.24, 0.37)], 24), plain("#e2a75a", 0.2), tint=0.5)
    put(kit, HERE, kit.tube([(0.02, 0.14, top + 0.36), (-0.16, 0.1, top + 0.72)], [0.018, 0.022], 8, 1), chrome(0.3), tint=0.6)
    stock(kit, lambda b: noodles(kit, b), [spot((-0.68, -0.5, top), (0, 0, 20)), spot((0.12, -0.46, top), (0, 0, 130)), spot((0.86, -0.5, top), (0, 0, 250))])

    def empty(b):
        put(kit, b, kit.lathe([(0.0, 0.0), (0.08, 0.0), (0.16, 0.08), (0.19, 0.17), (0.175, 0.17), (0.0, 0.1)], 32, sharp=60), glaze("cream"), tint=0.6)

    stock(kit, empty, [spot((-0.86, 0.22, top + 0.07 * i), (0, 0, 40 * i)) for i in range(4)])
