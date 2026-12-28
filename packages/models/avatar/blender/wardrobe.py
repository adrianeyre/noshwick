"""Garments that several Outfits are cut from: jackets, trousers, boots, belts, cloth that hangs, and shells for hats.

Every one is measured from the body it is on, so it fits each body shape. The names follow tailor.py, which has the
simpler shapes and the materials.
"""

import math

import numpy as np
from avatar import person
from head import measures, moved, way
from mathutils import Matrix, Vector
from tailor import body_rings, convex, facing, flat, level, limb, loop, middle, ring_points, swing

NAMES = list(person.SKELETON)


def smooth(value, start, end):
    t = max(0.0, min(1.0, (value - start) / (end - start)))
    return t * t * (3 - 2 * t)


def suit_faces(*bones, least=0.5):
    """The corners of MakeHuman's loose suit that follow some bones."""
    corners = person.DATA["faces/helper-tights"]
    share = person.influences()[:, [NAMES.index(b) for b in bones]].sum(1)
    return corners[share[corners].mean(1) > least]


def middles(corners):
    return person.average()[corners].mean(1)


def waist(kit):
    return kit.joints["spine"][2] + 0.03


def soft(kit, points, soften=0.03):
    """Weights of the skin nearby. Only the average body's are used."""
    points = np.array([tuple(p) for p in points])
    return kit.skin_weights(points, soften) if kit.average else "ribs"


def held(kit, data, bones):
    """One row of weights for every point of a rigid piece. bones is a row or the name of a bone."""
    return bones if isinstance(bones, str) else np.tile(bones, (len(data.vertices), 1))


def nearest(kit, spot, soften=0.03):
    """One row of weights, for something small that is sewn on at a spot."""
    return kit.skin_weights(np.array([tuple(spot)]), soften)[0] if kit.average else "ribs"


def front(kit, x, z, lift, back=False):
    """A point on the front of the chest, or on the back, `lift` away from the loose suit, and the way that it faces."""
    way_ = 1 if back else -1
    for step in range(12):
        # Beside the neck, and beside a slight waist, there may be no cloth here, only a little lower or nearer.
        spot, normal, _, _ = kit.tree("trunk").ray_cast(Vector((x * 0.95**step, way_, z - 0.003 * step)), Vector((0, -way_, 0)))
        if spot is not None and normal.y * way_ > 0:
            break
    out = Vector((normal.x * 0.6, normal.y, normal.z * 0.6)).normalized()
    return spot + out * (lift + kit.pick(0.0, 0.001, 0.005)), out


def clear(kit, p, lift):
    """Moves a point out to at least `lift` from both the skin and the loose suit."""
    for name in ("helper-tights", "body"):
        spot, out, _, _ = kit.tree(name).find_nearest(p)
        p = p + out * max(0.0, lift + kit.pick(0.0, 0.002, 0.006) - (p - spot).dot(out))
    return p


def pad(kit, lift):
    """Rings with few points cut across the curve of what is beneath them, so an outer layer needs more room from further away."""
    return lift + kit.pick(0.0, 0.003, 0.0085) * smooth(lift, 0.008, 0.014)


# Garments.


def sleeved(kit, name, corners, triangles, lift, arms):
    """Part of the loose suit with its sleeves, and which of MakeHuman's points it has. arms is how far the sleeves are from the skin."""
    data, used = kit.surface(name, corners, triangles, lift=lift)
    share = person.influences()[used][:, [NAMES.index(f"{bone}-{side}") for bone in ("arm", "forearm", "twist") for side in "lr"]].sum(1)
    for vertex, out, part in zip(data.vertices, kit.normals()[used], share):
        # The arms are thicker than the loose suit, so sleeves are measured from the skin instead.
        if part > 0:
            spot, facing_, _, _ = kit.tree("body").find_nearest(vertex.co)
            vertex.co += Vector(out) * max(0.0, arms - (vertex.co - spot).dot(facing_)) * float(part)
    return data, used


def jacket(kit, surface, triangles, *, sleeves=True, lift=0.014, zone="primary", low=None, arms=0.012, density=0.9, tint=0.5):
    """The body and sleeves in one piece of the loose suit, so that no seam can open at the shoulders."""
    body = ("spine", "chest", "ribs", "shoulder-l", "shoulder-r", "neck")
    corners = suit_faces(*body, *(("arm-l", "arm-r", "forearm-l", "forearm-r", "twist-l", "twist-r") if sleeves else ()))
    corners = corners[middles(corners)[:, 2] > (waist(kit.first) - 0.03 if low is None else low)]
    data, used = sleeved(kit, "jacket", corners, triangles, lift, arms)
    return kit.add(data, surface, zone=zone, bones=person.influences()[used], tint=tint, density=density, shelter=0.6)


def trousers(kit, surface, triangles, *, lift=0.008, zone=None, low=0.1, density=0.6, tint=0.5):
    corners = suit_faces("hips", "spine", "thigh-l", "thigh-r", "shin-l", "shin-r")
    spots = middles(corners)
    corners = corners[(spots[:, 2] < waist(kit.first) + 0.015) & (spots[:, 2] > low)]
    data, used = kit.surface("trousers", corners, triangles, lift=lift)
    return kit.add(data, surface, zone=zone, bones=person.influences()[used], tint=tint, density=density, shelter=0.7)


def leg_rings(kit, side, places, count):
    """Rings around the lower leg, from the ankle at 0 to the knee at 1. places holds (share, lift) of each."""
    ankle, knee = kit.bone(f"foot-{side}"), kit.bone(f"shin-{side}")
    # Lower than this a ring would catch the foot, so the ones below it keep its shape.
    lowest = 0.13
    rows = [[p + (knee - ankle) * min(0.0, share - lowest) for p in limb(kit, ankle, knee, max(lowest, share), count, pad(kit, lift), leg=True)] for share, lift in places]
    return [[(row[j - 1] + row[j] * 2 + row[(j + 1) % count]) / 4 for j in range(count)] for row in rows]


def leg_bones(kit, side, places, count):
    """Weights for leg_rings. Below the ankle they bend with the foot."""
    return np.array([kit.row({f"shin-{side}": 1 - bend, f"foot-{side}": bend}) for share, _ in places for bend in [0.6 * smooth(share, 0.12, -0.08)] for _ in range(count)])


def boot(kit, side, surface, triangles, shaft, *, lift=0.012, zone=None, shaft_zone=None, sole=None, segments=30, shaft_surface=None):
    """The foot, and a shaft up the leg through the rings of `shaft`, as for leg_rings. sole is the material of a thick one."""
    corners = suit_faces(f"foot-{side}", f"toes-{side}", least=0.35)
    data, used = kit.surface(f"boot-{side}", corners, triangles, lift=lift)
    floor = 0.018 if sole else 0.002
    for vertex in data.vertices:
        vertex.co.z = max(vertex.co.z, floor)
    kit.add(data, surface, zone=zone, bones=person.influences()[used], density=0.8, tint=0.5)
    count = kit.steps(segments, 9)
    rows = leg_rings(kit, side, shaft, count)
    kit.add(kit.sheet(rows), shaft_surface or surface, zone=shaft_zone or zone, bones=leg_bones(kit, side, shaft, count), density=0.8, tint=0.5)
    if sole:
        welt(kit, side, data, sole, kit.pick(30, 22, 15))
    return rows


def welt(kit, side, foot, surface, count, height=0.03, grow=0.007):
    """A thick sole around the widest outline of a boot."""
    points = np.array([v.co for v in foot.vertices])
    points = points[points[:, 2] < 0.07]
    centre = (points[:, :2].min(0) + points[:, :2].max(0)) / 2
    ways = [(math.sin(2 * math.pi * j / count), -math.cos(2 * math.pi * j / count)) for j in range(count)]
    # As a string pulled around it would lie.
    reach = [float(((points[:, :2] - centre) @ np.array(w)).max()) for w in ways]
    outline = []
    for j in range(count):
        # Where the lines that touch it on two sides meet.
        (a, b), (c, d) = ways[j], ways[(j + 1) % count]
        det = a * d - b * c
        outline.append(((reach[j] * d - reach[(j + 1) % count] * b) / det, (a * reach[(j + 1) % count] - c * reach[j]) / det))
    row = lambda z, more: [Vector((centre[0] + x * (1 + more / math.hypot(x, y)), centre[1] + y * (1 + more / math.hypot(x, y)), z)) for x, y in outline]
    sides = [(height, -0.02), (height, grow - 0.004), (height - 0.004, grow), (0.006, grow), (0.002, grow - 0.004), (0.002, -0.04)]
    rows = [row(*each) for each in (sides if kit.detail != "low" else [sides[0], sides[2], sides[4], sides[5]])]
    rows.append([Vector((centre[0], centre[1], 0.002))] * count)
    toes = kit.bone(f"toes-{side}")
    bend = [smooth(toes.y + 0.02 - p.y, 0.0, 0.05) for each in rows for p in each]
    kit.add(kit.sheet(rows), surface, bones=np.array([kit.row({f"foot-{side}": 1 - b, f"toes-{side}": b}) for b in bend]), density=0.6, tint=0.5)


def forearm_ring(kit, elbow, wrist, part, count, clearance):
    """A ring around the forearm. It is measured from the skin as well as the loose suit, because an arm is thicker than the suit is."""
    measure = lambda name: [kit.girth(elbow, wrist, part, 360 * j / count, (name,), otherwise=0.0, most=0.11) for j in range(count)]
    reach = [max(0.02, *each) for each in zip(measure("helper-tights"), measure("body"))]
    # Beside the elbow a ring could catch the upper arm.
    most = sorted(reach)[count // 2] * 1.45
    return ring_points(elbow.lerp(wrist, part), (wrist - elbow).normalized(), [min(r, most) + clearance for r in convex(reach)])


def arm_rings(kit, side, places, count):
    """Rings around the arm: 0 is the shoulder, 1 the elbow and 2 the wrist. Returns them and their weights."""
    arm, elbow, wrist = (kit.bone(f"{bone}-{side}") for bone in ("arm", "forearm", "hand"))
    rows, table = [], []
    for share, lift in places:
        start, end, part = (arm, elbow, share) if share <= 1 else (elbow, wrist, share - 1)
        row = limb(kit, start, end, min(part, 0.97), count, pad(kit, lift))
        if share > 1:
            # The two ways to measure meet just past the elbow.
            own, blend = forearm_ring(kit, start, end, min(part, 0.97), count, pad(kit, lift)), smooth(share, 1.0, 1.2)
            row = [p.lerp(q, blend) for p, q in zip(row, own)]
        rows.append([(row[j - 1] + row[j] * 2 + row[(j + 1) % count]) / 4 for j in range(count)])
        bend = smooth(share, 0.86, 1.14)
        turn = max(0.0, min(1.0, (share - 1.2) / 0.6)) * bend
        table += [kit.row({f"arm-{side}": 1 - bend, f"forearm-{side}": bend * (1 - turn), f"twist-{side}": bend * turn})] * count
    return rows, np.array(table)


def glove(kit, side, surface, triangles, *, lift=0.006, zone=None):
    """Covers the whole hand, for Outfits that leave out the body's own."""
    weights = person.influences()
    fingers = [f"{kind}{i}-{side}" for kind in ("finger", "tip") for i in range(1, 6)]
    corners = person.DATA["faces/body"]
    share = weights[corners][:, :, [NAMES.index(b) for b in [f"hand-{side}", *fingers]]].sum(2).mean(1)
    data, used = kit.surface(f"glove-{side}", corners[share > 0.12], triangles, lift=lift)
    kit.add(data, surface, zone=zone, bones=weights[used], density=0.8, tint=0.55)


def belt(kit, surface, *, tall=0.05, lift=0.024, zone=None, at=0.0, count=48, thick=0.005, density=1.1):
    """A stiff band around the waist. Returns place(turn, more), which finds a spot on it and the way that it faces."""
    count = kit.steps(count, 14)
    high = waist(kit) + at
    y = middle(kit, high)
    heights = [high + tall / 2, high + tall * 0.2, high - tall * 0.2, high - tall / 2]
    _, reach = body_rings(kit, heights, count, lift, [y] * 4)
    widest = [max(ring[j] for ring in reach) for j in range(count)]
    rows = [level([r + bulge for r in widest], y, z) for z, bulge in zip([heights[0], *heights, heights[-1]], (-0.03, 0.0, thick, thick, 0.0, -0.03))]
    kit.add(kit.sheet(rows), surface, zone=zone, bones=soft(kit, flat(rows)) if kit.average else "hips", tint=0.5, density=density)

    def place(turn, more=0.0, rise=0.0):
        spot = (turn % 360) / 360 * count
        j, part = int(spot) % count, spot - int(spot)
        a = math.radians(turn)
        out = Vector((math.sin(a), -math.cos(a), 0))
        return Vector((0, y, high + rise)) + out * (widest[j] * (1 - part) + widest[(j + 1) % count] * part + thick + more), out

    return place


def hang(kit, name, parent, rows, count, *, closed=False, start=0.12, links=(0.16, 0.45, 0.72, 1.0), **spring):
    """Bones that let a sheet of cloth swing, and its weights. rows run down from where it is held by `parent`."""
    down, across = len(rows) - 1, len(rows[0])
    column = lambda c: round(c * across / count) % across if closed else round(c * (across - 1) / (count - 1))
    chains = [kit.chain(f"{name}{c}", parent, [rows[round(down * share)][column(c)] for share in links], **spring) for c in range(count)]
    if closed:
        return swing(kit, chains, rows, {parent: 1.0}, down * start)
    table, long = [], len(chains[0])
    for i in range(down + 1):
        drop = max(0.0, (i / down - start) / (1 - start))
        loose = min(1.0, drop * 4)
        spot = drop * long - 0.5
        low = max(0, min(long - 1, math.floor(spot)))
        blend = max(0.0, min(1.0, spot - low))
        for j in range(across):
            place = j / (across - 1) * (count - 1)
            left = min(count - 2, int(place))
            shares = {parent: 1 - loose}
            for chain, part in ((chains[left], 1 - place + left), (chains[left + 1], place - left)):
                for bone, share in ((chain[low], 1 - blend), (chain[min(long - 1, low + 1)], blend)):
                    shares[bone] = shares.get(bone, 0) + loose * part * share
            table.append(kit.row(shares))
    return np.array(table)


def around_hips(kit, across, down, high, hem, *, lift=0.022, flare=0.08, folds=(8, 0.012), arc=None):
    """Rows of cloth that hangs from the waist, outside the legs. arc is (first, last) in degrees, or nothing to go all the way round."""
    heights = [high + (hem - high) * i / down for i in range(down + 1)]
    centre, fine = middle(kit, high), 60
    centres = [centre + (kit.joints["hips"][1] - 0.022 - centre) * min(1.0, i / down * 1.6) for i in range(down + 1)]
    _, tight = body_rings(kit, heights, fine, lift, centres)

    def reach(i, turn):
        spot = (turn % 360) / 360 * fine
        k, part = int(spot) % fine, spot - int(spot)
        return max(ring[k] * (1 - part) + ring[(k + 1) % fine] * part for ring in tight[: i + 1])

    rows = []
    for i, z in enumerate(heights):
        t, row = i / down, []
        for j in range(across):
            turn = 360 * j / across if arc is None else arc[0] + (arc[1] - arc[0]) * j / (across - 1)
            a = math.radians(turn)
            r = reach(i, turn) + 0.01 * min(1, t * 5) + flare * t**0.9 + folds[1] * math.cos(a * folds[0]) * t**0.8
            row.append(Vector((math.sin(a) * r, centres[i] - math.cos(a) * r, z)))
        rows.append(row)
    return rows


def with_legs(kit, table, rows, amount=0.5):
    """Lets the front of a skirt move with the thighs a little, which keeps raised knees behind it."""
    down, across = len(rows) - 1, len(rows[0])
    for i in range(down + 1):
        centre = sum(rows[i], Vector()) / across
        for j, p in enumerate(rows[i]):
            ahead = max(0.0, min(1.0, (centre.y - p.y) / 0.09)) * min(1.0, i / down * 1.6) * amount
            left = max(0.0, min(1.0, 0.5 + p.x / 0.1))
            table[i * across + j] = table[i * across + j] * (1 - ahead) + kit.row({"thigh-l": ahead * left, "thigh-r": ahead * (1 - left)})
    return table


def coat_skirt(kit, surface, lining, high, hem, *, arc=(12, 348), zone="primary", lining_zone=None, edge=None, chains=8, across=(43, 23, 13), down=(12, 7, 4), lift=0.022, flare=0.05, folds=(7, 0.009), legs=0.5):
    """The tails of a coat, open at the front, with a lining and a finished edge. edge is the zone of that. Returns its rows and weights."""
    rows = around_hips(kit, kit.pick(*across), kit.pick(*down), high, hem, lift=lift, flare=flare, folds=folds, arc=arc)
    table = with_legs(kit, hang(kit, "coat", "hips", rows, chains, links=(0.16, 0.45, 0.72, 1.0), stiffness=0.52, drag=0.34, gravity=0.5, radius=0.032, hits="legs"), rows, legs)
    kit.add(kit.sheet(rows, closed=False), surface, zone=zone, bones=table, tint=0.55, density=1.0, shelter=0.5)
    inner = [[p + (Vector((0, 0.03, p.z)) - p).normalized() * 0.006 for p in row] for row in rows]
    kit.add(kit.sheet(inner, closed=False), lining, zone=lining_zone, faces="in", bones=table, tint=0.3, density=0.4, shelter=0.4)
    hemmed(kit, [[(p + q) / 2 for p, q in zip(a, b)] for a, b in zip(rows, inner)], table, surface, zone=edge or zone, width=0.006, depth=0.0048)
    return rows, table


def stripe(kit, rows, table, surface, first, last, *, zone="trim", lift=0.0045, **options):
    """A band sewn on a sheet of cloth, from one of its rows to another. first and last are shares of the way down, from 0 to 1."""
    down, across = len(rows) - 1, len(rows[0])
    def at(share, more):
        i = min(down - 1, int(share * down))
        part = share * down - i
        points = [p.lerp(q, part) for p, q in zip(rows[i], rows[i + 1])]
        outs = [(points[min(across - 1, j + 1)] - points[max(0, j - 1)]).cross(Vector((0, 0, 1))).normalized() for j in range(across)]
        outs = [o if o.dot(Vector((p.x, p.y - 0.02, 0))) > 0 else -o for o, p in zip(outs, points)]
        return [p + o * more for p, o in zip(points, outs)], [table[i * across + j] * (1 - part) + table[(i + 1) * across + j] * part for j in range(across)]
    places = [(first, 0.0), (first, lift), (last, lift), (last, 0.0)] if kit.detail != "low" else [(first, lift * 1.8), (last, lift * 1.8)]
    bands = [at(*each) for each in places]
    data = kit.sheet([row for row, _ in bands], closed=False)
    # Open sheets have no inside to measure from, so it takes the way that the cloth is known to face.
    kit.add(data, surface, zone=zone, bones=np.array([w for _, weights in bands for w in weights]), faces="out", density=1.0, tint=0.6, shelter=0.4, **options)


def shoulder_cape(kit, count, down, *, fall=92.0, lift=0.024, folds=(8, 0.006)):
    """Rows of a short cape from the neck over the shoulders, and its weights. fall is how many degrees it goes down from the neck,
    seen from inside the chest."""
    neck, shoulder = kit.bone("neck"), kit.bone("arm-l")
    heart = Vector((0, neck.y - 0.004, neck.z - 0.075))
    rows = []
    for i in range(down + 1):
        t = i / down
        # Lower at the front, where the chin comes down over it.
        slope = lambda turn: math.radians(66 - fall * t**0.85 - 30 * (1 - t) ** 2 * max(0, math.cos(turn)) ** 1.5)
        aim = lambda turn: Vector((math.sin(turn) * math.cos(slope(turn)), -math.cos(turn) * math.cos(slope(turn)), math.sin(slope(turn))))
        turns, reach = [2 * math.pi * j / count for j in range(count)], []
        for turn in turns:
            _, _, _, away = kit.tree("helper-tights").ray_cast(heart, aim(turn), 0.5)
            sideways = abs(math.sin(turn))
            reach.append(min(away or 0.08, (shoulder.x + 0.082) * sideways + 0.2 * (1 - sideways)))
        rows.append([heart + aim(turn) * (r + lift + 0.016 * t + 0.012 * abs(math.sin(turn)) * t + folds[1] * math.cos(turn * folds[0]) * t**2) for turn, r in zip(turns, convex(reach))])
    return rows, kit.skin_weights(flat(rows), 0.035) if kit.average else "ribs"


def behind(rows, depth, centre=None):
    """The same open sheet, moved towards the body. centre is a point inside it."""
    result = []
    for i, row in enumerate(rows):
        within = centre or Vector((0, 0.02, row[0].z))
        line = []
        for j, p in enumerate(row):
            along = rows[min(len(rows) - 1, i + 1)][j] - rows[max(0, i - 1)][j]
            out = along.cross(row[min(len(row) - 1, j + 1)] - row[max(0, j - 1)]).normalized()
            line.append(p - out * math.copysign(depth, out.dot(Vector((p.x, p.y, 0)) - Vector((within.x, within.y, 0)))))
        result.append(line)
    return result


def hemmed(kit, rows, table, surface, *, zone=None, width=0.0055, depth=0.004, sides=(True, True, True), density=0.9):
    """A tube along the left, bottom and right edges of an open sheet, which finishes cloth that has two layers."""
    down, across = len(rows) - 1, len(rows[0])
    edge = [(i, 0) for i in range(down + 1)] if sides[0] else []
    edge += [(down, j) for j in range(1 if sides[0] else 0, across)] if sides[1] else []
    edge += [(i, across - 1) for i in range(down - 1 if sides[1] else down, -1, -1)] if sides[2] else []
    line, turns, tube, weights = [rows[i][j] for i, j in edge], kit.pick(7, 4, 3), [], []
    for n, spot in enumerate(line):
        i, j = edge[n]
        ahead = (line[min(len(line) - 1, n + 1)] - line[max(0, n - 1)]).normalized()
        out = (rows[i][min(across - 1, j + 1)] - rows[i][max(0, j - 1)]).cross(rows[min(down, i + 1)][j] - rows[max(0, i - 1)][j]).normalized()
        out = (out - ahead * out.dot(ahead)).normalized()
        side = ahead.cross(out)
        tube.append([spot + out * math.cos(a) * depth + side * math.sin(a) * width for a in [2 * math.pi * k / turns for k in range(turns)]])
        weights += [table[i * across + j]] * turns
    kit.add(kit.sheet(tube), surface, zone=zone, bones=np.array(weights), density=density, tint=0.6, shelter=0.5)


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
    return lambda turn: Vector([float(np.interp(turn % 360, turns, places[:, axis], period=360)) for axis in range(3)])


def roll(kit, surface, rings, *, zone=None, count=36, density=0.9, tint=0.5, soften=0.03, wave=None):
    """Cloth around the neck through rings of (out, up) from the neckline. It never goes inside the shoulders."""
    edge, count = neckline(kit), kit.steps(count, 12)
    rows, tree = [], kit.tree("helper-tights")
    for out, up in rings:
        row = []
        for j in range(count):
            turn = 360 * j / count
            more = wave(turn, out) if wave else 0.0
            p = edge(turn) + Vector((math.sin(math.radians(turn)), -math.cos(math.radians(turn)), 0)) * (out + more) + Vector((0, 0, up))
            spot, normal, _, _ = tree.find_nearest(p)
            short = 0.017 - (p - spot).dot(normal)
            row.append(p + normal * short if short > 0 and up < 0.004 else p)
        rows.append(row)
    kit.add(kit.sheet(rows), surface, zone=zone, bones=soft(kit, flat(rows), soften), density=density, tint=tint, shelter=0.6)
    return rows


def strap(kit, points, outs, width, thick, surface, bones, *, zone=None, density=0.9, tint=0.5, part="outfit", closed=False, faces=None, solid=False):
    """A flat strap along points, with rounded edges. outs is the way that its flat side faces. Its back is open unless it is
    solid, which is for a strap that hangs free."""
    across = kit.pick(((-1, -0.2), (-0.86, 0.75), (0, 1), (0.86, 0.75), (1, -0.2)), ((-1, -0.1), (0, 1), (1, -0.1)), ((-1, 0.3), (1, 0.3)))
    if solid:
        across = kit.pick(((-1, 0), (-0.86, 0.75), (0, 1), (0.86, 0.75), (1, 0), (0.86, -0.75), (0, -1), (-0.86, -0.75)), ((-1, 0), (0, 1), (1, 0), (0, -1)), ((-1, 0), (0, 1), (1, 0)))
    rows, last = [], len(points) - 1
    for i, (p, out) in enumerate(zip(points, outs)):
        ahead = (points[(i + 1) % len(points)] - points[i - 1]) if closed else (points[min(last, i + 1)] - points[max(0, i - 1)])
        side = ahead.normalized().cross(out).normalized()
        rows.append([Vector(p) + side * width * a + Vector(out) * thick * b for a, b in across])
    if closed:
        rows.append(rows[0])
    data = kit.sheet(rows, closed=solid)
    hold = bones([p for row in rows for p in row]) if callable(bones) else held(kit, data, bones)
    kit.add(data, surface, zone=zone, bones=hold, density=density, tint=tint, part=part, shelter=0.5, faces="out" if solid else faces or sum(outs, Vector()).normalized())
    return data


def button(kit, spot, out, bones, surface, size=0.0105, zone="trim", part="outfit"):
    """A domed button."""
    profile = kit.pick([(0.0, 0.72), (0.55, 0.62), (0.92, 0.32), (1.0, -0.1)], [(0.0, 0.72), (0.7, 0.5), (1.0, -0.1)], [(0.0, 0.72), (1.0, -0.1)])
    data = kit.lathe([(r * size, z * size) for r, z in profile], kit.pick(14, 16, 20), sharp=80)
    kit.add(data, surface, zone=zone, bones=held(kit, data, bones), matrix=upright(spot, out), density=1.3, tint=0.7, part=part)


def upright(spot, out, up=Vector((0, 0, 1))):
    """Turns something that stands along z to stand out from a surface instead."""
    return facing(spot, out, up) @ Matrix.Rotation(math.radians(90), 4, "X")


def crimped(kit, radius, thick, crimps, deep=0.12):
    """A pie's crust seen from above, which is Nosh's own shape: a ring of rounded crimps around z."""
    steps, turns = kit.pick(6, 4, 2) * crimps, kit.pick(8, 5, 4)
    rows = []
    for i in range(steps + 1):
        a = 2 * math.pi * i / steps
        swell = 0.5 + 0.5 * math.cos(a * crimps)
        middle_, size = radius * (1 + deep * 0.3 * swell), thick * (1 + deep * 3 * (swell - 0.5))
        out = Vector((math.cos(a), math.sin(a), 0))
        rows.append([out * (middle_ + math.cos(b) * size) + Vector((0, 0, math.sin(b) * size)) for b in [2 * math.pi * k / turns for k in range(turns)]])
    return kit.sheet(rows)


# Headwear.


class Skull:
    """The head as a hat feels it: how far it reaches in every direction, with hollows filled. `faces` also makes room for
    every face and expression, for what covers more than the crown."""

    fine = 72

    def __init__(self, kit, faces=False, lowest=-12):
        self.kit, self.lowest = kit, lowest
        self.centre = measures()["centre"] + moved(kit)
        self.table = kit.keep(("skull", faces, lowest), lambda: self.measure(kit.first, faces))

    def measure(self, kit, faces):
        from mathutils.bvhtree import BVHTree

        # Only the head and neck, because the shoulders are in the way of what lies under the chin.
        corners = person.DATA["faces/body"]
        share = person.influences()[:, [NAMES.index(b) for b in ("head", "neck", "eye-l", "eye-r")]].sum(1)
        quads = [tuple(dict.fromkeys(face)) for face in corners[share[corners].mean(1) > 0.6].tolist()]
        trees = [BVHTree.FromPolygons([tuple(p) for p in person.average()], quads)]
        if faces:
            every = [{"face": name} for name in person.FACES] + [{"expression": name} for name in person.EXPRESSIONS]
            trees += [BVHTree.FromPolygons([tuple(p) for p in person.person(**each)], quads) for each in every]
        centre, table = measures()["centre"], {}

        def outside(tree, aim):
            """How far the last skin on a ray is. The mouth and the eyes have skin inside the head too."""
            away = 0.0
            while (hit := tree.ray_cast(centre + aim * (away + 1e-4), aim, 0.3 - away))[0] is not None:
                away += hit[3] + 1e-4
            return away or 0.1

        for tilt in range(self.lowest, 96, 6):
            ring = []
            for j in range(self.fine):
                spots = [(0, max(tilt, 4))] if self.lowest >= -12 else [(a, tilt + b) for a in (-2, 0, 2) for b in (-3, 0, 3)]
                ring.append(max(outside(tree, way(360 * j / self.fine + a, b)) for tree in trees for a, b in spots))
            if self.lowest >= -12 and tilt < 4:
                # Straight down from the brow, instead of in under it.
                ring = [r * math.cos(math.radians(4)) / math.cos(math.radians(tilt)) for r in ring]
            for _ in range(3):
                ring = [max(r, (ring[j - 1] + 2 * r + ring[(j + 1) % self.fine]) / 4) for j, r in enumerate(ring)]
            table[tilt] = ring
        return table

    def at(self, turn, tilt, lift):
        tilt = max(float(self.lowest), min(89.9, tilt))
        low = self.lowest + math.floor((tilt - self.lowest) / 6) * 6
        share, place = (tilt - low) / 6, (turn % 360) / 360 * self.fine
        j, part = int(place) % self.fine, place - int(place)
        ring = lambda t: self.table[t][j] * (1 - part) + self.table[t][(j + 1) % self.fine] * part
        return self.centre + way(turn, tilt) * (ring(low) * (1 - share) + ring(min(low + 6, max(self.table))) * share + lift)


def edging(kit, points, radius, surface, bones, *, zone="trim", part="outfit", closed=False, density=0.9, tint=0.6):
    """A rolled edge along points."""
    data = loop(kit, points, radius) if closed else kit.tube(points, [radius, radius], segments=kit.pick(8, 10, 14), along=max(3, len(points) - 1) * kit.pick(1, 1, 2))
    kit.add(data, surface, zone=zone, part=part, bones=bones([tuple(v.co) for v in data.vertices]) if callable(bones) else held(kit, data, bones), density=density, tint=tint, shelter=0.5)
