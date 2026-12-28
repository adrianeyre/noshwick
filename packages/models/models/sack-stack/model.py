"""Plump sacks of grain, stacked on a pallet."""

from kit import plain, wood
from school import canvas
from shop import spot


def sack(kit, base, look, mark, index):
    w, d, h = 0.92, 0.66, 0.34
    balls = [((x * w * 0.25, y * d * 0.13, 0), (w * 0.62, d * 0.82, h)) for x in (-1, 0, 1) for y in (-1, 1)]
    # Four soft ears at the corners.
    balls += [((x * w * 0.46, y * d * 0.4, -0.02), (0.15, 0.12, 0.13)) for x in (-1, 1) for y in (-1, 1)]
    kit.add(kit.blob(balls, 0.024, 8, kit.pick(1100, 420, 90)), look, matrix=base, tint=0.35 + 0.12 * (index % 4), grain=0)
    if kit.detail == "low":
        return
    for x in (-1, 1):
        kit.add(kit.tube([(x * w * 0.455, -d * 0.36, 0.0), (x * w * 0.49, 0, 0.005), (x * w * 0.455, d * 0.36, 0.0)], [0.02, 0.02], 8, 8), plain("#a87f4c", 0.8), matrix=base, tint=0.5)
    if mark:
        # An ear of wheat, laid on the top.
        green = plain("#4f8f5a", 0.7)
        kit.add(kit.box((0.36, 0.022, 0.012), 0.005, 1), green, matrix=base @ spot((0.02, 0, 0.168)), tint=0.5)
        for i in range(5):
            for y in (-1, 1):
                kit.add(kit.ball((0.1, 0.045, 0.02), 10), green, matrix=base @ spot((-0.12 + 0.06 * i, y * 0.034, 0.166), (0, 0, y * 34)), tint=0.6)


def build(kit):
    for y in (-0.6, 0, 0.6):
        kit.add(kit.box((1.8, 0.16, 0.09), 0.014, 2, bend=0.003), wood("dark oak"), at=(0, y, 0.047), tint=0.5)
    for i in range(7):
        kit.add(kit.box((0.2, 1.42, 0.04), 0.01, 2, bend=0.003), wood("oak"), at=(-0.8 + 0.267 * i, 0, 0.11), tint=0.3 + 0.1 * (i % 5))
    looks = [canvas("#e3c78f"), canvas("#d6b378"), canvas("#ecd9ae")]
    z, high = 0.13, 0.305
    index = 0
    for layer in range(3):
        lift = z + 0.17 + layer * high
        if layer == 0:
            places = [(-0.46, -0.36, 0), (0.46, -0.36, 0), (-0.46, 0.36, 180), (0.46, 0.36, 180)]
        elif layer == 1:
            places = [(-0.58, 0.02, 90), (0.08, -0.33, 2), (0.08, 0.36, 180), (0.71, 0.0, 88)]
        else:
            places = [(-0.24, -0.3, 6), (-0.2, 0.34, 176), (0.48, 0.03, 93)]
        for x, y, turn in places:
            sack(kit, spot((x, y, lift), (0, 0, turn)), looks[index % 3], layer == 2 or index % 3 == 0, index)
            index += 1
    # One more leans on top.
    sack(kit, spot((-0.05, 0.02, z + 0.17 + 3 * high - 0.01), (0, 0, 24)), looks[2], True, 5)
