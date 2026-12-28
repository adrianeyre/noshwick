"""A house that is half built: brick walls that step down at one corner, bare rafters, and tiles on only one side."""

import math
import random

from mathutils import Matrix

from building_site import beam, concrete
from city import brick, glass, stone
from kit import metal, paint, plain, wood
from shop import put, spot

WIDE, DEEP = 5.9, 4.1
THICK = 0.24
FLOOR, EAVES = 0.24, 3.24
COURSE = 0.17


def wall(kit, matrix, long, openings, tops, look):
    """A wall along x that faces -y, with its middle at the origin of `matrix`. openings are (left, right, low, high),
    and tops says how high it is up to each distance along it. Between openings it is made of plain blocks."""
    edges = sorted({-long / 2, long / 2, *[x for left, right, _, _ in openings for x in (left, right)], *[x for x, _ in tops if x < long / 2]})
    for left, right in zip(edges, edges[1:]):
        middle = (left + right) / 2
        top = next(high for end, high in tops if middle < end)
        gaps = [(low, high) for a, b, low, high in openings if a < middle < b]
        pieces, start = [], FLOOR
        for low, high in gaps:
            pieces.append((start, low))
            start = high
        pieces.append((start, top))
        for low, high in pieces:
            if high - low > 0.02:
                kit.add(kit.box((right - left, THICK, high - low), 0.003, 1), look, matrix=matrix @ Matrix.Translation((middle, 0, (low + high) / 2)), tint=0.5)


def build(kit):
    shuffle = random.Random(6)
    red, block, timber = brick("#c4644a", long=0.5, high=COURSE), stone("#cfc7b8"), wood("#d8a869")
    kit.add(kit.box((WIDE + 0.5, DEEP + 0.5, FLOOR), 0.04, 3), concrete(), at=(0, 0, FLOOR / 2), tint=0.5)
    kit.add(kit.box((WIDE - 0.4, DEEP - 0.4, 0.05), 0.01, 1), concrete("#b7afa3"), at=(0, 0, FLOOR + 0.01), tint=0.45)
    # Three steps down towards the front right corner show the unfinished courses.
    row = lambda count: FLOOR + COURSE * count
    front = [(1.1, row(17)), (1.65, row(14)), (2.2, row(10)), (9, row(6))]
    right = [(-1.45, row(6)), (-0.95, row(10)), (-0.4, row(14)), (9, row(17))]
    full = [(9, row(17))]
    y, x = DEEP / 2 - THICK / 2, WIDE / 2 - THICK / 2
    windows = [(-2.35, -1.05, row(5), row(13))]
    wall(kit, Matrix.Translation((0, -y, 0)), WIDE, [*windows, (-0.55, 0.5, FLOOR, row(13))], front, red)
    wall(kit, Matrix.Translation((0, y, 0)) @ Matrix.Rotation(math.pi, 4, "Z"), WIDE, [(-2.0, -0.7, row(5), row(13)), (0.7, 2.0, row(5), row(13))], full, red)
    wall(kit, Matrix.Translation((x, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Z"), DEEP - THICK * 2, [], right, red)
    wall(kit, Matrix.Translation((-x, 0, 0)) @ Matrix.Rotation(-math.pi / 2, 4, "Z"), DEEP - THICK * 2, [(-0.65, 0.65, row(5), row(13))], full, red)
    # Pale blocks inside the walls, a little lower.
    for cx, cy, w, d, high in ((0, y - 0.24, WIDE - 0.6, 0.14, row(15)), (-x + 0.24, 0, 0.14, DEEP - 0.6, row(15))):
        kit.add(kit.box((w, d, high - FLOOR), 0.01, 1), block, at=(cx, cy, (high + FLOOR) / 2), tint=0.5)
    # Single bricks along the steps, where the next course has been started.
    clay = paint("#c4644a", 0.85, edges=0.6)
    for bx, by, bz, turn in ((1.36, -y, row(14), 0), (1.92, -y, row(10), 0), (2.5, -y, row(6), 0), (x, -0.68, row(14), 90), (x, -1.18, row(10), 90)):
        kit.add(kit.box((0.46, THICK - 0.01, COURSE - 0.012), 0.014, 2), clay, at=(bx, by, bz + COURSE / 2), turn=(0, 0, turn), tint=shuffle.uniform(0.3, 0.7))
    # Lintels, sills, and one window that is already in. The others are bare frames.
    lintel = stone("#e3dac9")
    frames = [(Matrix.Translation((-1.7, -y, 0)), True), (Matrix.Translation((1.35, y, 0)) @ Matrix.Rotation(math.pi, 4, "Z"), False), (Matrix.Translation((-1.35, y, 0)) @ Matrix.Rotation(math.pi, 4, "Z"), True), (Matrix.Translation((-x, 0, 0)) @ Matrix.Rotation(-math.pi / 2, 4, "Z"), False)]
    low, high = row(5), row(13)
    for base, glazed in frames:
        look = paint("#fbf6ea", 0.4) if glazed else timber
        put(kit, base, kit.box((1.6, THICK + 0.06, 0.19), 0.02, 2), lintel, (0, 0, high + 0.085), tint=0.6)
        put(kit, base, kit.box((1.5, THICK + 0.14, 0.08), 0.02, 2), lintel, (0, -0.05, low + 0.01), tint=0.6)
        for side in (-1, 1):
            put(kit, base, kit.box((0.09, 0.13, high - low - 0.04), 0.016, 2), look, (side * 0.6, 0, (low + high) / 2 + 0.02), tint=0.55)
        for z in (low + 0.09, high - 0.045):
            put(kit, base, kit.box((1.28, 0.13, 0.09), 0.016, 2), look, (0, 0, z), tint=0.6)
        put(kit, base, kit.box((0.07, 0.11, high - low - 0.1), 0.014, 2), look, (0, 0, (low + high) / 2 + 0.02), tint=0.5)
        if glazed:
            put(kit, base, kit.box((1.18, 0.03, high - low - 0.12), 0.004, 1), glass(), (0, 0, (low + high) / 2 + 0.02), tint=0.6)
    door = Matrix.Translation((-0.025, -y, 0))
    put(kit, door, kit.box((1.4, THICK + 0.06, 0.19), 0.02, 2), lintel, (0, 0, high + 0.085), tint=0.6)
    for side in (-1, 1):
        put(kit, door, kit.box((0.1, 0.15, high - FLOOR), 0.016, 2), timber, (side * 0.47, 0, (high + FLOOR) / 2), tint=0.5)
    put(kit, door, kit.box((1.03, 0.15, 0.1), 0.016, 2), timber, (0, 0, high - 0.05), tint=0.6)
    # A plank to walk in on.
    kit.add(kit.box((0.5, 0.62, 0.05), 0.014, 2), wood("oak"), at=(0, -DEEP / 2 - 0.1, FLOOR + 0.035), tint=0.5)

    # The roof: a plate on each wall, pairs of rafters and a ridge board.
    top = row(17)
    rise, reach = 2.1, DEEP / 2 + 0.24
    slope, long = math.atan2(rise, reach), math.hypot(rise, reach)
    for side in (-1, 1):
        beam(kit, (-WIDE / 2 - 0.12, side * y, top + 0.05), (WIDE / 2 + 0.12, side * y, top + 0.05), 0.16, 0.1, timber, 0.016, 0.5)
    # Posts hold it up over the unfinished corner.
    for px, py, foot in ((2.0, -y, row(14)), (x, -y, row(6)), (x, -1.0, row(10))):
        beam(kit, (px, py, foot), (px, py, top + 0.02), 0.11, 0.11, timber, 0.016, 0.45)
    beam(kit, (x, -y, top + 0.05), (x, y, top + 0.05), 0.12, 0.1, timber, 0.016, 0.55)
    count = 9
    ridge = top + rise - 0.03
    for i in range(count):
        rx = -WIDE / 2 - 0.02 + (WIDE + 0.04) * i / (count - 1)
        for side in (-1, 1):
            beam(kit, (rx, side * reach, top + 0.06), (rx, side * 0.02, ridge + 0.02), 0.085, 0.15, timber, 0.014, 0.4 + 0.05 * (i % 4))
        beam(kit, (rx, -DEEP * 0.3, top + rise * 0.4 + 0.04), (rx, DEEP * 0.3, top + rise * 0.4 + 0.04), 0.07, 0.13, timber, 0.014, 0.55)
    beam(kit, (-WIDE / 2 - 0.2, 0, ridge), (WIDE / 2 + 0.2, 0, ridge), 0.07, 0.2, timber, 0.014, 0.6)
    # The back slope has all of its battens and its tiles, and the front has only a few battens and the first tiles.
    tile = paint("#6b7f8e", 0.7, edges=0.5)
    for side, rows, tiled in ((1, 9, 9), (-1, 9, 3)):
        lie = Matrix.Translation((0, side * reach, top + 0.14)) @ Matrix.Rotation(math.pi if side > 0 else 0, 4, "Z") @ Matrix.Rotation(slope, 4, "X")
        step = (long - 0.05) / rows
        for r in range(rows):
            if side < 0 and r >= tiled and kit.detail != "low":
                put(kit, lie, kit.box((WIDE + 0.24, 0.07, 0.045), 0.01, 1), timber, (0, step * (r + 0.5), 0.05), tint=0.4 + 0.05 * (r % 4), density=0.8)
            if r >= tiled:
                continue
            across = kit.pick(16, 16, 0)
            if across == 0:
                put(kit, lie, kit.box((WIDE + 0.3, step * 1.12, 0.07), 0.01, 1), tile, (0, step * (r + 0.5), 0.085), (-4, 0, 0), tint=0.35 + 0.1 * (r % 4))
                continue
            each = (WIDE + 0.3) / across
            stop = across if side > 0 or r < 2 else 9
            if r == 0:
                away = Matrix.Translation((4 * side, 0, -30))
                masters = [kit.add(kit.box((each - 0.012, step * 1.16, 0.045), 0.016, 1), tile, matrix=away @ Matrix.Translation((0, k, 0)), tint=0.3 + 0.13 * k, template=True) for k in range(4)]
                undo = [(away @ Matrix.Translation((0, k, 0))).inverted() for k in range(4)]
            for i in range(stop):
                k = shuffle.randrange(4)
                kit.repeat(masters[k], [lie @ spot(((i + 0.5) * each - (WIDE + 0.3) / 2, step * (r + 0.5), 0.095), (-5, 0, 0)) @ undo[k]])
    # Ridge tiles over the finished half.
    for i in range(kit.pick(6, 6, 3)):
        wide = 3.2 / kit.pick(6, 6, 3)
        kit.add(kit.rod(0.13, wide - 0.015, 18, 0.02), tile, at=(-WIDE / 2 - 0.1 + wide * (i + 0.5), 0, ridge + 0.12), turn=(0, 90, 0), tint=0.4 + 0.1 * (i % 3))
    # Gable ends: the left one is boarded, and the right one is still open.
    gable = [(-DEEP / 2 + 0.05, top + 0.1), (DEEP / 2 - 0.05, top + 0.1), (0, ridge - 0.12)]
    kit.add(kit.plate(gable, 0.08, 0.01, 1), wood("oak"), at=(-WIDE / 2 + 0.08, 0, 0), turn=(0, 0, 90), tint=0.5)
    # Spare blocks and a short ladder in the open corner.
    for i, (bx, by, bz, turn) in enumerate(((2.15, -1.1, 0.36, 8), (2.2, -0.72, 0.36, -5), (2.17, -0.92, 0.57, 78))):
        kit.add(kit.box((0.48, 0.25, 0.2), 0.022, 2), clay, at=(bx, by, bz), turn=(0, 0, turn), tint=0.35 + 0.12 * i)
