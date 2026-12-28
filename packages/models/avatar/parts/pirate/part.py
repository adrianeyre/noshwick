"""The Pirate: a long open coat with wide cuffs over a shirt and sash, bucket boots, and a three-cornered hat.

The coat's body and sleeves are one piece of MakeHuman's loose suit, so no seam can open at the shoulders. Its skirts,
lapels and cuffs are built around the body and hide the edges of that piece.
"""

import math

import numpy as np
from avatar import person
from head import hat_line, lock, measures, moved, scalp
from kit import paint
from mathutils import Matrix, Vector
from tailor import bead, body_rings, cloth, facing, flat, leather, level, limb, loop, middle, star

SETTINGS = {"extras": {"shows": ["head", "hands", "hair"], "covers": "hair"}}
TEXTURES = {"high": 2048, "medium": 1024, "low": 512}

NAMES = list(person.SKELETON)
LINEN = "#efe6d2"
gold = lambda: paint("#e3d9c4", 0.32, 0.55, 0.5)
linen = lambda: cloth(LINEN, 80.0, 0.85, 0.0008, 0.45)
boot = lambda: leather("#4a3024", 0.46)


def build(kit):
    # Nothing needs its back drawn, because whatever can be seen from inside has a lining.
    breeches(kit)
    shirt(kit)
    coat(kit)
    lapels(kit)
    collar(kit)
    skirts(kit)
    belt(kit)
    for side in "lr":
        cuff(kit, side)
        boots(kit, side)
    cravat(kit)
    hat(kit)


def suit_faces(*bones, least=0.5):
    """The corners of the loose suit that follow some bones."""
    corners = person.DATA["faces/helper-tights"]
    share = person.influences()[:, [NAMES.index(b) for b in bones]].sum(1)
    return corners[share[corners].mean(1) > least]


def middles(corners):
    return person.average()[corners].mean(1)


def waist(kit):
    return kit.joints["spine"][2] + 0.03


def front(kit, x, z, lift):
    """A point on the front of the chest, `lift` in front of the loose suit."""
    for step in range(12):
        # Beside the neck, and beside a slight waist, there may be no cloth here, only a little lower or nearer.
        spot, normal, _, _ = kit.tree("helper-tights").ray_cast(Vector((x * 0.95**step, -1, z - 0.003 * step)), Vector((0, 1, 0)))
        if spot is not None and normal.y < 0:
            break
    out = (Vector((normal.x * 0.6, normal.y, normal.z * 0.6)) if normal.y < 0 else Vector((0, -1, 0))).normalized()
    return spot + out * lift


def soft_weights(kit, points, soften=0.03):
    """Weights of the skin nearby. Only the average body needs them."""
    return kit.skin_weights(points, soften) if kit.average else "ribs"


def button(kit, spot, out, bones, size=0.0105, **options):
    """A domed gold button. bones is one row of weights, or the name of a bone."""
    around = [2 * math.pi * k / kit.pick(14, 8, 5) for k in range(kit.pick(14, 8, 5))]
    dome_ = [(1.0, 0.0), (0.92, 0.32), (0.55, 0.62), (0.01, 0.72)] if kit.detail == "high" else [(1.0, 0.0), (0.7, 0.5), (0.01, 0.72)]
    data = kit.sheet([[Vector((math.sin(a) * wide, 0.05 - rise, math.cos(a) * wide)) * size for a in around] for wide, rise in dome_])
    if not isinstance(bones, str):
        bones = np.tile(bones, (len(data.vertices), 1))
    kit.add(data, gold(), zone="trim", bones=bones, matrix=facing(spot, out), density=1.3, tint=0.7, faces=Vector((0, -1, 0)), **options)


def bordered(kit, rows, table, width=0.0055, depth=0.004, sides=(True, True, True)):
    """A tube along the left, bottom and right edges of a sheet, which finishes cloth that has two layers."""
    down, across = len(rows) - 1, len(rows[0])
    edge = []
    if sides[0]:
        edge += [(i, 0) for i in range(down + 1)]
    if sides[1]:
        edge += [(down, j) for j in range(1 if sides[0] else 0, across)]
    if sides[2]:
        edge += [(i, across - 1) for i in range(down - 1, -1, -1)]
    line = [rows[i][j] for i, j in edge]
    turns, tube, weights = kit.pick(8, 4, 3), [], []
    for n, spot in enumerate(line):
        i, j = edge[n]
        ahead = (line[min(len(line) - 1, n + 1)] - line[max(0, n - 1)]).normalized()
        along = rows[i][min(across - 1, j + 1)] - rows[i][max(0, j - 1)]
        up = rows[min(down, i + 1)][j] - rows[max(0, i - 1)][j]
        out = along.cross(up).normalized()
        out = (out - ahead * out.dot(ahead)).normalized()
        side = ahead.cross(out)
        tube.append([spot + out * math.cos(a) * depth + side * math.sin(a) * width for a in [2 * math.pi * k / turns for k in range(turns)]])
        weights += [table[i * across + j]] * turns
    kit.add(kit.sheet(tube), gold(), zone="trim", bones=np.array(weights), density=0.9, tint=0.6, shelter=0.5)


def breeches(kit):
    corners = suit_faces("hips", "spine", "thigh-l", "thigh-r", "shin-l", "shin-r")
    spots = middles(corners)
    corners = corners[(spots[:, 2] < waist(kit.first) + 0.01) & (spots[:, 2] > 0.23)]
    data, used = kit.surface("breeches", corners, kit.pick(1300, 340, 120), lift=0.006)
    kit.add(data, cloth("#b9a88c"), bones=person.influences()[used], tint=0.5, density=0.5)


def shirt(kit):
    """Linen, only where the open coat shows it, with a sash around the waist."""
    corners = suit_faces("hips", "spine", "chest", "ribs", "shoulder-l", "shoulder-r", "neck")
    spots = middles(corners)
    normal = kit.first.normals()[corners].mean(1)
    corners = corners[(spots[:, 2] > waist(kit.first) - 0.02) & (np.abs(spots[:, 0]) < 0.115) & ((normal[:, 1] < 0.1) | (spots[:, 2] > 1.05))]
    data, used = kit.surface("shirt", corners, kit.pick(None, 300, 80), lift=0.004)
    kit.add(data, linen(), bones=person.influences()[used], tint=0.55, density=0.9)

    across, high = kit.pick(19, 9, 5), waist(kit)
    rows, tall = [], [(-0.005, 0.007), (0.012, 0.013), (0.03, 0.011), (0.048, 0.013), (0.064, 0.011), (0.074, 0.003)]
    for rise, lift in tall if kit.detail != "low" else [tall[0], tall[2], tall[-1]]:
        # Folds run across it, a little lower on one side.
        rows.append([front(kit, s * (opening(high + rise, kit) + 0.02), high + rise + 0.012 * s, lift + 0.002) for s in [j / (across - 1) * 2 - 1 for j in range(across)]])
    kit.add(kit.sheet(rows, closed=False), cloth(), zone="secondary", faces=Vector((0, -1, 0)), bones=soft_weights(kit, flat(rows)), tint=0.55, density=1.0)


def opening(z, kit):
    """Half the width of the coat's opening at a height."""
    t = max(0.0, min(1.0, (z - waist(kit)) / 0.3))
    return 0.04 + 0.03 * math.sin(math.pi * min(1, t * 1.1) * 0.6)


def coat(kit):
    corners = suit_faces("spine", "chest", "ribs", "shoulder-l", "shoulder-r", "neck", "arm-l", "arm-r", "forearm-l", "forearm-r", "twist-l", "twist-r")
    spots = middles(corners)
    normal = kit.first.normals()[corners].mean(1)
    wide = np.array([opening(z, kit.first) for z in spots[:, 2]]) + 0.012
    is_open = (np.abs(spots[:, 0]) < wide) & (normal[:, 1] < 0) & (spots[:, 1] < 0.03)
    corners = corners[~is_open & (spots[:, 2] > waist(kit.first) - 0.03)]
    data, used = kit.surface("coat", corners, kit.pick(None, 1000, 300), lift=0.015)
    arms = person.influences()[used][:, [NAMES.index(f"{bone}-{side}") for bone in ("arm", "forearm", "twist") for side in "lr"]].sum(1)
    for vertex, way_, share in zip(data.vertices, kit.normals()[used], arms):
        # The arms are thicker than the loose suit, so sleeves are measured from the skin instead.
        if share > 0:
            spot, out, _, _ = kit.tree("body").find_nearest(vertex.co)
            vertex.co += Vector(way_) * max(0.0, 0.012 - (vertex.co - spot).dot(out)) * float(share)
    kit.add(data, cloth(), zone="primary", bones=person.influences()[used], tint=0.5, density=0.9, shelter=0.6)


def lapels(kit):
    """Turned-back edges, which show the lining and cover the cut edge of the coat."""
    low, high = waist(kit) + 0.004, kit.joints["ribs"][2] + 0.082
    down = kit.pick(14, 8, 5)
    for way_ in (1, -1):
        rows = []
        for i in range(down + 1):
            t = i / down
            z = low + (high - low) * t
            inner = opening(z, kit)
            # Widest at the chest, with a notch below the collar.
            wide = 0.022 + 0.031 * math.sin(math.pi * min(1, t * 1.15) * 0.62) ** 1.3 - 0.016 * max(0, (t - 0.88) / 0.12)
            section = [(0.004, 0.005), (0, 0.019), (wide * 0.3, 0.0255), (wide * 0.7, 0.0265), (wide, 0.0245), (wide + 0.001, 0.014)]
            if kit.detail == "low":
                section = [section[0], section[1], section[4], section[5]]
            rows.append([front(kit, way_ * (inner + x), z, lift) for x, lift in section])
        table = soft_weights(kit, flat(rows))
        kit.add(kit.sheet(rows, closed=False), cloth(creases=0.3), zone="secondary", faces=Vector((0, -1, 0)), bones=table, tint=0.45, density=1.2, shelter=0.5)
        if kit.detail == "low":
            continue
        line = [row[4] for row in rows]
        data = bead(kit, line, 0.0036)
        points = np.array([tuple(v.co) for v in data.vertices])
        kit.add(data, gold(), zone="trim", bones=soft_weights(kit, points), density=0.9, tint=0.6, shelter=0.5)
        for t in (0.2, 0.45, 0.7)[: kit.pick(3, 3, 0)]:
            i = round(down * t)
            spot = rows[i][3] + (rows[i][4] - rows[i][3]) * 0.1
            hold = kit.skin_weights(np.array([tuple(spot)]), 0.03)[0] if kit.average else "ribs"
            button(kit, spot, (way_ * 0.25, -1, 0.05), hold)


def neckline(kit):
    """The top edge of the loose suit, as a function from a direction around the neck to a point."""
    def choose():
        corners = person.DATA["faces/helper-tights"]
        sides = np.sort(np.concatenate([corners[:, [i, (i + 1) % 4]] for i in range(4)]), axis=1)
        edges, count = np.unique(sides, axis=0, return_counts=True)
        ends = np.unique(edges[(count == 1) & (edges[:, 0] != edges[:, 1])])
        places = person.average()[ends]
        return ends[(places[:, 2] > 1.0) & (np.abs(places[:, 0]) < 0.15)]

    ring = kit.keep("neckline", choose)
    start = kit.first.body[ring]
    turns = np.degrees(np.arctan2(start[:, 0], -(start[:, 1] - start[:, 1].mean()))) % 360
    order = np.argsort(turns)
    turns, places = turns[order], kit.body[ring][order]

    def at(turn):
        return Vector([float(np.interp(turn % 360, turns, places[:, axis], period=360)) for axis in range(3)])

    return at


def collar(kit):
    """The coat's collar, turned down over a small stand-up one of linen."""
    edge = neckline(kit)
    count = kit.steps(40, 12)
    out = lambda turn: Vector((math.sin(math.radians(turn)), -math.cos(math.radians(turn)), 0))
    ring = [360 * j / count for j in range(count)]
    band = [[edge(a) + out(a) * lift + Vector((0, 0, rise)) for a in ring] for lift, rise in ((0.006, -0.014), (0.008, 0.004), (0.008, 0.012), (0.002, 0.012), (0.0, 0.0))]
    kit.add(kit.sheet(band), linen(), bones=soft_weights(kit, flat(band)), tint=0.6, density=0.9)

    across = kit.pick(31, 17, 9)
    rows = []
    for lift, rise in ((0.006, -0.006), (0.012, 0.018), (0.02, 0.024), (0.03, 0.017), (0.048, -0.014), (0.05, -0.03), (0.036, -0.034)):
        row = []
        for j in range(across):
            turn = 52 + (360 - 104) * j / (across - 1)
            back = 0.5 - 0.5 * math.cos(math.radians(turn))
            p = edge(turn) + out(turn) * lift * (0.8 + 0.25 * back) + Vector((0, 0, rise * (0.5 + 0.5 * back)))
            row.append(p)
        rows.append(row)
    if kit.detail == "low":
        rows = [rows[0], rows[2], rows[5]]
    # Never inside the shoulders of the coat.
    tree = kit.tree("helper-tights")
    for row in rows[2:]:
        for j, p in enumerate(row):
            spot, normal, _, _ = tree.find_nearest(p)
            short = 0.021 - (p - spot).dot(normal)
            if short > 0:
                row[j] = p + normal * short
    table = soft_weights(kit, flat(rows))
    kit.add(kit.sheet(rows, closed=False), cloth(creases=0.3), zone="secondary", bones=table, tint=0.45, density=1.1, shelter=0.5, faces=Vector((0, 0, 1)))


CHAINS = 8


def skirts(kit):
    """The coat below the belt: open at the front, and wide enough for every step."""
    across, down = kit.pick(53, 25, 13), kit.pick(13, 7, 4)
    high, hem = waist(kit) + 0.004, 0.34
    heights = [high + (hem - high) * i / down for i in range(down + 1)]
    centre = middle(kit, high)
    centres = [centre + (kit.joints["hips"][1] - 0.02 - centre) * min(1.0, i / down * 1.6) for i in range(down + 1)]
    around_ = 72
    _, tight = body_rings(kit, heights, around_, 0.024, centres)

    def reach(i, turn):
        place = (turn % 360) / 360 * around_
        k, part = int(place) % around_, place - int(place)
        return max(ring[k] * (1 - part) + ring[(k + 1) % around_] * part for ring in tight[: i + 1])

    rows = []
    for i, z in enumerate(heights):
        t = i / down
        start = 15 + 17 * t
        row = []
        for j in range(across):
            turn = start + (360 - 2 * start) * j / (across - 1)
            a = math.radians(turn)
            back = 0.5 - 0.5 * math.cos(a)
            fold = 0.013 * math.cos(a * 8) * t**0.8
            r = reach(i, turn) + 0.012 * min(1, t * 5) + (0.055 + 0.03 * back) * t**0.85 + fold
            row.append(Vector((math.sin(a) * r, centres[i] - math.cos(a) * r, z - 0.012 * back * t)))
        rows.append(row)
    chains = []
    for c in range(CHAINS):
        j = round(c * (across - 1) / (CHAINS - 1))
        chains.append(kit.chain(f"coat{c}", "hips", [rows[round(down * share)][j] for share in (0.16, 0.45, 0.72, 1.0)], stiffness=0.5, drag=0.33, gravity=0.55, radius=0.026, hits="legs"))
    table = []
    for i in range(down + 1):
        drop = max(0.0, (i / down - 0.12) / 0.88)
        held = min(1.0, drop * 4)
        spot = drop * 3 - 0.5
        low = max(0, min(2, math.floor(spot)))
        blend = max(0.0, min(1.0, spot - low))
        for j in range(across):
            place = j / (across - 1) * (CHAINS - 1)
            left = min(CHAINS - 2, int(place))
            shares = {"hips": 1 - held}
            for chain, part in ((chains[left], 1 - place + left), (chains[left + 1], place - left)):
                for bone, share in ((chain[low], 1 - blend), (chain[min(2, low + 1)], blend)):
                    shares[bone] = shares.get(bone, 0) + held * part * share
            table.append(kit.row(shares))
    table = np.array(table)
    kit.add(kit.sheet(rows, closed=False), cloth(), zone="primary", bones=table, tint=0.5, density=0.85)
    inner = inside(rows, 0.006)
    kit.add(kit.sheet(inner, closed=False), cloth(), zone="secondary", faces="in", bones=table, tint=0.35, density=0.45, shelter=0.5)
    centred = [[(p + q) / 2 for p, q in zip(a, b)] for a, b in zip(rows, inner)]
    bordered(kit, centred, table, 0.0075, 0.0055)
    # Pocket flaps with a button on each hip.
    if kit.detail != "low":
        for turn_share in (0.27, 0.73):
            j, i = round((across - 1) * turn_share), round(down * 0.36)
            here = rows[i][j]
            aside = (rows[i][min(across - 1, j + 1)] - rows[i][j - 1]).normalized()
            up = (rows[i - 1][j] - rows[i + 1][j]).normalized()
            out = up.cross(aside)
            if out.x * here.x < 0:
                out = -out
            row = table[i * across + j]
            flap = kit.plate([(-0.042, 0.02), (0.042, 0.02), (0.042, -0.01), (0.022, -0.022), (0, -0.028), (-0.022, -0.022), (-0.042, -0.01)], 0.008, 0.0035, 2)
            kit.add(flap, cloth(), zone="primary", bones=np.tile(row, (len(flap.vertices), 1)), matrix=facing(here + out * 0.005, out, up), tint=0.75, density=1.0)
            button(kit, here + out * 0.0105 - up * 0.012, out, row, 0.008)


def inside(rows, depth):
    """The same open sheet, moved towards the body."""
    result = []
    for i, row in enumerate(rows):
        moved_ = []
        for j, p in enumerate(row):
            along = rows[min(len(rows) - 1, i + 1)][j] - rows[max(0, i - 1)][j]
            side = row[min(len(row) - 1, j + 1)] - row[max(0, j - 1)]
            out = along.cross(side).normalized()
            if out.dot(Vector((p.x, p.y - 0.03, 0))) < 0:
                out = -out
            moved_.append(p - out * depth)
        result.append(moved_)
    return result


def belt(kit):
    count = kit.steps(52, 12)
    high = waist(kit)
    y = middle(kit, high)
    heights = [high + 0.022, high + 0.008, high - 0.01, high - 0.026]
    _, reach = body_rings(kit, heights, count, 0.031, [y] * 4)
    widest = [max(ring[j] for ring in reach) for j in range(count)]
    rows = [level([r + bulge for r in widest], y, z) for z, bulge in zip([heights[0], *heights, heights[-1]], (-0.03, 0.0, 0.006, 0.006, 0.0, -0.03))]
    kit.add(kit.sheet(rows), leather("#5d3a26"), bones=soft_weights(kit, flat(rows)) if kit.average else "hips", tint=0.5, density=1.1)
    # A large square buckle.
    spot = Vector((0, y - widest[0] - 0.0095, high - 0.002))
    hold = kit.row({"hips": 0.5, "spine": 0.5})
    w, h, r = 0.036, 0.031, 0.0058
    corners = [(-w, -h), (0, -h), (w, -h), (w, 0), (w, h), (0, h), (-w, h), (-w, 0)]
    if kit.detail != "low":
        corners = [(x * (0.94 if x and z else 1), z * (0.94 if x and z else 1)) for x, z in corners]
    buckle = loop(kit, [spot + Vector((x, 0, z)) for x, z in corners], r)
    kit.add(buckle, gold(), zone="trim", bones=np.tile(hold, (len(buckle.vertices), 1)), density=1.8, tint=0.65)
    pin = kit.tube([spot + Vector((0, -0.002, 0)), spot + Vector((w * 0.5, -0.006, 0)), spot + Vector((w, -0.006, 0))], [0.0035, 0.0035], segments=8, along=4)
    kit.add(pin, gold(), zone="trim", bones=np.tile(hold, (len(pin.vertices), 1)), density=1.4, tint=0.6)


def cuff(kit, side):
    """A wide cuff folded back to the middle of the forearm, over a linen frill."""
    count = kit.steps(28, 8)
    elbow, wrist = kit.bone(f"forearm-{side}"), kit.bone(f"hand-{side}")
    ring = lambda share, lift: limb(kit, elbow, wrist, share, count, lift)
    profile = [(0.93, 0.004), (0.95, 0.02), (0.93, 0.029), (0.8, 0.033), (0.62, 0.039), (0.46, 0.046), (0.44, 0.041), (0.5, 0.018)]
    if kit.detail == "low":
        profile = [profile[0], profile[2], profile[5], profile[7]]
    rows = eased([ring(share, lift) for share, lift in profile])
    hold = kit.row({f"forearm-{side}": 0.35, f"twist-{side}": 0.65})
    everywhere = lambda data: np.tile(hold, (len(data.vertices), 1))
    data = kit.sheet(rows)
    kit.add(data, cloth(creases=0.4), zone="secondary", bones=everywhere(data), tint=0.5, density=1.2, shelter=0.5)
    if kit.detail != "low":
        data = loop(kit, rows[5], 0.0042)
        kit.add(data, gold(), zone="trim", bones=everywhere(data), density=0.9, tint=0.6)
        # Three buttons along the outside.
        outside = Vector((1 if side == "l" else -1, -0.35, 0.6)).normalized()
        centre = sum(rows[4], Vector()) / count
        j = kit.keep(("cuff", side), lambda: max(range(count), key=lambda k: (rows[4][k] - centre).normalized().dot(outside)))
        for a, b, share in ((3, 4, 0.0), (3, 4, 0.75), (4, 5, 0.5)):
            spot = rows[a][j].lerp(rows[b][j], share)
            beside = rows[a][(j + 1) % count] - rows[a][j - 1]
            out = beside.cross(rows[5][j] - rows[3][j]).normalized()
            if out.dot(spot - centre) < 0:
                out = -out
            button(kit, spot + out * 0.001, out, hold, 0.0085)
    # The frill falls over the back of the hand.
    ends = []
    heading = (wrist - elbow).normalized()
    start = ring(0.9, 0.002)
    middle_ = sum(start, Vector()) / count
    for along, lift, wave in ((0.0, 0.001, 0), (0.012, 0.006, 0.001), (0.026, 0.014, 0.005), (0.027, 0.011, 0.005), (0.01, 0.0, 0.0)):
        ends.append([p + (p - middle_).normalized() * (lift + wave * math.cos(j * math.pi * kit.pick(0.5, 1, 1))) + heading * along for j, p in enumerate(start)])
    if kit.detail == "low":
        ends = [ends[0], ends[2], ends[4]]
    data = kit.sheet(ends)
    bones = np.tile(kit.row({f"twist-{side}": 0.5, f"hand-{side}": 0.5}), (len(data.vertices), 1))
    kit.add(data, linen(), bones=bones, tint=0.6, density=1.0, shelter=0.5)


def eased(rows):
    """Evens out the last wobbles of the measured arm around each ring."""
    return [[(row[j - 1] + row[j] * 2 + row[(j + 1) % len(row)]) / 4 for j in range(len(row))] for row in rows]


def boots(kit, side):
    corners = suit_faces(f"foot-{side}", f"toes-{side}", f"shin-{side}")
    corners = corners[middles(corners)[:, 2] < 0.27]
    data, used = kit.surface(f"boot-{side}", corners, kit.pick(1100, 340, 130), lift=0.012)
    for vertex in data.vertices:
        vertex.co.z = max(vertex.co.z, 0.002)
        # A blunt, slightly raised toe.
        ahead = max(0.0, kit.joints[f"toes-{side}"][1] - vertex.co.y)
        vertex.co.z += 1.2 * ahead**2
    kit.add(data, boot(), bones=person.influences()[used], density=0.7, tint=0.5)
    ankle, knee = kit.bone(f"foot-{side}"), kit.bone(f"shin-{side}")
    count = kit.steps(32, 9)
    ring = lambda share, lift: limb(kit, ankle, knee, share, count, lift, leg=True)
    # The top spreads out below the knee and folds down again.
    profile = [(0.4, 0.008), (0.5, 0.014), (0.64, 0.018), (0.76, 0.027), (0.83, 0.036), (0.85, 0.043), (0.83, 0.05), (0.72, 0.051), (0.56, 0.05), (0.54, 0.045), (0.58, 0.028)]
    if kit.detail == "low":
        profile = [profile[i] for i in (0, 2, 5, 8, 10)]
    if kit.detail == "medium":
        profile = [profile[i] for i in (0, 2, 4, 5, 6, 8, 10)]
    rows = eased([ring(share, lift) for share, lift in profile])
    kit.add(kit.sheet(rows), leather("#6d4630", 0.5), bones=f"shin-{side}", density=0.8, tint=0.5)
    # The boot closes behind the fold, so that nobody sees down into it.
    inner = eased([ring(share, lift) for share, lift in ((0.85, 0.043), (0.72, 0.022), (0.6, 0.008))])
    # A floor inside it, for when the knee bends away from the edge.
    floor = sum(inner[-1], Vector()) / count
    inner.append([floor + (p - floor) * 0.05 for p in inner[-1]])
    kit.add(kit.sheet(inner), boot(), faces="in", bones=f"shin-{side}", density=0.4, tint=0.3)
    if kit.detail != "low":
        kit.add(loop(kit, rows[kit.pick(8, 5, 3)], 0.0036), leather("#4a3024", 0.5), bones=f"shin-{side}", density=0.7, tint=0.5)
        # A strap over the instep with a buckle.
        toes = kit.bone(f"toes-{side}")
        spot = ankle.lerp(toes, 0.42)
        heading = (toes - ankle).normalized()
        tree = kit.tree("helper-tights")
        aside = Vector((heading.y, -heading.x, 0)).normalized()
        top = aside.cross(heading)
        top = top if top.z > 0 else -top
        strap, half = [], kit.pick(13, 9, 5)
        for along in (-0.013, -0.012, 0.012, 0.013):
            row = []
            for j in range(half):
                a = math.pi * (0.0 + j / (half - 1))
                way_ = aside * math.cos(a) + top * math.sin(a)
                base = spot + heading * along + Vector((0, 0, -0.004))
                _, _, _, away = tree.ray_cast(base, way_, 0.12)
                row.append(base + way_ * (min(away or 0.05, 0.08) + (0.019 if abs(along) == 0.012 else 0.01)))
            strap.append(row)
        hold = f"foot-{side}"
        kit.add(kit.sheet(strap, closed=False), leather("#6d4630", 0.5), faces=top, bones=hold, density=0.9, tint=0.6)
        crest = (strap[1][half // 2] + strap[2][half // 2]) / 2
        w = 0.017
        kit.add(loop(kit, [crest + top * 0.002 + aside * x * w + heading * z * w for x, z in ((-1, -1), (0, -1), (1, -1), (1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0))], 0.0035), gold(), zone="trim", bones=hold, density=1.3, tint=0.6)


def cravat(kit):
    """Two tiers of linen ruffles below the chin, held by a knot."""
    top = kit.joints["neck"][2] - 0.045
    across, down = kit.pick(25, 13, 7), kit.pick(6, 4, 2)
    for tier, (start, long, wide, lift) in enumerate(((top - 0.045, 0.085, 0.036, 0.012), (top, 0.075, 0.032, 0.02))):
        rows = []
        for i in range(down + 1):
            t = i / down
            row = []
            for j in range(across):
                s = j / (across - 1) * 2 - 1
                z = start - long * t * (1 - 0.22 * s * s)
                x = s * wide * (0.42 + 0.58 * t**0.7)
                wave = 0.0065 * math.cos(s * math.pi * 3) * t**0.8
                row.append(front(kit, x, z, lift + 0.007 * math.sin(math.pi * t * 0.8) + wave - 0.006 * s * s * (1 - t)))
            rows.append(row)
        # Both sides show at the free edge.
        back = [p + Vector((0, 0.005, 0.002)) for p in rows[-1]]
        under = [p + Vector((0, 0.009, 0)) for p in rows[0]]
        rows = [*rows, back, under] if kit.detail != "low" else rows
        table = soft_weights(kit, flat(rows), 0.04)
        kit.add(kit.sheet(rows, closed=False), linen(), faces=Vector((0, -1, 0)), bones=table, tint=0.6 + 0.15 * tier, density=1.4, shelter=0.7)
    spot = front(kit, 0, top + 0.002, 0.022)
    hold = kit.skin_weights(np.array([tuple(spot)]), 0.04)[0] if kit.average else None
    knot = kit.ball((0.036, 0.022, 0.024), kit.pick(18, 16, 20))
    kit.add(knot, linen(), bones=np.tile(hold, (len(knot.vertices), 1)) if kit.average else "ribs", at=spot, tint=0.7, density=1.4)
    if kit.detail != "low":
        button(kit, spot + Vector((0, -0.011, 0)), (0, -1, 0.1), hold if kit.average else "ribs", 0.0075)


# The hat's three corners: over the brow, and behind each side of the head.
CORNERS = (0, 128, 232, 360)


def cornered(turn):
    """1 at a corner of the hat, and 0 where the brim is turned up between two."""
    turn %= 360
    for start, end in zip(CORNERS, CORNERS[1:]):
        if turn <= end:
            return (0.5 + 0.5 * math.cos(2 * math.pi * (turn - start) / (end - start))) ** 2.3
    return 1.0


def hat(kit):
    count = kit.steps(60, 18)
    centre = measures()["centre"] + moved(kit)
    turns = [360 * j / count for j in range(count)]
    tree = kit.first.tree("body")

    def fit():
        reach = []
        for turn in turns:
            tilt = hat_line(turn) + 3
            out = Vector((math.sin(math.radians(turn)) * math.cos(math.radians(tilt)), -math.cos(math.radians(turn)) * math.cos(math.radians(tilt)), math.sin(math.radians(tilt))))
            _, _, _, away = tree.ray_cast(measures()["centre"], out, 0.6)
            reach.append(away * math.cos(math.radians(tilt)))
        return reach

    snug = [r + 0.014 for r in kit.keep(("hat", kit.detail), fit)]
    head = {"part": "headwear", "bones": "head"}

    def brim(j, share, under=0.0):
        """Walks outwards from the head along the brim, which bends up more between the corners."""
        turn, k = turns[j], cornered(turns[j])
        steep, long, bend = math.radians(86 - 66 * k), 0.1 + 0.066 * k, 0.24 + 0.24 * k
        a, r, z, steps = math.radians(turn), snug[j], 0.2 * math.tan(math.radians(hat_line(turn))) + 0.012, 12
        for i in range(steps):
            t = (i + 0.5) / steps * share
            slope = steep * min(1, t / bend) ** 1.2
            r += math.cos(slope) * long * share / steps
            z += math.sin(slope) * long * share / steps
        slope = steep * min(1, share / bend) ** 1.2
        r, z = r + math.sin(slope) * under, z - math.cos(slope) * under
        return centre + Vector((math.sin(a) * r, -math.cos(a) * r, z))

    steps = kit.pick(7, 5, 3)
    thick = 0.009
    lower = [[brim(j, i / steps, thick) for j in range(count)] for i in range(steps + 1)]
    upper = [[brim(j, i / steps) for j in range(count)] for i in range(steps + 1)]
    lift = Vector((0, 0, 0.03))
    kit.add(kit.sheet([[p + lift for p in lower[0]], *lower]), cloth(creases=0.3), faces=Vector((0, 0, -1)), zone="primary", tint=0.6, density=0.9, **head)
    kit.add(kit.sheet(upper), cloth(creases=0.4), faces=Vector((0, 0, 1)), zone="primary", tint=0.35, density=0.7, **head)
    edge = [(p + q) / 2 for p, q in zip(lower[-1], upper[-1])]
    kit.add(ribbon(kit, edge, 0.0075), gold(), zone="trim", tint=0.6, density=0.9, **head)
    if kit.detail != "low":
        # A second line of braid on the outside of the brim.
        kit.add(kit.sheet([[brim(j, share, thick + 0.0012) for j in range(count)] for share in (0.78, 0.83)]), gold(), faces=Vector((0, 0, -1)), zone="trim", tint=0.5, density=0.6, **head)

    # The crown follows the skull, so that all hair under it stays inside.
    rows, up = [], kit.pick(8, 5, 3)
    for i in range(up):
        share = i / up
        row = []
        for j, turn in enumerate(turns):
            low = hat_line(turn) + 4
            tilt = low + (90 - low) * share
            row.append(scalp(kit, turn, tilt, 0.016 + 0.022 * math.sin(math.pi * min(1, share * 0.95))))
        rows.append(row)
    rows.append([scalp(kit, 0, 89.9, 0.02)] * count)
    kit.add(kit.sheet(rows), cloth(), zone="primary", tint=0.5, density=0.7, **head)

    # A rosette in the lining's colour with a gold star, on the brim above the left eye.
    j = round(count * 47 / 360)
    here, over, beside = brim(j, 0.62, thick), brim(j, 0.8, thick), brim((j + 1) % count, 0.62, thick) - brim(j - 1, 0.62, thick)
    out = beside.cross(over - here).normalized()
    if out.dot(Vector((math.sin(math.radians(turns[j])), -math.cos(math.radians(turns[j])), 0))) < 0:
        out = -out
    size = kit.pick(1, 1, 1.25)
    petals = kit.pick(12, 10, 8)
    frill = [[Vector((0, -d, 0)) + Vector((math.sin(a), 0, math.cos(a))) * r * size * (1 + w * math.cos(a * petals / 2)) for a in [2 * math.pi * k / (petals * kit.pick(3, 2, 1)) for k in range(petals * kit.pick(3, 2, 1))]] for r, d, w in ((0.028, -0.004, 0.1), (0.03, 0.005, 0.1), (0.016, 0.012, 0.04), (0.001, 0.01, 0))]
    kit.add(kit.sheet(frill), cloth(), faces=Vector((0, -1, 0)), zone="secondary", matrix=facing(here + out * 0.002, out, over - here), tint=0.6, density=1.3, **head)
    kit.add(star(kit, 0.019 * size, 0.009), gold(), zone="trim", matrix=facing(here + out * 0.0155, out, over - here), tint=0.7, density=1.5, **head)
    feather(kit, brim, round(count * 74 / 360) % count)


def ribbon(kit, ring, radius):
    """A rolled edge around a ring of points, with a little more around it than loop() has at a distance."""
    count, turns = len(ring), kit.pick(7, 4, 3)
    centre = sum(ring, Vector()) / count
    rows = []
    for i in range(count + 1):
        ahead = (ring[(i + 1) % count] - ring[(i - 1) % count]).normalized()
        out = ring[i % count] - centre
        out = (out - ahead * out.dot(ahead)).normalized()
        up = ahead.cross(out)
        rows.append([ring[i % count] + (out * math.cos(2 * math.pi * k / turns) + up * math.sin(2 * math.pi * k / turns)) * radius for k in range(turns)])
    return kit.sheet(rows)


def feather(kit, brim, j):
    """A long plume that stands between the crown and the brim and curls back over the hat."""
    root = brim(j, 0.45) + Vector((-0.006, 0, 0.0))
    line = [root + Vector(p) for p in ((0, 0, 0), (0.012, 0.012, 0.085), (0.02, 0.06, 0.16), (0.012, 0.135, 0.19), (-0.004, 0.205, 0.165), (-0.012, 0.24, 0.11))]
    chain = kit.chain("feather", "head", [line[1], line[2], line[3], line[5]], stiffness=0.6, drag=0.22, gravity=0.2, radius=0.01)
    spine = kit.curve(line, 40)

    def weigh(data):
        table = []
        for vertex in data.vertices:
            place = min(range(41), key=lambda i: (spine[i] - vertex.co).length_squared) / 40
            shares = {"head": max(0, 1 - place * 5)}
            spot = max(0, min(2, (place - 0.15) / 0.85 * 3 - 0.5))
            for k, name in enumerate(chain):
                shares[name] = (1 - shares["head"]) * max(0, 1 - abs(spot - k))
            table.append(kit.row(shares))
        return np.array(table)

    def across(k):
        """Along the quill, and away from the middle of the curl, at one of the 41 points of the spine."""
        ahead = (spine[min(40, k + 1)] - spine[max(0, k - 1)]).normalized()
        out = ahead.cross(Vector((1, 0, 0))).normalized()
        return ahead, out if out.dot(spine[k] - line[2] + Vector((0, 0, 0.1))) > 0 else -out

    if kit.detail != "high":
        # One flat vane with a notched edge. Separate barbs would look like leaves at this size.
        count, rows = kit.pick(0, 20, 8), []
        for i in range(count + 1):
            t = 0.12 + 0.88 * i / count
            ahead, out = across(round(t * 40))
            wide = 0.044 * math.sin(math.pi * min(1, 0.08 + 0.92 * (t - 0.12) / 0.88) ** 0.75) ** 0.6 + 0.002
            back = ahead * (0.014 if i % 2 else 0.0)
            wide *= 1.0 if i % 2 else kit.pick(1, 0.8, 0.9)
            middle_ = spine[round(t * 40)]
            rows.append([middle_ + out * wide + back, middle_ + Vector((0.006, 0, 0)), middle_ - out * wide * 0.85 + back, middle_ - Vector((0.006, 0, 0))])
        vane = kit.sheet(rows)
        kit.add(vane, cloth(LINEN, 45.0, 0.8, 0.003, 0.3), part="headwear", bones=weigh(vane), density=0.9, tint=0.6, shelter=0.5)
        quill = kit.tube([p + Vector((0.0045, 0, 0)) for p in line], [0.0045, 0.004, 0.0015], segments=7, along=12)
        kit.add(quill, paint("#cdb58c", 0.5), part="headwear", bones=weigh(quill), density=0.8, tint=0.5)
        return

    # Barbs in overlapping locks, longest in the middle, on both sides of the quill.
    count = 13
    for i in range(count):
        t = 0.2 + 0.72 * i / (count - 1)
        k = round(t * 40)
        here, (ahead, out) = spine[k], across(k)
        long = (0.05 + 0.03 * math.sin(math.pi * (0.1 + 0.8 * t)))
        for way_ in (1, -1):
            path = [here - ahead * 0.014, here + (out * way_ * 0.42 + ahead * 0.35) * long * 0.7, here + (out * way_ * 0.5 + ahead * 0.95) * long]
            wide = 0.0135
            data = lock(kit, path, [wide * 0.35, wide, wide * 0.95, wide * 0.2], 0.34, segments=7, along=6, out=[Vector((1, 0, 0))] * 3)
            kit.add(data, cloth(LINEN, 45.0, 0.8, 0.003, 0.3), part="headwear", bones=weigh(data), density=0.9, tint=kit.random.random(), shelter=0.5)
    quill = kit.tube([p + Vector((0.0045, 0, 0)) for p in line], [0.0045, 0.004, 0.0015], segments=7, along=16)
    kit.add(quill, paint("#cdb58c", 0.5), part="headwear", bones=weigh(quill), density=0.8, tint=0.5)
