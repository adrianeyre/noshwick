"""The Farmyard's Landmark: a big red barn with a two-slope roof, a hay loft and a weathervane."""

import math
import random

from mathutils import Matrix, Vector

from buildings import fieldstone, shingles, window
from kit import metal, paint, plain, wood
from plants import straw, wisps

HALF, DEEP = 2.42, 2.78
BASE, EAVES = 0.42, 3.0
# The roof's outline on the right: the eaves, the bend and the ridge.
BEND = (1.62, 4.75)
RIDGE = 5.62
DOOR = (1.02, 2.28)


def roof_height(x):
    x = abs(x)
    if x > BEND[0]:
        return BEND[1] + (EAVES - BEND[1]) * (x - BEND[0]) / (HALF - BEND[0])
    return RIDGE + (BEND[1] - RIDGE) * x / BEND[0]


def walls(kit, shuffle):
    """Upright boards: six long ones are repeated along the sides, and the gables' are cut to the roof."""
    red = lambda: wood("barn red" if shuffle.random() < 0.7 else shuffle.choice(["#bd3427", "#d2442f"]), painted=True)
    count = 26
    wide = 2 * DEEP / count
    masters = []
    for i in range(7):
        away = Matrix.Translation((5 * i, 0, -60))
        masters.append((kit.add(kit.box((0.09, wide - 0.016, EAVES - BASE + 0.1), 0.018, 2, bend=0.004), red(), matrix=away, grain=2, template=True), away.inverted()))
    for side in (-1, 1):
        for i in range(count):
            master, back = masters[(i * 3 + (side > 0)) % 7]
            kit.repeat(master, [Matrix.Translation((side * HALF, -DEEP + (i + 0.5) * wide, (BASE + EAVES) / 2 + 0.05)) @ back])

    columns = 24
    step = 2 * HALF / columns
    for front in (True, False):
        for i in range(columns):
            left, right = -HALF + i * step, -HALF + (i + 1) * step
            bottom = DOOR[1] if front and abs(left + right) / 2 < DOOR[0] else BASE
            top = [(right - 0.008, roof_height(right) - 0.03)]
            for bend in (BEND[0], 0, -BEND[0]):
                if left + 0.02 < bend < right - 0.02:
                    top.append((bend, roof_height(bend) - 0.03))
            top.append((left + 0.008, roof_height(left) - 0.03))
            board = kit.plate([(left + 0.008, bottom), (right - 0.008, bottom), *top], 0.09 + shuffle.uniform(-0.008, 0.008), 0.018)
            kit.add(board, red(), at=(0, -DEEP if front else DEEP, 0), grain=2)
    # Dark inside, so nothing shows through the gaps.
    core = [(HALF - 0.06, 0.1), (HALF - 0.06, EAVES), (BEND[0] - 0.04, BEND[1] - 0.09), (0, RIDGE - 0.1), (-BEND[0] + 0.04, BEND[1] - 0.09), (-HALF + 0.06, EAVES), (-HALF + 0.06, 0.1)]
    kit.add(kit.plate(core, 2 * DEEP - 0.9, 0.01, 1), plain("#3a2320", 0.95), at=(0, 0.35, 0), density=0.03)

    # The stone footing and white corners.
    for side in (-1, 1):
        kit.add(kit.box((0.3, 2 * DEEP + 0.32, BASE + 0.04), 0.05), fieldstone(), at=(side * HALF, 0, BASE / 2), grain=1)
        kit.add(kit.box((HALF - DOOR[0] - 0.05, 0.3, BASE + 0.03), 0.05), fieldstone(), at=(side * (HALF + DOOR[0] + 0.05) / 2, -DEEP, BASE / 2), grain=0)
        for y in (-DEEP, DEEP):
            kit.add(kit.box((0.22, 0.22, EAVES - BASE + 0.06), 0.03), wood("cream", painted=True), at=(side * HALF, y, (EAVES + BASE) / 2 + 0.02))
    kit.add(kit.box((2 * HALF, 0.3, BASE + 0.03), 0.05), fieldstone(), at=(0, DEEP, BASE / 2), grain=0)


def roof(kit, shuffle):
    reach = DEEP + 0.24
    grey = wood("#6f7684", painted=True, roughness=0.82)
    upper = math.hypot(BEND[0], RIDGE - BEND[1])
    lower = math.hypot(HALF - BEND[0], BEND[1] - EAVES)
    upper_slope, lower_slope = math.atan2(RIDGE - BEND[1], BEND[0]), math.atan2(BEND[1] - EAVES, HALF - BEND[0])
    cream = wood("cream", painted=True)
    for side in (-1, 1):
        flip = Matrix.Rotation(0 if side > 0 else math.pi, 4, "Z")
        parts = [
            (flip @ Matrix.Translation((0, 0, RIDGE + 0.06)) @ Matrix.Rotation(upper_slope, 4, "Y"), upper + 0.1, 6),
            (flip @ Matrix.Translation((BEND[0] + 0.05, 0, BEND[1] + 0.02)) @ Matrix.Rotation(lower_slope, 4, "Y"), lower + 0.24, 7),
        ]
        for index, (slope, long, rows) in enumerate(parts):
            kit.add(kit.box((long, 2 * reach - 0.04, 0.09), 0.02), wood("dark oak"), matrix=slope @ Matrix.Translation((long / 2, 0, -0.02)), grain=1, density=0.25)
            shingles(kit, shuffle, slope, 2 * reach, long, rows, kit.pick(21, 16, 14), grey, 50 + 40 * index + (100 if side > 0 else 0), kinds=4, thick=0.055)
            for y in (-reach - 0.03, reach + 0.03):
                kit.add(kit.box((long + 0.05, 0.08, 0.25), 0.024), cream, matrix=slope @ Matrix.Translation((long / 2, y, -0.03)), grain=0)
        cap = flip @ Matrix.Translation((0, 0, RIDGE + 0.17)) @ Matrix.Rotation(upper_slope, 4, "Y")
        kit.add(kit.box((0.3, 2 * reach + 0.1, 0.06), 0.02), cream, matrix=cap @ Matrix.Translation((0.14, 0, 0)), grain=1)
        # Hides where the two slopes' end boards meet.
        for y in (-reach - 0.05, reach + 0.05):
            kit.add(kit.rod(0.15, 0.09, 24, 0.02), cream, at=(side * (BEND[0] + 0.03), y, BEND[1] + 0.03), turn=(90, 0, 0), grain=0)
    for y in (-reach - 0.05, reach + 0.05):
        kit.add(kit.box((0.3, 0.09, 0.3), 0.024), cream, at=(0, y, RIDGE + 0.05), turn=(0, 45, 0), tint=0.5)


def crossed_door(kit, matrix, wide, tall, shuffle, hinge):
    """A boarded door with a white frame and a white cross, facing -y."""
    cream = wood("cream", painted=True)
    count = 5
    for i in range(count):
        kit.add(kit.box((wide / count - 0.01, 0.06, tall), 0.014, 2), wood(shuffle.choice(["barn red", "#bd3427"]), painted=True), matrix=matrix @ Matrix.Translation((-wide / 2 + (i + 0.5) * wide / count, 0, tall / 2)), grain=2)
    for x in (-1, 1):
        kit.add(kit.box((0.14, 0.06, tall), 0.018), cream, matrix=matrix @ Matrix.Translation((x * (wide / 2 - 0.07), -0.05, tall / 2)))
    for z in (0.07, tall / 2, tall - 0.07):
        kit.add(kit.box((wide - 0.27, 0.058, 0.14), 0.018), cream, matrix=matrix @ Matrix.Translation((0, -0.05, z)))
    inner = (wide - 0.28, tall / 2 - 0.21)
    for low in (0.14, tall / 2 + 0.07):
        for lean in (-1, 1):
            turn = Matrix.Rotation(lean * math.atan2(inner[1], inner[0]), 4, "Y")
            kit.add(kit.box((math.hypot(*inner) - 0.05, 0.05 + 0.006 * lean, 0.1), 0.014), cream, matrix=matrix @ Matrix.Translation((0, -0.046, low + inner[1] / 2)) @ turn, grain=0)
    for z in (0.4, tall - 0.4):
        kit.add(kit.box((0.42, 0.03, 0.08), 0.012), metal("charcoal", 0.45), matrix=matrix @ Matrix.Translation((hinge * (wide / 2 - 0.2), -0.09, z)))


def front(kit, shuffle):
    cream = wood("cream", painted=True)
    y = -DEEP - 0.09
    # The big doors: the left one stands ajar, with straw behind it.
    kit.add(kit.box((2 * DOOR[0], 0.05, DOOR[1] - 0.08), 0.01, 1), plain("#2b1b1a", 0.95), at=(0, -DEEP + 0.1, DOOR[1] / 2 + 0.04), density=0.15)
    for side in (-1, 1):
        kit.add(kit.box((0.17, 0.16, DOOR[1] + 0.05), 0.024), cream, at=(side * (DOOR[0] + 0.07), y + 0.02, DOOR[1] / 2 + 0.02))
    kit.add(kit.box((2 * DOOR[0] + 0.62, 0.2, 0.2), 0.03), cream, at=(0, y, DOOR[1] + 0.12), grain=0)
    crossed_door(kit, Matrix.Translation((DOOR[0] / 2 + 0.005, y + 0.04, 0.05)), DOOR[0] - 0.02, DOOR[1] - 0.07, shuffle, 1)
    ajar = Matrix.Translation((-DOOR[0] + 0.02, y + 0.04, 0.05)) @ Matrix.Rotation(math.radians(-16), 4, "Z") @ Matrix.Translation((DOOR[0] / 2 - 0.01, 0, 0))
    crossed_door(kit, ajar, DOOR[0] - 0.02, DOOR[1] - 0.07, shuffle, -1)
    handle = [(0, 0, -0.14), (0, -0.06, -0.12), (0, -0.06, 0.12), (0, 0, 0.14)]
    kit.add(kit.tube(handle, [0.024, 0.024], segments=10, along=16), metal("charcoal", 0.4), at=(0.16, y - 0.04, 1.22))

    # The hay loft: an open hatch, with bales and a beam and pulley above it.
    loft = 3.75
    kit.add(kit.box((1.16, 0.07, 1.05), 0.01, 1), plain("#2b1b1a", 0.95), at=(0, -DEEP - 0.035, loft), density=0.2)
    for i, (x, z) in enumerate(((-0.27, loft - 0.33), (0.27, loft - 0.33), (0.02, loft + 0.04))):
        kit.add(kit.box((0.52, 0.34, 0.36), 0.05, 3, bend=0.012), straw(along=(0.35, 7.0, 7.0), fine_share=0, detail=0.6, bump=0.015), at=(x, -DEEP - 0.04, z), grain=0, tint=0.3 + 0.2 * i, density=1.3)
    spots = [(Vector((shuffle.uniform(-0.5, 0.5), -DEEP - 0.2, loft + shuffle.uniform(-0.48, 0.0))), Vector((0, -1, 0))) for _ in range(kit.pick(44, 10, 5))]
    wisps(kit, shuffle, spots, 0.13, 0.009)
    for side in (-1, 1):
        kit.add(kit.box((0.13, 0.15, 1.24), 0.022), cream, at=(side * 0.63, y, loft))
        kit.add(kit.box((1.4, 0.15 if side > 0 else 0.26, 0.13), 0.022), cream, at=(0, y - (0 if side > 0 else 0.05), loft + side * 0.6), grain=0)
    beam = loft + 1.1
    kit.add(kit.box((0.16, 0.62, 0.18), 0.03), wood("dark oak"), at=(0, -DEEP - 0.22, beam + 0.12))
    kit.add(kit.lathe([(0.0, 0.03), (0.07, 0.03), (0.1, 0.045), (0.105, 0.03), (0.085, 0.0), (0.105, -0.03), (0.1, -0.045), (0.07, -0.03), (0.0, -0.03)], 24, sharp=50), metal("charcoal", 0.42), at=(0, -DEEP - 0.42, beam - 0.06), turn=(0, 90, 0))
    rope = plain("#d9b67c", 0.85, 60.0, 0.003)
    kit.add(kit.tube([(0, -DEEP - 0.52, beam - 0.06), (0, -DEEP - 0.52, beam - 0.4), (0.01, -DEEP - 0.52, beam - 0.72)], [0.02, 0.02], segments=8, along=6), rope)
    kit.add(kit.tube([(0.01, -DEEP - 0.52, beam - 0.7), (0.01, -DEEP - 0.52, beam - 0.8), (0.07, -DEEP - 0.52, beam - 0.86), (0.05, -DEEP - 0.52, beam - 0.95), (-0.03, -DEEP - 0.52, beam - 0.92)], [0.022, 0.024, 0.01], segments=10, along=18), metal("steel", 0.35))

    # A lamp on each side of the doors.
    for side in (-1, 1):
        x = side * 1.72
        kit.add(kit.tube([(x, y + 0.02, 2.55), (x, y - 0.13, 2.6), (x, y - 0.2, 2.52)], [0.02, 0.02], segments=10, along=10), metal("charcoal", 0.42))
        kit.add(kit.lathe([(0.0, 0.05), (0.04, 0.045), (0.06, 0.0), (0.16, -0.08), (0.15, -0.085), (0.0, -0.03)], 24, sharp=60), paint("duck egg", 0.35), at=(x, y - 0.2, 2.5))
        kit.add(kit.ball((0.1, 0.1, 0.11), 14), paint("#fff0c0", 0.2, edges=0), at=(x, y - 0.2, 2.41), density=1.5)
        window(kit, Matrix.Translation((x, y + 0.03, 1.45)), 0.5, 0.66, 0.085)


def sides(kit):
    for side in (-1, 1):
        for y in (-1.65, 0.0, 1.65):
            turn = Matrix.Translation((side * (HALF + 0.075), y, 1.75)) @ Matrix.Rotation(math.radians(90 * side), 4, "Z")
            window(kit, turn, 0.62, 0.72, 0.095)
    # A smaller door and a round window at the back.
    crossed_door(kit, Matrix.Translation((0, DEEP + 0.07, 0.4)) @ Matrix.Rotation(math.pi, 4, "Z"), 1.1, 1.75, random.Random(2), 1)
    kit.add(kit.box((1.42, 0.12, 0.14), 0.024), wood("cream", painted=True), at=(0, DEEP + 0.09, 2.24), grain=0)
    ring = Matrix.Translation((0, DEEP + 0.08, 3.95)) @ Matrix.Rotation(math.pi / 2, 4, "X")
    kit.add(kit.ring(0.42, 0.075, 44, 12), wood("cream", painted=True), matrix=ring, grain=0)
    kit.add(kit.rod(0.4, 0.06, 40, 0.006), plain("#33404d", 0.18, creases=0.2), matrix=ring, density=0.5)
    for turn in (0, 90):
        kit.add(kit.box((0.8, 0.06, 0.06), 0.014, 1), wood("cream", painted=True), at=(0, DEEP + 0.11, 3.95), turn=(0, turn, 0))


def cupola(kit, shuffle):
    cream = wood("cream", painted=True)
    z = RIDGE + 0.06
    kit.add(kit.box((0.78, 0.78, 0.3), 0.03), cream, at=(0, 0, z), grain=0)
    kit.add(kit.box((0.54, 0.54, 0.44), 0.01, 1), plain("#33404d", 0.4), at=(0, 0, z + 0.32), density=0.4)
    for x in (-0.29, 0.29):
        for y in (-0.29, 0.29):
            kit.add(kit.box((0.11, 0.11, 0.48), 0.018), cream, at=(x, y, z + 0.34))
    if kit.detail != "low":
        slat = kit.add(kit.box((0.48, 0.05, 0.075), 0.012, 1), wood("barn red", painted=True), at=(0, 0, 0), grain=0)
        places = [Matrix.Rotation(math.pi / 2 * k, 4, "Z") @ Matrix.Translation((0, -0.285, z + 0.2 + 0.095 * i)) @ Matrix.Rotation(math.radians(-32), 4, "X") for k in range(4) for i in range(4)]
        slat.matrix_world = places[0]
        kit.repeat(slat, places[1:])
    # Its own little roof.
    low, high, half = z + 0.56, z + 0.88, 0.5
    faces = [(0, 1, 2, 3), (4, 0, 3), (4, 3, 2), (4, 2, 1), (4, 1, 0)]
    peak = kit.mesh([(-half, -half, low), (half, -half, low), (half, half, low), (-half, half, low), (0, 0, high)], faces, smooth=False)
    kit.add(kit.soften(peak, 0.03, 3), wood("#6f7684", painted=True, roughness=0.82), grain=0)
    kit.add(kit.box((1.04, 1.04, 0.07), 0.022), cream, at=(0, 0, low), grain=0)

    # The weathervane: a cockerel on an arrow.
    brass = metal("#d9a441", 0.28)
    top = high - 0.03
    kit.add(kit.rod(0.022, 0.42, 12), brass, at=(0, 0, top + 0.18))
    kit.add(kit.ball((0.1, 0.1, 0.1), 16), brass, at=(0, 0, top + 0.06))
    kit.add(kit.rod(0.016, 0.74, 10), brass, at=(0, 0, top + 0.22), turn=(0, 90, 0))
    kit.add(kit.plate([(0.33, 0.07), (0.48, 0.0), (0.33, -0.07)], 0.03, 0.01), brass, at=(0, 0, top + 0.22))
    kit.add(kit.plate([(-0.3, 0.0), (-0.38, 0.08), (-0.48, 0.08), (-0.42, 0.0), (-0.48, -0.08), (-0.38, -0.08)], 0.03, 0.01), brass, at=(0, 0, top + 0.22))
    bird = [(0.03, 0.0), (0.1, 0.05), (0.13, 0.13), (0.12, 0.2), (0.17, 0.22), (0.12, 0.25), (0.1, 0.3), (0.04, 0.29), (0.02, 0.22), (-0.03, 0.16), (-0.08, 0.17), (-0.13, 0.26), (-0.21, 0.25), (-0.23, 0.17), (-0.18, 0.08), (-0.08, 0.02)]
    kit.add(kit.plate(bird, 0.045, 0.014), brass, at=(0.02, 0, top + 0.37), scale=(1, 1, 0.8))


def build(kit):
    shuffle = random.Random(21)
    walls(kit, shuffle)
    roof(kit, shuffle)
    front(kit, shuffle)
    sides(kit)
    cupola(kit, shuffle)
