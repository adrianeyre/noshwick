"""An eight-sided summer house with a pink and cream roof, white railings and a bench inside."""

import math
import random

from mathutils import Matrix, Vector

from bedroom import cushion
from garden import flowers, thatch
from kit import metal, paint, plain, wood
from shop import put, spot, stock

FLOOR, POSTS, EAVES, PEAK = 0.4, 2.2, 3.05, 5.0


def side(i, lean=0.0):
    """The middle of one of the eight sides. The first faces the front."""
    return Matrix.Rotation(math.radians(45 * i), 4, "Z") @ Matrix.Rotation(lean, 4, "X")


def octagon(kit, profile):
    """A shape turned round z with eight flat sides, one of which faces the front."""
    vertices, faces = [], []
    for r, z in profile:
        vertices += [(r * math.cos(math.radians(22.5 + 45 * k)), r * math.sin(math.radians(22.5 + 45 * k)), z) for k in range(8)]
    for row in range(len(profile) - 1):
        faces += [(row * 8 + k, row * 8 + (k + 1) % 8, row * 8 + 8 + (k + 1) % 8, row * 8 + 8 + k) for k in range(8)]
    return kit.soften(kit.clean(kit.mesh(vertices, faces, smooth=False)), 0.02, 2, 20)


def build(kit):
    kit.double_sided = True
    shuffle = random.Random(8)
    white, oak = wood("cream", painted=True), wood("oak")
    looks = [wood("blossom", painted=True), wood("#fbeed4", painted=True)]
    # The floor and two steps.
    kit.add(octagon(kit, [(0.0, 0.0), (2.45, 0.0), (2.45, FLOOR - 0.09), (0.0, FLOOR - 0.09)]), wood("duck egg", painted=True), tint=0.5, density=0.6)
    kit.add(octagon(kit, [(0.0, FLOOR - 0.09), (2.55, FLOOR - 0.09), (2.55, FLOOR), (0.0, FLOOR)]), oak, tint=0.5, density=0.7)
    for i, (y, z) in enumerate(((-2.46, 0.2), (-2.66, 0.07))):
        kit.add(kit.box((1.5, 0.36, 0.13), 0.025), oak, at=(0, y, z))
    if kit.detail != "low":
        for i in range(-7, 8):
            x = i * 0.29
            reach = min(2.3, 3.2 - abs(x))
            kit.add(kit.box((0.02, reach * 2, 0.008), 0.002, 1), plain("#7a5634", 0.9), at=(x + 0.145, 0, FLOOR), density=0.2)
    # Posts at the corners.
    def post(base):
        put(kit, base, kit.box((0.17, 0.17, EAVES - FLOOR), 0.028, 3), white, (0, -POSTS / math.cos(math.radians(22.5)), (EAVES + FLOOR) / 2), tint=0.6)
        put(kit, base, kit.box((0.25, 0.25, 0.14), 0.03), white, (0, -POSTS / math.cos(math.radians(22.5)), FLOOR + 0.07), tint=0.6)
        put(kit, base, kit.box((0.25, 0.25, 0.1), 0.03), white, (0, -POSTS / math.cos(math.radians(22.5)), EAVES - 0.28), tint=0.6)

    stock(kit, post, [Matrix.Rotation(math.radians(22.5 + 45 * i), 4, "Z") for i in range(8)])
    wide = 2 * POSTS * math.tan(math.radians(22.5))

    def rail(base):
        for z, high in ((FLOOR + 0.86, 0.09), (FLOOR + 0.16, 0.07)):
            put(kit, base, kit.box((wide - 0.14, 0.09, high), 0.018), white, (0, -POSTS, z))
        for k in range(kit.pick(7, 7, 5)):
            put(kit, base, kit.box((0.055, 0.045, 0.66), 0.012, 1), white, (-0.63 + kit.pick(0.21, 0.21, 0.315) * k, -POSTS, FLOOR + 0.5))

    stock(kit, rail, [side(i) for i in range(1, 8)])

    def beam(base):
        """A beam with a curved brace at each end."""
        put(kit, base, kit.box((wide + 0.06, 0.13, 0.2), 0.024), white, (0, -POSTS, EAVES - 0.1))
        for x in (-1, 1):
            put(kit, base, kit.tube([(x * (wide / 2 - 0.07), -POSTS, EAVES - 0.72), (x * (wide / 2 - 0.16), -POSTS, EAVES - 0.42), (x * (wide / 2 - 0.52), -POSTS, EAVES - 0.18)], [0.042, 0.042], 10, 8), white)

    stock(kit, beam, [side(i) for i in range(8)])
    # The roof: rows of overlapping boards on eight slopes, in two colours.
    rows, reach = kit.pick(9, 8, 5), 2.86
    flat = reach * math.cos(math.radians(22.5))
    rise = PEAK - (EAVES - 0.1)
    pitch = math.atan2(rise, flat)
    for tone in range(2):

        def slope(base, tone=tone):
            for row in range(rows):
                a, b = row / rows, (row + 1.18) / rows
                b = min(b, 1.0)
                half = lambda share: flat * (1 - share) * math.tan(math.radians(22.5))
                lift = lambda share, up: (EAVES - 0.1) + rise * share + up
                quad = []
                for up in (0.075, 0.0):
                    low, high = (up, up * 0.35)
                    quad += [(-half(a), -flat * (1 - a) , lift(a, low)), (half(a), -flat * (1 - a), lift(a, low)), (half(b) + 0.001, -flat * (1 - b), lift(b, high)), (-half(b) - 0.001, -flat * (1 - b), lift(b, high))]
                data = kit.mesh(quad, [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], smooth=False)
                kit.add(kit.soften(data, 0.014, 2), looks[tone], matrix=base, tint=0.35 + 0.05 * ((row * 3) % 7), grain=0, density=0.8)

        stock(kit, slope, [side(i) for i in range(tone, 8, 2)])
    ridge = math.hypot(reach, rise)

    def hip(base):
        """The strip that covers where two slopes meet."""
        put(kit, base, kit.box((0.13, ridge + 0.02, 0.09), 0.03, 3), white, (0, -reach / 2, (EAVES + PEAK) / 2 + 0.0), (math.degrees(math.atan2(rise, reach)), 0, 0))

    stock(kit, hip, [Matrix.Rotation(math.radians(22.5 + 45 * i), 4, "Z") for i in range(8)])
    kit.add(octagon(kit, [(2.6, EAVES - 0.02), (0.3, PEAK - 0.35), (0.3, PEAK - 0.45), (2.55, EAVES - 0.13)]), plain("#d9c19c", 0.9), density=0.3, tint=0.4)

    def scallops(base):
        count = kit.pick(7, 7, 4)
        each = 2 * flat * math.tan(math.radians(22.5)) / count
        for i in range(count):
            steps = kit.pick(8, 5, 2)
            outline = [(-each / 2, 0.08), (each / 2, 0.08)] + [(each / 2 * math.cos(math.pi * k / steps), -0.03 - 0.12 * math.sin(math.pi * k / steps)) for k in range(steps + 1)]
            put(kit, base, kit.plate(outline, 0.045, 0.01, 1), white, (-count * each / 2 + each * (i + 0.5), -flat + 0.03, EAVES - 0.13), tint=0.6)

    stock(kit, scallops, [side(i) for i in range(8)])
    # A ball, a spike and a flag on top.
    kit.add(kit.lathe([(0.0, 0.0), (0.24, 0.0), (0.2, 0.08), (0.09, 0.13), (0.08, 0.2), (0.0, 0.2)], 28, sharp=50), white, at=(0, 0, PEAK - 0.06), tint=0.6)
    kit.add(kit.ball((0.24, 0.24, 0.24), 24), metal("#dba63f", 0.3, 0.7), at=(0, 0, PEAK + 0.22), tint=0.6)
    kit.add(kit.rod(0.022, 0.5, 10, 0.005), metal("#dba63f", 0.3, 0.7), at=(0, 0, PEAK + 0.52))
    kit.add(kit.plate([(0.0, 0.0), (0.42, 0.11), (0.0, 0.24)], 0.03, 0.008, 1), paint("barn red", 0.5), at=(0.015, 0, PEAK + 0.5), tint=0.6)
    # A bench round the back, with cushions.
    for i in (3, 4, 5):
        put(kit, side(i), kit.box((1.55, 0.5, 0.07), 0.02), oak, (0, -1.8, FLOOR + 0.48))
        put(kit, side(i), kit.box((1.4, 0.07, 0.42), 0.02), white, (0, -1.6, FLOOR + 0.24))
        put(kit, side(i), cushion(kit, (1.4, 0.48, 0.16), 16, 0.02, 0.25), plain("duck egg", 0.85), (0, -1.8, FLOOR + 0.58), tint=0.6)
    # Flower boxes hang on the two front railings.
    for i in (1, 7):
        base = side(i)
        put(kit, base, kit.box((1.3, 0.24, 0.24), 0.03), oak, (0, -POSTS - 0.17, FLOOR + 0.72))
        spots = []
        for k in range(kit.pick(22, 18, 12)):
            share = (k + 0.5) / kit.pick(22, 18, 12)
            spots.append((base @ Vector((-0.6 + 1.2 * share, -POSTS - 0.17 - 0.07 * math.sin(k * 2.1), FLOOR + 0.98 + 0.05 * math.cos(k * 3.7))), base.to_3x3() @ Vector((shuffle.uniform(-0.3, 0.3), -0.7, 1))))
        greens = []
        for k in range(kit.pick(60, 36, 18)):
            u = shuffle.uniform(-1, 1)
            greens.append((base @ Vector((u * 0.62, -POSTS - 0.17 + shuffle.uniform(-0.1, 0.1), FLOOR + 0.87)), base.to_3x3() @ Vector((u * 0.4, -0.6, 0.8)), shuffle.random()))
        thatch(kit, shuffle, greens, kit.pick(0.17, 0.2, 0.25), lift=0.7)
        flowers(kit, shuffle, spots[::2], ("#ffe28a", "barn red"), 5, 0.085)
        flowers(kit, shuffle, spots[1::2], ("#ffd66b", "#fff6ea"), 6, 0.085)
