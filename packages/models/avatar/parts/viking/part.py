"""The Viking: a wool tunic with a knotwork hem, a thick fur mantle, crossed leather straps, and an iron helmet with horns."""

import math
import random

import numpy as np
from avatar import person
from head import hat_line, measures, moved, way
from kit import material, paint
from mathutils import Matrix, Vector
from tailor import body_rings, cloth, convex, facing, flat, leather, level, limb, lining, loop, middle, steel, strip, swing

SETTINGS = {"extras": {"shows": ["head", "hands", "hair"], "covers": "hair"}}
TEXTURES = {"high": 2048, "medium": 1024, "low": 512}

bright = lambda: paint("#cfc3ae", 0.4, 0.55, 0.5)
iron = lambda: steel(roughness=0.42, metallic=0.68)
CHAINS = 10
HEM = 0.4


@material
def fur(n):
    """Soft fur, combed along each tuft and darker at its roots. mask is how far along the tuft each point is."""
    at = n.attribute("local", vector=True)
    broad = n.noise(n.stretch(at, (1.6, 24.0, 24.0)), 3.0, 2.0)
    thin = n.noise(n.stretch(at, (3.0, 70.0, 70.0)), 3.0, 3.0, 0.3)
    height = n.math("ADD", n.math("MULTIPLY", broad, 0.5), n.math("MULTIPLY", thin, 0.5))
    shade = n.mix(n.smooth(height, 0.3, 0.68), "#a59d98", "#f0eeec")
    shade = n.mix(n.smooth(n.attribute("mask"), 0.6, 0.05), shade, n.darker(shade, 0.5))
    return n.finish(shade, 0.78, height=height, bump=0.0045, creases=0.7)


@material
def horn(n):
    """Smooth and cream, darker towards the tip. mask is how far along it each point is."""
    at = n.attribute("local", vector=True)
    along = n.attribute("mask")
    shade = n.mix(n.smooth(along, 0.45, 1.0), "#f1e4c8", "#7a5a40")
    shade = n.mix(n.smooth(n.noise(at, 14.0, 3.0), 0.4, 0.7, 0.0, 0.25), shade, n.darker(shade, 0.8))
    return n.finish(shade, 0.42, height=n.noise(at, 40.0, 2.0), bump=0.0008, creases=0.4)


def build(kit):
    legs(kit)
    top(kit)
    skirt(kit)
    for side in "lr":
        sleeve(kit, side)
        bracer(kit, side)
        lower_leg(kit, side)
    straps(kit)
    belt(kit)
    mantle(kit)
    helmet(kit)


def waist(kit):
    return kit.joints["spine"][2] + 0.03


def suit_faces(*bones, least=0.5):
    corners = person.DATA["faces/helper-tights"]
    names = list(person.SKELETON)
    share = person.influences()[:, [names.index(b) for b in bones]].sum(1)
    return corners[share[corners].mean(1) > least]


# Shapes.


def ribbon(kit, points, outs, width, thick, closed=False):
    """A flat strap along points, with rounded edges and an open back. outs is the way that its flat side faces."""
    across = kit.pick(((-1, -0.2), (-0.86, 0.75), (0, 1), (0.86, 0.75), (1, -0.2)), ((-1, -0.1), (0, 1), (1, -0.1)), ((-1, 0.3), (1, 0.3)))
    rows, last = [], len(points) - 1
    for i, (p, out) in enumerate(zip(points, outs)):
        ahead = (points[(i + 1) % len(points)] - points[i - 1]) if closed else (points[min(last, i + 1)] - points[max(0, i - 1)])
        side = ahead.normalized().cross(out).normalized()
        rows.append([Vector(p) + side * width * a + Vector(out) * thick * b for a, b in across])
    if closed:
        rows.append(rows[0])
    return kit.sheet(rows, closed=False), len(across)


def tuft(kit, path, outs, width, bones, tint=None, density=0.9, thick=0.5):
    """One pointed lock of fur. outs is the way that its flat side faces at each point of the path."""
    along, around = kit.pick(4, 4, 3), kit.pick(5, 4, 3)
    line, facing_ = kit.curve(path, along), kit.curve(outs, along)
    widths = (0.5, 0.95, 0.92, 0.55, 0.03)
    rows, frames, length = [], [], 0.0
    for i, spot in enumerate(line):
        place = i / along * (len(widths) - 1)
        k = min(int(place), len(widths) - 2)
        size = width * (widths[k] + (widths[k + 1] - widths[k]) * (place - k))
        heading = (line[min(i + 1, along)] - line[max(i - 1, 0)]).normalized()
        up = (facing_[i] - heading * facing_[i].dot(heading)).normalized()
        side = heading.cross(up)
        length += (spot - line[i - 1]).length if i else 0
        turns = [2 * math.pi * j / around for j in range(around)]
        rows.append([spot + side * math.cos(a) * size + up * math.sin(a) * size * thick for a in turns])
        frames += [Vector((length, math.cos(a) * size, math.sin(a) * size)) for a in turns]
    mask = [i / along for i in range(along + 1) for _ in range(around)]
    data = kit.sheet(rows)
    kit.add(data, fur(), zone="secondary", bones=bones([p for row in rows for p in row]), tint=tint, density=density, shelter=0.7, mask=mask)
    if kit.average:
        # The fur is combed along the tuft, however it bends.
        shift = Vector([kit.random.uniform(-9, 9) for _ in range(3)])
        for each, frame in zip(data.attributes["local"].data, frames):
            each.vector = shift + frame


def soft(kit, spread):
    """Bones for points that follow the skin beneath, spread widely as thick fur does."""
    return lambda places: kit.skin_weights(np.array([tuple(p) for p in places]), spread) if kit.average else "ribs"


def stud(kit, spot, out, size, bones, part="outfit", zone="trim", density=1.2):
    """A rounded rivet."""
    r, high = size / 2, size * 0.36
    data = kit.lathe(kit.pick([(0.0, high), (r * 0.7, high * 0.7), (r, -0.002)], [(0.0, high), (r * 0.7, high * 0.7), (r, -0.002)], [(0.0, high), (r, -0.002)]), kit.pick(8, 12, 16), sharp=80)
    hold = bones if isinstance(bones, str) else np.tile(bones, (len(data.vertices), 1))
    kit.add(data, iron(), part=part, zone=zone, bones=hold, matrix=facing(spot, out) @ Matrix.Rotation(math.radians(90), 4, "X"), density=density, tint=0.65)


# Clothes.


def legs(kit):
    weights = person.influences()
    for side in "lr":
        corners = suit_faces(f"shin-{side}", f"thigh-{side}", f"foot-{side}")
        corners = corners[person.average()[corners][:, :, 2].max(1) < 0.47]
        data, used = kit.surface(f"leg-{side}", corners, kit.pick(320, 200, 90), lift=0.004)
        kit.add(data, cloth("#7a6250", weave=50.0), bones=weights[used], density=0.45, tint=0.45)


def top(kit):
    corners = suit_faces("hips", "spine", "chest", "ribs", "shoulder-l", "shoulder-r", "neck")
    corners = corners[person.average()[corners].mean(1)[:, 2] > waist(kit.first) - 0.03]
    data, used = kit.surface("top", corners, kit.pick(520, 290, 116), lift=0.012)
    kit.add(data, cloth(), zone="primary", bones=person.influences()[used], tint=0.5, density=0.7, shelter=0.5)


def skirt(kit):
    """The tunic below the belt, down to the knees, with a band of knotwork above its hem."""
    count, down = kit.pick(44, 30, 18), kit.pick(6, 5, 4)
    high = waist(kit)
    heights = [high + (HEM - high) * i / down for i in range(down + 1)]
    centre = middle(kit, high)
    centres = [centre + (kit.joints["hips"][1] - 0.025 - centre) * min(1.0, i / down * 1.6) for i in range(down + 1)]
    _, tight = body_rings(kit, heights, count, 0.022, centres)
    rows = []
    for i, z in enumerate(heights):
        t, row = i / down, []
        for j in range(count):
            angle = 2 * math.pi * j / count
            above = max(ring[j] for ring in tight[: i + 1])
            flare = tight[0][j] + 0.02 * min(1, t * 5) + 0.088 * t**0.9
            fold = (math.cos(angle * 8 + 0.6 * math.sin(angle * 2)) * 0.6 + math.cos(angle * 5 + 1.3) * 0.4) * 0.016 * t**0.8
            row.append((max(above, flare) if i else tight[0][j]) + fold)
        rows.append(level(row, centres[i], z))
    chains = []
    for c in range(CHAINS):
        j = round(c * count / CHAINS) % count
        chains.append(kit.chain(f"tunic{c}", "hips", [rows[round(down * share)][j] for share in (0.2, 0.6, 1.0)], stiffness=0.55, drag=0.34, gravity=0.5, radius=0.045, hits="legs"))
    table = swing(kit, chains, rows, {"hips": 1.0}, down * 0.17)
    # The front also moves with the thighs a little, which keeps raised knees behind it.
    for i in range(down + 1):
        for j in range(count):
            p = rows[i][j]
            ahead = max(0.0, min(1.0, (centres[i] - p.y) / 0.09)) * min(1.0, i / down * 1.6) * 0.5
            left = max(0.0, min(1.0, 0.5 + p.x / 0.1))
            table[i * count + j] = table[i * count + j] * (1 - ahead) + kit.row({"thigh-l": ahead * left, "thigh-r": ahead * (1 - left)})
    pick = lambda i: table[i * count : (i + 1) * count]
    kit.add(kit.sheet(rows), cloth(), zone="primary", bones=table, tint=0.5, density=0.8)
    inner = [[p + (Vector((0, y, p.z)) - p).normalized() * 0.008 for p in row] for row, y in zip(rows, centres)]
    start = down - kit.pick(3, 3, 2)
    kit.add(kit.sheet([rows[-1], *reversed(inner[start:])]), cloth(), zone="primary", faces="in", shelter=0.4, bones=np.concatenate([pick(down), *[pick(i) for i in range(down, start - 1, -1)]]), tint=0.2, density=0.3)

    # The band, and two strands that weave over and under each other along it.
    first = down - 1
    order = [first, down] if kit.detail == "low" else [first, *range(first, down + 1), down]
    kit.add(kit.sheet(strip(kit, rows[first:], 0.005, 0.003)), leather("#5b3f30"), bones=np.concatenate([pick(i) for i in order]), tint=0.45, density=0.9)
    if kit.detail == "low":
        return
    steps, turns = kit.pick(96, 48, 0), kit.pick(4, 3, 0)
    upper, lower, waves = rows[first], rows[down], 12
    for strand in (0, 1):
        line, shares = [], []
        for k in range(steps):
            phase = 2 * math.pi * waves * k / steps + math.pi * strand
            place = k / steps * count
            j, part = int(place) % count, place - int(place)
            up = 0.5 + 0.3 * math.sin(phase)
            a, b = upper[j].lerp(upper[(j + 1) % count], part), lower[j].lerp(lower[(j + 1) % count], part)
            out = Vector((a.x, a.y - centres[-1], 0)).normalized()
            line.append(b.lerp(a, up) + out * (0.009 + 0.0022 * math.cos(phase)))
            row = lambda n: pick(n)[j] * (1 - part) + pick(n)[(j + 1) % count] * part
            shares.append(row(down) * (1 - up) + row(first) * up)
        tube, weights = [], []
        for k in range(steps + 1):
            k %= steps
            ahead = (line[(k + 1) % steps] - line[k - 1]).normalized()
            out = Vector((line[k].x, line[k].y - centres[-1], 0)).normalized()
            up = ahead.cross(out).normalized()
            tube.append([line[k] + out * math.cos(2 * math.pi * n / turns) * 0.0045 + up * math.sin(2 * math.pi * n / turns) * 0.0062 for n in range(turns)])
            weights += [shares[k]] * turns
        kit.add(kit.sheet(tube), paint("#ded6c4", 0.45, 0.35, 0.4), zone="trim", bones=np.array(weights), tint=0.55 + 0.1 * strand, density=1.0)


def bent(kit, side, share):
    """How a ring around the arm is shared between its bones. share runs from 0 at the shoulder to 1 at the elbow and 2 at the wrist."""
    bend = max(0.0, min(1.0, (share - 0.86) / 0.28))
    turn = max(0.0, min(1.0, (share - 1.2) / 0.6)) * bend
    return kit.row({f"arm-{side}": 1 - bend, f"forearm-{side}": bend * (1 - turn), f"twist-{side}": bend * turn})


def arm_ring(kit, side, share, count, lift):
    arm, elbow, wrist = kit.bone(f"arm-{side}"), kit.bone(f"forearm-{side}"), kit.bone(f"hand-{side}")
    start, end, part = (arm, elbow, share) if share <= 1 else (elbow, wrist, share - 1)
    return limb(kit, start, end, min(part, 0.97), count, lift)


def sleeve(kit, side):
    """A wool sleeve that puffs a little above the bracer."""
    count, along = kit.pick(22, 15, 9), kit.pick(8, 6, 4)
    rows, table = [], []
    for i in range(along + 1):
        share = 0.1 + 1.42 * i / along
        puff = 0.012 * math.exp(-(((share - 1.24) / 0.13) ** 2))
        rows.append(arm_ring(kit, side, share, count, 0.013 + puff - 0.006 * max(0, share - 1.36) / 0.16))
        table += [bent(kit, side, share)] * count
    for _ in range(2):
        rows = [row if i in (0, along) else [(a + 2 * b + c) / 4 for a, b, c in zip(rows[i - 1], row, rows[i + 1])] for i, row in enumerate(rows)]
    kit.add(kit.sheet(rows), cloth(), zone="primary", bones=np.array(table), tint=0.5, density=0.8, shelter=0.5)


def bracer(kit, side):
    count = kit.pick(24, 15, 9)
    stops = kit.pick((1.36, 1.38, 1.5, 1.64, 1.78, 1.9, 1.915), (1.36, 1.38, 1.64, 1.9, 1.915), (1.36, 1.64, 1.91))
    lifts = [0.006 if share in (1.36, 1.915) and kit.detail != "low" else 0.0155 for share in stops]
    rows = [arm_ring(kit, side, share, count, lift) for share, lift in zip(stops, lifts)]
    table = np.concatenate([[bent(kit, side, share)] * count for share in stops])
    kit.add(kit.sheet(rows), leather("#6b4530"), bones=table, tint=0.4, density=1.0)
    if kit.detail == "low":
        return
    for share in kit.pick((1.88,), (), ()):
        ring = arm_ring(kit, side, share, count, 0.0165)
        data = loop(kit, ring, 0.004)
        kit.add(data, leather("#4a2f22"), bones=np.tile(bent(kit, side, share), (len(data.vertices), 1)), tint=0.4, density=0.8)
    # Laces, crossed along the back of the arm, where they can be seen.
    levels = kit.pick(5, 3, 0)
    places = [1.45 + 0.38 * k / (levels - 1) for k in range(levels)]
    rings = [arm_ring(kit, side, share, 24, 0.0175) for share in places]
    back = max(range(24), key=lambda j: kit.keep(("laces", side), lambda: [p.z + 0.4 * abs(p.x) for p in rings[levels // 2]])[j])
    spot = lambda k, way_: rings[k][(back + way_) % 24]
    for k in range(levels - 1):
        for way_ in (-2, 2):
            ends = [spot(k, way_), (spot(k, 0) + spot(k + 1, 0)) / 2 + (spot(k, 0) - sum(rings[k], Vector()) / 24).normalized() * 0.003, spot(k + 1, -way_)]
            if kit.detail == "high":
                data = kit.tube(ends, [0.0032, 0.0032], segments=5, along=4)
            else:
                out = (ends[1] - sum(rings[k], Vector()) / 24).normalized()
                data, _ = ribbon(kit, ends, [out] * 3, 0.0036, 0.003)
            kit.add(data, leather("#d8bd92"), faces=(ends[1] - sum(rings[k], Vector()) / 24).normalized() if kit.detail != "high" else "out", bones=np.tile(bent(kit, side, (places[k] + places[k + 1]) / 2), (len(data.vertices), 1)), tint=0.6, density=0.7)


def lower_leg(kit, side):
    """A leather boot with a fur top, and cloth wound around the calf above it with crossed thongs."""
    weights = person.influences()
    data, used = kit.surface(f"boot-{side}", suit_faces(f"foot-{side}", f"toes-{side}"), kit.pick(320, 200, 84), lift=0.011)
    for vertex in data.vertices:
        vertex.co.z = max(vertex.co.z, 0.001)
    kit.add(data, leather("#5a3b2a"), bones=weights[used], density=0.6, tint=0.5)
    ankle, knee = kit.bone(f"foot-{side}"), kit.bone(f"shin-{side}")
    shin, count = f"shin-{side}", kit.pick(22, 14, 8)
    around = lambda share, lift, points=count: limb(kit, ankle, knee, share, points, lift, leg=True)
    # The foot of the shaft bends with the ankle.
    shaft = kit.pick(((-0.09, 0.006), (-0.07, 0.0165), (0.2, 0.016), (0.38, 0.017)), ((-0.09, 0.006), (-0.07, 0.0165), (0.2, 0.016), (0.38, 0.017)), ((-0.05, 0.0155), (0.38, 0.017)))
    table = [kit.row({shin: 1 - bend, f"foot-{side}": bend}) for share, _ in shaft for bend in [0.6 if share < 0 else 0.0] for _ in range(count)]
    kit.add(kit.sheet([around(share, lift) for share, lift in shaft]), leather("#5a3b2a"), bones=np.array(table), density=0.6, tint=0.5)
    stops = kit.pick((0.34, 0.5, 0.66, 0.82, 0.9, 0.915), (0.34, 0.62, 0.9, 0.915), (0.34, 0.9))
    kit.add(kit.sheet([around(share, 0.006 if share == 0.915 else 0.0125) for share in stops]), cloth("#d9c7a4", weave=40.0), bones=shin, density=0.7, tint=0.5)
    # Thongs wind up the calf in both directions, and cross at the front and back.
    if kit.detail != "low":
        steps = kit.pick(22, 11, 0)
        places = [0.46 + 0.4 * k / steps for k in range(steps + 1)]
        rings = [around(share, 0.0135, 24) for share in places]
        for way_ in (-1, 1):
            line, outs = [], []
            for k, ring in enumerate(rings):
                place = (way_ * 24 * 1.5 * k / steps) % 24
                j, part = int(place), place - int(place)
                p = ring[j].lerp(ring[(j + 1) % 24], part)
                line.append(p)
                outs.append((p - sum(ring, Vector()) / 24).normalized())
            data, _ = ribbon(kit, line, outs, 0.0085, 0.005)
            kit.add(data, leather("#6b4530"), bones=shin, density=0.8, tint=0.5)
    # The fur top of the boot.
    many = kit.pick(12, 10, 7)
    axis = (knee - ankle).normalized()
    high, low = around(0.44, 0.012, many), around(0.2, 0.024, many)
    for i in range(many):
        out = (high[i] - sum(high, Vector()) / many).normalized()
        path = [high[i] - out * 0.006, high[i].lerp(low[i], 0.12) + out * 0.02 + axis * 0.008, high[i].lerp(low[i], 0.55) + out * 0.017, low[i] + out * 0.004]
        tuft(kit, path, [axis + out, out, out, out], kit.pick(0.0235, 0.026, 0.04), lambda places: shin, tint=0.25 + 0.5 * kit.random.random(), density=0.8, thick=0.55)


def straps(kit):
    """Two leather straps that cross on the chest and on the back, with studs."""
    count, steps = 48, kit.pick(12, 7, 4)
    low, high = waist(kit) + 0.02, 1.0
    heights = [low + (high - low) * k / steps for k in range(steps + 1)]
    centres, rings = body_rings(kit, heights, count, 0.0175)
    hold = lambda points: kit.skin_weights(points, 0.03) if kit.average else "ribs"
    for back in (0, 180):
        for way_ in (-1, 1):
            line, outs = [], []
            for k in range(steps + 1):
                angle = back + way_ * (62 - 112 * k / steps)
                place = (angle % 360) / 360 * count
                j, part = int(place) % count, place - int(place)
                reach = rings[k][j] * (1 - part) + rings[k][(j + 1) % count] * part
                a = math.radians(angle)
                out = Vector((math.sin(a), -math.cos(a), 0))
                line.append(Vector((0, centres[k], heights[k])) + out * (reach + (0.004 if way_ > 0 else 0)))
                outs.append(out)
            data, across = ribbon(kit, line, outs, 0.0165, 0.008)
            kit.add(data, leather("#6b4530"), faces=Vector((0, 1 if back else -1, 0)), bones=hold(np.array([tuple(v.co) for v in data.vertices])), density=0.9, tint=0.45)
            if kit.detail == "low" or back:
                continue
            for share in kit.pick((0.08, 0.27, 0.73), (0.2, 0.73), ()):
                k = min(steps - 1, int(share * steps))
                part = share * steps - k
                spot = line[k].lerp(line[k + 1], part) + outs[k] * 0.009
                stud(kit, spot, outs[k], 0.014, hold(np.array([tuple(spot)]))[0] if kit.average else "ribs")
    # An iron disc where they cross.
    k = min(steps - 1, int(62 / 112 * steps))
    z = low + (high - low) * 62 / 112
    y = centres[k] + (centres[k + 1] - centres[k]) * (62 / 112 * steps - k)
    front = rings[k][0] + (rings[k + 1][0] - rings[k][0]) * (62 / 112 * steps - k)
    spot = Vector((0, y - front - 0.012, z))
    disc(kit, spot, Vector((0, -1, 0)), 0.03, hold(np.array([tuple(spot)]))[0] if kit.average else "ribs")


def disc(kit, spot, out, size, bones, part="outfit", deep=0.008):
    """A round clasp with a raised rim and a boss in the middle."""
    turned = facing(spot, out) @ Matrix.Rotation(math.radians(90), 4, "X")
    def hold(data):
        return bones if isinstance(bones, str) else np.tile(bones, (len(data.vertices), 1))
    # From the middle of its front to its back, as seen along its axis.
    face = [(0.0, 0.009), (0.3, 0.0085), (0.38, 0.004), (0.7, 0.003), (0.78, 0.008), (0.93, 0.008), (1.0, 0.003), (1.0, -deep)]
    if kit.detail != "high":
        face = kit.pick(None, [(0.0, 0.011), (0.4, 0.007), (0.62, 0.002), (0.84, 0.008), (1.0, 0.003), (1.0, -deep)], [(0.0, 0.009), (0.85, 0.007), (1.0, -deep)])
    data = kit.lathe([(r * size, z) for r, z in face], kit.pick(26, 24, 32), sharp=70)
    kit.add(data, iron(), part=part, zone="trim", bones=hold(data), matrix=turned, density=1.7, tint=0.65)
    if kit.detail == "high":
        for i in range(6):
            a = 2 * math.pi * i / 6
            at = turned @ Vector((math.cos(a) * size * 0.54, math.sin(a) * size * 0.54, 0.004))
            stud(kit, at, out, 0.0075, bones, part)


def belt(kit):
    count = kit.pick(44, 28, 16)
    high = waist(kit)
    y = middle(kit, high)
    heights = [high + 0.03, high + 0.016, high - 0.014, high - 0.028]
    _, reach = body_rings(kit, heights, count, 0.027, [y] * 4)
    widest = [max(ring[j] for ring in reach) for j in range(count)]
    rows = [level([r + bulge for r in widest], y, z) for z, bulge in zip([heights[0], *heights, heights[-1]], (-0.03, 0.0, 0.006, 0.006, 0.0, -0.03))]
    kit.add(kit.sheet(rows), leather("#4f3324"), bones=kit.skin_weights(flat(rows), 0.03) if kit.average else "hips", tint=0.45, density=1.2)
    hold = kit.row({"hips": 0.5, "spine": 0.5})
    disc(kit, Vector((0, y - widest[0] - 0.008, high + 0.001)), Vector((0, -1, 0)), 0.042, hold)
    if kit.detail == "low":
        return
    for i in range(1, kit.pick(8, 4, 0)):
        for way_ in (-1, 1):
            a = math.radians(way_ * (16 + i * kit.pick(19, 38, 0)))
            if abs(a) > math.radians(172):
                continue
            place = (a / (2 * math.pi) * count) % count
            j, part = int(place) % count, place - int(place)
            reach_ = widest[j] * (1 - part) + widest[(j + 1) % count] * part
            out = Vector((math.sin(a), -math.cos(a), 0))
            spot = Vector((0, y, high + 0.001)) + out * (reach_ + 0.007)
            stud(kit, spot, out, 0.013, kit.skin_weights(np.array([tuple(spot)]), 0.03)[0] if kit.average else "hips", density=1.0)


def mantle(kit):
    """A thick fur over the shoulders: a close layer, and rows of tufts that overlap like tiles."""
    count, down = kit.pick(36, 28, 18), kit.pick(5, 4, 4)
    neck, shoulder = kit.bone("neck"), kit.bone("arm-l")
    heart = Vector((0, neck.y - 0.004, neck.z - 0.075))
    slope = lambda t, turn: math.radians(64 - 88 * t**0.85 - 30 * (1 - t) ** 2 * max(0, math.cos(turn)) ** 1.5)
    aim = lambda t, turn: Vector((math.sin(turn) * math.cos(slope(t, turn)), -math.cos(turn) * math.cos(slope(t, turn)), math.sin(slope(t, turn))))
    fine, layers = 60, 12

    def measure(t):
        reach = []
        for j in range(fine):
            turn = 2 * math.pi * j / fine
            _, _, _, away = kit.tree("helper-tights").ray_cast(heart, aim(t, turn), 0.5)
            sideways = abs(math.sin(turn))
            reach.append(min(away or 0.08, (shoulder.x + 0.078) * sideways + 0.2 * (1 - sideways)))
        return [r + 0.022 + 0.012 * t for r in convex(reach)]

    table = [measure(k / layers) for k in range(layers + 1)]

    def at(t, turn, lift=0.0):
        t = max(0.0, min(1.0, t))
        k = min(layers - 1, int(t * layers))
        up, place = t * layers - k, (turn / (2 * math.pi) * fine) % fine
        j, part = int(place) % fine, place - int(place)
        ring = lambda i: table[i][j] * (1 - part) + table[i][(j + 1) % fine] * part
        return heart + aim(t, turn) * (ring(k) * (1 - up) + ring(k + 1) * up + lift)

    follow = soft(kit, 0.055)

    def whole(places):
        """A tuft turns nearly as one piece, so that a raised arm does not bend it into a hook."""
        table = follow(places)
        return table if isinstance(table, str) else table * 0.2 + table[: len(table) // 2].mean(0) * 0.8

    rows = [[at(i / down * 0.9, 2 * math.pi * j / count) for j in range(count)] for i in range(down + 1)]
    kit.add(kit.sheet(rows), fur(), zone="secondary", bones=follow([p for row in rows for p in row]), tint=0.1, density=0.4, shelter=0.7)
    # Raised arms show its inside.
    if kit.detail != "low":
        inner = lining(rows, 0.006)
        start = down // 2
        some = [rows[-1], *(inner[i] for i in range(down, start - 1, -1))]
        kit.add(kit.sheet(some), leather("#8a6a50"), faces="in", shelter=0.4, bones=follow([p for row in some for p in row]), tint=0.4, density=0.3)

    # The fur is pressed flat under the clasps.
    clasps = [at(0.5, way_ * 0.62) for way_ in (-1, 1)]
    pressed = lambda p: max(0.0, min(1.0, (min((p - spot).length for spot in clasps) - 0.04) / 0.03))
    shuffle = random.Random(3)
    bands = kit.pick(
        ((0.64, 0.4, 28), (0.46, 0.4, 25), (0.28, 0.38, 21), (0.12, 0.34, 18), (-0.02, 0.28, 14)),
        ((0.58, 0.46, 24), (0.33, 0.45, 20), (0.05, 0.42, 15)),
        ((0.5, 0.55, 14), (0.08, 0.52, 10)),
    )
    for n, (start, long, many) in enumerate(bands):
        for i in range(many):
            turn = 2 * math.pi * (i + 0.5 * (n % 2)) / many + shuffle.uniform(-0.05, 0.05)
            reach, lean = long * shuffle.uniform(0.9, 1.14), shuffle.uniform(-0.15, 0.15)
            path, outs = [], []
            for share, lift in ((0.0, 0.002), (0.3, 0.017), (0.65, 0.019), (1.0, 0.021)):
                t = max(0.0, start + reach * share)
                p = at(t, turn + lean * share, lift * pressed(at(t, turn + lean * share)))
                if t > 1:
                    # The last row hangs over the edge.
                    p += Vector((0, 0, -0.17 * (t - 1)))
                path.append(p)
                outs.append(aim(min(1, t), turn + lean * share))
            size = kit.pick(0.0215, 0.0315, 0.047) * (0.72 + 0.4 * min(1, start + 0.45)) * shuffle.uniform(0.9, 1.12)
            tuft(kit, path, outs, size, whole, tint=shuffle.uniform(0.2, 0.95), density=0.9)

    # A clasp on each side, and a chain that hangs between them.
    ends = []
    for way_ in (-1, 1):
        turn = way_ * 0.62
        out = (aim(0.5, turn) + Vector((0, -0.5, 0))).normalized()
        spot = at(0.5, turn, 0.032)
        disc(kit, spot, out, kit.pick(0.031, 0.031, 0.035), "ribs", deep=0.022)
        ends.append(spot + out * 0.002)
    if kit.detail == "low":
        return
    sag = at(0.74, 0, 0.046)
    curve = [ends[0], ends[0].lerp(sag, 0.55) + Vector((0, -0.014, -0.012)), sag, ends[1].lerp(sag, 0.55) + Vector((0, -0.014, -0.012)), ends[1]]
    links = kit.pick(12, 8, 0)
    # At medium detail the chain is one beaded cord.
    if kit.detail == "medium":
        kit.add(kit.tube(curve, [0.0055, 0.0055], segments=10, along=16), iron(), zone="trim", bones="ribs", density=0.9, tint=0.6)
        return
    line = kit.curve(curve, links)
    for i in range(1, links):
        ahead = (line[i + 1] - line[i - 1]).normalized()
        out = Vector((0, -1, 0))
        out = (out - ahead * out.dot(ahead)).normalized()
        size = (line[i + 1] - line[i - 1]).length
        matrix = Matrix.Translation(line[i]) @ Matrix((ahead, out.cross(ahead), out)).transposed().to_4x4()
        kit.add(kit.ball((size * 0.56, 0.0095, 0.0095), 9), iron(), zone="trim", bones="ribs", matrix=matrix, density=0.9, tint=0.6)


def helmet(kit):
    """A round iron helmet: a riveted band, two ribs that cross on top, a short nose guard and a horn on each side."""
    count, down = kit.pick(40, 26, 16), kit.pick(8, 6, 4)
    centre, shift = measures()["centre"], moved(kit)
    fine = 72

    def outermost():
        tree, table = kit.first.tree("body"), {}
        for tilt in range(-12, 96, 6):
            ring = [tree.ray_cast(centre, way(360 * j / fine, max(tilt, 4)), 0.6)[3] for j in range(fine)]
            if tilt < 4:
                ring = [r * math.cos(math.radians(4)) / math.cos(math.radians(tilt)) for r in ring]
            for _ in range(3):
                ring = [max(r, (ring[j - 1] + 2 * r + ring[(j + 1) % fine]) / 4) for j, r in enumerate(ring)]
            table[tilt] = ring
        return table

    table = kit.keep(("helmet", "reach"), outermost)

    def at(turn, tilt, lift):
        tilt = max(-12.0, min(89.9, tilt))
        low = math.floor(tilt / 6) * 6
        share, place = (tilt - low) / 6, (turn % 360) / 360 * fine
        j, part = int(place) % fine, place - int(place)
        ring = lambda t: table[t][j] * (1 - part) + table[t][(j + 1) % fine] * part
        # It comes to a soft point.
        peak = 0.016 * max(0.0, (tilt - 45) / 45) ** 2
        return centre + shift + way(turn, tilt) * (ring(low) * (1 - share) + ring(low + 6) * share + lift + peak)

    options = {"part": "headwear", "bones": "head"}
    turns = [360 * j / count for j in range(count)]
    shell = [[at(turn, hat_line(turn) + 3 + (89.5 - hat_line(turn) - 3) * i / down, 0.017) for turn in turns] for i in range(down + 1)]
    # The rim turns under, so that no gap shows between it and the hair.
    under = [[at(turn, hat_line(turn) + 16, 0.005) for turn in turns], [at(turn, hat_line(turn) + 1.5, 0.007) for turn in turns]]
    kit.add(kit.sheet([*under, *shell]), iron(), zone="trim", density=1.1, tint=0.5, **options)
    band = [[at(turn, hat_line(turn) + tilt, lift) for turn in turns] for tilt, lift in kit.pick(((0.5, 0.008), (0.2, 0.021), (1.2, 0.0255), (11.5, 0.0255), (12.8, 0.022), (13, 0.014)), ((0.2, 0.01), (0.8, 0.0255), (12, 0.0255), (13, 0.014)), ((0.2, 0.012), (0.8, 0.026), (13, 0.022)))]
    kit.add(kit.sheet(band), bright(), zone="trim", density=1.2, tint=0.3, **options)
    for turn in kit.pick(range(15, 360, 30), range(20, 360, 40), ()):
        stud(kit, at(turn, hat_line(turn) + 6.4, 0.026), way(turn, 6), 0.0145, "head", "headwear")

    # The ribs, from front to back and from side to side.
    steps = kit.pick(22, 12, 8)
    for across in (0, 90):
        first, last = hat_line(across) + 11, 169 - hat_line(across + 180)
        line = [at(across + (0 if a <= 90 else 180), a if a <= 90 else 180 - a, 0.0185) for a in [first + (last - first) * k / steps for k in range(steps + 1)]]
        outs = [(p - centre - shift).normalized() for p in line]
        data, _ = ribbon(kit, line, outs, 0.0135, 0.0075)
        kit.add(data, bright(), faces=Vector((0, 0, 1)), zone="trim", density=1.1, tint=0.3 + across / 900, **options)
        if kit.detail == "high":
            for a in (32, 52, 72, 108, 128, 148):
                p = at(across + (0 if a <= 90 else 180), min(a, 180 - a), 0.0255)
                stud(kit, p, (p - centre - shift).normalized(), 0.0105, "head", "headwear", density=0.9)
    stud(kit, at(0, 89.9, 0.026), Vector((0, 0, 1)) + Vector((0, -0.01, 0)), 0.034, "head", "headwear")

    # The nose guard stops between the brows, clear of any glasses.
    top_, foot = at(0, hat_line(0) + 14, 0.0235), at(0, hat_line(0) + 0.5, 0.0235)
    band_, length = (top_ - foot).length, (top_ - foot).length + 0.05
    outline = [(-0.012, 0.0), (0.012, 0.0), (0.021, -0.012), (0.021, -band_ * 0.9), (0.0125, -band_ - 0.006), (0.0125, -length + 0.02), (0.0165, -length + 0.012), (0.009, -length + 0.001), (-0.009, -length + 0.001), (-0.0165, -length + 0.012), (-0.0125, -length + 0.02), (-0.0125, -band_ - 0.006), (-0.021, -band_ * 0.9), (-0.021, -0.012)]
    guard = kit.plate(outline, 0.011, 0.003, kit.pick(2, 1, 1))
    down_ = (foot - top_).normalized()
    out = (Vector((0, -1, 0)) - down_ * -down_.y).normalized()
    kit.add(guard, bright(), zone="trim", density=1.5, tint=0.35, matrix=facing(top_, out), **options)
    if kit.detail != "low":
        stud(kit, top_.lerp(foot, 0.5) + out * 0.005, out, 0.0145, "head", "headwear")

    for way_ in (-1, 1):
        root = at(way_ * 90, 24, 0.012)
        out = way(way_ * 90, 24)
        x = lambda a, b, c: root + Vector((way_ * a, c, b))
        line = kit.curve([x(0, 0, 0), x(0.045, 0.012, -0.002), x(0.088, 0.045, -0.008), x(0.108, 0.098, -0.02), x(0.098, 0.155, -0.036)], kit.pick(14, 9, 5))
        around, last = kit.pick(14, 9, 6), len(line) - 1
        rows, mask, side = [], [], None
        for i, p in enumerate(line):
            t = i / last
            ahead = (line[min(last, i + 1)] - line[max(0, i - 1)]).normalized()
            side = Vector((0, 1, 0)) if side is None else side
            side = (side - ahead * side.dot(ahead)).normalized()
            up = ahead.cross(side)
            size = 0.031 * (1 - t) ** 0.72 + 0.0015
            size *= 1 + (0.05 * math.sin(i * 2.1) * (1 - t) if kit.detail == "high" else 0)
            rows.append([p + (side * math.cos(a) + up * math.sin(a)) * size for a in [2 * math.pi * k / around for k in range(around)]])
            mask += [t] * around
        kit.add(kit.sheet(rows), horn(), density=1.4, tint=0.55, mask=mask, **options)
        collar = kit.lathe([(0.028, -0.03), (0.042, -0.03), (0.042, 0.003), (0.037, 0.011), (0.028, 0.012)], kit.pick(26, 20, 32), sharp=70)
        turned = facing(root + out * 0.008, Vector((way_, 0, 0.52))) @ Matrix.Rotation(math.radians(90), 4, "X")
        kit.add(collar, bright(), zone="trim", matrix=turned, density=1.2, tint=0.5, **options)
