"""The Jester: a tunic and hose of two colours that change sides at the waist, a collar and a skirt of points that end in
bells, curled shoes, and a cap with three horns."""

import math

import numpy as np
from avatar import person
from head import hat_line
from kit import paint
from mathutils import Matrix, Vector
from tailor import cloth, facing, flat, leather
from wardrobe import Skull, arm_rings, around_hips, belt, front, hang, held, leg_bones, leg_rings, middles, nearest, neckline, sleeved, smooth, soft, strap, suit_faces, waist, with_legs

SETTINGS = {"extras": {"shows": ["head", "hands", "hair"], "covers": "hair"}}
TEXTURES = {"high": 2048, "medium": 1024, "low": 512}

satin = lambda: cloth(weave=100.0, roughness=0.6, bump=0.0006, creases=0.55)
brass = lambda: paint("#e6dcc6", 0.28, 0.5, 0.5)
COLOURS = ("primary", "secondary")


def build(kit):
    hose(kit)
    tunic(kit)
    for n, side in enumerate("lr"):
        shoe(kit, side, COLOURS[1 - n])
        cuff(kit, side, COLOURS[1 - n])
    placket(kit)
    points(kit)
    place = belt(kit, leather("#5b3a2a", 0.5), tall=0.034, lift=0.03)
    spot, out = place(0, 0.004)
    bell(kit, spot, out, kit.row({"hips": 0.5, "spine": 0.5}), 0.021)
    collar(kit)
    hat(kit)


def bell(kit, spot, out, bones, size, part="outfit"):
    """A round bell with a slot across it. It hangs the way that out points."""
    place = Matrix.Translation(spot) @ Vector((0, 0, -1)).rotation_difference(Vector(out)).to_matrix().to_4x4()
    profile = [(0.0, 1.0), (0.34, 0.94), (0.68, 0.73), (0.92, 0.38), (0.99, 0.12), (1.09, 0.06), (1.09, -0.06), (0.99, -0.12), (0.92, -0.38), (0.68, -0.73), (0.34, -0.94), (0.0, -1.0)]
    if kit.detail == "low":
        profile = [(0.0, 1.0), (1.0, 0.25), (0.8, -0.65), (0.0, -1.0)]
    if kit.detail == "medium":
        profile = [(0.0, 1.0), (0.6, 0.8), (0.96, 0.25), (1.08, 0.0), (0.96, -0.25), (0.6, -0.8), (0.0, -1.0)]
    data = kit.lathe([(r * size, z * size) for r, z in profile], kit.pick(14, 14, 20), sharp=60)
    kit.add(data, brass(), zone="trim", part=part, bones=held(kit, data, bones), matrix=place, density=1.2, tint=0.6, shelter=0.5)
    if kit.detail == "high":
        slot = kit.box((size * 1.3, size * 0.2, size * 0.2), size * 0.06, 1)
        kit.add(slot, paint("#4a3a2a", 0.7, edges=0), part=part, bones=held(kit, slot, bones), matrix=place @ Matrix.Translation((0, 0, -size * 0.93)), density=0.8, tint=0.3)


def halves(kit, name, data, used, surface, swap=False, **options):
    """One garment in two colours, divided down its middle."""
    for half, (piece, points_) in enumerate(kit.cut(data, used, name, lambda spot: spot.x > 0)):
        kit.add(piece, surface, zone=COLOURS[half if not swap else 1 - half], bones=person.influences()[points_], **options)


def hose(kit):
    corners = suit_faces("hips", "spine", "thigh-l", "thigh-r", "shin-l", "shin-r")
    spots = middles(corners)
    corners = corners[(spots[:, 2] < waist(kit.first) + 0.015) & (spots[:, 2] > 0.08)]
    data, used = kit.surface("hose", corners, kit.pick(2200, 700, 210), lift=0.008)
    halves(kit, "hose", data, used, satin(), density=0.7, tint=0.5, shelter=0.7)


def tunic(kit):
    corners = suit_faces("spine", "chest", "ribs", "shoulder-l", "shoulder-r", "neck", "arm-l", "arm-r", "forearm-l", "forearm-r", "twist-l", "twist-r")
    corners = corners[middles(corners)[:, 2] > waist(kit.first) - 0.03]
    data, used = sleeved(kit, "tunic", corners, kit.pick(3700, 1250, 316), 0.015, 0.014)
    halves(kit, "tunic", data, used, satin(), swap=True, density=0.9, tint=0.5, shelter=0.6)


def placket(kit):
    """A band down the front and back, where the two colours meet, with round buttons."""
    low, high = waist(kit) + 0.012, kit.joints["ribs"][2] + 0.075
    steps = kit.pick(12, 7, 4)
    for back in (False, True):
        line = [front(kit, 0, low + (high - low) * k / steps, kit.pick(0.017, 0.018, 0.022), back) for k in range(steps + 1)]
        strap(kit, [p for p, _ in line], [o for _, o in line], 0.0125 if kit.detail != "low" else 0.018, 0.0045, satin(), lambda points_: soft(kit, points_), zone="trim", tint=0.6, density=1.0, faces=Vector((0, 1 if back else -1, 0)))
    for share in kit.pick((0.14, 0.42, 0.7), (0.14, 0.42, 0.7), (0.3, 0.7)):
        spot, out = front(kit, 0, low + (high - low) * share, 0.026)
        ball = kit.ball((0.03, 0.026, 0.03), kit.pick(18, 18, 22))
        kit.add(ball, satin(), zone="secondary", bones=held(kit, ball, nearest(kit, spot)), matrix=facing(spot, out), density=1.1, tint=0.6)


def shoe(kit, side, zone):
    """A soft shoe whose toe curls up to a bell, and a cuff with points."""
    corners = suit_faces(f"foot-{side}", f"toes-{side}", least=0.35)
    data, used = kit.surface(f"shoe-{side}", corners, kit.pick(1000, 380, 120), lift=0.013)
    toe = kit.joints[f"toes-{side}"]
    for vertex in data.vertices:
        ahead = max(0.0, toe[1] + 0.012 - vertex.co.y)
        vertex.co.y -= ahead * 0.85
        vertex.co.x += (toe[0] - vertex.co.x) * min(0.62, ahead * 7)
        vertex.co.z += 5.5 * ahead**2
        vertex.co.z = max(vertex.co.z, 0.002 + 5.5 * ahead**2)
    tip = kit.keep(("tip", side), lambda: min(range(len(data.vertices)), key=lambda i: data.vertices[i].co.y))
    spot = data.vertices[tip].co.copy() + Vector((0, -0.006, 0.014))
    kit.add(data, satin(), zone=zone, bones=person.influences()[used], density=0.7, tint=0.5)
    bell(kit, spot, Vector((0, -0.4, 1)), f"toes-{side}", kit.pick(0.0165, 0.017, 0.02))
    # The cuff is turned down over the ankle.
    count, pointed = kit.pick(30, 20, 10), 5
    places = ((0.02, 0.006), (0.12, 0.014), (0.3, 0.017), (0.36, 0.021), (0.34, 0.03), (0.2, 0.037))
    if kit.detail == "low":
        places = ((0.28, 0.01), (0.34, 0.022), (0.2, 0.036))
    rows = leg_rings(kit, side, places, count)
    along = (kit.bone(f"shin-{side}") - kit.bone(f"foot-{side}")).normalized()
    rows[-1] = [p - along * 0.026 * (0.5 + 0.5 * math.cos(2 * math.pi * j / count * pointed)) for j, p in enumerate(rows[-1])]
    kit.add(kit.sheet(rows), satin(), zone=zone, bones=leg_bones(kit, side, places, count), density=0.8, tint=0.65, shelter=0.5)


def cuff(kit, side, zone):
    """The sleeve ends in a turned-back cuff with points."""
    count = kit.pick(30, 20, 10)
    places = ((1.93, -0.012), (1.93, 0.006), (1.93, 0.019), (1.84, 0.024), (1.68, 0.031))
    if kit.detail == "low":
        places = ((1.93, -0.004), (1.93, 0.02), (1.7, 0.032))
    rows, table = arm_rings(kit, side, places, count)
    along = (kit.bone(f"hand-{side}") - kit.bone(f"forearm-{side}")).normalized()
    rows[-1] = [p - along * 0.024 * (0.5 + 0.5 * math.cos(2 * math.pi * j / count * 5)) for j, p in enumerate(rows[-1])]
    kit.add(kit.sheet(rows), satin(), zone=zone, bones=table, density=0.9, tint=0.65, shelter=0.5)


def points(kit):
    """The skirt of the tunic: eight points in turn of each colour, each with a bell."""
    many, across, down = 8, kit.pick(9, 7, 5), kit.pick(6, 4, 3)
    high = waist(kit) + 0.006
    step = 360 / many
    for k in range(many):
        rows = around_hips(kit, across, down, high, 0.6, lift=0.024 + 0.0025 * (k % 2), flare=0.045, folds=(1, 0.0), arc=(k * step - 1.5, (k + 1) * step + 1.5))
        # From straight sides it narrows to a point.
        for i, row in enumerate(rows):
            t = i / down
            narrow = 1 - 0.93 * smooth(t, 0.22, 1.0) ** 0.8
            centre = (row[across // 2 - 1] + row[across // 2 + 1]) / 2
            rows[i] = [centre.lerp(p, narrow) + Vector((centre.x, centre.y - 0.02, 0)).normalized() * 0.004 * (1 - abs(j / (across - 1) * 2 - 1)) for j, p in enumerate(row)]
        table = with_legs(kit, hang(kit, f"point{k}-", "hips", rows, 2, links=(0.15, 0.55, 1.0), stiffness=0.55, drag=0.34, gravity=0.45, radius=0.03, hits="legs"), rows, 0.4)
        out = Vector((math.sin(math.radians((k + 0.5) * step)), -math.cos(math.radians((k + 0.5) * step)), 0))
        kit.add(kit.sheet(rows, closed=False), satin(), zone=COLOURS[k % 2], faces=out, bones=table, density=1.0, tint=0.55, shelter=0.5)
        inner = [[p - out * 0.005 for p in row] for row in rows]
        kit.add(kit.sheet(inner, closed=False), satin(), zone=COLOURS[k % 2], faces=-out, bones=table, density=0.4, tint=0.3, shelter=0.4)
        if kit.detail != "low":
            line = [row[0] for row in rows] + [row[-1] for row in reversed(rows)]
            weights = [table[i * across] for i in range(down + 1)] + [table[i * across + across - 1] for i in reversed(range(down + 1))]
            strap(kit, [p - out * 0.0025 for p in line], [out] * len(line), 0.0042, 0.004, brass(), lambda _: np.repeat(np.array(weights), kit.pick(8, 4, 3), axis=0), zone="trim", density=0.6, tint=0.6, solid=True)
        bell(kit, rows[-1][across // 2] - Vector((0, 0, 0.012)) - out * 0.002, Vector((0, 0, -1)), table[-1 - across // 2], kit.pick(0.0135, 0.014, 0.017))


def collar(kit):
    """A wide collar cut into eight points, which lie on the shoulders."""
    many = 8
    count = many * kit.pick(6, 4, 2)
    edge = neckline(kit)
    ways = [360 * j / count for j in range(count)]
    # 1 at each point, and 0 between two of them.
    sharp = lambda turn: 1 - abs(((turn / 360 * many) % 1) * 2 - 1)
    rows = []
    for out, up, extra in kit.pick(((-0.006, 0.014, 0.0), (0.006, 0.019, 0.0), (0.024, 0.01, 0.0), (0.045, 0.0, 0.012), (0.062, -0.01, 0.034), (0.074, -0.02, 0.062)), ((-0.006, 0.014, 0.0), (0.012, 0.018, 0.0), (0.045, 0.0, 0.012), (0.074, -0.02, 0.062)), ((-0.004, 0.016, 0.0), (0.03, 0.01, 0.0), (0.074, -0.02, 0.062))):
        row = []
        for turn in ways:
            a = math.radians(turn)
            p = edge(turn) + Vector((math.sin(a), -math.cos(a), 0)) * (out + extra * sharp(turn)) + Vector((0, 0, up - 0.4 * extra * sharp(turn)))
            # It lies on the tunic, wherever that is.
            spot, normal, _, _ = kit.tree("helper-tights").find_nearest(p)
            row.append(p.lerp(spot + normal * (0.028 + kit.pick(0.0, 0.003, 0.007)), smooth(out, 0.012, 0.045)))
        rows.append(row)
    table = soft(kit, flat(rows), 0.035)
    kit.add(kit.sheet(rows), satin(), zone="trim", bones=table, density=1.0, tint=0.55, shelter=0.6)
    if kit.detail != "low":
        under = [[p - Vector((0, 0, 0.0055)) for p in row] for row in rows[-3:]]
        kit.add(kit.sheet([rows[-1], *reversed(under)]), satin(), zone="trim", faces=Vector((0, 0, -1)), bones=soft(kit, flat([rows[-1], *reversed(under)]), 0.035), density=0.5, tint=0.3, shelter=0.4)
    for k in range(many):
        j = round((k + 0.5) / many * count) % count
        spot = rows[-1][j]
        _, normal, _, _ = kit.tree("helper-tights").find_nearest(spot)
        bell(kit, spot + normal * 0.004, Vector((0, 0, -1)), nearest(kit, spot, 0.035), kit.pick(0.0125, 0.013, 0.016))


def hat(kit):
    """A close cap in two colours. Its horns rise from the crown, fall over and end in large bells that swing."""
    skull, half = Skull(kit), kit.pick(32, 20, 10)
    down = kit.pick(10, 6, 4)
    lift = kit.pick(0.015, 0.017, 0.022)
    for n, start in enumerate((0, 180)):
        turns = [start + 180 * j / half for j in range(half + 1)]
        rows = [[skull.at(turn, 89.9 + (hat_line(turn) + 2 - 89.9) * i / down, lift) for turn in turns] for i in range(down + 1)]
        middle_ = Vector((1 if start == 0 else -1, 0, 0.3))
        kit.add(kit.sheet(rows, closed=False), satin(), part="headwear", zone=COLOURS[1 - n], bones="head", faces=middle_, density=0.9, tint=0.5)
    count = kit.pick(64, 40, 20)
    turns = [360 * j / count for j in range(count)]
    # A turned-up band, cut into points.
    peak = lambda j: 9 * (1 - abs(((j / count * 10) % 1) * 2 - 1))
    band = [[skull.at(turn, hat_line(turn) + 12, 0.004) for turn in turns], [skull.at(turn, hat_line(turn), 0.006) for turn in turns], [skull.at(turn, hat_line(turn), lift + 0.008) for turn in turns], [skull.at(turn, hat_line(turn) + 7, lift + 0.009) for turn in turns], [skull.at(turn, hat_line(turn) + 10 + peak(j), lift + 0.007) for j, turn in enumerate(turns)], [skull.at(turn, hat_line(turn) + 9 + peak(j), lift - 0.002) for j, turn in enumerate(turns)]]
    kit.add(kit.sheet(band if kit.detail != "low" else [band[1], band[2], band[4]]), satin(), part="headwear", zone="trim", bones="head", density=1.0, tint=0.6)
    along, around = kit.pick(30, 15, 8), kit.pick(26, 14, 8)
    centre = skull.centre
    top = lambda turn, tilt: skull.at(turn, tilt, lift) - centre
    for name, zone, root, bends, size in (
        ("left", "secondary", top(90, 46), ((0.1, 0.0, 0.1), (0.2, 0.0, 0.1), (0.262, -0.006, -0.01)), 0.088),
        ("right", "primary", top(270, 46), ((-0.1, 0.0, 0.1), (-0.2, 0.0, 0.1), (-0.262, -0.006, -0.01)), 0.088),
        ("back", "trim", top(180, 62), ((0.0, 0.05, 0.135), (0.0, 0.16, 0.16), (0.0, 0.245, 0.06)), 0.08),
    ):
        inside = root * 0.5
        line = kit.curve([centre + inside, centre + root, *(centre + root + Vector(b) for b in bends)], along)
        rows, table = [], []
        joints = [line[round(along * share)] for share in (0.42, 0.62, 0.82, 1.0)]
        chain = kit.chain(f"horn-{name}", "head", joints, stiffness=0.5, drag=0.26, gravity=0.3, radius=0.015)
        across = Vector((0, 1, 0)) if name != "back" else Vector((1, 0, 0))
        for i, spot in enumerate(line):
            t = i / along
            ahead = (line[min(along, i + 1)] - line[max(0, i - 1)]).normalized()
            other = ahead.cross(across).normalized()
            r = size * (1 - 0.86 * smooth(t, 0.15, 1.05)) * (1 + 0.03 * math.sin(i * 2.3))
            rows.append([spot + (across * math.cos(a) + other * math.sin(a)) * r for a in [2 * math.pi * j / around for j in range(around)]])
            place = (t - 0.42) / 0.58 * 3
            shares = {"head": max(0.0, min(1.0, 0.5 - place))}
            for k, bone in enumerate(chain):
                shares[bone] = max(0.0, 1 - abs(place - 0.5 - k)) if k < 2 else max(0.0, min(1.0, place - 1.5))
            table += [kit.row(shares)] * around
        kit.add(kit.sheet(rows), satin(), part="headwear", zone=zone, bones=np.array(table), density=1.0, tint=0.55, shelter=0.5)
        ahead = (line[-1] - line[-2]).normalized()
        bell(kit, line[-1] + ahead * 0.018, ahead, chain[-1], 0.03, "headwear")
