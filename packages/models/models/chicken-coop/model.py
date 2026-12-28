"""A painted chicken coop on legs, with a shingle roof, a ramp and a nesting box."""

import math
import random

from mathutils import Matrix

from kit import paint, plain, wood

HALF, DEEP, FLOOR, EAVES, RIDGE = 0.8, 0.82, 0.52, 1.5, 2.28
SLOPE = math.atan2(RIDGE - EAVES, HALF)
DOOR = {"half": 0.23, "top": 1.13}


def roof_height(x):
    return RIDGE - (RIDGE - EAVES) * abs(x) / HALF


def walls(kit, shuffle):
    painted = lambda: wood("duck egg", painted=True)
    count = 8
    width = 2 * HALF / count
    for y, front in ((-DEEP, True), (DEEP, False)):
        edges = [-HALF + i * width for i in range(count + 1)]
        if front:
            # The planks beside the door are cut narrower to meet its frame.
            edges = sorted(edges + [-DOOR["half"], DOOR["half"]])
        for left, right in zip(edges, edges[1:]):
            above = front and abs(left + right) / 2 < DOOR["half"]
            bottom = DOOR["top"] - 0.02 if above else FLOOR
            gap = 0.007
            outline = [(left + gap, bottom), (right - gap, bottom), (right - gap, roof_height(right) - 0.02), (left + gap, roof_height(left) - 0.02)]
            kit.add(kit.plate(outline, 0.05 + shuffle.uniform(-0.006, 0.006), 0.012), painted(), at=(0, y, 0), grain=2)
    count = 8
    width = 2 * DEEP / count
    for x in (-HALF, HALF):
        for i in range(count):
            size = (0.05 + shuffle.uniform(-0.006, 0.006), width - 0.014, EAVES - FLOOR)
            kit.add(kit.box(size, 0.012, 2), painted(), at=(x, -DEEP + (i + 0.5) * width, (FLOOR + EAVES) / 2), grain=2)
    # A dark room inside, seen through the door and windows.
    kit.add(kit.box((2 * HALF - 0.08, 2 * DEEP - 0.5, 1.0), 0.02, 1), plain("#3a2a26", 0.9), at=(0, 0.16, 1.03), density=0.15)
    for x in (-HALF, HALF):
        for y in (-DEEP, DEEP):
            kit.add(kit.box((0.12, 0.12, EAVES - FLOOR + 0.03), 0.022), wood("cream", painted=True), at=(x, y, (FLOOR + EAVES) / 2))
            kit.add(kit.box((0.13, 0.13, FLOOR), 0.024, bend=0.004), wood("oak"), at=(x * 0.93, y * 0.93, FLOOR / 2))
    kit.add(kit.box((2 * HALF + 0.12, 2 * DEEP + 0.12, 0.09), 0.02), wood("oak"), at=(0, 0, FLOOR - 0.02))


def roof(kit, shuffle):
    """Rows of overlapping shingles. Six different ones are repeated, so each stays sharp."""
    reach = 0.99
    long = HALF / math.cos(SLOPE) + 0.26
    rows, columns = 7, 10
    shingle = (2 * reach / columns, long / rows * 1.45, 0.035)
    masters = []
    for i in range(6):
        size = (shingle[0] - 0.014, shingle[1], shingle[2])
        masters.append(kit.add(kit.box(size, 0.012, 1, bend=0.004), wood("barn red", painted=True, roughness=0.8), at=(5 * i, 0, -50), tint=i / 5, grain=1, density=0.9, template=True))
    for side in (-1, 1):
        slope = Matrix.Translation((0, 0, RIDGE + 0.05)) @ Matrix.Rotation(0 if side > 0 else math.pi, 4, "Z") @ Matrix.Rotation(SLOPE, 4, "Y")
        deck = kit.box((long, 2 * reach - 0.03, 0.05), 0.014)
        kit.add(deck, wood("dark oak"), matrix=slope @ Matrix.Translation((long / 2, 0, -0.035)), grain=1, density=0.5)
        for row in range(rows):
            for column in range(columns + row % 2):
                y = -reach + (column + (0.5 if row % 2 == 0 else 0.0)) * shingle[0]
                y = max(-reach + 0.03, min(reach - 0.03, y))
                x = (row + 0.62) * long / rows
                pick = shuffle.randrange(6)
                lift = 0.03 + shuffle.uniform(0, 0.006) + (0.004 if column % 2 else 0)
                lean = Matrix.Rotation(math.radians(5.5 + shuffle.uniform(-0.8, 0.8)), 4, "Y") @ Matrix.Rotation(math.radians(90 + shuffle.uniform(-2, 2)), 4, "Z")
                matrix = slope @ Matrix.Translation((x, y, lift)) @ lean @ Matrix.Translation((-5 * pick, 0, 50))
                kit.repeat(masters[pick], [matrix])
    for side in (-1, 1):
        cap = kit.box((0.17, 2 * reach + 0.06, 0.04), 0.014)
        turn = Matrix.Translation((0, 0, RIDGE + 0.145)) @ Matrix.Rotation(0 if side > 0 else math.pi, 4, "Z") @ Matrix.Rotation(SLOPE, 4, "Y")
        kit.add(cap, wood("cream", painted=True), matrix=turn @ Matrix.Translation((0.08, 0, 0)), grain=1)
        # Boards that finish the front and back edges of the roof.
        for y in (-reach - 0.012, reach + 0.012):
            board = kit.box((long + 0.03, 0.045, 0.13), 0.014)
            kit.add(board, wood("cream", painted=True), matrix=turn @ Matrix.Translation((long / 2 - 0.005, y, -0.12)), grain=0)


    # A plate on each end hides where the boards meet.
    for y in (-reach - 0.045, reach + 0.045):
        kit.add(kit.box((0.2, 0.03, 0.2), 0.02), wood("cream", painted=True), at=(0, y, RIDGE + 0.03), turn=(0, 45, 0), tint=0.6)


def front(kit, shuffle):
    cream = wood("cream", painted=True)
    half, top, y = DOOR["half"], DOOR["top"], -DEEP - 0.045
    kit.add(kit.box((0.09, 0.05, top - FLOOR), 0.016), cream, at=(-half - 0.02, y, (top + FLOOR) / 2))
    kit.add(kit.box((0.09, 0.05, top - FLOOR), 0.016), cream, at=(half + 0.02, y, (top + FLOOR) / 2))
    steps = kit.steps(14, 5)
    arch = [((half + 0.065) * math.cos(math.pi * i / steps), top - 0.02 + (half + 0.045) * 0.62 * math.sin(math.pi * i / steps)) for i in range(steps + 1)]
    arch += [((half - 0.025) * math.cos(math.pi * i / steps), top - 0.02 + (half - 0.04) * 0.52 * math.sin(math.pi * i / steps)) for i in range(steps, -1, -1)]
    # The planks above the door end at the arch, so what shows inside it is painted dark.
    kit.add(kit.plate(arch, 0.055, 0.014), cream, at=(0, y, 0), grain=0)
    inside = [((half - 0.01) * math.cos(math.pi * i / steps), top - 0.02 + (half - 0.03) * 0.54 * math.sin(math.pi * i / steps)) for i in range(steps + 1)]
    kit.add(kit.plate([*inside, (-half + 0.01, top - 0.03), (half - 0.01, top - 0.03)], 0.02, 0.004, 1), plain("#2c201f", 0.95), at=(0, -DEEP - 0.024, 0), density=0.3)

    # A round window under the gable.
    kit.add(kit.ring(0.125, 0.03, 36, 10), cream, at=(0, -DEEP - 0.03, 1.68), turn=(90, 0, 0))
    kit.add(kit.rod(0.12, 0.03, 32, 0.005), plain("#2c201f", 0.35), at=(0, -DEEP - 0.018, 1.68), turn=(90, 0, 0), density=0.5)
    for turn in (0, 90):
        kit.add(kit.box((0.24, 0.024, 0.024), 0.008, 1), cream, at=(0, -DEEP - 0.042, 1.68), turn=(0, turn, 0))

    # The ramp.
    run, rise = 0.46, FLOOR - 0.02
    long, angle = math.hypot(run, rise), math.atan2(rise, run)
    base = Matrix.Translation((0, -DEEP - 0.03, FLOOR)) @ Matrix.Rotation(angle, 4, "X")
    for i, x in enumerate((-0.135, 0, 0.135)):
        kit.add(kit.box((0.126, long, 0.034), 0.011, 2), wood("oak"), matrix=base @ Matrix.Translation((x, -long / 2, 0)), grain=1, tint=0.2 + 0.3 * i)
    for i in range(5):
        kit.add(kit.box((0.4, 0.035, 0.03), 0.01, 2), wood("dark oak"), matrix=base @ Matrix.Translation((0, -(i + 0.6) * long / 5.3, 0.03)), grain=0)

    # Straw poking out over the step.
    straw = plain("straw", 0.75)
    for _ in range(kit.pick(46, 22, 8)):
        x, z = shuffle.uniform(-0.18, 0.18), FLOOR + shuffle.uniform(0.03, 0.09)
        end = (x + shuffle.uniform(-0.09, 0.09), -DEEP - shuffle.uniform(0.05, 0.16), z + shuffle.uniform(-0.03, 0.05))
        middle = ((x + end[0]) / 2, -DEEP - 0.02, z + 0.025)
        kit.add(kit.tube([(x, -DEEP + 0.14, z), middle, end], [0.007, 0.0055], segments=5, along=3), straw, density=0.5)


def sides(kit):
    cream, blue = wood("cream", painted=True), wood("duck egg", painted=True)
    # The nesting box, with a sloping lid.
    outline = [(-0.02, 0.72), (0.27, 0.72), (0.27, 1.02), (-0.02, 1.16)]
    kit.add(kit.plate(outline, 0.86, 0.02), blue, at=(HALF, 0.12, 0), grain=1)
    lid = Matrix.Translation((HALF + 0.135, 0.12, 1.125)) @ Matrix.Rotation(math.radians(25.8), 4, "Y")
    kit.add(kit.box((0.37, 0.98, 0.05), 0.018), wood("barn red", painted=True, roughness=0.8), matrix=lid, grain=1)
    for y in (-0.31, 0.55):
        kit.add(kit.box((0.05, 0.06, 0.3), 0.014), cream, at=(HALF + 0.265, y, 0.87))
    kit.add(kit.rod(0.028, 0.05, 16), paint("sunshine"), at=(HALF + 0.29, 0.12, 0.95), turn=(0, 90, 0))

    # A window on the other side.
    x = -HALF - 0.035
    kit.add(kit.box((0.03, 0.5, 0.42), 0.006, 1), plain("#2c201f", 0.35), at=(x + 0.002, 0, 1.07), density=0.4)
    for y in (-0.25, 0.0, 0.25):
        kit.add(kit.box((0.05, 0.07 if y else 0.03, 0.5), 0.014), cream, at=(x - 0.008, y, 1.07))
    for z in (0.84, 1.07, 1.3):
        kit.add(kit.box((0.052, 0.58, 0.07 if z != 1.07 else 0.03), 0.014), cream, at=(x - 0.01, 0, z))


def build(kit):
    shuffle = random.Random(11)
    walls(kit, shuffle)
    roof(kit, shuffle)
    front(kit, shuffle)
    sides(kit)
