"""The Garden's Landmark: a big blue shed with a red roof, a yellow door, tools on its walls and a bird on its ridge."""

import math
import random

from mathutils import Matrix, Vector

from buildings import shingles
from city import glass
from city_buildings import facing, resize
from garden import brass, clay_pot, flowers, pebble, stones, thatch
from kit import metal, paint, plain, wood
from shop import put, spot

HALF, DEEP = 2.86, 2.2
BASE, EAVES, RIDGE = 0.36, 3.72, 6.16
PITCH = math.atan2(RIDGE - EAVES, HALF)


def roof_height(x):
    return RIDGE - (RIDGE - EAVES) * abs(x) / HALF


def walls(kit, shuffle):
    """Boards that overlap downwards. The gables' are cut to the roof."""
    colours = ["#5f9fae", "#6aabb8", "#5896a6"]
    look = lambda: wood(shuffle.choice(colours), painted=True)
    rows = 13
    high = (EAVES - BASE) / rows
    masters = []
    for i in range(6):
        away = Matrix.Translation((8 * i, 40, -60))
        masters.append((kit.add(kit.box((2 * DEEP, 0.075, high + 0.05), 0.018, 2, bend=0.005), look(), matrix=away, tint=0.2 + 0.12 * i, grain=0, template=True), away.inverted()))
    lap = Matrix.Rotation(math.radians(-5), 4, "X")
    for row in range(rows):
        for turn in (90, 270):
            master, back = masters[(row * 5 + turn // 90) % 6]
            kit.repeat(master, [facing(turn, 0, BASE + (row + 0.5) * high, HALF - 0.02) @ lap @ back])
    # The ends have boards of every length.
    gable = round((RIDGE - BASE) / high)
    for turn in (0, 180):
        for row in range(gable):
            low, top = BASE + row * high, BASE + (row + 1) * high + 0.03
            half = lambda z: HALF if z <= EAVES else max(0.02, HALF * (RIDGE - z) / (RIDGE - EAVES))
            if half(low) < 0.12:
                continue
            outline = [(-half(low), 0.0), (half(low), 0.0), (half(top), top - low), (-half(top), top - low)]
            board = kit.plate(outline, 0.07, 0.016, 2)
            kit.add(board, look(), matrix=facing(turn, 0, low, DEEP - 0.01) @ lap, tint=shuffle.random(), grain=0)
    core = [(HALF - 0.05, 0.1), (HALF - 0.05, EAVES - 0.05), (0, RIDGE - 0.12), (-HALF + 0.05, EAVES - 0.05), (-HALF + 0.05, 0.1)]
    kit.add(kit.plate(core, 2 * DEEP - 0.06, 0.01, 1), plain("#35525c", 0.95), density=0.03)
    cream = wood("cream", painted=True)
    for x in (-1, 1):
        for y in (-1, 1):
            kit.add(kit.box((0.24, 0.24, EAVES - 0.2), 0.035, 3), cream, at=(x * (HALF + 0.0), y * (DEEP + 0.0), (EAVES + 0.2) / 2 - 0.02), tint=0.6)
    # It stands on sleepers and stones.
    kit.add(kit.box((2 * HALF + 0.24, 2 * DEEP + 0.24, 0.2), 0.04, 3), wood("dark oak"), at=(0, 0, 0.27), tint=0.5, density=0.8)
    places = []
    for turn, wide, out in ((0, HALF, DEEP), (180, HALF, DEEP), (90, DEEP, HALF), (270, DEEP, HALF)):
        count = round(wide * 2 / 0.62)
        for i in range(count):
            at = facing(turn, -wide + (i + 0.5) * 2 * wide / count, 0.09, out + 0.02).translation
            places.append((at, (0.6 * shuffle.uniform(0.9, 1.08), 0.3, 0.25), turn))
    stones(kit, places, 3)


def roof(kit, shuffle):
    red = wood("#b8513c", painted=True, roughness=0.75)
    long = math.hypot(HALF, RIDGE - EAVES) + 0.42
    slopes = [Matrix.Translation((0, 0, RIDGE + 0.06)) @ turn @ Matrix.Rotation(PITCH, 4, "Y") for turn in (Matrix.Identity(4), Matrix.Rotation(math.pi, 4, "Z"))]
    wide = 2 * DEEP + 0.62
    for index, slope in enumerate(slopes):
        kit.add(kit.box((long, wide - 0.06, 0.1), 0.02, 1), wood("dark oak"), matrix=slope @ Matrix.Translation((long / 2, 0, 0)), density=0.3)
        shingles(kit, shuffle, slope @ Matrix.Translation((0, 0, 0.045)), wide, long - 0.03, 10, kit.pick(11, 11, 8), red, 200 + 60 * index, thick=0.075)
        for y in (-1, 1):
            # A cream board along each sloping edge, with a rounded foot.
            base = slope @ Matrix.Translation((long / 2, y * (wide / 2 + 0.01), -0.02))
            kit.add(kit.box((long + 0.02, 0.09, 0.27), 0.03, 3), wood("cream", painted=True), matrix=base, tint=0.6)
    cap = wood("#9c4333", painted=True)
    for i in range(8):
        kit.add(kit.box((0.36, wide / 8 + 0.05, 0.1), 0.045, 3), cap, at=(0, -wide / 2 + wide / 8 * (i + 0.5), RIDGE + 0.17), turn=(3, 0, 0), tint=0.3 + 0.08 * (i % 4))


def window(kit, base, wide, high):
    """A window with four panes, a deep frame and a sill. It faces -y."""
    cream = wood("cream", painted=True)
    put(kit, base, kit.box((wide, 0.05, high), 0.006, 1), glass("#4a7f95", "#b5dfe4"), (0, -0.05, 0), tint=0.6, density=0.8)
    for x in (-1, 1):
        put(kit, base, kit.box((0.13, 0.16, high + 0.26), 0.026), cream, (x * (wide / 2 + 0.05), -0.07, 0))
    for z in (-1, 1):
        put(kit, base, kit.box((wide + 0.02, 0.15, 0.13), 0.026), cream, (0, -0.07, z * (high / 2 + 0.05)))
    put(kit, base, kit.box((0.06, 0.09, high), 0.014, 2), cream, (0, -0.06, 0))
    put(kit, base, kit.box((wide, 0.088, 0.06), 0.014, 2), cream, (0, -0.06, 0))
    put(kit, base, kit.box((wide + 0.42, 0.26, 0.09), 0.026), cream, (0, -0.11, -high / 2 - 0.14))


def door(kit):
    """A yellow door of upright boards, with a heart cut out of it."""
    front = facing(0, -0.75, 0, DEEP + 0.06)
    yellow, brace, cream, iron = wood("sunshine", painted=True), wood("#d98f1f", painted=True), wood("cream", painted=True), metal("#4a4648", 0.45, 0.4)
    wide, high = 1.8, 3.0
    put(kit, front, kit.box((wide, 0.08, high), 0.01, 1), plain("#5a3a1c", 0.9), (0, 0.02, 0.42 + high / 2), density=0.2)
    for i in range(6):
        put(kit, front, kit.box((wide / 6 - 0.014, 0.1, high), 0.024, 3), yellow, (-wide / 2 + wide / 6 * (i + 0.5), -0.03, 0.42 + high / 2), tint=0.3 + 0.1 * ((i * 3) % 5), grain=2)
    for z in (0.95, 2.9):
        put(kit, front, kit.box((wide - 0.1, 0.07, 0.24), 0.022), brace, (0, -0.1, z), tint=0.6)
    put(kit, front, kit.box((2.18, 0.065, 0.22), 0.022), brace, (0, -0.095, 1.925), (0, -51, 0), tint=0.5)
    for x in (-1, 1):
        put(kit, front, kit.box((0.2, 0.18, high + 0.2), 0.034), cream, (x * (wide / 2 + 0.09), -0.03, 0.4 + (high + 0.1) / 2))
    put(kit, front, kit.box((wide + 0.62, 0.22, 0.24), 0.04), cream, (0, -0.05, 0.42 + high + 0.13))
    count = kit.pick(26, 16, 9)
    heart = []
    for i in range(count):
        t = 2 * math.pi * i / count
        heart.append((0.0175 * 16 * math.sin(t) ** 3 * 0.8, 0.0175 * 0.8 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))))
    put(kit, front, kit.plate(heart, 0.05, 0.004, 1), plain("#4a2f22", 0.9), (0, -0.068, 2.45))
    for z in (0.95, 2.9):
        put(kit, front, kit.box((0.62, 0.035, 0.1), 0.012, 2), iron, (-0.56, -0.15, z))
    put(kit, front, kit.tube([(0.7, -0.09, 1.62), (0.7, -0.22, 1.66), (0.7, -0.22, 1.94), (0.7, -0.09, 1.98)], [0.036, 0.036], 12, 12), iron)
    # A stone step.
    kit.add(kit.box((2.1, 0.34, 0.24), 0.05), pebble("#cbbfa9", "#a5998a"), at=(-0.75, -DEEP - 0.22, 0.12))


def tools(kit):
    """A spade, a rake and a watering can hang on the left; a bicycle wheel of hose on the right."""
    steel, oak, red = metal("#c4ccd2", 0.34, 0.5), wood("oak"), paint("barn red", 0.3, edges=0.5)
    left = lambda x, z: facing(270, x, z, HALF + 0.08)
    put(kit, left(0, 3.05), kit.box((3.3, 0.09, 0.14), 0.024), wood("dark oak"))
    # The spade.
    put(kit, left(-1.2, 0), kit.rod(0.045, 1.55, 14, 0.01), oak, (0, -0.1, 2.15))
    put(kit, left(-1.2, 0), kit.plate([(-0.24, 0.5), (0.24, 0.5), (0.25, 0.0), (0.15, -0.16), (0.0, -0.22), (-0.15, -0.16), (-0.25, 0.0)], 0.05, 0.016, 2), steel, (0, -0.1, 0.92))
    put(kit, left(-1.2, 0), kit.ring(0.1, 0.034, 24, 10), red, (0, -0.1, 3.0), (90, 0, 0))
    # The rake.
    put(kit, left(-0.4, 0), kit.rod(0.04, 2.0, 14, 0.01), oak, (0, -0.1, 2.0))
    put(kit, left(-0.4, 0), kit.box((0.64, 0.07, 0.08), 0.02), red, (0, -0.1, 1.0))
    for k in range(7):
        put(kit, left(-0.4, 0), kit.rod(0.02, 0.2, 8, 0.006), steel, (-0.27 + 0.09 * k, -0.1, 0.88))
    # The watering can.
    can = left(0.85, 1.55)
    green = paint("leaf", 0.3, edges=0.5)
    put(kit, can, kit.lathe([(0.0, 0.0), (0.25, 0.0), (0.265, 0.03), (0.24, 0.52), (0.25, 0.56), (0.2, 0.56), (0.0, 0.5)], 32, sharp=45), green, (0, -0.27, 0.12), tint=0.6)
    put(kit, can, kit.tube([(0.21, -0.27, 0.28), (0.5, -0.27, 0.5), (0.66, -0.27, 0.86)], [0.07, 0.05, 0.045], 14, 8), green, tint=0.6)
    put(kit, can, kit.lathe([(0.04, -0.06), (0.13, 0.03), (0.13, 0.05), (0.0, 0.07)], 20, sharp=45), brass(), (0.68, -0.27, 0.9), (0, 35, 0))
    put(kit, can, kit.tube([(-0.22, -0.27, 0.28), (-0.52, -0.27, 0.46), (-0.38, -0.27, 0.76), (0.0, -0.27, 0.86), (0.22, -0.27, 0.66)], [0.035, 0.035], 12, 16), green, tint=0.6)
    put(kit, can, kit.box((0.86, 0.52, 0.08), 0.022), wood("dark oak"), (0, -0.27, 0.07))
    for x in (-0.3, 0.3):
        put(kit, can, kit.box((0.07, 0.42, 0.07), 0.016, 2), wood("dark oak"), (x, -0.19, -0.11), (-40, 0, 0))
    # The hose on its reel.
    reel = facing(90, 1.05, 1.75, HALF + 0.06)
    for ring, r in enumerate((0.5, 0.42, 0.34)):
        for layer in range(2):
            put(kit, reel, kit.ring(r, 0.05, 40, 10), paint("leaf" if (ring + layer) % 2 else "#6aa838", 0.45, edges=0), (0, -0.09 - 0.09 * layer, 0), (90, 0, 0), tint=0.6)
    put(kit, reel, kit.rod(0.28, 0.3, 28, 0.03), red, (0, -0.12, 0), (90, 0, 0))
    put(kit, reel, kit.tube([(0.5, -0.21, -0.05), (0.52, -0.21, -0.6), (0.3, -0.21, -0.95), (0.1, -0.21, -0.75)], [0.05, 0.05], 10, 12), paint("leaf", 0.45, edges=0))


def blossoms(kit, shuffle, base, wide):
    """A box of flowers under a window. base is the middle of its back."""
    put(kit, base, kit.box((wide, 0.36, 0.3), 0.04), wood("oak"), (0, -0.2, 0))
    turn = base.to_3x3()
    greens = [(base @ Vector((shuffle.uniform(-0.5, 0.5) * wide * 0.96, -0.2 + shuffle.uniform(-0.17, 0.12), 0.2)), turn @ Vector((shuffle.uniform(-0.4, 0.4), -0.6, 0.8)), shuffle.random()) for _ in range(kit.pick(130, 80, 36))]
    thatch(kit, shuffle, greens, kit.pick(0.22, 0.27, 0.34), lift=0.8)
    count = kit.pick(34, 30, 18)
    heads = [(base @ Vector((((i + 0.5) / count - 0.5) * wide * 0.96, -0.24 - 0.13 * math.sin(i * 2.3), 0.33 + 0.08 * math.cos(i * 3.9))), turn @ Vector((shuffle.uniform(-0.3, 0.3), -0.8, 1))) for i in range(count)]
    for k, look in enumerate((("#ffe28a", "barn red"), ("#ffd66b", "#fff6ea"), ("#fff3d8", "blossom"))):
        flowers(kit, shuffle, heads[k::3], look, 6, 0.125)


def bird(kit, base):
    """A golden bird that turns in the wind."""
    gold = metal("#e3ae42", 0.32, 0.6)
    put(kit, base, kit.rod(0.035, 0.42, 12, 0.008), gold, (0, 0, 0.18))
    body = [((0, -0.02, 0.5), (0.13, 0.44, 0.26)), ((0, -0.2, 0.62), (0.13, 0.2, 0.2)), ((0, 0.2, 0.52), (0.1, 0.3, 0.16))]
    put(kit, base, kit.blob(body, 0.018, 6, kit.pick(900, 320, 110)), gold, tint=0.6)
    put(kit, base, kit.lathe([(0.045, 0.0), (0.0, 0.14)], 12), paint("pumpkin", 0.4, edges=0), (0, -0.28, 0.62), (90, 0, 0))
    put(kit, base, kit.plate([(0.0, -0.05), (0.3, 0.16), (0.24, 0.24), (0.02, 0.09)], 0.05, 0.016, 2), gold, (0, 0.28, 0.5), (0, 0, 90), tint=0.6)


def build(kit):
    kit.double_sided = True
    shuffle = random.Random(14)
    walls(kit, shuffle)
    roof(kit, shuffle)
    door(kit)
    front = facing(0, 1.55, 2.35, DEEP + 0.05)
    window(kit, front, 1.25, 1.35)
    blossoms(kit, shuffle, facing(0, 1.55, 1.24, DEEP + 0.06), 1.6)
    right = facing(90, -0.85, 2.35, HALF + 0.05)
    window(kit, right, 1.3, 1.3)
    window(kit, facing(180, 0, 2.35, DEEP + 0.05), 1.7, 1.35)
    blossoms(kit, shuffle, facing(180, 0, 1.24, DEEP + 0.06), 2.0)
    # A round window and a bird box under the ridge.
    top = facing(0, 0, 4.62, DEEP + 0.05)
    put(kit, top, kit.rod(0.42, 0.06, 36, 0.01), glass("#4a7f95", "#b5dfe4"), (0, -0.03, 0), (90, 0, 0), tint=0.6)
    put(kit, top, kit.ring(0.44, 0.075, 40, 12), wood("cream", painted=True), (0, -0.05, 0), (90, 0, 0), tint=0.6)
    for turn in (0, 90):
        put(kit, top, kit.box((0.84, 0.06, 0.055), 0.012, 2), wood("cream", painted=True), (0, -0.07, 0), (0, turn, 0))
    tools(kit)
    # Pots by the door.
    for x, y, r in ((0.62, -2.36, 0.24), (2.7, -2.38, 0.2)):
        base = spot((x, y + 0.03, 0))
        clay_pot(kit, base, r, r * 1.6, segments=32)
        places = []
        for way in kit.on_surface(kit.pick(110, 60, 28), seed=6):
            if way.z > -0.3:
                places.append((base @ (Vector((0, 0, r * 2.05)) + way * r * 0.95), way, 0.4 + 0.4 * way.z))
        thatch(kit, shuffle, places, r * kit.pick(0.75, 0.9, 1.1), lift=0.6)
        flowers(kit, shuffle, [(point + way * 0.05, way + Vector((0, 0, 0.4))) for point, way, light in places[::4] if way.z > 0.05], ("#fff3d8", "blossom") if x < 1 else ("#ffd66b", "sunshine"), 6, 0.085)
    bird(kit, spot((0, -1.4, RIDGE + 0.18), (0, 0, -35)))
    # Small enough to go down a hole of the sixth Tier without catching on its edge.
    resize(kit, 0.94)
