"""The Explorer: a shirt and trousers with many pockets, a spotted neckerchief, a satchel, a bedroll and a wide-brimmed hat."""

import math

import numpy as np
from head import hat_line
from kit import material, paint, plain
from mathutils import Matrix, Vector
from tailor import cloth, facing, flat, leather
from wardrobe import Skull, arm_rings, belt, boot, button, edging, front, held, jacket, leg_bones, leg_rings, nearest, roll, smooth, soft, strap, trousers, upright, waist

SETTINGS = {"extras": {"shows": ["head", "hands", "hair"], "covers": "hair"}}
TEXTURES = {"high": 2048, "medium": 1024, "low": 512}

canvas = lambda: cloth(weave=62.0, roughness=0.85, bump=0.0013, creases=0.6)
drill = lambda: cloth("#8a6d4c", weave=62.0, roughness=0.85, bump=0.0013, creases=0.6)
hide = lambda: leather("#7a4b2c", 0.5)
brass = lambda: paint("#e3d9c4", 0.32, 0.5, 0.5)


@material
def spotted(n):
    """Cotton with small pale spots."""
    at = n.attribute("local", vector=True)
    cells = n.add("ShaderNodeTexVoronoi", output="Distance", feature="F1", inputs={"Vector": at, "Scale": 46.0, "Randomness": 0.15})
    shade = n.mix(n.smooth(cells, 0.3, 0.24), "#dcdcdc", "#ffffff")
    shade = n.mix(n.smooth(cells, 0.3, 0.24, 0.0, 0.0), shade, "#ffffff")
    return n.finish(shade, 0.84, height=n.noise(at, 80.0, 2.0), bump=0.0008, creases=0.6)


def build(kit):
    trousers(kit, drill(), kit.pick(1700, 560, 180), lift=0.011, low=kit.pick(0.19, 0.19, 0.22))
    for side in "lr":
        shoe(kit, side)
        sleeve(kit, side)
        sleeve_pocket(kit, side)
        thigh_pocket(kit, side)
    jacket(kit, canvas(), kit.pick(3600, 1250, 330), lift=0.014)
    shirt_front(kit)
    neckerchief(kit)
    waistband(kit)
    satchel(kit)
    bedroll(kit)
    hat(kit)


def shoe(kit, side):
    """A walking boot with a thick sole, laces and a woollen sock rolled over its top."""
    shaft = kit.pick(((0.0, 0.004), (0.09, 0.016), (0.3, 0.017), (0.34, 0.013)), ((0.0, 0.004), (0.09, 0.016), (0.33, 0.016)), ((0.02, 0.012), (0.33, 0.016)))
    boot(kit, side, hide(), kit.pick(1000, 340, 110), shaft, lift=0.015, sole=plain("#3d3832", 0.75, 50.0))
    sock = kit.pick(((0.33, 0.01), (0.3, 0.02), (0.32, 0.026), (0.42, 0.026), (0.46, 0.021), (0.46, 0.004)), ((0.32, 0.012), (0.32, 0.025), (0.43, 0.025), (0.46, 0.006)), ((0.31, 0.024), (0.45, 0.024), (0.47, 0.012)))
    count = kit.steps(30, 9)
    kit.add(kit.sheet(leg_rings(kit, side, sock, count)), cloth("#e9dfc8", 34.0, 0.9, 0.0035, 0.6), bones=leg_bones(kit, side, sock, count), density=0.9, tint=0.6)
    if kit.detail == "low":
        return
    # Laces that cross on the front of the shaft.
    rings = leg_rings(kit, side, [(0.12 + 0.06 * k, 0.02) for k in range(4)], 24)
    front_ = lambda k, j: rings[k][j % 24]
    for k in range(3):
        for way_ in (-1, 1):
            a, b = front_(k, -2 * way_), front_(k + 1, 2 * way_)
            out = Vector((0, -1, 0.2)).normalized()
            strap(kit, [a, (a + b) / 2 + out * 0.004, b], [out] * 3, 0.0036, 0.003, cloth("#e8c98a", 60.0), f"shin-{side}", density=0.8)


def sleeve(kit, side):
    """The sleeve is rolled up to the middle of the forearm, and held by a tab."""
    places = kit.pick(((1.48, 0.002), (1.47, 0.02), (1.5, 0.026), (1.6, 0.027), (1.64, 0.022), (1.63, 0.03), (1.76, 0.03), (1.79, 0.025), (1.77, 0.006), (1.77, -0.012)), ((1.48, 0.002), (1.49, 0.025), (1.62, 0.025), (1.64, 0.03), (1.78, 0.028), (1.77, 0.006), (1.77, -0.012)), ((1.48, 0.014), (1.5, 0.027), (1.78, 0.026), (1.77, -0.004)))
    rows, table = arm_rings(kit, side, places, kit.steps(26, 9))
    kit.add(kit.sheet(rows), canvas(), zone="primary", bones=table, density=1.0, tint=0.7, shelter=0.6)
    if kit.detail == "low":
        return
    # Below the roll the arm wears a leather bracelet with a compass in it.
    if side == "l":
        band = ((1.86, -0.002), (1.86, 0.013), (1.95, 0.013), (1.95, 0.002), (1.95, -0.012))
        rows, table = arm_rings(kit, side, band, kit.steps(26, 9))
        kit.add(kit.sheet(rows), hide(), bones=table, density=0.9, tint=0.4)
        ring = rows[1]
        centre = sum(ring, Vector()) / len(ring)
        j = kit.keep("compass", lambda: max(range(len(ring)), key=lambda k: (ring[k] - centre).normalized().dot(Vector((0.55, -0.2, 0.8)))))
        out = (ring[j] - centre).normalized()
        spot = (rows[1][j] + rows[2][j]) / 2 + out * 0.001
        case = kit.lathe([(0.0, 0.004), (0.0125, 0.004), (0.013, 0.007), (0.016, 0.006), (0.0165, -0.002)], kit.pick(22, 24, 20), sharp=50)
        kit.add(case, brass(), zone="trim", bones=held(kit, case, f"twist-{side}"), matrix=upright(spot, out), density=1.6, tint=0.6)
        face = kit.lathe([(0.0, 0.0052), (0.0122, 0.0048)], kit.pick(22, 24, 20))
        kit.add(face, paint("#f4eedf", 0.2, edges=0), bones=held(kit, face, f"twist-{side}"), matrix=upright(spot, out), density=2.0, tint=0.6, faces=out)
        needle = kit.plate([(-0.0016, 0), (0, -0.0095), (0.0016, 0), (0, 0.0095)], 0.0016, 0.0004, 1)
        kit.add(needle, paint("#c2402f", 0.3, edges=0), bones=held(kit, needle, f"twist-{side}"), matrix=facing(spot + out * 0.0062, out) @ Matrix.Rotation(0.6, 4, "Y"), density=2.0, tint=0.6)


def pocket(kit, at, wide, tall, surface, zone, bones, deep=0.012, up=Vector((0, 0, 1))):
    """A pocket with a buttoned flap. at(x, z) returns a spot on the cloth and the way that it faces, from the pocket's middle."""
    spot, out = at(0, 0)
    place = facing(spot, out, up)
    kit.add(bag := kit.box((wide, deep, tall), deep * 0.4, 2), surface, zone=zone, bones=held(kit, bag, bones), matrix=place @ Matrix.Translation((0, -deep * 0.25, 0)), density=1.0, tint=0.5)
    w, h = wide / 2 + 0.003, tall * 0.42
    flap = kit.plate([(-w, h * 0.35), (w, h * 0.35), (w, -h * 0.3), (0, -h * 0.75), (-w, -h * 0.3)], 0.006, 0.0025, 2)
    kit.add(flap, surface, zone=zone, bones=held(kit, flap, bones), matrix=place @ Matrix.Translation((0, -deep * 0.78, tall * 0.34)), density=1.1, tint=0.8)
    if kit.detail != "low":
        button(kit, place @ Vector((0, -deep * 0.78 - 0.003, tall * 0.34 - h * 0.35)), out, bones, brass(), 0.0075)


def thigh_pocket(kit, side):
    way_ = 1 if side == "l" else -1
    hip, knee = kit.bone(f"thigh-{side}"), kit.bone(f"shin-{side}")
    spot = hip.lerp(knee, 0.52)
    out = Vector((way_ * 0.93, -0.36, 0)).normalized()
    reach = kit.girth(hip, knee, 0.52, 68 * way_ * (1 if side == "l" else 1), otherwise=0.07, most=0.14)
    hit = kit.tree("helper-tights").ray_cast(spot, out, 0.2)
    on = hit[0] + out * 0.012 if hit[0] is not None else spot + out * (reach + 0.012)
    pocket(kit, lambda x, z: (on, out), 0.076, 0.09, drill(), None, f"thigh-{side}", 0.018)


def sleeve_pocket(kit, side):
    """A small pocket on the outside of each upper arm."""
    shoulder, elbow = kit.bone(f"arm-{side}"), kit.bone(f"forearm-{side}")
    along = (elbow - shoulder).normalized()
    out = Vector((1 if side == "l" else -1, 0, 0))
    out = (out - along * out.dot(along)).normalized()
    hit = kit.tree("body").ray_cast(shoulder.lerp(elbow, 0.56), out, 0.12)[0]
    spot = (hit if hit is not None else shoulder.lerp(elbow, 0.56) + out * 0.045) + out * 0.0135
    pocket(kit, lambda x, z: (spot, out), 0.05, 0.056, canvas(), "primary", f"arm-{side}", 0.012, -along)


def shirt_front(kit):
    """The buttoned edge, two chest pockets, a wide one below them on the side without the satchel's strap, and a tab on each shoulder."""
    spot, out = front(kit, -0.066, waist(kit) + 0.078, 0.0155)
    out = Vector((out.x * 0.8, out.y, 0.0)).normalized()
    pocket(kit, lambda x, z: (spot, out), 0.076, 0.066, canvas(), "primary", nearest(kit, spot, 0.05), 0.013)
    low, high = waist(kit) + 0.03, kit.joints["ribs"][2] + 0.05
    steps = kit.pick(10, 6, 3)
    line = [front(kit, 0, low + (high - low) * k / steps, 0.0165) for k in range(steps + 1)]
    strap(kit, [p for p, _ in line], [o for _, o in line], 0.0135, 0.0035, canvas(), lambda points: soft(kit, points), zone="primary", tint=0.75, density=1.0)
    for share in kit.pick((0.1, 0.35, 0.6, 0.85), (0.1, 0.35, 0.6, 0.85), ()):
        spot, out = front(kit, 0, low + (high - low) * share, 0.02)
        button(kit, spot, out, nearest(kit, spot), brass(), 0.008)
    for way_ in (-1, 1):
        spot, out = front(kit, way_ * 0.072, 0.925, 0.015)
        out = Vector((out.x * 0.8, out.y, 0.1)).normalized()
        pocket(kit, lambda x, z: (spot, out), 0.066, 0.062, canvas(), "primary", nearest(kit, spot, 0.05))
        if kit.detail == "low":
            continue
        # The tabs lie along the top of the shoulders.
        neck, arm = kit.bone("neck"), kit.bone("arm-l" if way_ > 0 else "arm-r")
        spots, outs = [], []
        for t in (0.5, 0.68, 0.86, 1.02):
            x = neck.x + (arm.x - neck.x) * t
            hit, normal, _, _ = kit.tree("helper-tights").ray_cast(Vector((x, arm.y + 0.004, 1.3)), Vector((0, 0, -1)))
            spots.append(hit + normal * 0.0155)
            outs.append(normal)
        strap(kit, spots, outs, 0.0145, 0.004, canvas(), lambda points: soft(kit, points, 0.02), zone="primary", tint=0.8, density=1.0)
        button(kit, spots[1] + outs[1] * 0.003, outs[1], nearest(kit, spots[1]), brass(), 0.007)


def neckerchief(kit):
    """A triangle of spotted cotton: a roll around the neck, and a point that lies on the chest."""
    fold = lambda turn, out: 0.002 * math.cos(math.radians(turn) * 8 + out * 150)
    rings = ((-0.004, -0.006), (0.006, 0.014), (0.018, 0.02), (0.031, 0.012), (0.036, -0.006), (0.024, -0.018))
    rows = roll(kit, spotted(), kit.pick(rings, rings, (rings[0], rings[2], rings[4], rings[5])), zone="secondary", wave=fold)
    down, across = kit.pick(8, 5, 3), kit.pick(13, 7, 5)
    top = rows[-2][0].z + 0.004
    cloth_ = []
    for i in range(down + 1):
        t = i / down
        wide = 0.098 * (1 - t) ** 0.8 + 0.004
        cloth_.append([front(kit, s * wide, top - 0.125 * t - 0.01 * (1 - s * s) * (1 - t), 0.026 + 0.004 * math.cos(s * 5) * (1 - t))[0] for s in [j / (across - 1) * 2 - 1 for j in range(across)]])
    # Its edges turn under, onto the shirt.
    edge = lambda p: p + Vector((0, 0.009, 0))
    whole = [[edge(row[0]), *row, edge(row[-1])] for row in cloth_]
    whole.append([edge(p) for p in whole[-1]])
    kit.add(kit.sheet(whole, closed=False), spotted(), zone="secondary", faces=Vector((0, -1, 0)), bones=soft(kit, flat(whole), 0.04), density=1.2, tint=0.6, shelter=0.7)
    spot = rows[-3][0] + Vector((0, -0.006, -0.01))
    ring = kit.ring(0.0125, 0.006, 20, 10)
    kit.add(ring, hide(), bones=held(kit, ring, nearest(kit, spot)), at=spot, scale=(1.15, 1.15, 1.7), density=1.2, tint=0.5, shelter=0.3)


def waistband(kit):
    place = belt(kit, hide(), tall=0.05, lift=0.024)
    hold = kit.row({"hips": 0.5, "spine": 0.5})
    spot, out = place(0, 0.004)
    w, h = 0.03, 0.026
    outline = [spot + Vector((x * w, 0, z * h)) for x, z in ((-1, -0.9), (0, -1), (1, -0.9), (1, 0), (1, 0.9), (0, 1), (-1, 0.9), (-1, 0))]
    edging(kit, outline, 0.005, brass(), hold, closed=True, density=1.6)
    if kit.detail != "low":
        edging(kit, [spot, spot + Vector((w * 0.5, -0.004, 0)), spot + Vector((w, -0.004, 0))], 0.003, brass(), hold)
        for turn in (-38, 38, 128, -128):
            spot, out = place(turn, -0.004)
            loop_ = kit.box((0.012, 0.012, 0.062), 0.003, 1)
            kit.add(loop_, drill(), bones=held(kit, loop_, nearest(kit, spot)), matrix=facing(spot, out), density=0.8, tint=0.5)
    # A water bottle at the right hip.
    spot, out = place(-82, 0.02, -0.055)
    flask = kit.lathe([(0.0, 0.056), (0.012, 0.056), (0.0125, 0.044), (0.015, 0.04), (0.03, 0.03), (0.034, 0.018), (0.034, -0.04), (0.028, -0.052), (0.0, -0.054)] if kit.detail != "low" else [(0.0, 0.056), (0.014, 0.045), (0.034, 0.022), (0.034, -0.045), (0.0, -0.054)], 26, sharp=60)
    kit.add(flask, paint(kit.tint(), 0.4), zone="trim", at=spot, bones=held(kit, flask, "hips"), density=1.1, tint=0.5)
    if kit.detail != "low":
        sleeve_ = kit.lathe([(0.0345, 0.016), (0.0365, 0.014), (0.0365, -0.036), (0.0345, -0.038)], 26, sharp=60)
        kit.add(sleeve_, hide(), at=spot, bones=held(kit, sleeve_, "hips"), density=0.9, tint=0.6)


def satchel(kit):
    """A leather bag at the left hip, on a strap from the other shoulder."""
    high = waist(kit)
    steps = kit.pick(20, 13, 10)
    neck, arm = kit.bone("neck"), kit.bone("arm-r")
    crest = Vector((neck.x + (arm.x - neck.x) * 0.56, arm.y + 0.012, 0))
    hit, normal, _, _ = kit.tree("helper-tights").ray_cast(Vector((crest.x, crest.y, 1.3)), Vector((0, 0, -1)))
    top = hit + normal * 0.02
    side = Vector((1, 0.12, 0)).normalized()
    reach = kit.tree("trunk").ray_cast(Vector((0, 0.03, high - 0.02)), side, 0.4)
    hip = (reach[0] if reach[0] is not None else Vector((0.13, 0.03, high))) + side * 0.036
    for back in (False, True):
        spots, outs = [top], [normal]
        for k in range(1, steps + 1):
            t = k / steps
            x = top.x + (hip.x * 0.93 - top.x) * t**1.05
            z = top.z + (high - 0.0 - top.z) * t
            spot, out = front(kit, x, min(z, 1.0 + 0.06 * (1 - t)) if k > 1 else top.z - 0.03, kit.pick(0.0215, 0.0225, 0.0245), back)
            if abs(spot.x - x) > 0.012 or t > 0.93:
                spot = Vector((x, spot.y, z))
            spots.append(spot)
            outs.append(out)
        end = hip + Vector((0, 0.03 if back else -0.03, 0.0))
        spots[-1], outs[-1] = end, side
        # One pass evens out the bends where it leaves the shoulder.
        spots = [spots[0]] + [(a + b * 2 + c) / 4 for a, b, c in zip(spots, spots[1:], spots[2:])] + [spots[-1]]
        strap(kit, spots, outs, 0.0125, 0.0065, hide(), lambda points: soft(kit, points, 0.04), tint=0.35, density=0.9, faces=Vector((0, 1 if back else -1, 0)))
    place = Matrix.Translation(hip + Vector((0, 0, -0.07)) + side * 0.008) @ facing(Vector(), side)
    part = lambda data, surface, zone=None, at=(0, 0, 0), density=1.1, tint=0.5: kit.add(data, surface, zone=zone, bones=held(kit, data, "hips"), matrix=place @ Matrix.Translation(at), density=density, tint=tint)
    part(kit.box((0.135, 0.046, 0.112), 0.014, 3), hide())
    part(kit.plate([(-0.071, 0.06), (0.071, 0.06), (0.071, -0.002), (0.055, -0.022), (0, -0.032), (-0.055, -0.022), (-0.071, -0.002)], 0.009, 0.004, 2), leather("#8a5a36", 0.5), at=(0, -0.025, 0), tint=0.7)
    if kit.detail != "low":
        part(kit.box((0.018, 0.006, 0.075), 0.002, 1), hide(), at=(0, -0.031, -0.002), tint=0.3)
        part(kit.box((0.026, 0.008, 0.022), 0.003, 1), brass(), "trim", at=(0, -0.033, -0.022), density=1.5, tint=0.6)
        # The corner of a map sticks out.
        part(kit.box((0.05, 0.004, 0.05), 0.001, 1), plain("#efe0b8", 0.8, 40.0), at=(-0.026, 0.003, 0.058), tint=0.6)


def bedroll(kit):
    """A rolled blanket across the back, held by two leather straps."""
    z = 0.93
    y = max(front(kit, x, h, 0.0, True)[0].y for x in (-0.06, 0, 0.06) for h in (0.89, 0.93, 0.97))
    spot = Vector((0, y + 0.062, z))
    hold = "chest"
    along = Matrix.Translation(spot) @ Matrix.Rotation(math.radians(90), 4, "Y")
    r, half = 0.046, 0.15
    ends = [(0.0, half - 0.012), (0.012, half - 0.004), (0.02, half - 0.01), (0.03, half - 0.002), (r - 0.006, half - 0.004), (r, half - 0.014)] if kit.detail == "high" else [(0.0, half - 0.006), (r - 0.008, half - 0.002), (r, half - 0.014)]
    blanket = kit.lathe([*ends, *[(a, -b) for a, b in reversed(ends)]], 30, sharp=70)
    kit.add(blanket, cloth(weave=40.0, bump=0.002), zone="secondary", matrix=along, bones=held(kit, blanket, hold), density=0.9, tint=0.5)
    for x in (-0.078, 0.078):
        band = kit.lathe([(r - 0.002, 0.011), (r + 0.005, 0.009), (r + 0.005, -0.009), (r - 0.002, -0.011)], 30, sharp=50)
        kit.add(band, hide(), matrix=along @ Matrix.Translation((0, 0, x)), bones=held(kit, band, hold), density=0.8, tint=0.4)
        if kit.detail != "low":
            tie = kit.box((0.02, 0.03, 0.05), 0.005, 1)
            kit.add(tie, hide(), at=spot + Vector((x, -0.047, 0)), bones=held(kit, tie, hold), density=0.6, tint=0.4)
        # Straps over each shoulder would meet the satchel's, so they stop at the tabs.


def hat(kit):
    """A felt hat with a wide brim that dips at the front and back, a pinched crown and a band with a feather."""
    skull, count = Skull(kit), kit.pick(64, 38, 18)
    turns = [360 * j / count for j in range(count)]
    head = {"part": "headwear", "bones": "head", "zone": "primary"}
    felt = lambda: cloth(weave=95.0, roughness=0.9, bump=0.0009, creases=0.45)
    base = [skull.at(turn, hat_line(turn) + 3, 0.012) for turn in turns]
    centre = sum(base, Vector()) / count
    out = [Vector((p.x - centre.x, p.y - centre.y, 0)).normalized() for p in base]

    def brim(j, share, under=0.0):
        a = math.radians(turns[j])
        # It turns up at the sides and down at the front and back.
        sides = 0.5 - 0.5 * math.cos(2 * a)
        long = 0.098 + 0.014 * (1 - sides)
        rise = (0.046 * sides - 0.018 * (1 - sides)) * share**1.7
        return base[j] + out[j] * long * share + Vector((0, 0, rise - under))

    steps = kit.pick(6, 4, 2)
    lower = [[skull.at(turn, hat_line(turn) + 14, 0.004) for turn in turns]] + [[brim(j, i / steps, 0.007) for j in range(count)] for i in range(steps + 1)]
    upper = [[brim(j, i / steps) for j in range(count)] for i in range(steps + 1)]
    kit.add(kit.sheet(lower), felt(), faces=Vector((0, 0, -1)), tint=0.35, density=0.8, **head)
    kit.add(kit.sheet(upper), felt(), faces=Vector((0, 0, 1)), tint=0.55, density=0.9, **head)
    edging(kit, [(a + b) / 2 for a, b in zip(lower[-1], upper[-1])], kit.pick(0.0055, 0.006, 0.007), felt(), "head", zone="primary", part="headwear", closed=True, density=0.8, tint=0.3)

    # The crown, with a dent along its top and a pinch on each side of the front.
    up, rows = kit.pick(9, 6, 4), []
    for i in range(up + 1):
        t = i / up
        row = []
        for j, turn in enumerate(turns):
            low = hat_line(turn) + 3
            tilt = low + (88 - low) * t**1.15
            p = skull.at(turn, tilt, 0.012 + 0.03 * smooth(t, 0.0, 0.7))
            x, ahead = p.x - skull.centre.x, skull.centre.y - p.y
            high = smooth(t, 0.55, 0.95)
            p.z += high * (0.012 - 0.03 * math.exp(-((x / 0.035) ** 2)))
            pinch = math.exp(-(((abs(x) - 0.075) / 0.03) ** 2)) * smooth(ahead, 0.03, 0.1) * smooth(t, 0.35, 0.7)
            p += Vector((-math.copysign(0.02, x), 0, -0.006)) * pinch
            row.append(p)
        rows.append(row)
    top = sum(rows[-1], Vector()) / count
    kit.add(kit.fan(rows, top), felt(), tint=0.55, density=0.9, **head)
    band = [[rows[0][j].lerp(rows[2 if kit.detail == "high" else 1][j], t) + out[j] * lift + Vector((0, 0, 0.004)) for j in range(count)] for t, lift in ((0.0, 0.002), (0.04, 0.0065), (0.86, 0.0065), (0.9, 0.0))]
    kit.add(kit.sheet(band), hide(), part="headwear", bones="head", tint=0.4, density=1.0)
    # A feather tucked into the band on the left.
    j = round(count * 100 / 360) % count
    root = band[1][j] + out[j] * 0.004
    path = [root + Vector((0, -0.02, -0.004)), root + Vector((0.006, 0.02, 0.03)), root + Vector((0.01, 0.07, 0.075)), root + Vector((0.004, 0.115, 0.135))]
    rows, many = [], kit.pick(14, 9, 5)
    line = kit.curve(path, many)
    for i, p in enumerate(line):
        t = i / many
        ahead = (line[min(many, i + 1)] - line[max(0, i - 1)]).normalized()
        across = ahead.cross(Vector((1, 0, 0))).normalized()
        wide = 0.021 * math.sin(math.pi * min(1, max(0.02, t * 1.02 - 0.12))) ** 0.6 * (1 if i % 2 else 0.86) if t > 0.12 else 0.0025
        rows.append([p + across * wide, p + Vector((0.0035, 0, 0)), p - across * wide * 0.9, p - Vector((0.0035, 0, 0))])
    kit.add(kit.sheet(rows), cloth(weave=40.0, bump=0.0025), part="headwear", zone="secondary", bones="head", density=1.1, tint=0.6)
