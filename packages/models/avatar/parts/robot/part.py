"""The Robot: a tin toy. A riveted case with dials and lamps, ribbed tubes at the joints, a wind-up key on the back, and a square
helmet that is open at the front, so that the face still shows every expression.
"""

import math

import numpy as np
from head import measures, moved
from kit import material, paint, plain
from mathutils import Matrix, Vector
from tailor import convex, facing, flat, level, limb, middle, steel
from wardrobe import arm_rings, belt, boot, button, edging, front, glove, held, jacket, leg_bones, leg_rings, nearest, pad, smooth, soft, strap, trousers, upright, waist

SETTINGS = {"extras": {"shows": ["head", "hair"], "covers": "all"}}
TEXTURES = {"high": 2048, "medium": 1024, "low": 512}

tin = lambda: steel(roughness=0.38, metallic=0.55)
bright = lambda: steel("#e6e6e6", 0.28, 0.6)
hose = lambda: plain("#4a5160", 0.66, 60.0, 0.0008)


def build(kit):
    under(kit)
    chest(kit)
    pelvis(kit)
    for side in "lr":
        arm(kit, side)
        leg(kit, side)
    controls(kit)
    key(kit)
    helmet(kit)


def under(kit):
    """Dark ribbed rubber beneath the case, which is all that bends."""
    jacket(kit, hose(), kit.pick(900, 360, 120), sleeves=False, lift=0.006, zone=None, density=0.4)
    trousers(kit, hose(), kit.pick(600, 240, 96), lift=kit.pick(0.006, 0.006, -0.002), low=0.46, density=0.4)


def boxed(kit, z, count, least, grow, power=4.0):
    """A ring around the body with the outline of a box with round corners: at least `least` (half its width and depth), and wide enough for this body."""
    y = middle(kit, z)
    reach = convex([kit.girth((0, y, z), (0, y, z + 0.1), 0, 360 * j / count, ("trunk",), 0.0) for j in range(count)])
    wide = max([least[0]] + [abs(math.sin(2 * math.pi * j / count)) * r + grow for j, r in enumerate(reach)])
    deep = max([least[1]] + [abs(math.cos(2 * math.pi * j / count)) * r + grow for j, r in enumerate(reach)])
    ring = []
    for j in range(count):
        a = 2 * math.pi * j / count
        s, c = math.sin(a), math.cos(a)
        r = (abs(s / wide) ** power + abs(c / deep) ** power) ** (-1 / power)
        ring.append(max(r, reach[j] + grow * 0.6))
    return ring, y


def case(kit, heights, least, grow, bones, inset, zone="primary"):
    """A rigid shell with rounded edges at its top and bottom. Every ring is the largest that any height needs."""
    count = kit.pick(48, 32, 20)
    rings = [boxed(kit, z, count, least, grow) for z in heights]
    y = sum(at for _, at in rings) / len(rings)
    # The box is square to the ground, so its middle is the same all the way up.
    outline = [max(ring[j] + abs(at - y) * abs(math.cos(2 * math.pi * j / count)) for ring, at in rings) for j in range(count)]
    low, high = heights[0], heights[-1]
    r = 0.016
    profile = [(low + 0.004, -inset), (low, -0.012), (low + 0.002, -0.004), (low + r * 0.5, 0.0), (high - r, 0.0), (high - r * 0.35, -0.004), (high, -0.012), (high, -inset)]
    if kit.detail == "low":
        profile = [profile[i] for i in (0, 2, 4, 7)]
    if kit.detail == "medium":
        profile = [profile[i] for i in (0, 1, 3, 4, 6, 7)]
    rows = [level([r_ + more for r_ in outline], y, z) for z, more in profile]
    data = kit.sheet(rows)
    kit.add(data, tin(), zone=zone, bones=held(kit, data, bones), density=1.1, tint=0.5, shelter=0.25)

    def at(turn, z, lift=0.0):
        spot = (turn % 360) / 360 * count
        j, part = int(spot) % count, spot - int(spot)
        a, b = (level(outline, y, z)[k % count] for k in (j, j + 1))
        out = Vector((b.y - a.y, -(b.x - a.x), 0)).normalized()
        out = out if out.dot(a - Vector((0, y, z))) > 0 else -out
        return a.lerp(b, part) + out * lift, out

    return at


def rivets(kit, at, z, turns, bones, zone="trim"):
    if kit.detail == "low":
        return
    for turn in turns:
        spot, out = at(turn, z, 0.0004)
        button(kit, spot, out, bones, bright(), 0.0058, zone)


def chest(kit):
    high = kit.bone("arm-l").z + 0.004
    at = case(kit, [waist(kit) + 0.05, waist(kit) + 0.13, high - 0.07, high], (0.148, 0.112), 0.02, "chest", 0.075)
    kit.case = at
    rivets(kit, at, high - 0.026, [t + k * 180 for k in (0, 1) for t in (-42, -30, 30, 42)], "chest")
    rivets(kit, at, waist(kit) + 0.068, [t + k * 180 for k in (0, 1) for t in (-42, -30, 30, 42)], "chest")
    # A ribbed neck, and a ring where it leaves the case.
    neck = kit.bone("neck")
    count, rows, lifts = kit.steps(40, 12), [], []
    folds = kit.pick(5, 4, 1)
    low, top = high - 0.004, neck.z + 0.028
    for i in range(folds * 2 + 1):
        t = i / (folds * 2)
        rows.append((low + (top - low) * t, 0.0045 if i % 2 else -0.0015))
    sheet = []
    for z, lift in rows:
        t = (z - low) / (top - low)
        centre = Vector((0, neck.y - 0.004 - 0.012 * t, z))
        sheet.append([centre + Vector((math.sin(a) * (0.088 - 0.012 * t + lift), -math.cos(a) * (0.09 - 0.008 * t + lift), -math.cos(a) * -0.0)) for a in [2 * math.pi * j / count for j in range(count)]])
    table = np.array([kit.row({"ribs": 1 - smooth(i / (len(sheet) - 1), 0.1, 0.9) * 0.8, "neck": smooth(i / (len(sheet) - 1), 0.1, 0.9) * 0.8}) for i in range(len(sheet)) for _ in range(count)])
    kit.add(kit.sheet(sheet), hose(), bones=table, density=0.7, tint=0.5, shelter=0.5)
    ring = kit.ring(0.094, 0.0085, 40, 10)
    kit.add(ring, bright(), zone="trim", at=(0, neck.y - 0.006, high + 0.002), bones=held(kit, ring, "ribs"), density=1.0, tint=0.6)
    # The waist is one ribbed tube from the case to the hips.
    count, folds = kit.steps(44, 14), kit.pick(4, 3, 1)
    sheet = []
    for i in range(folds * 2 + 1):
        z = waist(kit) + 0.066 - 0.086 * i / (folds * 2)
        ring_, y = boxed(kit, z, count, (0.1, 0.08), 0.011, 2.4)
        sheet.append(level([r + (0.004 if i % 2 else -0.002) for r in ring_], y, z))
    kit.add(kit.sheet(sheet), hose(), bones=soft(kit, flat(sheet), 0.05), density=0.8, tint=0.5, shelter=0.5)


def pelvis(kit):
    at = case(kit, [0.585, 0.63, waist(kit) - 0.012], (0.142, 0.112), 0.017, "hips", 0.09)
    rivets(kit, at, 0.655, [t + k * 180 for k in (0, 1) for t in (-46, -16, 16, 46)], "hips")
    band = [[at(360 * j / 48, z, lift)[0] for j in range(48)] for z, lift in ((waist(kit) - 0.026, -0.001), (waist(kit) - 0.027, 0.005), (waist(kit) - 0.043, 0.005), (waist(kit) - 0.044, -0.001))]
    if kit.detail != "low":
        kit.add(kit.sheet(band), tin(), zone="secondary", bones="hips", density=0.8, tint=0.5)


def ribbed(first, last, folds, lift, deep=0.0035):
    count = folds * 2
    return [(first + (last - first) * i / count, lift + (deep if i % 2 else -deep)) for i in range(count + 1)]


def cylinder(first, last, lift, edge=0.012):
    """A rigid sleeve with rolled ends."""
    way_ = 1 if last > first else -1
    return [(first, lift - 0.014), (first, lift + 0.003), (first + edge * way_, lift + 0.0045), (first + 2 * edge * way_, lift), (last - 2 * edge * way_, lift), (last - edge * way_, lift + 0.0045), (last, lift + 0.003), (last, lift - 0.014)]


def rigid(kit, rings, places, zone, bones, count, surface=None):
    """A sleeve that never bends. It is made round, because an arm's own shape would show through tin."""
    if kit.detail != "high":
        places = [places[i] for i in kit.pick((), (0, 1, 3, 4, 6, 7), (1, 6))]
    rows = rings(places, count)
    round_ = []
    size = sum(sum((p - sum(row, Vector()) / count).length for p in row) / count - lift for row, (_, lift) in zip(rows, places)) / len(rows)
    for row, (_, lift) in zip(rows, places):
        centre = sum(row, Vector()) / count
        round_.append([centre + (p - centre).normalized() * (size + lift) for p in row])
    data = kit.sheet(round_)
    kit.add(data, surface or tin(), zone=zone, bones=held(kit, data, bones), density=0.95, tint=0.5, shelter=0.3)
    return round_


def arm(kit, side):
    count = kit.steps(28, 10)
    rings = lambda places, count: arm_rings(kit, side, places, count)[0]
    # A round cap on the shoulder.
    shoulder, elbow = kit.bone(f"arm-{side}"), kit.bone(f"forearm-{side}")
    way_ = (elbow - shoulder).normalized()
    cap = kit.ball((0.135, 0.135, 0.135), 30)
    kit.add(cap, tin(), zone="secondary", bones=held(kit, cap, f"arm-{side}"), at=shoulder + way_ * 0.022, density=0.9, tint=0.5, shelter=0.2)
    if kit.detail != "low":
        out = (Vector((1 if side == "l" else -1, 0, 0)) + way_ * 0.2 + Vector((0, 0, 0.35))).normalized()
        button(kit, shoulder + way_ * 0.022 + out * 0.0665, out, f"arm-{side}", bright(), 0.012)
    rigid(kit, rings, cylinder(0.24, 0.76, 0.017), "primary", f"arm-{side}", count)
    rows, table = arm_rings(kit, side, ribbed(0.7, 1.36, kit.pick(5, 4, 1), 0.0125), count)
    kit.add(kit.sheet(rows), hose(), bones=table, density=0.7, tint=0.5)
    hold = kit.row({f"forearm-{side}": 0.4, f"twist-{side}": 0.6})
    rigid(kit, rings, cylinder(1.3, 1.86, 0.021), "primary", hold, count)
    rigid(kit, rings, cylinder(1.66, 1.76, 0.0245, 0.02), "secondary", hold, count)
    glove(kit, side, plain("#5a6272", 0.55, 60.0, 0.0008), kit.pick(2300, 560, 170), lift=0.007)
    rigid(kit, rings, cylinder(1.86, 1.95, 0.015, 0.02), "trim", kit.row({f"twist-{side}": 0.6, f"hand-{side}": 0.4}), count, bright())


def leg(kit, side):
    count = kit.steps(32, 10)
    hip, knee = kit.bone(f"thigh-{side}"), kit.bone(f"shin-{side}")
    rings = lambda places, count: leg_rings(kit, side, places, count)

    def thigh(places, count):
        rows = [limb(kit, hip, knee, share, count, pad(kit, lift), leg=True) for share, lift in places]
        out = 1 if side == "l" else -1
        # The insides of the thighs stay apart.
        return [[Vector((max(p.x * out, 0.007) * out, p.y, p.z)) for p in row] for row in rows]

    rows = thigh([(0.39, -0.008), (0.39, 0.008), (0.42, 0.011), (0.72, 0.011), (0.75, 0.008), (0.75, -0.008)] if kit.detail != "low" else [(0.39, 0.014), (0.75, 0.014)], count)
    data = kit.sheet(rows)
    kit.add(data, tin(), zone="primary", bones=held(kit, data, f"thigh-{side}"), density=0.9, tint=0.5, shelter=0.3)
    rows, table = [], []
    for share, lift in ribbed(0.68, 1.2, kit.pick(5, 4, 1), 0.012):
        # Past 1 it is on the lower leg, whose rings count from the ankle.
        rows += rings([(2 - share, lift)], count) if share > 1 else thigh([(share, lift)], count)
        bend = smooth(share, 0.86, 1.12)
        table += [kit.row({f"thigh-{side}": 1 - bend, f"shin-{side}": bend})] * count
    kit.add(kit.sheet(rows), hose(), bones=np.array(table), density=0.7, tint=0.5)
    if kit.detail != "low":
        # A round guard on the knee.
        spot = knee + Vector((0, -0.066, 0.002))
        hit = kit.tree("helper-tights").ray_cast(knee, Vector((0, -1, 0)), 0.2)[0]
        spot = (hit if hit is not None else spot) + Vector((0, -0.012, 0))
        guard = kit.lathe([(0.0, 0.016), (0.018, 0.0135), (0.032, 0.005), (0.035, -0.006)], 26, sharp=60)
        kit.add(guard, tin(), zone="secondary", bones=held(kit, guard, kit.row({f"thigh-{side}": 0.5, f"shin-{side}": 0.5})), matrix=upright(spot, Vector((0, -1, 0.05))), density=1.1, tint=0.6)
    rigid(kit, rings, cylinder(0.84, 0.32, 0.018, 0.018), "primary", f"shin-{side}", count)
    boot(kit, side, tin(), kit.pick(900, 320, 100), ((0.0, 0.01), (0.08, 0.024), (0.3, 0.026), (0.33, 0.012)) if kit.detail != "low" else ((0.02, 0.018), (0.34, 0.024)), lift=0.02, zone="secondary", sole=plain("#3a3f4a", 0.75, 50.0), segments=32)


def controls(kit):
    """The front of the case: a dial, three lamps and a grille for its voice."""
    z = waist(kit) + 0.15
    spot, out = kit.case(0, z, 0.004)
    hold = "chest"
    place = facing(spot, Vector((0, -1, 0)))
    add = lambda data, surface, zone=None, at=(0, 0, 0), turn=None, density=1.6, tint=0.5: kit.add(data, surface, zone=zone, bones=held(kit, data, hold), matrix=place @ Matrix.Translation(at) @ (turn or Matrix()), density=density, tint=tint)
    stand = Matrix.Rotation(math.radians(90), 4, "X")
    add(kit.box((0.196, 0.022, 0.15), 0.012, 3), tin(), "secondary", density=1.2)
    add(kit.box((0.176, 0.008, 0.13), 0.004, 1), paint("#e9e3d3", 0.45), at=(0, -0.01, 0), density=1.6)
    # The dial, whose needle points to nearly full.
    dial = (-0.041, -0.015, 0.02)
    add(kit.lathe([(0.0, 0.0), (0.027, 0.0), (0.028, 0.008), (0.034, 0.008), (0.036, -0.002)], kit.pick(32, 34, 40), sharp=50), bright(), "trim", dial, stand)
    add(kit.lathe([(0.0, 0.002), (0.0272, 0.0015)], kit.pick(28, 30, 36)), paint("#fbf6ea", 0.3, edges=0), None, dial, stand)
    if kit.detail != "low":
        for i in range(7):
            a = math.radians(-120 + 40 * i)
            mark = kit.box((0.0022 if i % 3 else 0.0034, 0.0016, 0.007), 0.0005, 1)
            add(mark, paint("#c2402f" if i > 4 else "#3a3f4a", 0.5, edges=0), None, (dial[0] + math.sin(a) * 0.0215, dial[1] - 0.0026, dial[2] + math.cos(a) * 0.0215), Matrix.Rotation(a, 4, "Y"), 1.4)
    needle = kit.plate([(-0.0022, -0.006), (0.0022, -0.006), (0.0009, 0.0205), (-0.0009, 0.0205)], 0.0018, 0.0004, 1)
    add(needle, paint("#c2402f", 0.35, edges=0), None, (dial[0], dial[1] - 0.0045, dial[2]), Matrix.Rotation(math.radians(58), 4, "Y"), 1.5)
    if kit.detail != "low":
        add(kit.ball((0.0085, 0.006, 0.0085), 12), bright(), "trim", (dial[0], dial[1] - 0.005, dial[2]))
    # Lamps.
    for i, colour in enumerate(("#e2574a", "#f7c53d", "#6cc06a")):
        at = (0.018 + 0.028 * i, -0.0145, 0.037)
        add(kit.lathe([(0.0115, -0.002), (0.0115, 0.003), (0.0085, 0.0045)], 22, sharp=50), bright(), "trim", at, stand, 1.2)
        add(kit.ball((0.0178, 0.016, 0.0178), 18), paint(colour, 0.12, edges=0), None, (at[0], at[1] - 0.003, at[2]), None, 1.4, 0.7)
    # A switch, and the grille.
    if kit.detail != "low":
        add(kit.box((0.066, 0.006, 0.014), 0.003, 1), paint("#4a5160", 0.5), None, (0.046, -0.0155, 0.006), None, 1.2)
        add(kit.box((0.015, 0.012, 0.018), 0.004, 2), bright(), "trim", (0.062, -0.02, 0.006), None, 1.3)
    for i in range(kit.pick(4, 3, 2)):
        z_ = -0.026 - i * kit.pick(0.0105, 0.014, 0.022)
        add(kit.box((0.148, 0.007, kit.pick(0.0052, 0.007, 0.01)), 0.0024, 1), paint("#4a5160", 0.5), None, (0, -0.0145, z_), None, 0.9)


def key(kit):
    """The key that winds it up."""
    z = waist(kit) + 0.16
    spot, _ = kit.case(180, z)
    turned = Matrix.Translation(spot) @ Matrix.Rotation(math.radians(-90), 4, "X")
    add = lambda data, surface, zone, matrix=Matrix(), density=1.1, tint=0.6: kit.add(data, surface, zone=zone, bones=held(kit, data, "chest"), matrix=turned @ matrix, density=density, tint=tint)
    add(kit.lathe([(0.0, 0.008), (0.026, 0.008), (0.031, 0.004), (0.032, -0.006)], 28, sharp=50), tin(), "secondary")
    add(kit.rod(0.0095, 0.075, 18), bright(), "trim", Matrix.Translation((0, 0, 0.04)))
    # Two round handles, joined in the middle.
    for way_ in (-1, 1):
        wing = kit.ring(0.03, 0.0088, 30, 12)
        add(wing, bright(), "trim", Matrix.Translation((way_ * 0.036, 0, 0.092)) @ Matrix.Rotation(math.radians(90), 4, "X"))
    add(kit.ball((0.034, 0.024, 0.034), 18), bright(), "trim", Matrix.Translation((0, 0, 0.086)))


def helmet(kit):
    """A square tin head, open from the brow to the chin, with a dial over each ear and a lamp on a spring."""
    centre, shift = measures()["centre"], moved(kit)
    count, power = kit.pick(64, 44, 26), 4.2
    middle_ = Vector((0, centre.y + 0.004, 1.276)) + shift
    half = Vector((0.212, 0.222, 0.206))
    head = {"part": "headwear", "bones": "head"}

    # Its window is another rounded square, on the front. The shell is a ball of rows around the front's axis, so that the
    # edge of the window is a row of points as well.
    window = (0.166, 0.15)
    low = -0.024

    def out_at(a, tilt, grow=0.0):
        """A place on the box in a direction: a is around the axis that points forwards, and tilt is away from it."""
        d = Vector((math.sin(tilt) * math.sin(a), -math.cos(tilt), math.sin(tilt) * math.cos(a)))
        r = (abs(d.x / half.x) ** power + abs(d.y / half.y) ** power + abs(d.z / half.z) ** power) ** (-1 / power)
        return middle_ + d * (r + grow)

    def edge_tilt(a):
        """How far from the front's axis the window's edge is."""
        s, c = math.sin(a), math.cos(a)
        tall = window[1] + (low if c > 0 else -low)
        r = (abs(s / window[0]) ** 5 + abs(c / tall) ** 5) ** (-1 / 5)
        return math.atan2(r, half.y * 0.985)

    around_ = [2 * math.pi * j / count for j in range(count)]
    steps = kit.pick(22, 14, 8)
    # Open underneath, where the neck goes in.
    def place(j, t, grow=0.0):
        a = around_[j]
        tilt = edge_tilt(a) + (math.pi - edge_tilt(a)) * t
        p = out_at(a, tilt, grow)
        return p

    outer = [[place(j, i / steps) for j in range(count)] for i in range(steps)]
    kit.add(kit.fan(outer, out_at(0, math.pi)), tin(), zone="primary", density=1.0, tint=0.5, **head)
    # The inside is dark.
    inner = [[middle_ + (p - middle_) * 0.955 for p in row] for row in outer[: max(3, round(steps * 0.55))]]
    # Its back is seen past the cheeks.
    inner.append([middle_ + (p - middle_) * 0.955 for p in outer[round(steps * 0.8)]])
    kit.add(kit.fan([outer[0], *inner], middle_ + (out_at(0, math.pi) - middle_) * 0.955), plain("#59616f", 0.7, 50.0), faces="in", density=0.5, tint=0.4, shelter=0.4, **head)
    edging(kit, [p + Vector((0, -0.002, 0)) for p in outer[0]], kit.pick(0.0105, 0.0105, 0.012), tin(), "head", zone="secondary", part="headwear", closed=True, density=1.1)
    # Rivets around the window.
    if kit.detail != "low":
        for k in range(kit.pick(12, 8, 0)):
            j = round(k * count / kit.pick(12, 8, 1) + count / 24) % count
            p, q = place(j, 0.055), place(j, 0.055, 0.02)
            button(kit, p, (q - p).normalized(), "head", bright(), 0.0062, part="headwear")
    # A dial over each ear.
    for way_ in (-1, 1):
        spot = middle_ + Vector((way_ * (half.x - 0.002), 0.004, -0.03))
        disc = kit.lathe([(0.0, 0.026), (0.014, 0.025), (0.02, 0.02), (0.022, 0.012), (0.041, 0.01), (0.046, 0.005), (0.047, -0.006)] if kit.detail != "low" else [(0.0, 0.024), (0.022, 0.018), (0.046, 0.006), (0.047, -0.006)], kit.pick(32, 34, 36), sharp=50)
        kit.add(disc, tin(), zone="secondary", matrix=upright(spot, Vector((way_, 0, 0))), density=1.2, tint=0.5, **head)
        cap = kit.ball((0.026, 0.026, 0.014), 18)
        kit.add(cap, bright(), zone="trim", matrix=upright(spot + Vector((way_ * 0.026, 0, 0)), Vector((way_, 0, 0))), density=1.2, tint=0.6, **head)
    # Slots at the back for its thoughts to cool.
    if kit.detail != "low":
        for i in range(kit.pick(4, 3, 0)):
            slot = kit.box((0.15, 0.008, 0.0105), 0.004, 1)
            kit.add(slot, paint("#4a5160", 0.5), at=middle_ + Vector((0, half.y - 0.002, 0.045 - i * kit.pick(0.026, 0.034, 0))), density=0.8, tint=0.4, **head)
    # The lamp. Its spring swings in the game.
    base = middle_ + Vector((0, 0.01, half.z - 0.003))
    foot = kit.lathe([(0.0, 0.014), (0.014, 0.013), (0.026, 0.005), (0.029, -0.006)], 26, sharp=60)
    kit.add(foot, tin(), zone="secondary", at=base, density=1.0, tint=0.5, **head)
    chain = kit.chain("aerial", "head", [base + Vector((0, 0, 0.008)), base + Vector((0, 0, 0.045)), base + Vector((0, 0, 0.095))], stiffness=0.72, drag=0.16, gravity=0.05, radius=0.008)
    turns = kit.pick(5, 4, 1)
    many = kit.pick(60, 28, 2)
    coil = [base + Vector((math.cos(2 * math.pi * turns * i / many) * 0.0085, math.sin(2 * math.pi * turns * i / many) * 0.0085, 0.008 + 0.066 * i / many)) if kit.detail != "low" else base + Vector((0, 0, 0.066 * i / many)) for i in range(many + 1)]
    rows, sides = [], kit.pick(6, 4, 4)
    before = None
    for i, p in enumerate(coil):
        ahead = (coil[min(many, i + 1)] - coil[max(0, i - 1)]).normalized()
        before = ahead.orthogonal() if before is None else before
        before = (before - ahead * before.dot(ahead)).normalized()
        rows.append([p + (before * math.cos(b) + ahead.cross(before) * math.sin(b)) * kit.pick(0.003, 0.0033, 0.006) for b in [2 * math.pi * k / sides for k in range(sides)]])
    rise = lambda z: smooth(z - base.z, 0.0, 0.055)
    data = kit.sheet(rows)
    kit.add(data, bright(), zone="trim", part="headwear", density=0.8, tint=0.6, bones=np.array([kit.row({"head": 1 - rise(p.z), chain[0]: rise(p.z) * (1 - smooth(p.z - base.z, 0.035, 0.075)), chain[1]: rise(p.z) * smooth(p.z - base.z, 0.035, 0.075)}) + 1e-9 for row in rows for p in row]))
    cup = kit.lathe([(0.006, -0.004), (0.0145, 0.0), (0.016, 0.006)], 20, sharp=60)
    kit.add(cup, bright(), zone="trim", part="headwear", at=base + Vector((0, 0, 0.076)), bones=chain[1], density=0.9, tint=0.6)
    lamp = kit.ball((0.042, 0.042, 0.045), 24)
    kit.add(lamp, paint("#f2604f", 0.12, edges=0), part="headwear", at=base + Vector((0, 0, 0.097)), bones=chain[1], density=1.2, tint=0.7)
