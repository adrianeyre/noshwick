"""The Ninja: a wrapped jacket and a sash over loose trousers, cloth wound around arms and shins, a scroll on the back, and
a hood with a mask and a knotted headband."""

import math

import numpy as np
from kit import plain
from mathutils import Matrix, Vector
from tailor import cloth, flat, leather, steel
from wardrobe import Skull, arm_rings, around_hips, belt, boot, button, clear, crimped, edging, front, hang, held, hemmed, jacket, leg_bones, leg_rings, nearest, neckline, roll, smooth, soft, strap, trousers, upright, waist, with_legs

# The mask hides the mouth, so facial hair is hidden with it.
SETTINGS = {"extras": {"shows": ["head", "hands", "hair"], "covers": "all", "masks": True}}
TEXTURES = {"high": 2048, "medium": 1024, "low": 512}

linen = lambda: cloth(weave=66.0, roughness=0.87, bump=0.0013, creases=0.6)
wraps = lambda: cloth("#d8d2c6", 60.0, 0.88, 0.0014, 0.7)


def build(kit):
    trousers(kit, linen(), kit.pick(1700, 560, 180), lift=0.012, low=kit.pick(0.25, 0.26, 0.28), zone="primary")
    for side in "lr":
        foot(kit, side)
        forearm(kit, side)
    jacket(kit, linen(), kit.pick(3600, 1250, 330), lift=0.015)
    wrap_over(kit)
    skirt(kit)
    sash(kit)
    scroll(kit)
    scarf(kit)
    hood(kit)


def wound(kit, rings, bones_, first, last, turns, zone=None):
    """Strips of cloth wound around a limb, each lying over the edge of the one before. rings(places) gives rows."""
    if kit.detail == "low":
        places = [(first, 0.021), (last, 0.021)]
    else:
        places = []
        for k in range(turns):
            a, b = first + (last - first) * k / turns, first + (last - first) * (k + 1) / turns
            places += [(a, 0.0195), (a + (b - a) * 0.12, 0.0255), (b, 0.0215)] if kit.detail == "high" else [(a, 0.024), (a + (b - a) * 0.15, 0.0275)]
        places.append((last, 0.012))
    # Both ends close against what is beneath, or a bent arm would show the inside.
    places = [(first, 0.004), *places, (last, -0.012)] if kit.detail != "low" else [*places, (last, -0.004)]
    rows, table = rings(places)
    kit.add(kit.sheet(rows), wraps(), zone=zone, bones=table if table is not None else bones_, density=0.9, tint=0.5)


def foot(kit, side):
    """Soft split-toed boots, and strips of cloth from the ankle to below the knee."""
    boot(kit, side, linen(), kit.pick(1000, 340, 110), ((0.0, 0.004), (0.09, 0.013), (0.2, 0.013)) if kit.detail != "low" else ((0.02, 0.01), (0.2, 0.011)), lift=0.011, zone="primary", sole=plain("#4a433d", 0.8, 50.0))
    count = kit.steps(28, 9)
    wound(kit, lambda places: (leg_rings(kit, side, places, count), leg_bones(kit, side, places, count)), None, 0.12, 0.78, 6)


def forearm(kit, side):
    count = kit.steps(26, 9)
    wound(kit, lambda places: arm_rings(kit, side, places, count), None, 1.3, 1.95, 6)
    # A plate of iron on the outside of each arm, tied over the strips.
    if kit.detail == "low":
        return
    rows, table = arm_rings(kit, side, [(1.38 + 0.44 * i / 4, 0.0285) for i in range(5)], 24)
    ring = rows[2]
    centre = sum(ring, Vector()) / 24
    outside = Vector((1 if side == "l" else -1, 0.15, 0.75)).normalized()
    j = kit.keep(("guard", side), lambda: max(range(24), key=lambda k: (ring[k] - centre).normalized().dot(outside)))
    wide = 4
    shell = [[rows[i][(j + k) % 24] + (rows[i][(j + k) % 24] - sum(rows[i], Vector()) / 24).normalized() * (0.0035 if 0 < i < 4 and abs(k) < wide else -0.004) for k in range(-wide, wide + 1)] for i in range(5)]
    bones = np.array([table[i * 24 + (j + k) % 24] for i in range(5) for k in range(-wide, wide + 1)])
    kit.add(kit.sheet(shell, closed=False), steel(roughness=0.42, metallic=0.6), zone="trim", faces=(ring[j] - centre).normalized(), bones=bones, density=1.1, tint=0.5)


def wrap_over(kit):
    """The two edges of the jacket, crossed left over right, with a wide band along each."""
    low, high = waist(kit) + 0.012, kit.joints["ribs"][2] + 0.088
    steps = kit.pick(14, 8, 5)
    for way_, lift in ((-1, 0.0195), (1, 0.0245)):
        spots, outs = [], []
        for k in range(steps + 1):
            t = k / steps
            x = way_ * (0.074 - 0.142 * (1 - t) ** 1.25)
            spot, out = front(kit, x, low + (high - low) * t, lift)
            spots.append(spot)
            outs.append(out)
        strap(kit, spots, outs, 0.0185, 0.0045, linen(), lambda points: soft(kit, points, 0.03), zone="secondary", tint=0.5, density=1.1, faces=Vector((0, -1, 0)))


def skirt(kit):
    """The tails of the jacket below the sash, open at the sides."""
    across, down = kit.pick(19, 11, 6), kit.pick(8, 5, 3)
    high = waist(kit) + 0.004
    for name, arc in (("front", (-60, 60)), ("back", (116, 244))):
        rows = around_hips(kit, across, down, high, 0.44, lift=0.024, flare=0.034, folds=(6, 0.008), arc=arc)
        table = hang(kit, name, "hips", rows, 4, links=(0.18, 0.6, 1.0), stiffness=0.52, drag=0.34, gravity=0.5, radius=0.032, hits="legs")
        if name == "front":
            table = with_legs(kit, table, rows, 0.5)
        kit.add(kit.sheet(rows, closed=False), linen(), zone="primary", bones=table, tint=0.55, density=1.0)
        inner = [[p + (Vector((0, 0.03, p.z)) - p).normalized() * 0.006 for p in row] for row in rows]
        kit.add(kit.sheet(inner, closed=False), linen(), zone="primary", faces="in", bones=table, tint=0.25, density=0.4, shelter=0.5)
        hemmed(kit, [[(p + q) / 2 for p, q in zip(a, b)] for a, b in zip(rows, inner)], table, linen(), zone="secondary", width=0.0065, depth=0.005)


def sash(kit):
    """A wide sash with folds along it, knotted at the left hip with two long ends."""
    place = belt(kit, linen(), tall=0.074, lift=0.027, zone="secondary", thick=0.006)
    if kit.detail != "low":
        for rise in kit.pick((0.017, -0.004, -0.022), (0.004,), ()):
            spots = [place(360 * j / 36, 0.0002, rise + 0.004 * math.sin(j / 36 * 4 * math.pi)) for j in range(36)]
            strap(kit, [p for p, _ in spots], [o for _, o in spots], 0.0045, 0.0035, linen(), lambda points: soft(kit, points), zone="secondary", tint=0.3, density=0.7, closed=True, faces="out")
    spot, out = place(48, 0.006)
    hold = kit.row({"hips": 0.6, "spine": 0.4})
    knot = kit.ball((0.052, 0.034, 0.056), kit.pick(18, 18, 24))
    kit.add(knot, linen(), zone="secondary", bones=held(kit, knot, hold), matrix=Matrix.Translation(spot) @ Matrix.Rotation(math.radians(48), 4, "Z") @ Matrix.Rotation(0.35, 4, "Y"), density=1.2, tint=0.7)
    down = kit.pick(8, 5, 3)
    for n, (turn, long, wide) in enumerate(((43, 0.24, 0.02), (57, 0.18, 0.019))):
        rows = []
        for i in range(down + 1):
            t = i / down
            middle, o = place(turn + (4 - 8 * n) * t, 0.012 + 0.046 * t**0.8)
            side = Vector((-o.y, o.x, 0))
            half = wide * (0.6 + 0.4 * smooth(t, 0, 0.35))
            z = Vector((0, 0, -0.012 - long * t))
            rows.append([middle + side * half * s + o * (0.0035 * (1 - s * s)) + z for s in (-1, 0, 1)] + [middle - o * 0.0035 + z])
        tail = hang(kit, f"sash{n}", "hips", rows, 2, links=(0.1, 0.4, 0.7, 1.0), start=0.05, stiffness=0.4, drag=0.28, gravity=0.6, radius=0.022, hits="legs")
        kit.add(kit.sheet(rows), linen(), zone="secondary", bones=tail, tint=0.55, density=1.1)


def scroll(kit):
    """A large rolled scroll, slung across the back."""
    y = max(front(kit, x, h, 0.0, True)[0].y for x in (-0.07, 0, 0.07) for h in (0.86, 0.92, 0.98))
    spot = Vector((0, y + 0.056, 0.915))
    lean = Matrix.Translation(spot) @ Matrix.Rotation(math.radians(58), 4, "Y")
    add = lambda data, surface, zone=None, at=0.0, density=1.0, tint=0.5: kit.add(data, surface, zone=zone, bones=held(kit, data, "chest"), matrix=lean @ Matrix.Translation((0, 0, at)), density=density, tint=tint)
    add(kit.rod(0.036, 0.255, 28, 0.004), plain("#eadfc3", 0.8, 40.0), density=0.9)
    band = lambda at, half, more: add(kit.lathe([(0.035, half), (0.036 + more, half - 0.002), (0.036 + more, 0.002 - half), (0.035, -half)], 28, sharp=50), linen(), "secondary", at)
    band(0, 0.028, 0.0035)
    for way_ in (-1, 1):
        add(kit.lathe([(0.0, 0.017), (0.012, 0.017), (0.019, 0.011), (0.019, 0.002), (0.041, 0.0), (0.041, -0.012), (0.034, -0.014)] if way_ > 0 else [(0.034, 0.014), (0.041, 0.012), (0.041, 0.0), (0.019, -0.002), (0.019, -0.011), (0.012, -0.017), (0.0, -0.017)], 26, sharp=50), leather("#5b3f30"), at=way_ * 0.134)
        if kit.detail != "low":
            band(way_ * 0.095, 0.006, 0.003)
    # The cord that holds it runs over one shoulder and under the other arm.
    neck, arm = kit.bone("neck"), kit.bone("arm-l")
    x = neck.x + (arm.x - neck.x) * 0.55
    hit, normal, _, _ = kit.tree("helper-tights").ray_cast(Vector((x, arm.y + 0.012, 1.3)), Vector((0, 0, -1)))
    steps, high = kit.pick(14, 8, 5), waist(kit) + 0.09
    top = hit + normal * 0.02
    spots, outs = [spot + Vector((x * 1.05, -0.02, 0.09)), top], [Vector((0, 0.6, 0.8)), normal]
    for k in range(1, steps + 1):
        t = k / steps
        p, o = front(kit, x + (-0.118 - x) * t, 1.03 + (high - 1.03) * t, 0.029)
        spots.append(p)
        outs.append(o)
    spots = [spots[0], spots[1]] + [(a + b * 2 + c) / 4 for a, b, c in zip(spots[1:], spots[2:], spots[3:])] + [spots[-1]]
    side = kit.tree("trunk").ray_cast(Vector((0, 0.02, high)), Vector((-1, 0, 0)), 0.4)[0] or Vector((-0.13, 0.02, high))
    for p, o in ((side + Vector((-0.02, 0, 0.0)), Vector((-1, 0, 0))), (front(kit, -0.09, high + 0.03, 0.022, True)[0], Vector((-0.3, 1, 0)).normalized()), (spot + Vector((-0.07, -0.026, -0.04)), Vector((0, 1, 0)))):
        spots.append(p)
        outs.append(o)
    strap(kit, spots, outs, 0.0105, 0.006, leather("#5b3f30"), lambda points: soft(kit, points, 0.04), tint=0.4, density=0.9, faces="out")


def scarf(kit):
    """Loose folds around the neck, which the hood goes into."""
    fold = lambda turn, out: 0.004 * math.cos(math.radians(turn) * 5 + out * 130) + 0.002 * math.cos(math.radians(turn) * 11)
    rings = ((-0.012, 0.012), (0.0, 0.036), (0.016, 0.043), (0.034, 0.03), (0.03, 0.017), (0.046, 0.012), (0.056, -0.008), (0.044, -0.024), (0.026, -0.03))
    roll(kit, linen(), kit.pick(rings, (*rings[:4], *rings[5:8]), (rings[0], rings[2], rings[5], rings[7])), zone="primary", count=44, tint=0.4, wave=fold, soften=0.05)


def hood(kit):
    """Close cloth over the whole head, apart from the eyes, which the hood and the mask leave open between them."""
    skull = Skull(kit, faces=True, lowest=-66)
    head = {"part": "headwear", "bones": "head"}
    count, down = kit.pick(64, 40, 20), kit.pick(15, 9, 6)
    turns = [360 * j / count for j in range(count)]
    around = lambda turn: abs((turn + 180) % 360 - 180)
    # How far down the hood goes: to the brow at the front, and to the scarf from the cheeks backwards.
    brow = lambda turn: -9 - 3 * math.cos(math.radians(turn * 2)) - 53 * smooth(around(turn), 56, 82)
    folds = lambda turn, tilt: 0.0022 * math.cos(math.radians(turn) * 7 + tilt * 0.12) * smooth(around(turn), 60, 120)
    shell = [[skull.at(turn, 89.5 + (brow(turn) - 89.5) * (i / down) ** 0.92, kit.pick(0.015, 0.018, 0.026) + folds(turn, 90 * i / down)) for turn in turns] for i in range(down + 1)]
    inner = [[skull.at(turn, brow(turn) + rise, lift) for turn in turns] for rise, lift in ((0.4, 0.004), (7, 0.004))]
    kit.add(kit.sheet([*shell, *inner]), linen(), zone="primary", density=1.0, tint=0.5, **head)
    # The inside, which shows between the cheeks and the edge.
    steps = kit.pick(7, 5, 3)
    lining = [[skull.at(turn, brow(turn) + (89.5 - brow(turn)) * i / steps, 0.007) for turn in turns] for i in range(steps + 1)]
    kit.add(kit.sheet(lining), linen(), zone="primary", faces="in", density=0.4, tint=0.3, shelter=0.5, **head)
    edging(kit, [skull.at(turn, brow(turn), kit.pick(0.0125, 0.0145, 0.02)) for turn in turns], kit.pick(0.0052, 0.0055, 0.007), linen(), "head", zone="primary", part="headwear", closed=True, density=0.8, tint=0.75)

    # It goes on down inside the scarf, so that no neck shows when the head bows.
    edge, fine = neckline(kit), kit.pick(6, 4, 3)
    neck, table = [], []
    for i in range(fine + 1):
        t, row = i / fine, []
        for turn in turns:
            start = skull.at(turn, -61, 0.003)
            end = edge(turn) + Vector((math.sin(math.radians(turn)), -math.cos(math.radians(turn)), 0)) * 0.005 + Vector((0, 0, 0.004))
            row.append(clear(kit, start.lerp(end, t), 0.003))
        neck.append(row)
        table.append(soft(kit, row) * t + kit.row({"head": 1 - t}) if kit.average else 0)
    kit.add(kit.sheet(neck), linen(), zone="primary", part="headwear", bones=np.concatenate(table) if kit.average else "head", density=0.4, tint=0.4, shelter=0.3)

    # The mask covers the nose, and goes in under the hood on both sides.
    across, rows_ = kit.pick(33, 19, 11), kit.pick(9, 6, 4)
    top = lambda turn: -31 - 9.5 * smooth(around(turn), 6, 30) + 4 * smooth(around(turn), 40, 80)
    spread = [-88 + 176 * j / (across - 1) for j in range(across)]
    mask = [[skull.at(turn, top(turn) + (-66 - top(turn)) * (i / rows_), 0.0095 + 0.0015 * math.cos(i * 2.1 + around(turn) * 0.05)) for turn in spread] for i in range(rows_ + 1)]
    under = [[skull.at(turn, top(turn) + rise, 0.002) for turn in spread] for rise in (-7, -0.5)]
    kit.add(kit.sheet([*under, *mask], closed=False), linen(), zone="primary", faces=Vector((0, -1, 0)), density=1.2, tint=0.7, shelter=0.7, **head)
    edging(kit, [skull.at(turn, top(turn), 0.0065) for turn in spread], kit.pick(0.0045, 0.005, 0.006), linen(), "head", zone="primary", part="headwear", density=0.8, tint=0.85)

    # The headband, with a plate that shows Nosh's crust.
    level = lambda turn: 7 - 5 * math.cos(math.radians(turn))
    band = [[skull.at(turn, level(turn) + rise, lift) for turn in turns] for rise, lift in ((-5.2, 0.012), (-4.8, kit.pick(0.0215, 0.0245, 0.032)), (4.8, kit.pick(0.0215, 0.0245, 0.032)), (5.2, 0.012))]
    kit.add(kit.sheet(band), linen(), zone="secondary", density=1.1, tint=0.5, **head)
    wide = kit.pick(9, 7, 5)
    plate = [[skull.at(s * 23, level(0) + rise * 5.4, lift) for s in [j / (wide - 1) * 2 - 1 for j in range(wide)]] for rise, lift in ((-1, 0.019), (-0.92, kit.pick(0.0265, 0.029, 0.037)), (0, kit.pick(0.0275, 0.03, 0.038)), (0.92, kit.pick(0.0265, 0.029, 0.037)), (1, 0.019))]
    for row in plate:
        row[0], row[-1] = (skull.at(way_ * 23.6, level(0) + rise, 0.019) for way_, rise in ((-1, math.degrees(math.asin((row[0] - skull.centre).normalized().z)) - level(0)), (1, math.degrees(math.asin((row[-1] - skull.centre).normalized().z)) - level(0))))
    metal = lambda: steel(roughness=0.36, metallic=0.62)
    kit.add(kit.sheet(plate, closed=False), metal(), zone="trim", faces=Vector((0, -1, 0)), density=1.5, tint=0.6, **head)
    middle = skull.at(0, level(0), kit.pick(0.0275, 0.03, 0.038))
    out = (skull.at(0, level(0), 0.05) - middle).normalized()
    crust = crimped(kit, 0.0125, 0.0032, kit.pick(9, 7, 6))
    kit.add(crust, metal(), zone="trim", matrix=upright(middle, out), density=1.6, tint=0.3, **head)
    if kit.detail != "low":
        for way_ in (-1, 1):
            spot = skull.at(way_ * 18.5, level(0), kit.pick(0.0268, 0.0293, 0.037))
            button(kit, spot, (spot - skull.centre).normalized(), "head", metal(), 0.0045, part="headwear")
    # Its knot is at the back, with two long ends that swing.
    spot = skull.at(180, level(180), 0.0265)
    knot = kit.ball((0.034, 0.026, 0.032), kit.pick(16, 16, 20))
    kit.add(knot, linen(), zone="secondary", at=spot, density=1.2, tint=0.7, **head)
    down = kit.pick(9, 6, 4)
    for n, way_ in enumerate((-1, 1)):
        path = kit.curve([spot, spot + Vector((way_ * 0.028, 0.045, 0.004)), spot + Vector((way_ * 0.055, 0.08, -0.035)), spot + Vector((way_ * 0.075, 0.1, -0.085 - 0.02 * n))], down)
        rows = []
        for i, p in enumerate(path):
            half = 0.021 * (0.45 + 0.55 * smooth(i / down, 0, 0.3))
            ahead = (path[min(down, i + 1)] - path[max(0, i - 1)]).normalized()
            side = ahead.cross(Vector((way_ * 0.35, 1, 0.5))).normalized()
            flat_ = side.cross(ahead)
            rows.append([p - side * half, p + flat_ * 0.003, p + side * half, p - flat_ * 0.003])
        table = hang(kit, f"band{n}", "head", rows, 2, links=(0.08, 0.36, 0.68, 1.0), start=0.02, stiffness=0.32, drag=0.24, gravity=0.45, radius=kit.pick(0.034, 0.036, 0.042), hits="body")
        kit.add(kit.sheet(rows), linen(), zone="secondary", part="headwear", bones=table, density=1.1, tint=0.55)
