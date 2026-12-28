"""The Avatar's head and hands, which every Outfit shows, and a plain suit for when there is no Outfit.

The points, body shapes, faces and expressions come from MakeHuman (CC0), reshaped by person.py. The eyes, eyebrows,
suit details and every material are made here.
"""

import math

import numpy as np
from avatar import NEUTRAL, person
from head import hairline, measures
from kit import material, paint, plain
from mathutils import Vector

SETTINGS = {"face": "moving", "skeleton": True, "extras": {"faces": list(person.FACES), "expressions": list(person.EXPRESSIONS)}}
TEXTURES = {"high": 2048, "medium": 1024, "low": 512}


@material
def skin(n):
    """Smooth skin with warmth in the cheeks, nose, ears and fingertips. The web app multiplies it by a skin tone."""
    at = n.attribute("local", vector=True)
    shade = n.mix(n.smooth(n.noise(at, 5.0, 2.0), 0.35, 0.7, 0.0, 0.1), NEUTRAL, "#dccfc8")
    shade = n.mix(n.attribute("blush"), shade, "#e2a292")
    shade = n.mix(n.attribute("lips"), shade, "#cf8379")
    shade = n.mix(n.attribute("inside"), shade, "#6b2c2c")
    roughness = n.math("SUBTRACT", 0.52, n.math("MULTIPLY", n.attribute("lips"), 0.12))
    return n.finish(shade, roughness, height=n.noise(at, 70.0, 3.0), bump=0.0002, creases=0.22)


@material
def iris(n):
    """Dark at the edge and lit from inside, with a round pupil. mask is the distance from the middle, from 0 to 1."""
    out = n.attribute("mask")
    shade = n.mix(n.smooth(out, 0.4, 0.85), "#ffffff", "#a8a8a8")
    shade = n.mix(n.smooth(out, 0.8, 0.98), shade, "#3a3234")
    shade = n.mix(n.smooth(out, 0.47, 0.42), shade, "#120d10")
    return n.finish(shade, 0.09, creases=0)


def near(points, spots, inner, outer):
    away = np.min([np.linalg.norm(points - np.array(spot), axis=1) for spot in spots], axis=0)
    return 1 - np.clip((away - inner) / (outer - inner), 0, 1)


def moved(name):
    """How strongly one of MakeHuman's targets moves each point, from 0 to 1: a ready-made map of, say, the lips."""
    result = np.zeros(len(person.DATA["points"]))
    size = np.linalg.norm(person.DATA[f"target/{name}/moves"], axis=1)
    result[person.DATA[f"target/{name}/places"]] = size / size.max()
    return result


def paint_face(kit, obj, used):
    """Records where the skin is warmer, and what is inside the mouth."""
    points = person.average()
    eye, radius = eyeball(points, "l")
    nose = points[person.DATA["target/nose/nose-point-up/places"]].mean(0)
    mouth = points[person.DATA["target/mouth/mouth-upperlip-volume-incr/places"]].mean(0)
    cheeks = [(side * eye[0] * 1.28, mouth[1] + 0.045, (mouth[2] + eye[2]) / 2 - 0.006) for side in (-1, 1)]
    blush = 0.62 * near(points, cheeks, 0.004, 0.062) + 0.4 * near(points, [nose], 0.002, 0.032)
    skull = np.where(person.headness()[person.BODY] > 0.9, np.abs(points[person.BODY][:, 0]), 0)
    blush += 0.4 * near(np.abs(points), [np.abs(points[skull.argmax()])], 0.01, 0.045)
    lips = 0.62 * np.clip((moved("mouth/mouth-upperlip-volume-incr") + moved("mouth/mouth-lowerlip-volume-incr")) * 2.2 - 0.25, 0, 1)
    inside = np.zeros(len(points))
    tree, normals = kit.tree("body"), kit.normals()
    for i in np.flatnonzero(near(points, [mouth + (0, 0.05, 0)], 0.075, 0.08) > 0.5):
        if i < 13380:
            hit = tree.ray_cast(Vector(points[i] + normals[i] * 2e-4), Vector(normals[i]), 0.05)
            inside[i] = hit[0] is not None and hit[3] < 0.045 and points[i][1] > mouth[1] + 0.002
    lips = lips * (1 - inside)
    # The lids are folded away as this is baked, but must not be dark when they close.
    lids = np.clip(sum(moved(f"expression/units/caucasian/eye-{side}-closure") for side in ("left", "right")) * 4, 0, 1)
    obj.data.attributes["shelter"].data.foreach_set("value", [float(v) for v in (1 - 0.85 * lids)[used]])
    for name, values in (("blush", np.clip(blush, 0, 1)), ("lips", lips), ("inside", inside)):
        kit.fill(obj.data, name, [float(v) for v in values[used]])


def eyeball(points, side):
    ball = points[np.unique(person.DATA[f"faces/helper-{side}-eye"])]
    return (ball.max(0) + ball.min(0)) / 2, np.ptp(ball[:, 0]) / 2


def cap(kit, centre, radius, spread, lift, across=(0.0, 0.0), rings=7, segments=28):
    """A round patch on a ball, looking forwards. Returns its mesh and each point's distance from its middle."""
    rings, segments = kit.pick(rings, 4, 3), kit.steps(segments, 10)
    points, out = [], []
    for i in range(rings + 1):
        for j in range(segments):
            tilt, turn = math.radians(spread * i / rings), 2 * math.pi * j / segments
            way = Vector((math.sin(tilt) * math.cos(turn) + across[0], -math.cos(tilt), math.sin(tilt) * math.sin(turn) + across[1])).normalized()
            points.append(Vector(centre) + way * radius * (lift - 0.011 * (i / rings) ** 2))
            out.append(i / rings)
    rows = [points[i * segments : (i + 1) * segments] for i in range(rings + 1)]
    return kit.sheet(rows), out


def under_hair(spot):
    """Whether hair hides this place on the average head. It stays well inside the hairline, and clear of the ears."""
    out = spot - measures()["centre"]
    turn = math.degrees(math.atan2(out.x, -out.y))
    tilt = math.degrees(math.asin(out.normalized().z))
    return tilt > (24 if 50 < abs(turn) < 130 else hairline(turn) + 9)


def sink(data, depths):
    """Moves skin inwards where a cuff or collar covers it, so that it never shows through."""
    normals = [v.normal.copy() for v in data.vertices]
    for vertex, normal, depth in zip(data.vertices, normals, depths):
        vertex.co -= normal * float(depth)


def build(kit):
    weights = person.influences()
    names = list(person.SKELETON)
    corners = person.DATA["faces/body"]
    share = lambda *bones: weights[corners][:, :, [names.index(b) for b in bones]].sum(2).mean(1)
    average = person.average()
    middle = average[corners].mean(1)
    neck = person.joint(average, "neck01")
    head = (share("head", "neck", "eye-l", "eye-r") > 0.25) | ((middle[:, 2] > neck[2] - 0.045) & (np.abs(middle[:, 0]) < 0.085))
    data, used = kit.surface("head", corners[head], kit.pick(None, 3650, 1080))
    sink(data, weights[used][:, [names.index("ribs"), names.index("shoulder-l"), names.index("shoulder-r")]].sum(1) * 0.012)
    # The skin that all hair hides is a mesh of its own, so that it is drawn only on a bald head.
    for name, (half, points) in zip(("head", "scalp"), kit.cut(data, used, "scalp", under_hair)):
        obj = kit.add(half, skin(), part=name, zone="skin", bones=weights[points], tint=0.5, density=2.2 if name == "head" else 0.8)
        if kit.average:
            paint_face(kit, obj, points)

    for side in "lr":
        fingers = [f"{kind}{i}-{side}" for kind in ("finger", "tip") for i in range(1, 6)]
        # Beyond the elbow, because a wide sleeve shows the arm inside it.
        shoulder, elbow = person.joint(average, f"upperarm01.{side.upper()}"), person.joint(average, f"lowerarm01.{side.upper()}")
        above = (middle - elbow) @ (shoulder - elbow) / np.linalg.norm(shoulder - elbow)
        hand = (share(f"arm-{side}", f"forearm-{side}", f"twist-{side}", f"hand-{side}", *fingers) > 0.45) & (above < 0.06)
        data, used = kit.surface(f"hand-{side}", corners[hand], kit.pick(2700, 560, 180))
        sink(data, weights[used][:, [names.index(f"{bone}-{side}") for bone in ("arm", "forearm", "twist")]].sum(1) * 0.013)
        # It narrows to nothing much inside the upper arm, so that its end never comes through the cloth of a bent elbow.
        start, end = kit.bone(f"arm-{side}"), kit.bone(f"forearm-{side}")
        up = (start - end).normalized()
        for vertex, i in zip(data.vertices, used):
            pull = 0.6 * max(0.0, min(1.0, (float((average[i] - elbow) @ (shoulder - elbow)) / np.linalg.norm(shoulder - elbow) + 0.045) / 0.06))
            on = end + up * (vertex.co - end).dot(up)
            vertex.co += (on - vertex.co) * pull
        obj = kit.add(data, skin(), part="hands", zone="skin", bones=weights[used], tint=0.5, density=0.9, shelter=0.35)
        if kit.average:
            tips = [person.joint(average, f"finger{i}-3.{side.upper()}", "tail") for i in range(1, 6)]
            for name, values in (("blush", 0.5 * near(average, tips, 0.004, 0.03)), ("lips", 0 * average[:, 0]), ("inside", 0 * average[:, 0])):
                kit.fill(obj.data, name, [float(v) for v in values[used]])

    for side in "lr":
        centre, radius = eyeball(kit.body, side)
        inwards = -1 if side == "l" else 1
        kit.add(kit.ball((radius * 1.9,) * 3, 30), paint("#f6efe4", 0.12, edges=0), at=centre, part="head", bones=f"eye-{side}", density=1.5, shelter=0.3, tint=0.5)
        data, out = cap(kit, centre, radius, 41, 0.968, (inwards * 0.05, 0))
        kit.add(data, iris(), part="head", zone="eyes", bones=f"eye-{side}", density=9, mask=out, tint=0.5)
        for spread, lift, across in ((9.5, 0.99, (-0.2, 0.24)), (4.5, 0.985, (0.2, -0.2)))[: kit.pick(2, 1, 1)]:
            data, _ = cap(kit, centre, radius, spread, lift, across, rings=3, segments=16)
            kit.add(data, paint("#ffffff", 0.1, edges=0), part="head", bones=f"eye-{side}", density=2, tint=0.5)

        lashes(kit, side)
        brow(kit, side)

    if kit.detail != "low":
        for name in ("helper-upper-teeth", "helper-lower-teeth"):
            data, used = kit.surface(name, person.DATA[f"faces/{name}"], kit.pick(None, 150, 80))
            kit.add(data, paint("#f3e9da", 0.25, edges=0), part="head", bones="head", density=0.5, tint=0.5, shelter=0.5)
        data, used = kit.surface("tongue", person.DATA["faces/helper-tongue"], kit.pick(None, 60, 30))
        kit.add(data, plain("#c0605c", 0.45, creases=0.2), part="head", bones="head", density=0.4, tint=0.5)

    suit(kit)


def lashes(kit, side):
    """One dark line along the upper lid, which frames the eye and closes with it."""
    def choose():
        # The upper lid is what moves most when the eye closes, and its lowest points are its edge.
        name = f"expression/units/caucasian/eye-{'left' if side == 'l' else 'right'}-closure"
        points, moves = person.average(), person.DATA[f"target/{name}/moves"]
        lid = person.DATA[f"target/{name}/places"][moves[:, 1] < 0.5 * moves[:, 1].min()]
        lid = lid[lid < 13380]
        across = points[lid][:, 0]
        found = []
        bins = np.linspace(across.min(), across.max(), 10)
        for start, end in zip(bins, bins[1:]):
            some = lid[(across >= start) & (across <= end)]
            if len(some):
                found.append(int(some[(points[some][:, 2] + 0.6 * points[some][:, 1]).argmin()]))
        return list(dict.fromkeys(found))

    edge = kit.keep(("lashes", side), choose)
    centre, _ = eyeball(kit.body, side)
    path = [Vector(kit.body[i]) + (Vector(kit.body[i]) - Vector(centre)).normalized() * 0.0012 for i in edge]
    thick = [0.001, 0.0024, 0.0028, 0.0028, 0.0024, 0.001]
    kit.add(kit.tube(path, thick, segments=kit.pick(8, 7, 12), along=kit.pick(20, 12, 10)), paint("#2b1d1c", 0.6, edges=0), part="head", bones="head", density=0.8, tint=0.5, shelter=0)


def brow(kit, side):
    """A soft, tapered eyebrow. It exaggerates how the skin under it moves, because it shows most of the expression."""
    way = 1 if side == "l" else -1
    average = person.average()
    centre, radius = eyeball(average, side)

    def choose():
        tree, places = kit.tree("body"), []
        for across, up in ((-0.8, 1.74), (-0.35, 1.88), (0.2, 1.96), (0.72, 1.84), (1.16, 1.48)):
            start = Vector((centre[0] + way * across * radius, -1, centre[2] + up * radius))
            spot, _, _, _ = tree.ray_cast(start, Vector((0, 1, 0)))
            nearest = np.linalg.norm(average[person.BODY] - np.array(spot), axis=1).argmin()
            places.append((nearest, np.array(spot) - average[nearest]))
        return places

    path = []
    for i, offset in kit.keep(("brow", side), choose):
        change = kit.body[i] - average[i]
        if kit.variant and kit.variant[0] == "expression":
            change = change * 1.7
        path.append(Vector(average[i] + offset + change + kit.normals()[i] * 0.0035))
    data = kit.tube(path, [0.0058, 0.0085, 0.0084, 0.0068, 0.0025], segments=kit.pick(10, 8, 14), along=kit.pick(14, 10, 12))
    kit.add(data, hairs(), part="head", zone="hair", bones="head", density=2.5, tint=0.5, shelter=0.4)


@material
def hairs(n):
    """Fine strands along a lock of hair or an eyebrow."""
    at = n.attribute("local", vector=True)
    strands = n.noise(n.stretch(at, (2.0, 60.0, 60.0)), 3.0, 2.0)
    shade = n.mix(n.smooth(strands, 0.35, 0.7, 0.0, 0.4), NEUTRAL, "#a9a4a4")
    return n.finish(shade, 0.55, height=strands, bump=0.002, creases=0.3)


def suit(kit):
    """A plain one-piece with soft shoes, a collar and cuffs."""
    corners = person.DATA["faces/helper-tights"]
    data, used = kit.surface("suit", corners, kit.pick(None, 3400, 1100), lift=0.003)
    # The arms were made thicker than the loose suit around them, so it is lifted off the skin there.
    names = list(person.SKELETON)
    arms = person.influences()[used][:, [names.index(f"{bone}-{side}") for bone in ("arm", "forearm", "twist") for side in "lr"]].sum(1)
    for vertex, normal, share in zip(data.vertices, kit.normals()[used], arms):
        if share > 0:
            spot, out, _, _ = kit.tree("body").find_nearest(vertex.co)
            vertex.co += Vector(normal) * max(0.0, (spot - vertex.co).dot(out) - 0.006) * float(share)
    kit.add(data, plain(NEUTRAL, 0.8, 60.0, 0.0008), part="suit", zone="suit", bones=person.influences()[used], tint=0.5, density=0.5)
    # A soft band along each open edge.
    faces = np.sort(np.concatenate([corners[:, [i, (i + 1) % 4]] for i in range(4)]), axis=1)
    edges, count = np.unique(faces, axis=0, return_counts=True)
    links = {}
    for a, b in edges[(count == 1) & (edges[:, 0] != edges[:, 1])].tolist():
        links.setdefault(a, []).append(b)
        links.setdefault(b, []).append(a)
    left = set(links)
    while left:
        loop = [min(left)]
        while True:
            following = [i for i in links[loop[-1]] if i in left and i not in loop]
            if not following:
                break
            loop.append(following[0])
        left -= set(loop)
        if len(loop) < 8:
            continue
        ring = [Vector(kit.body[i] + kit.normals()[i] * 0.004) for i in loop[:: kit.pick(1, 2, 3)]]
        data, table = band(kit, ring, 0.0085)
        kit.add(data, plain("#c8c8c8", 0.8, 60.0, 0.0008), part="suit", zone="suit", bones=kit.skin_weights(table) if kit.average else "hips", tint=0.4)


def band(kit, ring, radius):
    """A tube around a closed loop of points. Also returns its points."""
    count, turns = len(ring), kit.pick(10, 6, 5)
    middle = sum(ring, Vector()) / count
    rows = []
    for i, spot in enumerate(ring):
        along = (ring[(i + 1) % count] - ring[i - 1]).normalized()
        out = (spot - middle)
        out = (out - along * out.dot(along)).normalized()
        up = along.cross(out)
        rows.append([spot + (out * math.cos(2 * math.pi * k / turns) + up * math.sin(2 * math.pi * k / turns)) * radius for k in range(turns)])
    rows.append(rows[0])
    data = kit.sheet(rows)
    return data, np.array([tuple(p) for row in rows for p in row])
