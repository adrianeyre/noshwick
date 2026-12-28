"""The Wizard: a long robe with wide sleeves, a mantle, curled shoes and a tall, bent hat with a wide brim."""

import math

import numpy as np
from avatar import NEUTRAL, person
from head import hat_line, measures, moved, way
from kit import paint
from mathutils import Matrix, Vector
from tailor import body_rings, cloth, convex, facing, flat, leather, level, limb, lining, middle, star, strip, swing

SETTINGS = {"extras": {"shows": ["head", "hands", "hair"], "covers": "hair"}}
TEXTURES = {"high": 2048, "medium": 1024, "low": 512}

gold = lambda: paint("#e3d9c4", 0.34, 0.55, 0.5)


def build(kit):
    # Cloth that can be seen from both sides has a lining, so nothing needs its back drawn. A lining also can't show
    # through the outside where an arm folds the cloth.
    legs(kit)
    top(kit)
    skirt(kit)
    for side in "lr":
        sleeve(kit, side)
    mantle(kit)
    belt(kit)
    hat(kit)


def pieces_of_suit(kit, *bones, least=0.5):
    """The corners of MakeHuman's loose suit that follow some bones."""
    corners = person.DATA["faces/helper-tights"]
    names = list(person.SKELETON)
    share = person.influences()[:, [names.index(b) for b in bones]].sum(1)
    return corners[share[corners].mean(1) > least]


def legs(kit):
    weights = person.influences()
    for side in "lr":
        corners = pieces_of_suit(kit, f"shin-{side}", f"thigh-{side}", f"foot-{side}")
        # Only as much as the robe can show, so that a bent knee has nothing to push through it.
        corners = corners[person.average()[corners][:, :, 2].max(1) < 0.3]
        data, used = kit.surface(f"leg-{side}", corners, kit.pick(None, 260, 60), lift=0.003)
        kit.add(data, cloth("#4a4450"), bones=weights[used], density=0.25, tint=0.5)
        # Shoes with a curled toe.
        corners = pieces_of_suit(kit, f"foot-{side}", f"toes-{side}", least=0.6)
        data, used = kit.surface(f"shoe-{side}", corners, kit.pick(None, 420, 120), lift=0.012)
        toe = kit.joints[f"toes-{side}"]
        for vertex in data.vertices:
            ahead = max(0.0, toe[1] + 0.012 - vertex.co.y)
            vertex.co.y -= ahead * 0.85
            vertex.co.x += (toe[0] - vertex.co.x) * min(0.62, ahead * 7)
            vertex.co.z += 5.5 * ahead**2
            vertex.co.z = max(vertex.co.z, 0.002 + 5.5 * ahead**2)
        kit.add(data, leather(), bones=weights[used], density=0.55, tint=0.6)
        ankle, knee = kit.bone(f"foot-{side}"), kit.bone(f"shin-{side}")
        count = kit.steps(28, 10)
        rings = [limb(kit, ankle, knee, share, count, lift, leg=True) for share, lift in ((0.12, 0.012), (0.2, 0.017), (0.3, 0.019), (0.36, 0.013))]
        kit.add(kit.sheet(rings), leather(), bones=f"shin-{side}", density=0.5, tint=0.35)


def top(kit):
    corners = pieces_of_suit(kit, "hips", "spine", "chest", "ribs", "shoulder-l", "shoulder-r", "neck")
    corners = corners[person.average()[corners].mean(1)[:, 2] > waist(kit.first) - 0.03]
    data, used = kit.surface("top", corners, kit.pick(None, 900, 210), lift=0.012)
    kit.add(data, cloth(), zone="primary", bones=person.influences()[used], tint=0.5, density=0.7, shelter=0.5)


def waist(kit):
    return kit.joints["spine"][2] + 0.03


CHAINS = 10


def skirt(kit):
    """The robe from the waist down. It is wide enough for every step, and falls in soft folds."""
    count, down = kit.steps(70, 18), kit.pick(18, 9, 6)
    high, hem = waist(kit), 0.105
    heights = [high + (hem - high) * i / down for i in range(down + 1)]
    centre = middle(kit, high)
    # The robe hangs from the waist, and its middle moves back a little to stay over the feet.
    centres = [centre + (kit.joints["hips"][1] - 0.02 - centre) * min(1.0, i / down * 1.6) for i in range(down + 1)]
    _, tight = body_rings(kit, heights, count, 0.02, centres)
    rows = []
    for i, z in enumerate(heights):
        t = i / down
        row = []
        # Wherever the body is widest above, the cloth hangs straight down from there.
        for j in range(count):
            angle = 2 * math.pi * j / count
            above = max(ring[j] for ring in tight[: i + 1])
            flare = tight[0][j] + 0.024 * min(1, t * 5) + 0.115 * t**0.85
            fold = (math.cos(angle * 9 + 0.6 * math.sin(angle * 2)) * 0.6 + math.cos(angle * 5 + 1.3) * 0.4) * 0.023 * t**0.7
            row.append((max(above, flare) if i else tight[0][j]) + fold)
        rows.append(level(row, centres[i], z))
    chains = []
    for c in range(CHAINS):
        j = round(c * count / CHAINS) % count
        steps = [round(down * share) for share in (0.18, 0.45, 0.72, 1.0)]
        chains.append(kit.chain(f"robe{c}", "hips", [rows[i][j] for i in steps], stiffness=0.5, drag=0.32, gravity=0.55, radius=0.03, hits="legs"))
    weigh = lambda some: swing(kit, chains, some, {"hips": 1.0}, 2)
    table = weigh(rows)
    kit.add(kit.sheet(rows), cloth(), zone="primary", bones=table, tint=0.5, density=0.75)
    # The hem has thickness, and a lining that shows when the robe swings.
    inner = [[p + (Vector((0, y, p.z)) - p).normalized() * 0.007 for p in row] for row, y in zip(rows, centres)]
    start = down - kit.pick(6, 3, 2)
    lined = [rows[-1], *reversed(inner[start:])]
    kit.add(kit.sheet(lined), cloth(), zone="secondary", faces="in", shelter=0.4, bones=np.concatenate([table[-count:], *[table[i * count : (i + 1) * count] for i in range(down, start - 1, -1)]]), tint=0.3, density=0.3)
    for first, last, lift in ((down - 1, down, 0.004),):
        band = strip(kit, rows[first : last + 1], lift, 0.003)
        order = [first, last] if kit.detail == "low" else [first, first, last, last]
        kit.add(kit.sheet(band), gold(), zone="trim", bones=np.concatenate([table[i * count : (i + 1) * count] for i in order]), tint=0.6, density=0.7)


def sleeve(kit, side):
    """A sleeve that widens into a bell and hangs lower beneath the wrist."""
    count, along = kit.steps(40, 10), kit.pick(16, 8, 5)
    arm, elbow, wrist = kit.bone(f"arm-{side}"), kit.bone(f"forearm-{side}"), kit.bone(f"hand-{side}")
    rows, shares = [], []
    for i in range(along + 1):
        t = i / along
        share = 0.1 + 1.87 * t
        start, end, part = (arm, elbow, share) if share <= 1 else (elbow, wrist, share - 1)
        ring = limb(kit, start, end, min(part, 0.97), count, 0.015)
        axis = (end - start).normalized()
        centre = start.lerp(end, min(part, 0.97))
        below = (Vector((0, 0, -1)) - axis * Vector((0, 0, -1)).dot(axis)).normalized()
        open_ = max(0.0, (t - 0.42) / 0.58) ** 1.4
        row = []
        for p in ring:
            out = (p - centre).normalized()
            low = 0.5 + 0.5 * out.dot(below)
            row.append(p + out * open_ * (0.036 + 0.05 * low) + below * open_ * 0.05 * low + axis * open_ * (0.055 * low - 0.012))
        rows.append(row)
        shares.append(share)
    rows = eased(rows)
    low = lambda row: min(row, key=lambda p: p.z)
    chain = kit.chain(f"sleeve-{side}", f"twist-{side}", [low(rows[round(along * s)]) for s in (0.5, 0.78, 1.0)], stiffness=0.35, drag=0.3, gravity=0.8, radius=0.012, hits="body")
    table = []
    for row, share in zip(rows, shares):
        bend = max(0.0, min(1.0, (share - 0.86) / 0.28))
        turn = max(0.0, min(1.0, (share - 1.2) / 0.6)) * bend
        lowest, highest = min(p.z for p in row), max(p.z for p in row)
        for p in row:
            hang = max(0.0, (share - 1.1) / 0.87) * ((highest - p.z) / max(1e-6, highest - lowest)) ** 1.2 * 0.9
            table.append(kit.row({f"arm-{side}": (1 - bend) * (1 - hang), f"forearm-{side}": bend * (1 - turn) * (1 - hang), f"twist-{side}": bend * turn * (1 - hang), chain[0]: hang * (1 - min(1, max(0, share - 1.4) * 2)), chain[1]: hang * min(1, max(0, share - 1.4) * 2)}))
    table = np.array(table)
    pick = lambda i: table[i * count : (i + 1) * count]
    kit.add(kit.sheet(rows), cloth(), zone="primary", bones=table, tint=0.5, density=0.8, shelter=0.5)
    inner = lining(rows, 0.009)
    start = kit.pick(5, 3, 2)
    # It closes around the arm at the top.
    end = [sum(inner[start], Vector()) / count] * count
    lined = [rows[-1], *reversed(inner[start:]), end]
    kit.add(kit.sheet(lined), cloth(), zone="secondary", faces="in", shelter=0.4, bones=np.concatenate([pick(along), *[pick(i) for i in range(along, start - 1, -1)], pick(start)]), tint=0.4, density=0.5)
    first = along - kit.pick(2, 1, 1)
    kit.add(kit.sheet(strip(kit, rows[first:], 0.004, 0.003)), gold(), shelter=0.4, zone="trim", bones=np.concatenate([pick(i) for i in ([first, along] if kit.detail == "low" else [first, *range(first, along + 1), along])]), tint=0.6, density=0.9)


def eased(rows):
    """Evens out steps from one ring to the next, all but the ends."""
    for _ in range(2):
        rows = [row if i in (0, len(rows) - 1) else [(a + 2 * b + c) / 4 for a, b, c in zip(rows[i - 1], row, rows[i + 1])] for i, row in enumerate(rows)]
    return rows


def mantle(kit):
    """A short cape over the shoulders with a high collar. It hides where the sleeves join."""
    count, down = kit.steps(64, 18), kit.pick(10, 6, 4)
    neck, shoulder = kit.bone("neck"), kit.bone("arm-l")
    heart = Vector((0, neck.y - 0.004, neck.z - 0.075))
    rows = []
    for i in range(down + 1):
        t = i / down
        # Lower at the front, where the chin comes down over it.
        slope = lambda turn: math.radians(66 - 92 * t**0.85 - 30 * (1 - t) ** 2 * max(0, math.cos(turn)) ** 1.5)
        reach = []
        for j in range(count):
            turn = 2 * math.pi * j / count
            tilt = slope(turn)
            out = Vector((math.sin(turn) * math.cos(tilt), -math.cos(turn) * math.cos(tilt), math.sin(tilt)))
            spot, _, _, away = kit.tree("helper-tights").ray_cast(heart, out, 0.5)
            sideways = abs(math.sin(turn))
            furthest = (shoulder.x + 0.082) * sideways + 0.2 * (1 - sideways)
            reach.append(min(away or 0.08, furthest))
        reach = convex(reach)
        row = []
        for j, r in enumerate(reach):
            turn = 2 * math.pi * j / count
            tilt = slope(turn)
            fold = 0.006 * math.cos(turn * 8) * t**2
            r = r + 0.024 + 0.016 * t + 0.012 * abs(math.sin(turn)) * t + fold
            row.append(heart + Vector((math.sin(turn) * math.cos(tilt), -math.cos(turn) * math.cos(tilt), math.sin(tilt))) * r)
        rows.append(row)
    table = kit.skin_weights(flat(rows), 0.035) if kit.average else "ribs"
    pick = lambda i: table[i * count : (i + 1) * count] if kit.average else "ribs"
    join = lambda order: np.concatenate([pick(i) for i in order]) if kit.average else "ribs"
    kit.add(kit.sheet(rows), cloth(creases=0.25), zone="secondary", bones=table, tint=0.6, density=0.9, shelter=0.6)
    first = down - 1
    # Raised arms lift the cape, and then its inside shows.
    if kit.detail != "low":
        start = down // 2
        inner = lining(rows, 0.005)
        order = [down, *range(down, start - 1, -1)]
        kit.add(kit.sheet([rows[-1], *(inner[i] for i in order[1:])]), cloth(creases=0.25), zone="secondary", faces="in", shelter=0.4, bones=join(order), tint=0.45, density=0.5)
    kit.add(kit.sheet(strip(kit, rows[first:], 0.003, 0.003)), gold(), shelter=0.4, zone="trim", bones=join([first, down] if kit.detail == "low" else [first, first, down, down]), tint=0.6, density=0.9)
    # The collar stands up around the neck, open at the front.
    collar = []
    for i in range(4):
        row = []
        for j, p in enumerate(rows[0]):
            turn = 2 * math.pi * j / count
            back = 0.5 - 0.5 * math.cos(turn)
            out = Vector((math.sin(turn), -math.cos(turn), 0))
            row.append(p + out * (0.004 + 0.014 * (i / 3) ** 1.5 * back) + Vector((0, 0, (0.008 + 0.034 * back) * i / 3)))
        collar.append(row)
    thick = [[p - Vector((math.sin(2 * math.pi * j / count), -math.cos(2 * math.pi * j / count), 0)) * 0.007 for j, p in enumerate(row)] for row in collar]
    layers = [collar[0], collar[-1], thick[-1], thick[0]] if kit.detail == "low" else [*collar, *reversed(thick)]
    kit.add(kit.sheet(layers), cloth(creases=0.2), zone="secondary", shelter=0.4, bones=join([0] * len(layers)), tint=0.35, density=0.9)
    # A clasp at the throat.
    front = rows[round(down * 0.35)][0]
    spot = front + Vector((0, -0.004, 0))
    out = Vector((0, -1, 0.35))
    hold = "ribs"
    kit.add(kit.rod(0.026, 0.012, 28), gold(), zone="trim", bones=hold, matrix=facing(spot, out) @ Matrix.Rotation(math.radians(90), 4, "X"), density=1.6, tint=0.7)
    if kit.detail != "low":
        kit.add(kit.ball((0.034, 0.016, 0.034), 22), paint("#5fb9c9", 0.08, edges=0), bones=hold, matrix=facing(spot + out.normalized() * 0.007, out), density=1.6, tint=0.5)


def belt(kit):
    count = kit.steps(56, 16)
    high = waist(kit)
    y = middle(kit, high)
    heights = [high + 0.024, high + 0.012, high - 0.008, high - 0.02]
    _, reach = body_rings(kit, heights, count, 0.024, [y] * 4)
    widest = [max(ring[j] for ring in reach) for j in range(count)]
    rows = [level([r + bulge for r in widest], y, z) for z, bulge in zip([heights[0], *heights, heights[-1]], (-0.03, 0.0, 0.006, 0.006, 0.0, -0.03))]
    bones = kit.skin_weights(flat(rows), 0.03) if kit.average else "hips"
    kit.add(kit.sheet(rows), leather(), bones=bones, tint=0.4, density=1.1)
    spot = Vector((0, y - widest[0] - 0.009, high + 0.002))
    hold = kit.row({"hips": 0.5, "spine": 0.5})
    buckle = kit.ring(0.03, 0.0062, 32, 8)
    kit.add(buckle, gold(), zone="trim", bones=np.tile(hold, (len(buckle.vertices), 1)), matrix=facing(spot, (0, -1, 0)) @ Matrix.Rotation(math.radians(90), 4, "X"), density=1.8, tint=0.6)
    badge = star(kit, 0.021, 0.009)
    kit.add(badge, gold(), zone="trim", bones=np.tile(hold, (len(badge.vertices), 1)), matrix=facing(spot, (0, -1, 0)), density=1.8, tint=0.7)


def hat(kit):
    """A cone of rings along a bent line, with a brim that dips at the sides and lifts off the face."""
    count = kit.steps(64, 18)
    centre = measures()["centre"] + moved(kit)
    tree = kit.first.tree("body")

    def fit():
        reach = []
        for j in range(count):
            turn = 360 * j / count
            tilt = hat_line(turn) + 3
            _, _, _, away = tree.ray_cast(measures()["centre"], way(turn, tilt), 0.6)
            reach.append(away * math.cos(math.radians(tilt)))
        return reach

    snug = [r + 0.013 for r in kit.keep(("hat", kit.detail), fit)]
    base = lambda j, r, lift=0.0: centre + Vector((math.sin(2 * math.pi * j / count) * r, -math.cos(2 * math.pi * j / count) * r, 0.2 * math.tan(math.radians(hat_line(360 * j / count))) + lift))

    def brim(j, share, under=0.0):
        turn = 2 * math.pi * j / count
        width = 0.115 + 0.018 * math.cos(turn * 2) + 0.006 * math.cos(turn * 5 + 1)
        front = 0.5 + 0.5 * math.cos(turn)
        rise = 0.055 * front**1.5 - 0.02 * abs(math.sin(turn)) + 0.01 * (1 - front)
        return base(j, snug[j] + width * share, 0.012 + rise * share**1.6 + 0.012 * math.sin(math.pi * share) - under)

    steps = kit.pick(7, 4, 2)
    lower = [[brim(j, i / steps, 0.011) for j in range(count)] for i in range(steps + 1)]
    upper = [[brim(j, i / steps) for j in range(count)] for i in range(steps, -1, -1)]
    kit.add(kit.sheet([[p + Vector((0, 0, 0.03)) for p in lower[0]], *lower]), cloth(), faces=Vector((0, 0, -1)), part="headwear", zone="secondary", bones="head", tint=0.4, density=0.6)
    kit.add(kit.sheet([lower[-1], *upper]), cloth(), faces=Vector((0, 0, 1)), part="headwear", zone="primary", bones="head", tint=0.5, density=0.8)
    edge = [[brim(j, 1.0 + 0.045 * math.cos(a), 0.0055 - 0.0075 * math.sin(a)) for j in range(count)] for a in [2 * math.pi * k / kit.pick(8, 5, 3) for k in range(kit.pick(9, 6, 4))]]
    kit.add(kit.sheet(edge), gold(), part="headwear", zone="trim", bones="head", tint=0.6, density=0.9)

    # The cone leans back, then its tip flops over to one side.
    tall = kit.pick(22, 11, 5)
    line = kit.curve([(0, 0, 0.012), (0, 0.012, 0.12), (0.004, 0.045, 0.235), (0.03, 0.092, 0.33), (0.082, 0.122, 0.39), (0.14, 0.125, 0.385)], tall)
    rows = []
    for i, spot in enumerate(line):
        t = i / tall
        heading = (line[min(i + 1, tall)] - line[max(i - 1, 0)]).normalized()
        front = Vector((0, -1, 0))
        front = (front - heading * front.dot(heading)).normalized()
        side = heading.cross(front) * -1
        size = (1 - t) ** 0.92 * (1 + 0.1 * math.sin(math.pi * t)) + 0.035
        crease = 1 + 0.035 * math.sin(i * 1.9) * min(1, 4 * t) * (1 - t)
        row = []
        for j in range(count):
            turn = 2 * math.pi * j / count
            r = snug[j] * size * crease
            flat_ = base(j, snug[j], 0.012)
            bent = centre + spot + (side * -math.sin(turn) + front * math.cos(turn)) * r
            row.append(flat_.lerp(bent, min(1, t * 5)))
        rows.append(row)
    rows.append([centre + line[-1] + (line[-1] - line[-2]).normalized() * 0.008] * count)
    joints = [centre + line[round(tall * s)] for s in (0.42, 0.62, 0.8, 1.0)]
    tip = kit.chain("hat", "head", joints, stiffness=0.55, drag=0.25, gravity=0.35, radius=0.01)
    table = []
    for i in range(len(rows)):
        t = min(1, i / tall)
        place = (t - 0.42) / 0.58 * 3
        shares = {"head": max(0.0, min(1.0, 0.5 - place))}
        for k, name in enumerate(tip):
            shares[name] = max(0.0, 1 - abs(place - 0.5 - k)) if k < 2 else max(0.0, min(1.0, place - 1.5))
        table += [kit.row(shares)] * count
    kit.add(kit.sheet(rows), cloth(), part="headwear", zone="primary", bones=np.array(table), tint=0.5, density=0.85)
    # A band, with a star for a buckle and smaller ones scattered above it.
    def ring_at(t):
        i = min(tall - 1, int(t * tall))
        return [p.lerp(q, t * tall - i) + Vector((0, 0, 0.004)) for p, q in zip(rows[i], rows[i + 1])]

    ribbon = strip(kit, [ring_at(t) for t in (0.0, 0.045, 0.09, 0.136)], 0.005)
    kit.add(kit.sheet(ribbon), leather(), part="headwear", bones="head", tint=0.4, density=0.9)
    spots = [(0, 0.075, 0.034)] + [(1, 0.26, 0.017), (-2, 0.33, 0.013), (3, 0.2, 0.012), (5, 0.3, 0.017), (-5, 0.22, 0.015), (8, 0.24, 0.014), (-8, 0.33, 0.016)][: kit.pick(7, 7, 3)]
    for across, t, size in spots:
        j, i = round(across * count / 20) % count, max(1, round(t * tall))
        here, over = rows[i][j], rows[min(i + 1, tall)][j]
        beside = rows[i][(j + 1) % count] - rows[i][j - 1]
        out = beside.cross(over - here).normalized()
        if out.dot(here - centre - line[i]) < 0:
            out = -out
        kit.add(star(kit, size, 0.008), gold(), part="headwear", zone="trim", bones="head", matrix=facing(here + out * (0.009 if across == 0 else 0.003), out, over - here), density=1.5, tint=0.7)
