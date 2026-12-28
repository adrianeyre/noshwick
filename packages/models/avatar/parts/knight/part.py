"""The Knight: steel plates over mail, with a cloth tabard, and a helmet with a raised visor and a plume.

Each plate belongs to one bone, so it never bends. Where two plates meet at a joint, one is part of a ball around that
joint, so it turns inside the other and no gap opens.
"""

import math

import numpy as np
from avatar import person
from head import measures, moved, way
from kit import paint, plain
from mathutils import Matrix, Vector
from tailor import bead, body_rings, cloth, convex, dome, facing, leather, level, limb, loop, mail, middle, star, steel, swing

SETTINGS = {"extras": {"shows": ["head", "hair"], "covers": "all"}}
TEXTURES = {"high": 2048, "medium": 1024, "low": 512}

brass = lambda: paint("#e3d9c4", 0.32, 0.6, 0.5)


def plate(kit, rows, bone, closed=True, edges=(True, True), zone="metal", edge_zone="trim", part="outfit", density=1.0, tint=None, rim=0.0042):
    """A rigid plate with rolled edges at its first and last rows."""
    kit.add(kit.sheet(rows, closed), steel(), zone=zone, bones=bone, part=part, density=density, tint=tint, shelter=0.55)
    if kit.detail == "low":
        return
    for wanted, row in zip(edges, (rows[0], rows[-1])):
        if wanted:
            data = loop(kit, row, rim) if closed else bead(kit, row, rim)
            kit.add(data, brass() if edge_zone == "trim" else steel(), zone=edge_zone, bones=bone, part=part, density=density * 0.8, tint=0.6)


def build(kit):
    kit.double_sided = True
    underneath(kit)
    chest(kit)
    hips(kit)
    for side in "lr":
        arm(kit, side)
        hand(kit, side)
        leg(kit, side)
    tabard(kit)
    helmet(kit)


def suit_faces(kit, wanted):
    corners = person.DATA["faces/helper-tights"]
    names = list(person.SKELETON)
    share = person.influences()[:, [names.index(b) for b in wanted]].sum(1)
    return corners[share[corners].mean(1) > 0.5]


def underneath(kit):
    """Mail and padding, which bend with the body and show between the plates."""
    weights = person.influences()
    body = [name for name in person.SKELETON if not name.startswith(("foot", "toes", "hand", "finger", "tip", "head"))]
    data, used = kit.surface("mail", suit_faces(kit, body), kit.pick(2000, 720, 340), lift=0.004)
    # Thinner around the shoulders, and most of all on the chest's side of them. A raised arm would otherwise drag it out
    # through the breastplate.
    upper = weights[used][:, [list(person.SKELETON).index(f"{bone}-{side}") for bone in ("arm", "forearm") for side in "lr"]].sum(1)
    for vertex, normal, on_arm in zip(data.vertices, kit.normals()[used], upper):
        away = min((vertex.co - kit.bone(f"arm-{side}")).length for side in "lr")
        depth = 0.026 + (0.012 - 0.026) * float(on_arm)
        vertex.co -= Vector(normal) * depth * max(0.0, min(1.0, (0.17 - away) / 0.06))
    kit.add(data, mail(), zone="metal", bones=weights[used], tint=0.4, density=0.6, shelter=0.45)


def waist(kit):
    return kit.joints["spine"][2] + 0.03


def chest(kit):
    count = kit.steps(48, 14)
    neck, shoulder = kit.bone("neck"), kit.bone("arm-l")
    low, high = waist(kit) + 0.016, shoulder.z - 0.085
    down = kit.pick(5, 3, 2)
    heights = [low + (high - low) * i / down for i in range(down + 1)]
    centres, reach = body_rings(kit, heights, count, 0.017)
    rows = []
    for i, (z, y, ring) in enumerate(zip(heights, centres, reach)):
        # A keel down the front, as real breastplates have, and a slight flare at the waist.
        flare = 0.012 * (1 - i / down) ** 2
        ring = [r + flare + 0.012 * max(0, math.cos(2 * math.pi * j / count)) ** 6 * math.sin(math.pi * (0.25 + 0.6 * i / down)) for j, r in enumerate(ring)]
        rows.append(level(ring, y, z))
    # Over the shoulders it closes in towards the neck, and leaves the arms free.
    heart, steps = Vector((0, centres[-1], high)), kit.pick(7, 4, 3)
    for i in range(1, steps + 1):
        tilt = math.radians(62 * i / steps)
        ring = []
        for j in range(count):
            turn = 2 * math.pi * j / count
            out = Vector((math.sin(turn) * math.cos(tilt), -math.cos(turn) * math.cos(tilt), math.sin(tilt)))
            _, _, _, away = kit.tree("helper-tights").ray_cast(heart, out, 0.5)
            sideways = abs(math.sin(turn))
            most = (shoulder.x - 0.012) / max(0.3, sideways * math.cos(tilt)) if sideways > 0.3 else 1.0
            ring.append(min((away or 0.1) + 0.017, most))
        ring = convex(ring)
        rows.append([heart + Vector((math.sin(2 * math.pi * j / count) * math.cos(tilt), -math.cos(2 * math.pi * j / count) * math.cos(tilt), math.sin(tilt))) * r for j, r in enumerate(ring)])
    plate(kit, rows, "chest", edges=(True, False), density=1.2, tint=0.6)
    # The gorget: a collar that sits over the top edge of the breastplate.
    middle_ = sum(rows[-1], Vector()) / count
    collar = [[middle_ + (p - middle_) * share + Vector((0, 0, rise)) for p in rows[-1]] for share, rise in ((1.16, -0.012), (1.05, 0.006), (0.95, 0.014), (0.92, 0.024), (0.96, 0.032))]
    plate(kit, collar, "ribs", density=1.0, tint=0.4)
    # An emblem on the chest.
    front = rows[round(down * 0.75)][0]
    kit.add(star(kit, 0.042, 0.012, 4, 0.36), brass(), zone="trim", bones="chest", matrix=facing(front + Vector((0, -0.003, 0)), (0, -1, 0.06)), density=1.6, tint=0.6)


def hips(kit):
    """Three overlapping bands below the waist. They hang from the hips, so the legs can swing under them."""
    count = kit.steps(48, 14)
    high = waist(kit)
    y = middle(kit, high)
    back = kit.joints["hips"][1] - 0.02
    _, belt = body_rings(kit, [high + 0.012, high - 0.012], count, 0.018, [y, y])
    widest = [max(pair) for pair in zip(*belt)]
    last, kit.bands = None, []
    for band in range(3):
        top, low = high - 0.002 - 0.034 * band, high - 0.052 - 0.034 * band
        centre = y + (back - y) * min(1, (band + 1) / 3)
        _, reach = body_rings(kit, [top, low], count, 0.022, [centre, centre])
        ring = [max(pair) + 0.005 * band for pair in zip(*reach)]
        if last:
            ring = [max(r, l + 0.0045) for r, l in zip(ring, last)]
        kit.bands.append((low, centre, ring))
        last = ring
        rows = [level([r - 0.004 for r in ring], centre, top), level([r + 0.001 for r in ring], centre, (top + low) / 2), level([r + 0.008 for r in ring], centre, low)]
        plate(kit, rows, "hips", edges=(False, True), density=0.9, tint=0.35 + 0.15 * band)
    strap = [level([r + bulge for r in widest], y, high + z) for z, bulge in ((-0.014, 0.004), (-0.012, 0.014), (0.01, 0.014), (0.013, 0.004))]
    kit.add(kit.sheet(strap), leather(), bones="hips", density=1.0, tint=0.4)
    spot = Vector((0, y - widest[0] - 0.017, high - 0.001))
    kit.add(kit.box((0.05, 0.012, 0.038), 0.005, 2), brass(), zone="trim", bones="hips", at=spot, density=1.6, tint=0.6)


def tube_of_plate(kit, start, end, shares, lifts, count, leg=False):
    return [limb(kit, start, end, share, count, lift, leg) for share, lift in zip(shares, lifts)]


def arm(kit, side):
    count = kit.steps(24, 9)
    shoulder, elbow, wrist = kit.bone(f"arm-{side}"), kit.bone(f"forearm-{side}"), kit.bone(f"hand-{side}")
    out = 1 if side == "l" else -1
    axis = (elbow - shoulder).normalized()
    bulk = max((p - (shoulder + axis * 0.05)).length for p in limb(kit, shoulder, elbow, 0.45, count, 0.0))
    # The pauldron is part of a ball around the shoulder, with two smaller bands below it.
    up = Vector((out * 0.86, 0, 0.62)).normalized()
    down = kit.pick(8, 5, 3)
    size = bulk + 0.026
    plate(kit, dome(shoulder + axis * 0.008, up, size, 4, 74, down, count, squash=1.0), f"arm-{side}", edges=(False, True), density=1.3, tint=0.7)
    if kit.detail != "low":
        kit.add(kit.ball((0.02, 0.02, 0.02), 10), brass(), zone="trim", bones=f"arm-{side}", at=shoulder + axis * 0.008 + up * size, density=1.4, tint=0.6)
    for i, (share, lift) in enumerate(((0.4, 0.019), (0.56, 0.0145))):
        rows = tube_of_plate(kit, shoulder, elbow, (share, share + 0.1, share + 0.2), (lift - 0.003, lift, lift + 0.003), count)
        plate(kit, rows, f"arm-{side}", edges=(False, True), density=0.9, tint=0.4 + 0.2 * i)
    # The couter turns around the elbow.
    fore = (wrist - elbow).normalized()
    behind = Vector((0, 1, 0))
    behind = (behind - axis * behind.dot(axis)).normalized()
    thick = max((p - elbow).length for p in limb(kit, elbow, wrist, 0.06, count, 0.0))
    plate(kit, dome(elbow, behind, thick + 0.014, 3, 88, kit.pick(6, 4, 3), count), f"forearm-{side}", edges=(False, True), density=1.0, tint=0.6)
    # Vambrace.
    rows = tube_of_plate(kit, elbow, wrist, (0.24, 0.4, 0.6, 0.82), (0.013, 0.013, 0.011, 0.0105), count)
    plate(kit, rows, f"forearm-{side}", density=1.0, tint=0.5)


def hand(kit, side):
    count = kit.steps(24, 9)
    weights = person.influences()
    names = list(person.SKELETON)
    fingers = [f"{kind}{i}-{side}" for kind in ("finger", "tip") for i in range(1, 6)]
    corners = person.DATA["faces/body"]
    share = weights[corners][:, :, [names.index(b) for b in [f"hand-{side}", *fingers]]].sum(2).mean(1)
    data, used = kit.surface(f"glove-{side}", corners[share > 0.4], kit.pick(1000, 320, 150), lift=0.0035)
    kit.add(data, leather("#5a4234"), bones=weights[used], density=0.7, tint=0.5)
    elbow, wrist = kit.bone(f"forearm-{side}"), kit.bone(f"hand-{side}")
    heading = (wrist - elbow).normalized()
    # A flared cuff on the hand covers the end of the vambrace.
    ring = limb(kit, elbow, wrist, 0.93, count, 0.0)
    centre = sum(ring, Vector()) / count
    rows = [[centre + (p - centre).normalized() * ((p - centre).length + lift) + heading * along for p in ring] for along, lift in ((-0.052, 0.03), (-0.03, 0.021), (-0.008, 0.014), (0.012, 0.0125))]
    plate(kit, rows, f"hand-{side}", edges=(True, False), density=1.0, tint=0.6)
    # Plates on the back of the hand and each finger.
    normals = kit.normals()
    knuckles = [kit.bone(f"finger{i}-{side}") for i in range(2, 6)]
    middle_ = sum(knuckles, Vector()) / 4
    along = (middle_ - wrist).normalized()
    across = (knuckles[0] - knuckles[3]).normalized()
    out = along.cross(across).normalized()
    if out.z < 0:
        out = -out
    width = (knuckles[0] - knuckles[3]).length * 0.5 + 0.016
    rows = []
    for i in range(kit.pick(5, 4, 3)):
        t = i / kit.pick(4, 3, 2)
        spot = wrist.lerp(middle_, 0.2 + 0.78 * t)
        row = []
        for j in range(kit.pick(9, 6, 4)):
            s = j / kit.pick(8, 5, 3) * 2 - 1
            row.append(spot + across * s * width * (0.86 + 0.14 * t) + out * (0.03 - 0.013 * s * s + 0.004 * math.sin(math.pi * t) + 0.009 * (1 - t) ** 2))
        rows.append(row)
    plate(kit, rows, f"hand-{side}", closed=False, edges=(False, True), density=1.2, tint=0.6, rim=0.003)
    if kit.detail == "low":
        return
    for finger in range(1, 6):
        base, tip = kit.bone(f"finger{finger}-{side}"), kit.bone(f"tip{finger}-{side}")
        end = tip + (tip - base).normalized() * (tip - base).length * 0.9
        for bone, a, b, wide in ((f"finger{finger}-{side}", base, tip, 0.0135), (f"tip{finger}-{side}", tip, end, 0.0125))[: kit.pick(2, 1, 0)]:
            way_ = (b - a).normalized()
            up = (out - way_ * out.dot(way_)).normalized()
            matrix = Matrix.Translation(a.lerp(b, 0.52) + up * 0.0125) @ Matrix((way_, up.cross(way_), up)).transposed().to_4x4()
            kit.add(kit.ball(((b - a).length * 0.86, wide * 2, 0.013), 9), steel(), zone="metal", bones=bone, matrix=matrix, density=0.9, tint=0.6)


def leg(kit, side):
    count = kit.steps(24, 9)
    hip, knee, ankle, toes = (kit.bone(f"{name}-{side}") for name in ("thigh", "shin", "foot", "toes"))
    rows = tube_of_plate(kit, hip, knee, (0.5, 0.64, 0.78, 0.9), (0.014, 0.0155, 0.0145, 0.013), count, True)
    plate(kit, rows, f"thigh-{side}", density=0.8, tint=0.5)
    thick = max((p - hip.lerp(knee, 0.97)).length for p in limb(kit, hip, knee, 0.97, count, 0.0, True))
    down = (ankle - knee).normalized()
    ahead = Vector((0, -1, 0))
    ahead = (ahead - down * ahead.dot(down)).normalized()
    plate(kit, dome(knee, ahead, thick + 0.013, 3, 90, kit.pick(7, 4, 3), count), f"shin-{side}", edges=(False, True), density=1.0, tint=0.7)
    if kit.detail != "low":
        kit.add(kit.ball((0.024, 0.014, 0.034), 10), brass(), zone="trim", bones=f"shin-{side}", matrix=facing(knee + ahead * (thick + 0.013), ahead), density=1.4, tint=0.6)
    rows = tube_of_plate(kit, knee, ankle, (0.26, 0.42, 0.6, 0.8, 0.97), (0.014, 0.015, 0.0135, 0.0125, 0.016), count, True)
    plate(kit, rows, f"shin-{side}", density=0.9, tint=0.5)

    # Shoes: a boot that bends, with bands of plate over the top of it.
    weights = person.influences()
    corners = suit_faces(kit, [f"foot-{side}", f"toes-{side}"])
    data, used = kit.surface(f"boot-{side}", corners, kit.pick(700, 220, 110), lift=0.004)
    kit.add(data, leather("#4d3a30"), bones=weights[used], density=0.5, tint=0.5)
    tree = kit.tree("helper-tights")
    heel = Vector((ankle.x, ankle.y, 0.0))
    heading = Vector((toes.x - ankle.x, toes.y - ankle.y, 0)).normalized()
    aside = Vector((heading.y, -heading.x, 0))
    length = (Vector((toes.x, toes.y, 0)) - heel).length
    bands = [(0.2, 0.52, "foot"), (0.42, 0.76, "foot"), (0.68, 1.02, "foot"), (0.96, 1.6, "toes")]
    for i, (first, last, bone) in enumerate(bands):
        rows, steps = [], kit.pick(6, 4, 3)
        for k in range(steps):
            t = first + (last - first) * k / (steps - 1)
            row = []
            for j in range(kit.pick(13, 9, 7)):
                a = math.pi * (j / kit.pick(12, 8, 6)) * 0.94 + math.pi * 0.03
                out = aside * math.cos(a) + Vector((0, 0, 1)) * math.sin(a)
                base = heel + heading * length * t + Vector((0, 0, 0.012))
                spot, _, _, away = tree.ray_cast(base, out, 0.12)
                away = min(away or 0.03, 0.085)
                # The last band closes over the toes.
                close = 1 - 0.35 * (k / (steps - 1)) ** 6 if bone == "toes" else 1
                row.append(base + out * (away + 0.0135 + 0.0018 * (3 - i)) * close)
            rows.append(row)
        plate(kit, rows, f"{bone}-{side}", closed=False, edges=(False, True), edge_zone="metal", density=0.7, tint=0.4 + 0.1 * i, rim=0.003)


def tabard(kit):
    """A cloth panel at the front and one at the back, which hang from the belt over the plates."""
    high = waist(kit)
    y = middle(kit, high)
    back = kit.joints["hips"][1] - 0.02
    across, down = kit.pick(13, 7, 5), kit.pick(14, 8, 5)
    hem = 0.27
    for name, way_ in (("front", -1), ("back", 1)):
        rows = []
        reach = 0.0
        for i in range(down + 1):
            t = i / down
            z = high - 0.012 + (hem - high) * t
            centre = y + (back - y) * min(1, t * 2.2)
            row = []
            furthest = max(kit.girth((0, centre, z), (0, centre, z + 0.1), 0, (0 if way_ < 0 else 180) + a) * math.cos(math.radians(a)) for a in (-40, -28, -14, 0, 14, 28, 40))
            reach = max(reach, furthest + (0.05 if i else 0.03))
            for j in range(across):
                s = j / (across - 1) * 2 - 1
                width = 0.082 + 0.024 * t
                # The bottom edge comes to a point.
                drop = 0.05 * (1 - abs(s)) * max(0, t - 0.72) / 0.28
                wave = 0.006 * math.cos(s * 6) * t
                out = way_ * centre + reach - 0.032 * s * s + wave
                # It lies over the bands of plate below the belt.
                for low, held, ring in kit.bands:
                    if i and z < low + 0.05 + (high - hem) / down:
                        turn = math.asin(max(-1, min(1, s * width / ring[0])))
                        place = (turn if way_ < 0 else math.pi - turn) / (2 * math.pi) * len(ring) % len(ring)
                        out = max(out, way_ * held + ring[round(place) % len(ring)] * math.cos(turn) + 0.019)
                if rows:
                    out = max(out, way_ * rows[-1][j].y - 0.006)
                row.append(Vector((s * width, way_ * out, z - drop)))
            rows.append(row)
        middle_column = [row[across // 2] for row in rows]
        chains = []
        for k, column in enumerate((0, across - 1)):
            chains.append(kit.chain(f"tabard-{name}{k}", "hips", [rows[round(down * share)][column] for share in (0.22, 0.48, 0.74, 1.0)], stiffness=0.45, drag=0.35, gravity=0.7, radius=0.026, hits="legs"))
        table = []
        for i in range(down + 1):
            for j in range(across):
                t, s = max(0, (i / down - 0.2) / 0.8), j / (across - 1)
                held = min(1, t * 5)
                spot = t * 3 - 0.5
                low = max(0, min(2, math.floor(spot)))
                blend = max(0, min(1, spot - low))
                row = {"hips": 1 - held}
                for chain, part in ((chains[0], 1 - s), (chains[1], s)):
                    row[chain[low]] = row.get(chain[low], 0) + held * part * (1 - blend)
                    upper = min(2, low + 1)
                    row[chain[upper]] = row.get(chain[upper], 0) + held * part * blend
                table.append(kit.row(row))
        table = np.array(table)
        inner = [[p - Vector((0, way_ * 0.006, 0)) for p in row] for row in rows]
        kit.add(kit.sheet(rows, closed=False), cloth(), faces=Vector((0, way_, 0)), zone="primary", bones=table, density=1.1, tint=0.55)
        kit.add(kit.sheet(inner, closed=False), cloth(), faces=Vector((0, -way_, 0)), zone="primary", bones=table, density=0.5, tint=0.35)
        # A trim all the way round, which also hides the gap between the two layers.
        edge = [(i, 0) for i in range(down + 1)] + [(down, j) for j in range(1, across)] + [(i, across - 1) for i in range(down - 1, -1, -1)]
        line = [(rows[i][j] + inner[i][j]) / 2 for i, j in edge]
        turns = kit.pick(8, 5, 4)
        tube, weights = [], []
        for n, (spot, (i, j)) in enumerate(zip(line, edge)):
            ahead = (line[min(len(line) - 1, n + 1)] - line[max(0, n - 1)]).normalized()
            out = Vector((0, 1, 0))
            out = (out - ahead * out.dot(ahead)).normalized()
            up = ahead.cross(out)
            tube.append([spot + (out * math.cos(2 * math.pi * k / turns) * 0.0055 + up * math.sin(2 * math.pi * k / turns) * 0.0085) for k in range(turns)])
            weights += [table[i * across + j]] * turns
        kit.add(kit.sheet(tube), cloth(), zone="trim", bones=np.array(weights), density=0.9, tint=0.6)
        if way_ < 0:
            i = round(down * 0.55)
            spot = middle_column[i]
            badge = star(kit, 0.036, 0.008, 4, 0.4)
            kit.add(badge, brass(), zone="trim", bones=np.tile(table[i * across + across // 2], (len(badge.vertices), 1)), matrix=facing(spot + Vector((0, -0.002, 0)), (0, -1, 0)), density=1.5, tint=0.6)


def helmet(kit):
    """An open helmet. It covers the ears and nape, so the hair under it is not drawn at all."""
    centre, shift = measures()["centre"], moved(kit)
    count, down = kit.steps(52, 18), kit.pick(12, 8, 6)

    def outermost():
        """How far the head and ears reach in every direction."""
        tree = kit.first.tree("body")
        table = {}
        for tilt in range(-60, 96, 6):
            ring = []
            for j in range(72):
                out = way(360 * j / 72, tilt)
                spot, _, _, _ = tree.ray_cast(centre + out * 0.5, -out, 0.5)
                ring.append((spot - centre).length if spot is not None else 0.1)
            # Below the skull it goes straight down instead of in towards the neck.
            table[tilt] = ring
        for tilt in range(-6, -66, -6):
            above = table[tilt + 6]
            table[tilt] = [max(a * math.cos(math.radians(tilt + 6)) / math.cos(math.radians(tilt)) * 0.985, 0.0) if a * math.cos(math.radians(tilt + 6)) > b * math.cos(math.radians(tilt)) else b for a, b in zip(above, table[tilt])]
        for _ in range(3):
            table = {tilt: [(ring[j - 1] + 2 * ring[j] + ring[(j + 1) % 72]) / 4 for j in range(72)] for tilt, ring in table.items()}
        return table

    table = kit.keep(("helmet", "reach"), outermost)

    def at(turn, tilt, lift):
        tilt = max(-60.0, min(89.9, tilt))
        low = math.floor(tilt / 6) * 6
        up = min(90, low + 6)
        share = (tilt - low) / 6
        place = (turn % 360) / 5
        j, part = int(place) % 72, place - int(place)
        ring = lambda t: table[t][j] * (1 - part) + table[t][(j + 1) % 72] * part
        return centre + shift + way(turn, tilt) * (ring(low) * (1 - share) + ring(up) * share + lift)

    def lowest(turn):
        """The bottom edge: above the brows at the front, then down past the ears to the nape."""
        turn = abs((turn + 180) % 360 - 180)
        return sum(corner(abs(turn + step)) for step in (-9, -4.5, 0, 4.5, 9)) / 5

    def corner(turn):
        return float(np.interp(turn, [0, 34, 50, 60, 72, 100, 140, 180], [15, 13, 4, -18, -38, -47, -45, -43]))

    options = {"part": "headwear", "bones": "head"}
    rows = []
    for i in range(down + 1):
        t = i / down
        rows.append([at(360 * j / count, 89 + (lowest(360 * j / count) - 89) * t, 0.02 + 0.006 * max(0, t - 0.8) * 5) for j in range(count)])
    kit.add(kit.sheet(rows), steel(), zone="metal", density=1.1, tint=0.6, **options)
    kit.add(loop(kit, rows[-1], 0.0072), brass(), zone="trim", density=1.0, tint=0.6, **options)

    # The visor, pushed up onto the brow, with slots to see and breathe through.
    wide, tall = kit.pick(23, 13, 9), kit.pick(7, 5, 4)
    visor = []
    for i in range(tall):
        t = i / (tall - 1)
        row = []
        for j in range(wide):
            s = j / (wide - 1) * 2 - 1
            tilt = 24 + 32 * t - 9 * abs(s) ** 2.2 + (1 - t) * 0 - t * 14 * abs(s) ** 2
            prow = 0.026 * (1 - abs(s)) ** 1.4 * math.sin(math.pi * (0.2 + 0.7 * (1 - t)))
            row.append(at(s * 74, tilt, 0.034 + prow + 0.012 * (1 - t)))
        visor.append(row)
    kit.add(kit.sheet(visor, closed=False), steel(), zone="metal", density=1.3, tint=0.75, **options)
    if kit.detail != "low":
        for row in (visor[0], visor[-1]):
            kit.add(bead(kit, row, 0.0045), brass(), zone="trim", density=1.0, tint=0.6, **options)
    surface = lambda s, t: at(s * 74, 24 + 32 * t - 9 * abs(s) ** 2.2 - t * 14 * abs(s) ** 2, 0.0355 + 0.026 * (1 - abs(s)) ** 1.4 * math.sin(math.pi * (0.2 + 0.7 * (1 - t))) + 0.012 * (1 - t))
    for side in (-1, 1):
        for t, start, end, thick in ((0.7, 0.1, 0.52, 0.0062), (0.4, 0.14, 0.4, 0.004), (0.22, 0.14, 0.36, 0.004))[: kit.pick(3, 3, 1)]:
            slot = kit.tube([surface(side * (start + (end - start) * k / 4), t) for k in range(5)], [thick, thick], segments=6, along=6)
            kit.add(slot, plain("#1d1a20", 0.7, creases=0), density=0.8, tint=0.5, **options)
        hinge = at(side * 80, 9, 0.034)
        out = way(side * 80, 9)
        kit.add(kit.rod(0.027, 0.02, 26), brass(), zone="trim", matrix=facing(hinge, out) @ Matrix.Rotation(math.radians(90), 4, "X"), density=1.3, tint=0.6, **options)
        kit.add(kit.ball((0.024, 0.014, 0.024), 10), steel(), zone="metal", matrix=facing(hinge + out * 0.01, out), density=1.2, tint=0.6, **options)

    # A comb from front to back.
    comb = [at(0 if tilt <= 90 else 180, tilt if tilt <= 90 else 180 - tilt, 0.021) for tilt in range(48, 206, 10)]
    kit.add(kit.tube(comb, [0.004, 0.0105, 0.013, 0.0115, 0.004], segments=9, along=18), brass(), zone="trim", density=1.0, tint=0.6, **options)

    plume(kit, at)


def plume(kit, at):
    """Soft feathers that arch back from the top of the helmet."""
    root = at(180, 78, 0.024)
    kit.add(kit.lathe([(0.0, -0.01), (0.015, -0.01), (0.017, 0.012), (0.012, 0.03), (0.0, 0.03)], 20), brass(), zone="trim", part="headwear", bones="head", at=root, density=1.2, tint=0.6)
    line = [root + Vector(p) for p in ((0, 0, 0.015), (0, 0.012, 0.085), (0, 0.06, 0.135), (0, 0.13, 0.135), (0, 0.19, 0.085), (0, 0.215, 0.01))]
    chain = kit.chain("plume", "head", [line[1], line[2], line[3], line[5]], stiffness=0.6, drag=0.22, gravity=0.25, radius=0.02)
    spine = kit.curve(line, 40)

    def weigh(points):
        table = []
        for p in points:
            place = min(range(41), key=lambda i: (spine[i] - p).length_squared) / 40
            shares = {"head": max(0, 1 - place * 6)}
            spot = (place - 0.12) / 0.88 * 3 - 0.5
            for k, name in enumerate(chain):
                shares[name] = (1 - shares["head"]) * max(0, 1 - abs(max(0, min(2, spot)) - k))
            table.append(kit.row(shares))
        return np.array(table)

    count = kit.pick(13, 9, 5)
    for i in range(count):
        s = i / (count - 1) * 2 - 1
        feather = []
        for k, p in enumerate(line):
            t = k / (len(line) - 1)
            fan = math.sin(math.pi * min(1, 0.15 + t * 0.7))
            feather.append(p + Vector((s * 0.062 * fan, 0.006 * math.cos(i * 2.4) * t, -0.034 * s * s * fan + 0.012 * math.sin(i * 1.7) * t)))
        around = kit.pick(8, 6, 4)
        steps = kit.pick(14, 8, 5)
        curve = kit.curve(feather, steps)
        rows = []
        for k, spot in enumerate(curve):
            t = k / steps
            ahead = (curve[min(steps, k + 1)] - curve[max(0, k - 1)]).normalized()
            side = (Vector((1, 0, 0)) - ahead * ahead.x).normalized()
            up = side.cross(ahead)
            size = 0.004 + 0.021 * math.sin(math.pi * min(1, 0.12 + 0.88 * t)) ** 0.7
            ruffle = 1 + 0.14 * math.sin(k * 2.1 + i)
            rows.append([spot + side * math.cos(a) * size * ruffle + up * math.sin(a) * size * 0.75 for a in [2 * math.pi * n / around for n in range(around)]])
        data = kit.sheet(rows)
        kit.add(data, cloth(weave=40.0, bump=0.004), part="headwear", zone="primary", bones=weigh([v.co for v in data.vertices]), density=0.7, tint=kit.random.random())
