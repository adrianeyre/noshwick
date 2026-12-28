"""The Superhero: a champion of pies. A quilted suit with a slanting band, a cape and cuffs that are crimped like a crust, a
crust on the chest with a slice cut out of it, and a crash cap with a crest, goggles and an eye mask. Nothing in it is taken from another
hero: the crust is Nosh's own.
"""

import math

import numpy as np
from head import hat_line
from kit import material, paint, plain
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from tailor import cloth, flat, leather
from wardrobe import NAMES, Skull, arm_rings, belt, boot, clear, crimped, edging, front, glove, hang, held, hemmed, jacket, leg_bones, leg_rings, nearest, roll, smooth, soft, strap, trousers, upright, waist

SETTINGS = {"extras": {"shows": ["head", "hair"], "covers": "hair"}}
TEXTURES = {"high": 2048, "medium": 1024, "low": 512}

satin = lambda: cloth(weave=110.0, roughness=0.55, bump=0.0005, creases=0.5)
gilt = lambda: paint("#e3d9c4", 0.3, 0.5, 0.5)


@material
def quilted(n):
    """Padded cloth sewn in diamonds."""
    parts = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.tree.links.new(n.add("ShaderNodeNewGeometry", output="Position"), parts.inputs[0])
    across = n.math("ADD", parts.outputs[0], parts.outputs[1])
    line = lambda way_: n.math("PINGPONG", n.math("MULTIPLY", n.math("ADD", n.math("MULTIPLY", across, way_), parts.outputs[2]), 30.0), 1.0)
    puff = n.math("POWER", n.math("MULTIPLY", line(1.0), line(-1.0)), 0.35)
    shade = n.mix(n.smooth(puff, 0.35, 0.0, 0.0, 0.5), "#e6e6e6", "#a9a9a9")
    return n.finish(shade, 0.62, height=puff, bump=0.0026, edges=0.1, creases=0.5)


def build(kit):
    trousers(kit, quilted(), kit.pick(1900, 620, 190), lift=0.009, low=0.29, zone="primary", density=0.8)
    for side in "lr":
        high_boot(kit, side)
        gauntlet(kit, side)
    jacket(kit, quilted(), kit.pick(3600, 1030, 205), lift=0.013)
    slash(kit, kit.pieces[-1])
    emblem(kit)
    girdle(kit)
    cape(kit)
    cap(kit)
    mask(kit)


def frill(rows, count, crimps, size):
    """Turns the last rows of a cuff into a crimped edge."""
    for row, share in rows:
        centre = sum(row, Vector()) / len(row)
        for j, p in enumerate(row):
            row[j] = p + (p - centre).normalized() * size * share * math.cos(2 * math.pi * crimps * j / count)


def high_boot(kit, side):
    count, crimps = kit.pick(48, 24, 10), kit.pick(12, 8, 0)
    boot(kit, side, satin(), kit.pick(1000, 340, 110), ((0.0, 0.004), (0.09, 0.014), (0.6, 0.014)) if kit.detail != "low" else ((0.02, 0.012), (0.62, 0.014)), zone="secondary", sole=plain("#f0ead9", 0.6, 50.0))
    # The top turns over, and its edge is crimped like a pie's.
    places = kit.pick(((0.56, 0.012), (0.62, 0.02), (0.7, 0.026), (0.76, 0.034), (0.79, 0.034), (0.8, 0.026), (0.77, 0.01)), ((0.56, 0.012), (0.68, 0.026), (0.77, 0.034), (0.8, 0.028), (0.77, 0.01)), ((0.58, 0.014), (0.78, 0.034), (0.77, 0.01)))
    rows = leg_rings(kit, side, places, count)
    if crimps:
        frill([(row, share) for row, share in zip(rows[1:-1], (0.3, 0.7, 1, 1, 0.8))], count, crimps, 0.0045)
    kit.add(kit.sheet(rows), satin(), zone="trim", bones=leg_bones(kit, side, places, count), density=1.0, tint=0.5)


def gauntlet(kit, side):
    count, crimps = kit.pick(44, 22, 10), kit.pick(11, 7, 0)
    glove(kit, side, satin(), kit.pick(2300, 560, 136), zone="secondary")
    tube = kit.pick(((1.97, -0.01), (1.97, 0.008), (1.96, 0.019), (1.8, 0.022), (1.6, 0.022)), ((1.97, -0.008), (1.95, 0.02), (1.6, 0.022)), ((1.97, 0.018), (1.6, 0.022)))
    rows, table = arm_rings(kit, side, tube, count)
    kit.add(kit.sheet(rows), satin(), zone="secondary", bones=table, density=0.9, tint=0.5)
    places = kit.pick(((1.62, 0.02), (1.55, 0.026), (1.48, 0.03), (1.44, 0.036), (1.415, 0.035), (1.41, 0.027), (1.45, 0.002)), ((1.62, 0.02), (1.48, 0.03), (1.42, 0.036), (1.41, 0.027), (1.45, 0.002)), ((1.6, 0.02), (1.42, 0.035), (1.45, 0.002)))
    rows, table = arm_rings(kit, side, places, count)
    if crimps:
        frill([(row, share) for row, share in zip(rows[1:-1], (0.3, 0.7, 1, 1, 0.8))], count, crimps, 0.0042)
    kit.add(kit.sheet(rows), satin(), zone="trim", bones=table, density=1.0, tint=0.5)


def slash(kit, suit):
    """A band that sweeps from one shoulder to the other hip and narrows as it goes, edged in the trim's colour."""
    steps, low, high = kit.pick(16, 9, 6), waist(kit) + 0.01, kit.joints["ribs"][2] + 0.07
    across = kit.pick(7, 5, 3)
    rows = []
    for k in range(steps + 1):
        t = k / steps
        middle_, half = -0.104 + 0.186 * t**1.2, 0.02 + 0.024 * t**1.4
        rows.append([front(kit, middle_ + s * half, low + (high - low) * t - s * 0.02, 0.0165)[0] for s in [j / (across - 1) * 2 - 1 for j in range(across)]])
    # It goes on over the shoulder, and ends beneath the cape.
    tree, top = kit.tree("helper-tights"), kit.bone("arm-l")
    for back, wide in ((-0.03, 0.033), (0.0, 0.031), (0.03, 0.028)):
        row = []
        for j in range(across):
            above = Vector((0.095 + (j / (across - 1) * 2 - 1) * wide, top.y + back, top.z + 0.1))
            spot, out, _, _ = tree.ray_cast(above, Vector((0, 0, -1)))
            spot, out = (spot, out) if spot is not None and out.z > 0.2 else tree.find_nearest(above - Vector((0, 0, 0.08)))[:2]
            row.append(spot + out * 0.0165)
        rows.append(row)
    # Close enough together to follow the curve, and clear of the shoulder, which is thicker than the loose suit.
    fine = kit.pick(9, 6, 2)
    columns = [kit.curve([row[j] for row in rows[-4:]], fine) for j in range(across)]
    rows[-4:] = [[clear(kit, column[i], 0.0165) for column in columns] for i in range(fine + 1)]
    # The suit is stretched over the hollow beside the neck, so the band is laid on the suit itself, and moves as it does.
    faces = [tuple(face.vertices) for face in suit["object"].data.polygons]
    laid = BVHTree.FromPolygons([tuple(p) for p in suit["points"]], faces)

    # A raised arm pushes the suit up beside it, which needs more room.
    raised = kit.keep("raised", lambda: np.asarray(suit["bones"])[:, NAMES.index("arm-l")])

    def on(p):
        spot, out, face, _ = laid.find_nearest(p)
        room = kit.pick(0.0045, 0.005, 0.009) + 0.016 * smooth(float(raised[list(faces[face])].max()), 0.02, 0.35)
        return p + out * max(0.0, room - (p - spot).dot(out))

    def hold(points):
        if not kit.average:
            return "ribs"
        away = np.sqrt(((np.array([tuple(p) for p in points])[:, None] - suit["points"][None]) ** 2).sum(2))
        share = np.exp(-(((away - away.min(1, keepdims=True)) / 0.014) ** 2))
        return share @ np.asarray(suit["bones"]) / share.sum(1, keepdims=True)

    rows = [[on(p) for p in row] for row in rows]
    kit.add(kit.sheet(rows, closed=False), satin(), zone="secondary", faces=Vector((0, -1, 0)), bones=hold(flat(rows)), density=1.0, tint=0.5)
    for j in (0, -1):
        edging(kit, [row[j] for row in rows], kit.pick(0.0038, 0.004, 0.006), satin(), hold)


def emblem(kit):
    """A golden pie on the chest, with one slice cut out and lifted a little way."""
    spot, out = front(kit, 0, 0.93, 0.0205)
    out = Vector((0, out.y, out.z * 0.4)).normalized()
    hold = nearest(kit, spot, 0.05)
    place = upright(spot, out)
    size = 0.052
    add = lambda data, surface, zone, matrix=Matrix(), tint=0.5, density=1.6: kit.add(data, surface, zone=zone, bones=held(kit, data, hold), matrix=place @ matrix, density=density, tint=tint)
    # The pie is a fan of wedges. x is to its side and y is up.
    gap = (math.radians(38), math.radians(88))
    arc = lambda a, b, count: [a + (b - a) * i / count for i in range(count + 1)]
    turn = lambda a: (math.cos(a), math.sin(a))

    def slab(angles, r, low, high):
        points = [(0.0, 0.0), *[(turn(a)[0] * r, turn(a)[1] * r) for a in angles]]
        count = len(points)
        vertices = [(x, y, z) for z in (low, high) for x, y in points]
        faces = [tuple(range(count, 2 * count)), tuple(range(count - 1, -1, -1))] + [(i, (i + 1) % count, count + (i + 1) % count, count + i) for i in range(count)]
        return kit.triangulated(kit.soften(kit.mesh(vertices, faces, smooth=False), 0.002, 1))

    whole, slice_ = arc(gap[1], gap[0] + 2 * math.pi, kit.pick(30, 18, 9)), arc(gap[0] + 0.05, gap[1] - 0.05, kit.pick(6, 4, 2))
    away = (gap[0] + gap[1]) / 2
    lifted = Matrix.Translation((math.cos(away) * 0.017, math.sin(away) * 0.017, 0))
    for angles, moved_ in ((whole, Matrix()), (slice_, lifted)):
        add(slab(angles, size * 0.9, -0.012, 0.0035), gilt(), "trim", moved_, 0.35)
        crimps, steps = kit.pick(0.33, 0.45, 0.6), kit.pick(5, 3, 1)
        many = max(1, round((angles[-1] - angles[0]) / crimps))
        line = []
        for i in range(many * steps + 1):
            a = angles[0] + (angles[-1] - angles[0]) * i / (many * steps)
            swell = abs(math.sin(math.pi * i / steps)) if steps > 1 else 0.5
            line.append((Vector((*turn(a), 0)) * size * (0.9 + 0.05 * swell) + Vector((0, 0, 0.003)), 0.0062 * (0.72 + 0.42 * swell)))
        turns = kit.pick(8, 6, 4)
        rows = []
        for i, (p, r) in enumerate(line):
            ahead = (line[min(len(line) - 1, i + 1)][0] - line[max(0, i - 1)][0]).normalized()
            side = ahead.cross(Vector((0, 0, 1)))
            rows.append([p + (side * math.cos(b) + Vector((0, 0, 1)) * math.sin(b)) * r for b in [2 * math.pi * k / turns for k in range(turns)]])
        add(kit.fan([[line[0][0]] * turns, *rows], line[-1][0]), gilt(), "trim", moved_, 0.75)
    if kit.detail == "low":
        return
    # Three steam holes cut in the crust.
    for a in (150, 205, 260):
        hole = kit.ball((0.0055, 0.019, 0.003), 12)
        add(hole, paint("#8a4a34", 0.6), None, Matrix.Rotation(math.radians(a), 4, "Z") @ Matrix.Translation((size * 0.47, 0, 0.0035)) @ Matrix.Rotation(math.radians(90), 4, "Z"), 0.4)


def girdle(kit):
    place = belt(kit, satin(), tall=0.04, lift=0.02, zone="trim")
    hold = kit.row({"hips": 0.5, "spine": 0.5})
    spot, out = place(0, 0.001)
    disc = kit.lathe([(0.0, 0.009), (0.022, 0.008), (0.027, 0.004), (0.028, -0.004)], 26, sharp=60)
    kit.add(disc, satin(), zone="secondary", bones=held(kit, disc, hold), matrix=upright(spot, out), density=1.4, tint=0.6)
    rim = crimped(kit, 0.029, 0.0055, kit.pick(12, 9, 6))
    kit.add(rim, gilt(), zone="trim", bones=held(kit, rim, hold), matrix=upright(spot + out * 0.001, out), density=1.5, tint=0.6)
    if kit.detail == "low":
        return
    for turn in (-62, -36, 36, 62):
        spot, out = place(turn, 0.004)
        pouch = kit.box((0.034, 0.018, 0.04), 0.006, 2)
        kit.add(pouch, leather("#8a5a36"), bones=held(kit, pouch, nearest(kit, spot)), matrix=upright(spot, out) @ Matrix.Rotation(math.radians(-90), 4, "X"), density=1.0, tint=0.5)


def cape(kit):
    """It is gathered at the collar and falls to the calves. Its hem is scalloped like a crust."""
    across, down = kit.pick(37, 21, 10), kit.pick(14, 8, 5)
    collar(kit)
    high, hem, scallops = 1.045, 0.24, kit.pick(9, 7, 0)
    fine = [high + (hem - high) * i / down for i in range(down + 1)]
    # How far back the body reaches at each height, so that a round body's cape hangs further out.
    backs, most = [], -1.0
    for z in fine:
        reach = max((front(kit, x, min(z, 1.0), 0.0, True)[0].y for x in (-0.1, -0.05, 0.0, 0.05, 0.1)), default=0.06) if z > waist(kit) - 0.02 else most
        if z <= waist(kit) - 0.02:
            hit = [kit.tree("helper-tights").ray_cast(Vector((x, 1, z)), Vector((0, -1, 0)))[0] for x in (-0.12, 0.12)]
            reach = max([p.y for p in hit if p is not None] + [reach - 0.02])
        most = max(most - 0.006, reach)
        backs.append(most)
    arm = kit.bone("arm-l").x
    rows = []
    for i, z in enumerate(fine):
        t = i / down
        # Narrow at the collar, so that raised arms stay clear of it.
        half = 0.09 + (arm - 0.007) * (0.72 * smooth(t, 0.0, 0.42) + 0.28 * t)
        row = []
        for j in range(across):
            s = j / (across - 1) * 2 - 1
            fold = 0.013 * math.cos(s * math.pi * 3.5) * smooth(t, 0, 0.5) * (0.6 + 0.6 * t)
            # At the top it goes over the shoulders to the front of the collar.
            y = backs[i] + 0.026 + 0.016 * smooth(t, 0.08, 0.3) + 0.05 * t + fold - (0.05 * (1 - t) ** 2 + 0.022) * abs(s) ** 2.6
            drop = 0.0 if not scallops else 0.02 * t**6 * (abs(math.sin(s * math.pi * scallops / 2)) - 0.5)
            row.append(Vector((s * half, y, z - drop - 0.028 * abs(s) ** 2 * (1 - t) ** 3)))
        rows.append(row)
    # Its first row is tucked under the collar.
    for j, p in enumerate(rows[0]):
        s = j / (across - 1) * 2 - 1
        hit, normal, _, _ = kit.tree("helper-tights").find_nearest(Vector((s * 0.084, 0.03 - 0.035 * s * s, 1.09)))
        rows[0][j] = hit + normal * 0.0185
    second = rows[1]
    for j, p in enumerate(second):
        hit, normal, _, _ = kit.tree("helper-tights").find_nearest(p)
        short = 0.024 - (p - hit).dot(normal)
        if short > 0:
            second[j] = p + normal * short
    # Broad arms and shoulders push it back.
    for row in rows[2:]:
        for p in row:
            if p.z > waist(kit) and abs(p.x) < arm + 0.06:
                hit = kit.tree("helper-tights").ray_cast(Vector((p.x, 1, p.z)), Vector((0, -1, 0)))[0]
                p.y = max(p.y, (hit.y if hit is not None else -1) + 0.03)
    table = hang(kit, "cape", "ribs", rows, 6, links=(0.16, 0.42, 0.7, 1.0), start=0.14, stiffness=0.42, drag=0.32, gravity=0.5, radius=0.03, hits="body")
    if kit.average:
        near = kit.skin_weights(flat(rows[:3]), 0.05)
        # Not the arms, which would pull it apart.
        for bone in ("arm-l", "arm-r"):
            near[:, NAMES.index(bone)] = 0
        near /= near.sum(1, keepdims=True)
        for i in range(3):
            share = (0.75, 0.4, 0.12)[i]
            table[i * across : (i + 1) * across] = table[i * across : (i + 1) * across] * (1 - share) + near[i * across : (i + 1) * across] * share
    kit.add(kit.sheet(rows, closed=False), satin(), zone="secondary", faces=Vector((0, 1, 0)), bones=table, density=0.8, tint=0.5, shelter=0.5)
    inner = [[p + Vector((0, -0.007, 0)) for p in row] for row in rows]
    kit.add(kit.sheet(inner, closed=False), satin(), zone="trim", faces=Vector((0, -1, 0)), bones=table, density=0.5, tint=0.3, shelter=0.2)
    hemmed(kit, [[(p + q) / 2 for p, q in zip(a, b)] for a, b in zip(rows, inner)], table, satin(), zone="trim", width=0.0075, depth=0.0065)


def collar(kit):
    """A low padded collar with a clasp on each side, which the cape hangs from."""
    rings = ((-0.008, 0.0), (-0.002, 0.03), (0.006, 0.036), (0.014, 0.03), (0.024, 0.008), (0.036, -0.012), (0.03, -0.02))
    rows = roll(kit, satin(), kit.pick(rings, (rings[0], rings[2], rings[4], rings[5], rings[6]), (rings[0], rings[2], rings[5])), zone="secondary", count=44, tint=0.5)
    count = len(rows[0])
    for way_ in (-1, 1):
        j = round(count * (0.5 + way_ * 0.36)) % count
        spot = rows[-2][j]
        out = Vector((spot.x * 1.4, -0.8 * abs(spot.x) - 0.05, 0.05)).normalized()
        disc = kit.lathe([(0.0, 0.007), (0.01, 0.0065), (0.0165, 0.003), (0.017, -0.006)], 22, sharp=60)
        kit.add(disc, gilt(), zone="trim", bones=held(kit, disc, nearest(kit, spot, 0.05)), matrix=upright(spot + out * 0.004, out), density=1.4, tint=0.6)


def cap_edge(turn):
    """The tilt of the cap's edge. It comes down over the ears' tops, and lower behind."""
    return hat_line(turn) + 1.5 - 4 * smooth(abs((turn + 180) % 360 - 180), 110, 170)


def mask(kit):
    """A cloth mask around the eyes, from the cap's edge to the cheeks. It leaves room for every face, expression and pair
    of glasses."""
    skull = Skull(kit, faces=True, lowest=-66)
    head = {"part": "headwear", "bones": "head"}
    around_, centre = kit.pick(44, 20, 10), (21.0, -22.0)
    # The outline of its left half as (turn, tilt), and the hole for an eye as points on a flat plate in front of the face.
    outline = [(0, 4.2), (20, 3.8), (40, 2.6), (58, 0.4), (66, -5), (58, -17), (47, -30), (34, -38), (21, -39), (10, -34), (0, -28)]

    def hole(a):
        x, z = 0.0655 + 0.0475 * math.cos(a), -0.0725 + 0.034 * math.sin(a) + 0.005 * math.cos(a)
        return math.degrees(math.atan2(x, 0.168)), math.degrees(math.atan2(z, math.hypot(x, 0.168)))

    def reach(a):
        """Where a line from the middle of the eye crosses the outline."""
        dx, dy = math.cos(a), math.sin(a)
        for (ax, ay), (bx, by) in zip(outline, [*outline[1:], outline[0]]):
            ex, ey = bx - ax, by - ay
            det = ex * dy - ey * dx
            if abs(det) < 1e-9:
                continue
            away = (ex * (ay - centre[1]) - ey * (ax - centre[0])) / det
            share = (dx * (ay - centre[1]) - dy * (ax - centre[0])) / det
            if away > 0 and -1e-9 <= share <= 1 + 1e-9:
                return centre[0] + dx * away, centre[1] + dy * away
        raise ValueError("The outline is open")

    path = kit.curve([(*spot, 0) for spot in outline], 40)
    outline = [(max(0.0, p.x), p.y) for p in path]
    # Where two sides of the outline meet at the middle there must be a point, so that both halves share it.
    corners = [math.atan2(y - centre[1], x - centre[0]) % (2 * math.pi) for x, y in (outline[0], outline[-1])]
    ways = [2 * math.pi * i / around_ for i in range(around_)]
    for corner in corners:
        ways[min(range(around_), key=lambda i: abs(ways[i] - corner))] = corner
    # Higher under the cap, where a fringe lies beneath it.
    lift = lambda tilt: kit.pick(0.0055, 0.0065, 0.011) + 0.0035 * smooth(tilt, -24, -8) + kit.pick(0.002, 0.005, 0.008) * smooth(tilt, -18, -4)
    layers = kit.pick(((0.0, 0.0), (0.0, 1.0), (0.33, 1.15), (0.66, 1.15), (1.0, 1.0), (1.0, 0.0)), ((0.0, 0.0), (0.0, 1.0), (0.5, 1.15), (1.0, 1.0), (1.0, 0.0)), ((0.0, 1.0), (0.5, 1.15), (1.0, 1.0)))
    places, points, faces = {}, [], []

    def point(way_, a, share, raised):
        (ax, ay), (bx, by) = hole(a), reach(a)
        turn, tilt = ax + (bx - ax) * share, ay + (by - ay) * share
        if share == 1.0 and turn < 0.01:
            # The halves are one piece, so there is no edge to turn under here.
            turn, raised = 0.0, 1.0
        name = (round(way_ * turn, 3), round(tilt, 3), raised)
        if name not in places:
            places[name] = len(points)
            points.append(skull.at(way_ * turn, tilt, lift(tilt) * raised + (0.0 if raised else -0.002)))
        return places[name]

    for way_ in (-1, 1):
        rings = [[point(way_, a, *layer) for a in ways] for layer in layers]
        for one, two in zip(rings, rings[1:]):
            for i in range(around_):
                j = (i + 1) % around_
                face = tuple(dict.fromkeys((one[i], one[j], two[j], two[i])))
                if len(face) > 2:
                    faces.append(face if way_ > 0 else face[::-1])
    data = kit.mesh([tuple(p) for p in points], faces)
    kit.add(data, satin(), zone="secondary", faces=Vector((0, -1, 0)), density=1.7, tint=0.55, shelter=0.4, **head)
    if kit.detail == "low":
        return
    # A rolled edge, around the outside and around each eye.
    edge = [reach(a) for a in sorted(ways, key=lambda a: (a - corners[0]) % (2 * math.pi), reverse=True)]
    edge = [spot for spot in edge if spot[0] > 0.01]
    outside = [(0.0, outline[0][1]), *edge, (0.0, outline[-1][1]), *[(-turn, tilt) for turn, tilt in reversed(edge)]]
    size = kit.pick(0.0034, 0.0038, 0.0)
    edging(kit, [skull.at(turn, tilt, lift(tilt) * 0.8) for turn, tilt in outside], size, satin(), "head", part="headwear", closed=True, density=1.0)
    if kit.detail == "high":
        for way_ in (-1, 1):
            edging(kit, [skull.at(way_ * turn, tilt, lift(tilt) * 0.8) for turn, tilt in map(hole, ways)], size, satin(), "head", part="headwear", closed=True, density=1.0)


def cap(kit):
    """A smooth crash cap. A crimped crest runs over its top, and goggles rest above the brow."""
    skull, count, down = Skull(kit), kit.pick(56, 34, 18), kit.pick(11, 7, 4)
    turns = [360 * j / count for j in range(count)]
    head = {"part": "headwear", "bones": "head"}
    edge = cap_edge
    rows = [[skull.at(turn, 89.5 + (edge(turn) - 89.5) * i / down, 0.019) for turn in turns] for i in range(down + 1)]
    under = [[skull.at(turn, edge(turn) + rise, lift) for turn in turns] for rise, lift in ((-0.6, 0.014), (1, 0.006), (14, 0.004))]
    kit.add(kit.sheet([*rows, *under]), paint("#e6e6e6", 0.28, 0.0, 0.4), zone="primary", density=1.0, tint=0.5, **head)
    edging(kit, [skull.at(turn, edge(turn) + 0.4, 0.0175) for turn in turns], kit.pick(0.006, 0.0062, 0.0075), satin(), "head", zone="trim", part="headwear", closed=True, density=0.9)

    # The crest: from the brow to the back, highest behind the top.
    steps, crimps = kit.pick(44, 22, 7), 11
    crest = []
    for i in range(steps + 1):
        t = i / steps
        turn, tilt = (0, 24 + 66 * t / 0.45) if t < 0.45 else (180, 90 - 72 * (t - 0.45) / 0.55)
        base = skull.at(turn, min(tilt, 89.5), 0.0165)
        out = (skull.at(turn, min(tilt, 89.5), 0.05) - base).normalized()
        tall = (0.012 + 0.05 * math.sin(math.pi * t**1.15) ** 0.8) * (1 + (0.11 * math.cos(2 * math.pi * crimps * t) if kit.detail != "low" else 0))
        wide = 0.0135 * math.sin(math.pi * min(1, max(0, t * 0.96 + 0.02))) ** 0.4
        side = Vector((wide, 0, 0))
        crest.append([base + side, base + out * tall * 0.55 + side * 0.85, base + out * tall * 0.92 + side * 0.5, base + out * tall, base + out * tall * 0.92 - side * 0.5, base + out * tall * 0.55 - side * 0.85, base - side])
    kit.add(kit.sheet(crest, closed=False), satin(), zone="secondary", density=1.1, tint=0.5, faces="out", **head)

    # The goggles.
    level = lambda turn: 15 - 7 * (1 - math.cos(math.radians(turn))) / 2
    band = [[skull.at(turn, level(turn) + rise, lift) for turn in turns] for rise, lift in ((-3.6, 0.018), (-3.2, 0.0245), (3.2, 0.0245), (3.6, 0.018))]
    kit.add(kit.sheet(band), leather("#4a3a38", 0.55), density=0.8, tint=0.4, **head)
    for way_ in (-1, 1):
        turn = way_ * 21
        spot = skull.at(turn, level(turn), 0.028)
        out = (skull.at(turn, level(turn), 0.08) - spot).normalized()
        out = Vector((out.x * 0.75, out.y, out.z * 0.7)).normalized()
        frame = kit.lathe([(0.0, 0.004), (0.026, 0.004), (0.027, 0.012), (0.034, 0.011), (0.0365, 0.004), (0.036, -0.016)], kit.pick(28, 30, 36), sharp=50)
        kit.add(frame, gilt(), zone="trim", matrix=upright(spot, out), density=1.4, tint=0.6, **head)
        lens = kit.lathe([(0.0, 0.0095), (0.014, 0.0085), (0.027, 0.005)], kit.pick(24, 26, 32), sharp=90)
        kit.add(lens, paint("#5fc3cf", 0.08, 0.0, 0.0), matrix=upright(spot, out), density=1.5, tint=0.6, **head)
        if kit.detail != "low":
            glint = kit.ball((0.011, 0.005, 0.002), 10)
            kit.add(glint, paint("#f4fdff", 0.1, edges=0), matrix=upright(spot, out) @ Matrix.Translation((-0.009, 0.011, 0.0092)) @ Matrix.Rotation(0.7, 4, "Z"), density=1.0, tint=0.9, **head)
    bridge = [skull.at(turn, level(turn) + 0.4, 0.03) for turn in (-9, 0, 9)]
    edging(kit, bridge, 0.0055, gilt(), "head", part="headwear", density=0.8)
