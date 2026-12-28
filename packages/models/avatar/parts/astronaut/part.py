"""The Astronaut: a bulky padded pressure suit with bellows at its joints, a life-support backpack and a clear helmet.

The clear dome is fixed to the suit, as a real one is, and the head turns inside it. No gap can therefore open where
they meet, but the dome must be large enough for every movement of the head.
"""

import math

import numpy as np
from avatar import NEUTRAL, person
from head import measures, moved, way
from kit import material, paint, plain
from mathutils import Matrix, Vector
from tailor import bead, body_rings, cloth, convex, facing, flat, level, limb, lining, loop, middle, steel

SETTINGS = {"extras": {"shows": ["head", "hair"], "covers": "all"}}
TEXTURES = {"high": 2048, "medium": 1024, "low": 512}

SLATE = "#5d6878"
RUBBER = "#3d424d"


@material
def padding(n, colour=NEUTRAL, channel=0.05):
    """Thick cloth sewn into rows of soft padding. The seams run around whatever it covers."""
    at = n.attribute("local", vector=True)
    along = n.add("ShaderNodeSeparateXYZ", output="X", inputs={"Vector": at})
    # 0 on a seam and 1 halfway between two of them.
    between = n.math("PINGPONG", n.math("DIVIDE", along, channel / 2), 1.0)
    puff = n.math("POWER", between, 0.4)
    threads = n.noise(at, 90.0, 2.0)
    height = n.math("ADD", puff, n.math("MULTIPLY", threads, 0.07))
    broad = n.smooth(n.noise(at, 7.0, 3.0), 0.3, 0.7, 0.0, 0.16)
    shade = n.mix(broad, colour, n.darker(colour, 0.78))
    shade = n.mix(n.smooth(between, 0.16, 0.0, 0.0, 0.55), shade, n.darker(colour, 0.6))
    return n.finish(shade, 0.72, height=height, bump=0.0045, edges=0.15, creases=0.5)


@material
def bubble(n):
    return n.finish("#f4fbff", 0.04, creases=0)


ring_metal = lambda: steel(roughness=0.28, metallic=0.6)
rubber_ = lambda colour=RUBBER: plain(colour, 0.7, 60.0, 0.0008)


def build(kit):
    lining_layer(kit)
    torso(kit)
    for side in "lr":
        sleeve(kit, side)
        glove(kit, side)
        trouser(kit, side)
        boot(kit, side)
    collar(kit)
    panel(kit)
    backpack(kit)
    helmet(kit)


# Shared.


def smooth(value, start, end):
    t = max(0.0, min(1.0, (value - start) / (end - start)))
    return t * t * (3 - 2 * t)


def follow(kit, rows, soften=0.022):
    """Weights for thick cloth. Only the average body's are used."""
    return kit.skin_weights(flat(rows), soften) if kit.average else "hips"


def measured(kit, obj, rows, density):
    """Tells the padding how far along each point is, so that its seams go around the limb and not through it."""
    if not kit.average:
        return
    local, length, before = obj.data.attributes["local"].data, 0.0, None
    count = len(rows[0])
    for i, row in enumerate(rows):
        centre = sum(row, Vector()) / count
        if before is not None:
            length += (centre - before).length
        before = centre
        for j, p in enumerate(row):
            out = p - centre
            local[i * count + j].vector = Vector((length, out.length * math.cos(2 * math.pi * j / count), out.length * math.sin(2 * math.pi * j / count)))


def tube(kit, rows, table, zone="primary", surface=None, density=0.8, tint=0.5, **options):
    obj = kit.add(kit.sheet(rows), surface or padding(), zone=zone, bones=table, density=density, tint=tint, **options)
    measured(kit, obj, rows, density)
    return obj


def revealed(kit, obj, table):
    """Cloth that lies inside other cloth until an arm lifts must not be baked dark. table is from 0 to 1 for each point."""
    if kit.average:
        obj.data.attributes["shelter"].data.foreach_set("value", [1 - 0.9 * share for share in table])


def swollen(row, amount):
    centre = sum(row, Vector()) / len(row)
    return [p + (p - centre).normalized() * amount for p in row]


def shrunk(row, share):
    centre = sum(row, Vector()) / len(row)
    return [centre + (p - centre) * share for p in row]


def eased(rows, times=2):
    for _ in range(times):
        rows = [row if i in (0, len(rows) - 1) else [(a + 2 * b + c) / 4 for a, b, c in zip(rows[i - 1], row, rows[i + 1])] for i, row in enumerate(rows)]
    return rows


def stripe(kit, rows, table, first, last, zone="secondary"):
    """A band sewn on over some rows of a tube. It turns under at both edges."""
    count = len(rows[0])
    order = list(range(first, last + 1))
    lifted = [swollen(rows[i], 0.0045) for i in order]
    spots = order
    if kit.detail != "low":
        lifted = [swollen(rows[first], -0.003), *lifted, swollen(rows[last], -0.003)]
        spots = [first, *order, last]
    bones = np.concatenate([table[i * count : (i + 1) * count] for i in spots]) if kit.average else "hips"
    kit.add(kit.sheet(lifted), cloth(creases=0.3), zone=zone, bones=bones, density=0.8, tint=0.6)


def bellows(share, start, end, folds):
    """How far a row of folds rises at a place along a limb, from -1 to 1. It dies away at both ends."""
    if not start < share < end:
        return 0.0
    t = (share - start) / (end - start)
    return math.sin(2 * math.pi * folds * t) * min(1.0, 5 * t, 5 * (1 - t))


def suit_faces(kit, *bones, least=0.5):
    corners = person.DATA["faces/helper-tights"]
    names = list(person.SKELETON)
    share = person.influences()[:, [names.index(b) for b in bones]].sum(1)
    return corners[share[corners].mean(1) > least]


# The suit.


def lining_layer(kit):
    """A close layer between the legs and at the armpits, so that no gap shows however the padding moves."""
    corners = suit_faces(kit, "hips", "thigh-l", "thigh-r")
    heights = person.average()[corners][:, :, 2]
    corners = corners[(heights.min(1) > 0.5) & (heights.max(1) < 0.74)]
    data, used = kit.surface("seat", corners, kit.pick(None, 220, 90), lift=0.016)
    kit.add(data, padding(), zone="primary", bones=person.influences()[used], density=0.45, tint=0.4, shelter=0.2)


def waist(kit):
    return kit.joints["spine"][2] + 0.02


def torso(kit):
    count = kit.steps(56, 16)
    low, high = 0.585, kit.bone("arm-l").z - 0.055
    down = kit.pick(32, 17, 6)
    heights = [low + (high - low) * i / down for i in range(down + 1)]
    centres, reach = body_rings(kit, heights, count, 0.03)
    # The backs of the hips and the chest differ, so the middle is evened out as well.
    rows = []
    for i, (z, y, ring) in enumerate(zip(heights, centres, reach)):
        t = i / down
        fold = bellows(z, 0.655, 0.81, 4) * kit.pick(0.0075, 0.007, 0)
        hem = -0.02 * (1 - smooth(t, 0, 0.07))
        rows.append(level([r + fold + hem + 0.006 * math.sin(math.pi * t) for r in ring], y, z))
    # Over the shoulders it closes in under the collar.
    heart, steps = Vector((0, centres[-1], high)), kit.pick(8, 5, 3)
    shoulder = kit.bone("arm-l").x
    for i in range(1, steps + 1):
        tilt = math.radians(66 * i / steps)
        ring = []
        for j in range(count):
            turn = 2 * math.pi * j / count
            out = Vector((math.sin(turn) * math.cos(tilt), -math.cos(turn) * math.cos(tilt), math.sin(tilt)))
            _, _, _, away = kit.tree("helper-tights").ray_cast(heart, out, 0.5)
            sideways = abs(math.sin(turn))
            most = (shoulder + 0.012) / max(0.3, sideways * math.cos(tilt)) if sideways > 0.3 else 1.0
            ring.append(min((away or 0.1) + 0.028, most))
        ring = convex(ring)
        rows.append([heart + Vector((math.sin(2 * math.pi * j / count) * math.cos(tilt), -math.cos(2 * math.pi * j / count) * math.cos(tilt), math.sin(tilt))) * r for j, r in enumerate(ring)])
    rows = under_collar(kit, [rows[0], *eased(rows[1:], 1)])
    table = kit.skin_weights(flat(rows), 0.03) if kit.average else "hips"
    obj = tube(kit, rows, table, density=0.9)
    arm = kit.bone("arm-l")
    revealed(kit, obj, [smooth(p.z, arm.z - 0.19, arm.z - 0.1) * smooth(abs(p.x), 0.02, 0.07) for row in rows for p in row])
    kit.torso = (rows, table, heights)
    # A belt just above the hips.
    y = middle(kit, 0.645)
    _, ring = body_rings(kit, [0.632, 0.652], count, 0.041, [y, y])
    widest = [max(pair) for pair in zip(*ring)]
    edge = ((-0.017, -0.012), (-0.015, 0.003), (0.015, 0.003), (0.017, -0.012))
    belt = [level([r + bulge for r in widest], y, 0.642 + z) for z, bulge in kit.pick(edge, edge, ((-0.018, -0.004), (0.0, 0.006), (0.018, -0.004)))]
    kit.add(kit.sheet(belt), cloth(creases=0.3), zone="secondary", bones=follow(kit, belt, 0.03), density=0.9, tint=0.5)
    spot = Vector((0, y - widest[0] - 0.008, 0.642))
    kit.add(kit.box((0.055, 0.014, 0.04), 0.006, 2), ring_metal(), zone="trim", bones="hips", at=spot, density=1.5, tint=0.6)


def limb_rows(kit, joints, shares, count, lift, leg=False):
    """Rings along two bones. A share runs from 0 to 1 on the first, and on to 2 on the second."""
    start, bend, end = joints
    rows = []
    for share in shares:
        a, b, part = (start, bend, share) if share <= 1 else (bend, end, share - 1)
        rows.append(limb(kit, a, b, min(0.97, max(0.0, part)), count, lift(share), leg))
    return rows


def flattened(row, along, most, amount):
    """Keeps the top of a sleeve close to the arm. A raised arm brings it up against the helmet, which can't move."""
    centre, along = sum(row, Vector()) / len(row), along.normalized()
    up = (Vector((0, 0, 1)) - along * along.z).normalized()
    rises = [(p - centre).dot(up) for p in row]
    spare = max(0.0, 1 - most / max(rises)) * amount
    return [p - up * max(0.0, rise) * spare for p, rise in zip(row, rises)]


def sleeve(kit, side):
    count, along = kit.steps(30, 10), kit.pick(40, 22, 8)
    joints = [kit.bone(f"{bone}-{side}") for bone in ("arm", "forearm", "hand")]
    shares = [-0.02 + 1.9 * i / along for i in range(along + 1)]
    rows = eased(limb_rows(kit, joints, shares, count, lambda share: 0.023 + 0.004 * smooth(share, 0.1, 0.4) - 0.003 * smooth(share, 1.4, 1.9)), 3)
    rows = [flattened(row, joints[1] - joints[0], 0.05, smooth(share, 0.05, 0.3) * (1 - smooth(share, 0.8, 1.1))) for row, share in zip(rows, shares)]
    size = kit.pick(0.006, 0.0055, 0)
    rows = [swollen(row, bellows(share, 0.72, 1.3, 4) * size) for row, share in zip(rows, shares)]
    # It starts inside the shoulder of the suit.
    back = (joints[0] - joints[1]).normalized()
    ends = [[p + back * further for p in shrunk(rows[0], share)] for share, further in ((0.12, 0.03), (0.68, 0.02))]
    rows[0] = shrunk(rows[0], 0.94)
    under_collar(kit, [*ends, *rows[: round(along * 0.25)]])
    rows = [*ends, *rows]
    table = follow(kit, rows)
    obj = tube(kit, rows, table)
    revealed(kit, obj, [1 - smooth((p - joints[0]).length, 0.05, 0.12) for row in rows for p in row])
    first, last = (round(along * (share + 0.02) / 1.9) + 2 for share in (0.42, 0.62))
    stripe(kit, rows, table, first, last)


def trouser(kit, side):
    count, along = kit.steps(34, 10), kit.pick(37, 20, 9)
    joints = [kit.bone(f"{bone}-{side}") for bone in ("thigh", "shin", "foot")]
    shares = [0.16 + 1.56 * i / along for i in range(along + 1)]
    rows = eased(limb_rows(kit, joints, shares, count, lambda share: 0.024 + 0.004 * math.sin(math.pi * share / 2), True), 3)
    size = kit.pick(0.0065, 0.006, 0)
    # The inner sides of the thighs stay apart.
    out = 1 if side == "l" else -1
    for row, share in zip(rows, shares):
        for p in row:
            if p.x * out < 0.006:
                p.x = 0.006 * out
    rows = [swollen(row, bellows(share, 0.76, 1.26, 4) * size) for row, share in zip(rows, shares)]
    rows[0] = swollen(rows[0], -0.026)
    table = follow(kit, rows)
    obj = tube(kit, rows, table)
    revealed(kit, obj, [0.8 * (1 - smooth(p.x * out, 0.02, 0.07)) * smooth(p.z, joints[1].z, joints[1].z + 0.1) for row in rows for p in row])
    first, last = (round(along * (share - 0.16) / 1.56) for share in (0.48, 0.63))
    stripe(kit, rows, table, first, last)


def glove(kit, side):
    count = kit.steps(26, 10)
    weights, names = person.influences(), list(person.SKELETON)
    fingers = [f"{kind}{i}-{side}" for kind in ("finger", "tip") for i in range(1, 6)]
    corners = person.DATA["faces/body"]
    share = weights[corners][:, :, [names.index(b) for b in [f"hand-{side}", *fingers]]].sum(2).mean(1)
    data, used = kit.surface(f"glove-{side}", corners[share > 0.3], kit.pick(1500, 410, 130), lift=0.0065)
    kit.add(data, rubber_(SLATE), bones=weights[used], density=0.8, tint=0.55)
    elbow, wrist = kit.bone(f"forearm-{side}"), kit.bone(f"hand-{side}")
    heading = (wrist - elbow).normalized()
    ring = limb(kit, elbow, wrist, 0.9, count, 0.0)
    centre = sum(ring, Vector()) / count
    size = sum((p - centre).length for p in ring) / count
    circle = lambda along, r: [centre + (p - centre).normalized() * r + heading * along for p in ring]
    # The metal ring that joins the glove to the sleeve, and a padded cuff below it.
    metal = [(-0.02, size + 0.006), (-0.019, size + 0.026), (-0.015, size + 0.031), (-0.002, size + 0.031), (0.002, size + 0.026), (0.003, size + 0.006)]
    metal = kit.pick(metal, metal, [metal[0], metal[2], metal[3], metal[5]])
    kit.add(kit.sheet([circle(*each) for each in metal]), ring_metal(), zone="trim", bones=f"twist-{side}", density=1.1, tint=0.6)
    cuff = [(-0.004, size + 0.022), (0.006, size + 0.026), (0.016, size + 0.022), (0.026, size + 0.013), (0.036, size + 0.003)]
    cuff = kit.pick(cuff, cuff, cuff[::2])
    rows = [circle(*each) for each in cuff]
    last = len(cuff) - 1
    table = np.array([kit.row({f"twist-{side}": 1 - i / last, f"hand-{side}": i / last}) for i in range(last + 1) for _ in range(count)])
    kit.add(kit.sheet(rows), rubber_(SLATE), bones=table, density=0.8, tint=0.4)


def boot(kit, side):
    count = kit.steps(34, 11)
    knee, ankle, toes = (kit.bone(f"{name}-{side}") for name in ("shin", "foot", "toes"))
    weights = person.influences()
    shaft = [limb(kit, knee, ankle, share, count, lift, True) for share, lift in ((0.56, 0.018), (0.565, 0.037), (0.61, 0.041), (0.66, 0.038), (0.78, 0.034), (0.9, 0.032), (0.97, 0.026))]
    shaft = kit.pick(shaft, shaft, [shaft[1], shaft[3], shaft[6]])
    kit.add(kit.sheet(shaft), plain("#e4e1d9", 0.7, 60.0, 0.0008), bones=follow(kit, shaft), density=0.7, tint=0.5)
    bulges = ((1, -0.004), (1, 0.004), (2, 0.004), (3, 0.004), (3, -0.004))
    cuff = [swollen(shaft[i], bulge) for i, bulge in kit.pick(bulges, bulges, ((0, 0.004), (1, 0.004), (1, -0.004)))]
    kit.add(kit.sheet(cuff), cloth(creases=0.3), zone="secondary", bones=f"shin-{side}", density=0.7, tint=0.5)

    floor = 0.03
    corners = suit_faces(kit, f"foot-{side}", f"toes-{side}", least=0.35)
    data, used = kit.surface(f"boot-{side}", corners, kit.pick(900, 310, 90), lift=0.021)
    for vertex in data.vertices:
        vertex.co.z = max(vertex.co.z, floor - 0.008)
    kit.add(data, plain("#e4e1d9", 0.7, 60.0, 0.0008), bones=weights[used], density=0.7, tint=0.5)

    # A thick sole around the widest outline of the boot.
    points = np.array([v.co for v in data.vertices])
    points = points[points[:, 2] < 0.075]
    centre = (points[:, :2].min(0) + points[:, :2].max(0)) / 2
    ways = [(math.sin(2 * math.pi * j / count), -math.cos(2 * math.pi * j / count)) for j in range(count)]
    reach = []
    for x, y in ways:
        # As a string pulled around it would lie.
        ahead = ((points[:, :2] - centre) @ np.array((x, y)))
        reach.append(float(ahead.max()))
    outline = []
    for j in range(count):
        # Where the lines that touch it on two sides meet.
        (a, b), (c, d) = ways[j], ways[(j + 1) % count]
        det = a * d - b * c
        outline.append(((reach[j] * d - reach[(j + 1) % count] * b) / det, (a * reach[(j + 1) % count] - c * reach[j]) / det))
    row = lambda z, grow: [Vector((centre[0] + x + x / math.hypot(x, y) * grow, centre[1] + y + y / math.hypot(x, y) * grow, z)) for x, y in outline]
    flat_ = [(0.046, -0.02), (0.044, 0.004), (0.036, 0.009), (0.012, 0.01), (0.002, 0.004), (0.002, -0.05)]
    rows = [row(*each) for each in (flat_ if kit.detail != "low" else [flat_[0], flat_[2], flat_[4], flat_[5]])]
    rows.append([Vector((centre[0], centre[1], 0.002))] * count)
    table = []
    for each in rows:
        for p in each:
            bend = smooth(toes.y + 0.02 - p.y, 0.0, 0.05)
            table.append(kit.row({f"foot-{side}": 1 - bend, f"toes-{side}": bend}))
    kit.add(kit.sheet(rows), rubber_(), bones=np.array(table), density=0.6, tint=0.5)
    # A strap over the instep.
    if kit.detail == "low":
        return
    tree = kit.tree("helper-tights")
    across = kit.pick(17, 11, 7)
    heading = Vector((toes.x - ankle.x, toes.y - ankle.y, 0)).normalized()
    aside = Vector((heading.y, -heading.x, 0))
    band = []
    for t in (0.52, 0.55, 0.72, 0.75):
        line = []
        for j in range(across):
            a = math.pi * (0.02 + 0.96 * j / (across - 1))
            base = Vector((ankle.x, ankle.y, floor)) + heading * t * (Vector((toes.x, toes.y, 0)) - Vector((ankle.x, ankle.y, 0))).length
            out = aside * math.cos(a) + Vector((0, 0, 1)) * math.sin(a)
            spot, _, _, away = tree.ray_cast(base, out, 0.14)
            line.append(base + out * ((away or 0.04) + (0.03 if t in (0.55, 0.72) else 0.02)))
        band.append(line)
    kit.add(kit.sheet(band, closed=False), cloth(creases=0.3), faces=Vector((0, 0, 1)), zone="secondary", bones=f"foot-{side}", density=0.8, tint=0.5)


# Around the neck. The suit keeps a low ring of metal, and the helmet stands on it.


def oval(centre, across, ahead, behind, tilt, count):
    """A ring that is lower at the front. tilt is how much lower, for each metre."""
    points = []
    for j in range(count):
        turn = 2 * math.pi * j / count
        y = -math.cos(turn)
        y *= ahead if y < 0 else behind
        points.append(Vector((math.sin(turn) * across, centre.y + y, centre.z + y * tilt)))
    return points


def neck_place(kit):
    neck = kit.bone("neck")
    return Vector((0, neck.y - 0.03, neck.z - 0.043))


def under_collar(kit, rows):
    """Presses padding down where the collar stands on it, so that none comes up inside the ring."""
    base = neck_place(kit)
    for row in rows:
        for p in row:
            y = p.y - base.y
            away = math.hypot(p.x / 0.122, y / (0.15 if y < 0 else 0.122))
            # The collar's padded roll curves down to its edge, at about 1.4, and the padding stays beneath all of it.
            most = base.z + y * 0.3 - 0.014 - 0.046 * smooth(away, 1.12, 1.4)
            press = 1 - smooth(away, 1.5, 2.0)
            if p.z > most:
                p.z += (most - p.z) * press
    return rows


def collar(kit):
    count = kit.steps(56, 16)
    base = neck_place(kit)
    ring = lambda grow, rise: [p + Vector((0, 0, rise)) for p in oval(base, 0.122 + grow, 0.15 + grow, 0.122 + grow, 0.3, count)]
    # A padded roll that the metal ring lies on.
    roll = [ring(0.05, -0.045), ring(0.048, -0.022), ring(0.034, -0.004), ring(0.012, 0.002), ring(-0.004, -0.004)]
    roll = kit.pick(roll, roll, [roll[0], roll[2], roll[4]])
    kit.add(kit.sheet(roll), cloth(creases=0.3), zone="secondary", bones="ribs", density=0.9, tint=0.5, shelter=0.35)
    # Padding from the roll down into the suit, which shows when the arms lift.
    yoke = [ring(0.046, -0.04), ring(0.041, -0.075), ring(0.022, -0.12)]
    yoke = kit.pick(yoke, yoke, yoke[::2])
    # At the front it stays inside the chest, or it would cover the panel on a slight body.
    chest = front_of(kit, 0.93).y
    for depth, row in enumerate(yoke[1:]):
        for p in row:
            p.y = max(p.y, chest + 0.02 + 0.015 * depth)
    kit.add(kit.sheet(yoke), cloth(creases=0.4), zone="primary", bones="ribs", density=0.6, tint=0.5, shelter=0.15)
    metal = [ring(-0.008, -0.006), ring(-0.008, 0.013), ring(-0.003, 0.018), ring(0.012, 0.018), ring(0.018, 0.013), ring(0.018, -0.016)]
    metal = kit.pick(metal, metal, [metal[0], metal[2], metal[3], metal[5]])
    kit.add(kit.sheet(metal), ring_metal(), zone="trim", bones="ribs", density=1.2, tint=0.6)
    # A soft collar from the ring up around the neck, which closes the suit. It moves with the neck.
    neck, slope = kit.bone("neck"), 0.3
    # It covers as much of the neck as the plain suit does, because the skin there is baked as if it were in the dark.
    rows = [ring(-0.006, 0.008)]
    for rise, lift in kit.pick(((0.024, 0.02), (0.04, 0.012), (0.069, 0.009), (0.075, 0.005), (0.074, -0.008)), ((0.024, 0.02), (0.042, 0.012), (0.073, 0.008), (0.074, -0.008)), ((0.024, 0.02), (0.073, 0.009), (0.074, -0.008))):
        reach = []
        for j in range(count):
            turn = 2 * math.pi * j / count
            out = Vector((math.sin(turn), -math.cos(turn), 0))
            y = -math.cos(turn) * 0.07
            _, _, _, away = kit.tree("body").ray_cast(Vector((0, neck.y, base.z + rise + y * slope)), out, 0.3)
            reach.append(away or 0.06)
        # Next to the jaw there is no neck to measure. Further down, the shoulders rise at the sides.
        most, wide = sorted(reach)[count // 2] * 1.15, 0.12 if rise < 0.05 else kit.pick(0, 0, 0.095)
        row = []
        for j, r in enumerate(convex([min(r, 1 if rise == 0.024 else max(most, wide * math.sin(2 * math.pi * j / count) ** 4)) + lift for j, r in enumerate(reach)])):
            x, y = math.sin(2 * math.pi * j / count), -math.cos(2 * math.pi * j / count)
            # On the widest necks it lies on the metal of the ring, which is further forward than the neck, but not past it. It rises there instead.
            wanted = r
            while math.hypot(x * r / 0.139, (y * r + neck.y - base.y) / (0.167 if y * r + neck.y < base.y else 0.139)) > kit.pick(1, 1, 1.07):
                r -= 0.001
            deep = y * r if rise == 0.024 else y * 0.07
            row.append(Vector((x * r, neck.y + y * r, base.z + rise + deep * slope + (wanted - r) * kit.pick(0.1, 0.1, 0.2))))
        rows.append(row)
    # Only its upper part moves. The ring is as stiff as the chest.
    table = follow(kit, rows, 0.03)
    if kit.average:
        table[: 2 * count] = 0
        table[: 2 * count, list(person.SKELETON).index("ribs")] = 1
    kit.add(kit.sheet(rows), rubber_("#a3acb8"), bones=table, density=0.6, tint=0.5, shelter=0.3)


def front_of(kit, z, turn=0.0):
    """A place on the front of the padding, and the way that it faces."""
    rows, _, _ = kit.torso
    count = len(rows[0])
    row = min(rows[: len(rows) - 3], key=lambda each: abs(each[0].z - z))
    j = turn / 360 * count
    a, b = row[math.floor(j) % count], row[(math.floor(j) + 1) % count]
    spot = a.lerp(b, j - math.floor(j))
    spot.z = z
    return spot


def panel(kit):
    """The controls on the chest, and two hoses."""
    z = 0.905
    y = min(front_of(kit, h, turn).y for h in (0.86, 0.905, 0.95) for turn in (-25, 0, 25))
    spot = Vector((0, y - 0.012, z))
    kit.add(kit.box((0.165, 0.05, 0.105), 0.014, 3), paint("#e9e6de", 0.4), bones="chest", at=spot, density=1.3, tint=0.5)
    face = spot + Vector((0, -0.026, 0))
    kit.add(kit.box((0.14, 0.008, 0.082), 0.004, 1), paint("#4a5261", 0.5), bones="chest", at=face, density=1.6, tint=0.4)
    kit.add(kit.box((0.056, 0.008, 0.034), 0.004, 1), paint("#5fb9c9", 0.12), bones="chest", at=face + Vector((-0.034, -0.004, 0.017)), density=1.8, tint=0.6)
    turned = Matrix.Rotation(math.radians(90), 4, "X")
    kit.add(kit.rod(0.0175, 0.014, 22), ring_metal(), zone="trim", bones="chest", matrix=Matrix.Translation(face + Vector((0.034, -0.007, 0.015))) @ turned, density=1.6, tint=0.6)
    if kit.detail != "low":
        kit.add(kit.box((0.004, 0.004, 0.016), 0.001, 1), paint("#c2402f", 0.4), bones="chest", at=face + Vector((0.034, -0.0145, 0.02)), density=1.2, tint=0.6)
    for i, colour in enumerate(("#d9483b", "#f7b733", "#62a84b", "#4f8fd0")[: kit.pick(4, 4, 3)]):
        kit.add(kit.ball((0.017, 0.014, 0.017), 14), paint(colour, 0.3), bones="chest", at=face + Vector((-0.048 + 0.032 * i * kit.pick(1, 1, 1.5), -0.005, -0.022)), density=1.6, tint=0.6)
    # Hoses from under the panel to sockets on the waist, which bend with it.
    for side in (-1, 1):
        start = spot + Vector((side * 0.055, 0.0, -0.05))
        socket = front_of(kit, 0.735, side * 46)
        out = Vector((socket.x, socket.y - middle(kit, 0.735), 0)).normalized()
        path = [start + Vector((0, 0, 0.012)), start + Vector((side * 0.004, -0.012, -0.03)), start.lerp(socket, 0.55) + out * 0.034 + Vector((0, -0.012, -0.012)), socket + out * 0.03, socket + out * 0.002]
        steps = kit.pick(26, 12, 5)
        line, around = kit.curve(path, steps), kit.pick(10, 7, 4)
        rows, before = [], None
        for i, p in enumerate(line):
            heading = (line[min(i + 1, steps)] - line[max(i - 1, 0)]).normalized()
            before = heading.orthogonal() if before is None else before
            before = (before - heading * before.dot(heading)).normalized()
            r = 0.0115 + (0.0012 if i % 2 else -0.0012) * (kit.detail == "high")
            rows.append([p + (before * math.cos(a) + heading.cross(before) * math.sin(a)) * r for a in [2 * math.pi * k / around for k in range(around)]])
        table = np.array([kit.row({"chest": 1 - smooth(i / steps, 0.2, 0.95), "spine": smooth(i / steps, 0.2, 0.95)}) for i in range(steps + 1) for _ in range(around)])
        kit.add(kit.sheet(rows), rubber_(SLATE), bones=table, density=0.8, tint=0.5)
        if kit.detail == "low":
            continue
        kit.add(kit.rod(0.02, 0.018, 20), ring_metal(), zone="trim", bones="spine", matrix=facing(socket + out * 0.004, out) @ turned, density=1.2, tint=0.6)


def backpack(kit):
    y = max(front_of(kit, h, 180 + turn).y for h in (0.8, 0.88, 0.96) for turn in (-30, 0, 30))
    spot = Vector((0, y + 0.048, 0.878))
    hold = {"bones": "chest"}
    kit.add(kit.box((0.25, 0.118, 0.3), 0.032, 4), paint("#e9e6de", 0.45), at=spot, density=1.0, tint=0.5, **hold)
    back = spot + Vector((0, 0.059, 0))
    kit.add(kit.box((0.176, 0.018, 0.12), 0.008, 2), paint(NEUTRAL, 0.45), zone="secondary", at=back + Vector((0, 0, 0.055)), density=1.1, tint=0.55, **hold)
    for side in (-1, 1):
        kit.add(kit.rod(0.033, 0.2, 26, 0.02), ring_metal(), zone="trim", at=spot + Vector((side * 0.128, 0.008, -0.03)), density=0.9, tint=0.5, **hold)
        if kit.detail != "low":
            kit.add(kit.rod(0.012, 0.022, 14), rubber_(), at=spot + Vector((side * 0.128, 0.008, 0.075)), density=0.9, tint=0.5, **hold)
    for i in range(kit.pick(4, 3, 2)):
        kit.add(kit.box((0.13, 0.012, 0.0125), 0.004, 1), paint("#5a6373", 0.5), at=back + Vector((0, 0.0, -0.035 - i * kit.pick(0.022, 0.028, 0.045))), density=0.9, tint=0.5, **hold)
    if kit.detail != "low":
        kit.add(kit.ball((0.02, 0.016, 0.02), 14), paint("#d9483b", 0.25), at=back + Vector((0.062, 0.01, 0.09)), density=1.4, tint=0.6, **hold)


# The helmet.

DOME = (0.246, 0.285, 0.262, 0.25)


def dome_place(kit):
    return measures()["centre"] * 0 + Vector((0, -0.043, 1.262)) + Vector(kit.joints["ribs"] - kit.first.joints["ribs"])


def dome_at(kit, turn, tilt, lift=0.0):
    """A place on the clear dome: round above its middle, and almost upright below it."""
    across, ahead, tall, behind = DOME
    t, u = math.radians(turn), math.radians(tilt)
    if tilt >= 0:
        wide, up = math.cos(u), math.sin(u)
    else:
        up = math.sin(u)
        wide = (1 - abs(up) ** 2.6) ** (1 / 2.6)
    y = -math.cos(t)
    spot = Vector((math.sin(t) * wide * (across + lift), y * wide * ((ahead if y < 0 else behind) + lift), up * (tall + lift)))
    return dome_place(kit) + spot


def dome_edge(turn):
    """How far down the glass goes: under the chin at the front, and above raised shoulders at the sides and back."""
    front = 0.5 + 0.5 * math.cos(math.radians(turn))
    return -(27 + 24 * front**1.3)


def helmet(kit):
    count = kit.steps(60, 18)
    down = kit.pick(18, 10, 5)
    turns = [360 * j / count for j in range(count)]
    glass = []
    for i in range(down + 1):
        glass.append([dome_at(kit, turn, 89.6 + (dome_edge(turn) - 89.6) * i / down) for turn in turns])
    kit.add(kit.sheet(glass), bubble(), part="headwear-glass", bones="ribs", density=0.12, tint=0.5, shelter=0)

    options = {"part": "headwear", "bones": "ribs"}
    # The rim that holds the glass, and the bowl between it and the ring of the suit.
    edge = lambda up, lift: [dome_at(kit, turn, dome_edge(turn) + up, lift) for turn in turns]
    rim = [edge(4.5, -0.003), edge(4.5, 0.007), edge(3, 0.011), edge(-2.5, 0.011), edge(-4, 0.006), edge(-4, -0.006), edge(4.5, -0.006)]
    if kit.detail == "low":
        rim = [rim[0], rim[2], rim[4], rim[5], rim[0]]
    kit.add(kit.sheet(rim), ring_metal(), zone="trim", density=1.0, tint=0.6, **options)
    base = neck_place(kit)
    foot = lambda grow, rise: [p + Vector((0, 0, rise)) for p in oval(base, 0.122 + grow, 0.15 + grow, 0.122 + grow, 0.3, count)]
    top, low = edge(-2, 0.004), foot(0.006, 0.014)
    steps = kit.pick(6, 3, 2)
    bowl = []
    for i in range(steps + 1):
        t = i / steps
        # It is full at the front and back. At the sides it arches inwards, which leaves room for raised arms.
        full = [1 - 4.0 * math.sin(math.radians(turn)) ** 2 for turn in turns]
        bowl.append([a.lerp(b, t) + ((a - Vector((0, -0.04, a.z))).normalized() * 0.014 - Vector((0, 0, 0.012))) * share * math.sin(math.pi * t) for a, b, share in zip(top, low, full)])
    kit.add(kit.sheet(bowl), paint(NEUTRAL, 0.42), zone="primary", density=0.9, tint=0.55, **options)
    inner = [[p + (Vector((0, -0.04, p.z)) - p).normalized() * 0.008 + Vector((0, 0, 0.005)) for p in row] for row in bowl]
    kit.add(kit.sheet(inner), rubber_(SLATE), faces="in", density=0.4, tint=0.5, **options)

    # A hard shell over the back of the glass, with a lamp on each side.
    wide, tall = kit.pick(27, 15, 9), kit.pick(12, 7, 4)
    shell, under = [], []
    for i in range(tall):
        t = i / (tall - 1)
        line, below = [], []
        for j in range(wide):
            s = j / (wide - 1) * 2 - 1
            turn = 180 + s * 88
            upper = 30 + 24 * (1 - abs(s) ** 2.4)
            tilt = upper + (dome_edge(turn) + 4 - upper) * t
            line.append(dome_at(kit, turn, tilt, 0.011))
            below.append(dome_at(kit, turn, tilt, -0.003))
        shell.append(line)
        under.append(below)
    outwards = Vector((0, 1, 0.3))
    kit.add(kit.sheet(shell, closed=False), paint(NEUTRAL, 0.42), faces=outwards, zone="primary", density=0.9, tint=0.6, **options)
    kit.add(kit.sheet(under, closed=False), rubber_("#8b93a1"), faces=-outwards, density=0.35, tint=0.5, **options)
    border = [shell[i][0] for i in range(tall - 1, 0, -1)] + list(shell[0]) + [shell[i][-1] for i in range(1, tall)]
    middle_ = [b.lerp(u, 0.4) for b, u in zip(border, [under[i][0] for i in range(tall - 1, 0, -1)] + list(under[0]) + [under[i][-1] for i in range(1, tall)])]
    kit.add(bead(kit, middle_, 0.009), cloth(creases=0.2), zone="secondary", density=0.8, tint=0.6, **options)
    # A stripe down the middle of the back.
    band = [[dome_at(kit, 180 + aside, 52.5 + (dome_edge(180) + 5 - 52.5) * i / (tall - 1), lift) for aside, lift in ((-9.5, 0.008), (-9, 0.0145), (0, 0.015), (9, 0.0145), (9.5, 0.008))] for i in range(tall)]
    kit.add(kit.sheet(band, closed=False), paint(NEUTRAL, 0.42), faces=outwards, zone="secondary", density=0.8, tint=0.6, **options)
    turned = Matrix.Rotation(math.radians(90), 4, "X")
    for side in (-1, 1):
        spot = dome_at(kit, side * 96, 4, 0.012)
        out = (dome_at(kit, side * 96, 4, 0.05) - spot).normalized()
        kit.add(kit.rod(0.043, 0.026, 26), ring_metal(), zone="trim", matrix=facing(spot, out) @ turned, density=1.2, tint=0.6, **options)
        kit.add(kit.rod(0.027, 0.02, 20), paint(NEUTRAL, 0.4), zone="secondary", matrix=facing(spot + out * 0.009, out) @ turned, density=1.2, tint=0.6, **options)
        if kit.detail == "low":
            continue
        lamp = dome_at(kit, side * 101, 25, 0.02)
        ahead = Vector((side * 0.1, -1, 0)).normalized()
        kit.add(kit.rod(0.026, 0.062, 22, 0.006), rubber_(SLATE), matrix=facing(lamp, ahead) @ turned, density=1.1, tint=0.5, **options)
        kit.add(kit.ball((0.043, 0.014, 0.043), 14), paint("#fff0b8", 0.1, edges=0), matrix=facing(lamp + ahead * 0.031, ahead), density=1.3, tint=0.7, **options)
    comms_cap(kit)


def comms_cap(kit):
    """A close cap with an earphone on each side, as astronauts wear. It hides all of the hair."""
    centre, shift = measures()["centre"], moved(kit)
    count, down = kit.steps(48, 16), kit.pick(12, 7, 4)

    def outermost():
        tree, table = kit.first.tree("body"), {}
        for tilt in range(-60, 96, 6):
            table[tilt] = []
            for j in range(72):
                out = way(360 * j / 72, tilt)
                spot, _, _, _ = tree.ray_cast(centre + out * 0.5, -out, 0.5)
                table[tilt].append((spot - centre).length if spot is not None else 0.1)
        for _ in range(2):
            table = {tilt: [(ring[j - 1] + 2 * ring[j] + ring[(j + 1) % 72]) / 4 for j in range(72)] for tilt, ring in table.items()}
        return table

    table = kit.keep(("cap", "reach"), outermost)

    def at(turn, tilt, lift):
        tilt = max(-60.0, min(89.9, tilt))
        low = math.floor(tilt / 6) * 6
        share, place = (tilt - low) / 6, (turn % 360) / 5
        j, part = int(place) % 72, place - int(place)
        ring = lambda t: table[t][j] * (1 - part) + table[t][(j + 1) % 72] * part
        return centre + shift + way(turn, tilt) * (ring(low) * (1 - share) + ring(min(90, low + 6)) * share + lift)

    # Its flat faces cut corners at the lower levels, so it stands further out there.
    lift = kit.pick(0.009, 0.013, 0.021)
    turns, tilts = kit.pick(([0, 30, 48, 58], [30, 28, 16, -16]), ([0, 30, 42, 54], [25, 23, 11, -17]), ([0, 30, 38, 52], [25, 22, 9, -18]))

    def lowest(turn):
        # It comes below the skin that is taken away under hair, or there would be holes beside its edge.
        corner = lambda t: float(np.interp(abs((t + 180) % 360 - 180), [*turns, 72, 100, 140, 180], [*tilts, -40, -47, -44, -42]))
        return sum(corner(turn + step) for step in (-10, -5, 0, 5, 10)) / 5

    options = {"part": "headwear", "bones": "head"}
    rows = [[at(360 * j / count, 89.9 + (lowest(360 * j / count) - 89.9) * i / down, lift) for j in range(count)] for i in range(down + 1)]
    kit.add(kit.sheet([*rows, [p.lerp(centre + shift, 0.09) for p in rows[-1]]]), cloth("#f0e9da", creases=0.25), density=0.8, tint=0.6, **options)
    if kit.detail != "low":
        kit.add(loop(kit, rows[-1], 0.0055), cloth("#6b5a4c", creases=0.2), density=0.7, tint=0.5, **options)
    for side in (-1, 1):
        spot, out = at(side * 92, -14, lift - 0.005), Vector((side, 0.03, -0.1)).normalized()
        kit.add(kit.ball((0.078, 0.03, 0.092), 20), rubber_("#6b5a4c"), matrix=facing(spot, out), density=0.9, tint=0.5, **options)
    # A microphone in front of one cheek.
    if kit.detail != "low":
        start = at(84, -24, 0.012)
        path = [start, at(62, -34, 0.026), at(40, -40, 0.028), at(24, -40, 0.024)]
        kit.add(kit.tube(path, [0.0032, 0.0028], segments=8, along=14), rubber_(), density=0.6, tint=0.5, **options)
        kit.add(kit.ball((0.016, 0.016, 0.02), 12), rubber_(), at=path[-1], density=1.0, tint=0.5, **options)
