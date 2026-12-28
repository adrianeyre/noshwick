"""The Dinosaur: a soft suit with a pale belly, a long tail that swings, clawed feet, spikes down the back, and a hood that is
the dinosaur's own head, with the face looking out of its mouth."""

import math

import numpy as np
from avatar import person
from kit import paint, plain
from mathutils import Matrix, Vector
from tailor import cloth, flat
from wardrobe import Skull, arm_rings, boot, clear, edging, front, held, middles, nearest, neckline, roll, sleeved, smooth, soft, suit_faces, waist

# The hood goes around the whole head, so there is no room for hair under it.
SETTINGS = {"extras": {"shows": ["head", "hands", "hair"], "covers": "all"}}
TEXTURES = {"high": 2048, "medium": 1024, "low": 512}

fleece = lambda: cloth(weave=52.0, roughness=0.92, bump=0.0018, creases=0.55)
felt = lambda: cloth(weave=95.0, roughness=0.9, bump=0.0009, creases=0.4)
ivory = lambda: paint("#f7f1df", 0.4, edges=0)


def build(kit):
    suit(kit)
    for side in "lr":
        foot(kit, side)
        cuff(kit, side)
    belly(kit)
    tail(kit)
    back(kit)
    collar(kit)
    hood(kit)


def suit(kit):
    """The body, arms and legs in one piece, so that there is no seam at the waist."""
    corners = suit_faces("hips", "spine", "chest", "ribs", "neck", *(f"{bone}-{side}" for bone in ("shoulder", "arm", "forearm", "twist", "thigh", "shin") for side in "lr"))
    data, used = sleeved(kit, "suit", corners[middles(corners)[:, 2] > 0.1], kit.pick(5600, 1900, 540), 0.021, 0.017)
    kit.add(data, fleece(), zone="primary", bones=person.influences()[used], density=0.85, tint=0.5, shelter=0.6)


def spike(kit, spot, out, along, size, bones, part="outfit"):
    """A rounded triangle that stands on edge. along is the way that the row of them runs."""
    out = Vector(out).normalized()
    along = (Vector(along) - out * Vector(along).dot(out)).normalized()
    outline = [(-0.62, -0.25), (0.62, -0.25), (0.6, 0.1), (0.3, 0.66), (0.08, 0.98), (-0.08, 0.98), (-0.34, 0.62), (-0.6, 0.1)]
    if kit.detail == "low":
        outline = [(-0.62, -0.25), (0.62, -0.25), (0.0, 1.0)]
    data = kit.plate([(x * size, z * size) for x, z in outline], size * 0.42, size * 0.16, 2)
    place = Matrix.Translation(spot) @ Matrix((along, out.cross(along), out)).transposed().to_4x4()
    kit.add(data, felt(), zone="trim", part=part, bones=held(kit, data, bones), matrix=place, density=1.0, tint=0.55, shelter=0.5)


def foot(kit, side):
    """A broad foot with three claws, and a leg that is gathered above it."""
    shaft = kit.pick(((0.0, 0.006), (0.08, 0.026), (0.16, 0.034), (0.24, 0.032), (0.32, 0.026), (0.34, 0.012)), ((0.0, 0.006), (0.1, 0.03), (0.24, 0.032), (0.34, 0.014)), ((0.02, 0.018), (0.16, 0.033), (0.33, 0.022)))
    boot(kit, side, fleece(), kit.pick(1000, 340, 110), shaft, lift=0.021, zone="primary", sole=plain("#5a5148", 0.85, 50.0))
    toes = kit.bone(f"toes-{side}")
    # The claws stand on the front edge of the foot, which is wherever the suit's toes end.
    points = kit.body[np.unique(kit.suit_corners())]
    own = points[(points[:, 2] < 0.08) & (points[:, 0] * (1 if side == "l" else -1) > 0)]
    tip = float(own[:, 1].min())
    for k in (-1, 0, 1):
        spot = Vector((toes.x + 0.03 * k, tip - 0.012 + 0.012 * abs(k), 0.032))
        claw = kit.ball((0.026, 0.05, 0.03), kit.pick(16, 18, 20))
        kit.add(claw, ivory(), bones=held(kit, claw, f"toes-{side}"), at=spot, turn=(14, 0, 8 * k), density=1.1, tint=0.6, shelter=0.4)


def cuff(kit, side):
    places = kit.pick(((1.72, 0.004), (1.72, 0.022), (1.76, 0.027), (1.88, 0.027), (1.92, 0.022), (1.9, 0.006), (1.88, -0.012)), ((1.72, 0.006), (1.74, 0.026), (1.9, 0.026), (1.89, 0.004), (1.88, -0.012)), ((1.72, 0.016), (1.76, 0.027), (1.91, 0.024), (1.9, -0.004)))
    rows, table = arm_rings(kit, side, places, kit.steps(26, 9))
    kit.add(kit.sheet(rows), felt(), zone="secondary", bones=table, density=0.9, tint=0.5, shelter=0.6)


def belly(kit):
    """A pale patch down the front in broad folds, like the scales on a lizard's belly."""
    low, high = waist(kit) - 0.075, kit.joints["ribs"][2] + 0.055
    bands, fine, across = kit.pick(6, 6, 4), kit.pick(3, 2, 1), kit.pick(15, 9, 5)
    rows = []
    for k in range(bands):
        for n in range(fine + 1):
            t = (k + n / fine) / bands
            z = high + (low - high) * t
            wide = (0.05 + 0.047 * math.sin(math.pi * min(1.0, 0.12 + t * 0.78)))
            # Each fold hangs over the one below it.
            lift = kit.pick(0.0265, 0.029, 0.036) + (0.0075 if kit.detail != "low" else 0.004) * (n / fine) ** 0.8
            row = [front(kit, wide * s, z, lift - 0.011 * abs(s) ** 6)[0] for s in [j / (across - 1) * 2 - 1 for j in range(across)]]
            rows.append(row)
    kit.add(kit.sheet(rows, closed=False), felt(), zone="secondary", faces=Vector((0, -1, 0)), bones=soft(kit, flat(rows)), density=1.1, tint=0.6, shelter=0.8)


def tail_path(kit):
    """The middle of the tail, from inside the hips to its tip, and how thick it is."""
    high = waist(kit) - 0.115
    y = front(kit, 0, high, 0.0, True)[0].y
    many = kit.pick(22, 13, 7)
    line = kit.curve([(0, y - 0.085, high + 0.03), (0, y + 0.02, high - 0.025), (0, y + 0.13, high - 0.13), (0, y + 0.27, high - 0.215), (0, y + 0.4, high - 0.205), (0, y + 0.49, high - 0.13)], many)
    return line, [0.012 + 0.088 * (1 - (i / many)) ** 0.85 for i in range(many + 1)]


def tail(kit):
    line, sizes = tail_path(kit)
    many, count = len(line) - 1, kit.pick(24, 14, 8)
    rows, frames = [], []
    for i, spot in enumerate(line):
        ahead = (line[min(many, i + 1)] - line[max(0, i - 1)]).normalized()
        side = Vector((1, 0, 0))
        up = side.cross(ahead)
        frames.append((ahead, up))
        rows.append([spot + (side * math.sin(a) + up * math.cos(a)) * sizes[i] for a in [2 * math.pi * j / count for j in range(count)]])
    rows.append([line[-1] + frames[-1][0] * 0.01] * count)
    joints = [line[round(many * share)] for share in (0.2, 0.42, 0.62, 0.82, 1.0)]
    chain = kit.chain("tail", "hips", joints, stiffness=0.62, drag=0.3, gravity=0.12, radius=0.05)

    def weights(share):
        place = (share - 0.2) / 0.8 * len(chain)
        shares = {"hips": max(0.0, min(1.0, 0.5 - place))}
        for k, name in enumerate(chain):
            last = k == len(chain) - 1
            shares[name] = max(0.0, min(1.0, place - k + 0.5)) if last else max(0.0, 1 - abs(place - 0.5 - k))
        return kit.row(shares)

    table = np.array([weights(min(1.0, i / many)) for i in range(len(rows)) for _ in range(count)])
    kit.add(kit.sheet(rows), fleece(), zone="primary", bones=table, density=1.0, tint=0.5, shelter=0.6)
    # The pale underside is a strip of its own.
    under = [[line[i] + (Vector((1, 0, 0)) * math.sin(a) + frames[i][1] * math.cos(a)) * (sizes[i] + (0.0035 if abs(k) < 2 else -0.003)) for k in range(-2, 3) for a in [math.pi + k * 0.36]] for i in range(kit.pick(3, 2, 1), many + 1)]
    first = kit.pick(3, 2, 1)
    kit.add(kit.sheet(under, closed=False), felt(), zone="secondary", faces=Vector((0, 0.2, -1)), bones=np.array([weights((first + i) / many) for i in range(len(under)) for _ in range(5)]), density=0.8, tint=0.6, shelter=0.4)
    spikes = ((0.25, 0.046), (0.4, 0.043), (0.54, 0.039), (0.67, 0.034), (0.79, 0.029), (0.9, 0.023))
    for share, size in spikes if kit.detail != "low" else ((0.3, 0.05), (0.52, 0.042), (0.74, 0.034)):
        i = min(many - 1, round(share * many))
        ahead, up = frames[i]
        spike(kit, line[i] + up * sizes[i] * 0.97, up, ahead, size, weights(i / many))


def back(kit):
    """The spikes between the hood and the tail."""
    low, high = waist(kit) - 0.03, kit.joints["ribs"][2] + 0.05
    many = kit.pick(4, 4, 3)
    for k in range(many):
        z = high + (low - high) * k / (many - 1)
        spot, out = front(kit, 0, z, 0.02, True)
        spike(kit, spot, Vector((0, out.y, out.z * 0.4)), Vector((0, 0, -1)), 0.047, nearest(kit, spot))


def collar(kit):
    """A thick fold of the suit that the hood goes into."""
    rings = ((-0.01, 0.012), (0.004, 0.034), (0.022, 0.038), (0.039, 0.024), (0.045, 0.004), (0.034, -0.016), (0.02, -0.026))
    roll(kit, fleece(), kit.pick(rings, (rings[0], rings[1], rings[3], rings[4], rings[6]), (rings[0], rings[2], rings[4], rings[6])), zone="primary", count=44, tint=0.45, soften=0.05)


def hood(kit):
    """The dinosaur's head: the hood swells into a snout above the brow, with teeth along its edge."""
    skull = Skull(kit, faces=True, lowest=-66)
    head = {"part": "headwear", "bones": "head"}
    count, down = kit.pick(72, 44, 22), kit.pick(20, 12, 7)
    turns = [360 * j / count for j in range(count)]
    around = lambda turn: abs((turn + 180) % 360 - 180)
    brow = lambda turn: -2 - 60 * smooth(around(turn), 46, 78)
    # The snout reaches forwards, and the back of the head is fuller than the skull.
    def lift(turn, tilt):
        snout = 0.088 * math.exp(-((around(turn) / 40) ** 2.4)) * math.exp(-(((tilt - 6) / 25) ** 2))
        jowl = 0.012 * smooth(around(turn), 50, 90)
        return kit.pick(0.018, 0.021, 0.028) + snout + jowl * smooth(tilt, -62, -30)
    at = lambda turn, tilt, more=0.0: skull.at(turn, tilt, lift(turn, tilt) + more)
    shell = [[at(turn, 89.5 + (brow(turn) - 89.5) * (i / down) ** 0.92) for turn in turns] for i in range(down + 1)]
    kit.add(kit.sheet(shell), fleece(), zone="primary", density=1.0, tint=0.5, **head)
    # The roof of the mouth joins its edge to the lining.
    roof = [shell[-1], [skull.at(turn, brow(turn) + 0.5, 0.0065) for turn in turns]]
    kit.add(kit.sheet(roof), felt(), zone="secondary", faces=Vector((0, 0, -1)), density=0.7, tint=0.5, shelter=0.3, **head)
    steps = kit.pick(7, 5, 3)
    lining = [[skull.at(turn, brow(turn) + (89.5 - brow(turn)) * i / steps, 0.007) for turn in turns] for i in range(steps + 1)]
    kit.add(kit.sheet(lining), felt(), zone="secondary", faces="in", density=0.4, tint=0.3, shelter=0.5, **head)
    edging(kit, [at(turn, brow(turn), -0.002) for turn in turns], kit.pick(0.0062, 0.0065, 0.008), felt(), "head", zone="secondary", part="headwear", closed=True, density=0.8, tint=0.7)

    # Down inside the collar, so that no neck shows when the head bows.
    edge, fine = neckline(kit), kit.pick(6, 4, 3)
    neck, table = [], []
    for i in range(fine + 1):
        t, row = i / fine, []
        for turn in turns:
            start = skull.at(turn, -61, 0.004)
            end = edge(turn) + Vector((math.sin(math.radians(turn)), -math.cos(math.radians(turn)), 0)) * 0.005 + Vector((0, 0, 0.004))
            row.append(clear(kit, start.lerp(end, t), 0.003))
        neck.append(row)
        table.append(soft(kit, row) * t + kit.row({"head": 1 - t}) if kit.average else 0)
    kit.add(kit.sheet(neck), fleece(), zone="primary", part="headwear", bones=np.concatenate(table) if kit.average else "head", density=0.4, tint=0.4, shelter=0.3)

    # Teeth hang from the upper jaw.
    for k in kit.pick(range(-4, 5), range(-4, 5), range(-2, 3)):
        turn = k * kit.pick(9.6, 9.6, 18)
        spot = at(turn, brow(turn), -0.004)
        size = 0.012 if k % 2 == 0 else 0.0095
        tooth = kit.lathe([(0.0, -size * 2.2), (size * 0.45, -size * 1.5), (size, 0.0), (size * 0.8, size * 0.5), (0.0, size * 0.6)] if kit.detail != "low" else [(0.0, -size * 2.4), (size * 1.2, 0.0), (0.0, size * 0.5)], 12 if kit.detail == "high" else 16, sharp=80)
        kit.add(tooth, ivory(), at=spot, scale=(1, 0.75, 1), density=1.1, tint=0.7, shelter=0.3, **head)
    for way_ in (-1, 1):
        # Nostrils, and round eyes that bulge from the top of the head.
        if kit.detail != "low":
            nose = at(way_ * 11, 19, -0.002)
            hole = kit.ball((0.015, 0.01, 0.011), 14)
            kit.add(hole, plain("#3a3230", 0.8), at=nose, density=1.0, tint=0.3, shelter=0.2, **head)
        spot = at(way_ * 34, 41, 0.004)
        out = (spot - skull.centre).normalized()
        kit.add(kit.ball((0.082, 0.075, 0.082), kit.pick(24, 24, 28)), fleece(), zone="primary", at=spot, density=1.0, tint=0.55, **head)
        gaze = Vector((way_ * 0.25, -1, 0.12)).normalized()
        kit.add(kit.ball((0.06, 0.06, 0.06), kit.pick(22, 22, 28)), ivory(), at=spot + gaze * 0.0165 + out * 0.004, density=1.3, tint=0.7, shelter=0.3, **head)
        kit.add(kit.ball((0.032, 0.02, 0.038), kit.pick(18, 18, 24)), paint("#262329", 0.12, edges=0), at=spot + gaze * 0.04 + out * 0.004, density=1.4, tint=0.4, shelter=0.0, **head)
        if kit.detail != "low":
            kit.add(kit.ball((0.0095, 0.006, 0.0095), 12), paint("#ffffff", 0.2, edges=0), at=spot + gaze * 0.0485 + out * 0.004 + Vector((0.006, 0, 0.0095)), density=1.0, shelter=0.0, **head)
    # The first spikes, from the top of the head to the nape.
    for turn, tilt, size in kit.pick(((0, 66, 0.042), (180, 84, 0.052), (180, 55, 0.056), (180, 27, 0.054), (180, 0, 0.05), (180, -27, 0.045)), ((0, 66, 0.042), (180, 84, 0.052), (180, 55, 0.056), (180, 27, 0.054), (180, 0, 0.05), (180, -27, 0.045)), ((180, 84, 0.055), (180, 45, 0.06), (180, 5, 0.056))):
        spot, near = at(turn, tilt, -0.004), at(turn, tilt - 6 if turn else tilt + 6, -0.004)
        spike(kit, spot, spot - skull.centre, near - spot, size, "head", "headwear")
