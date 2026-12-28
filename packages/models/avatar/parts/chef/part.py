"""The Chef: a double-breasted jacket, a long apron with a tea towel tucked into it, checked trousers and a tall pleated hat."""

import math

import numpy as np
from head import hat_line
from kit import material, paint, plain
from mathutils import Matrix, Vector
from tailor import cloth, flat, leather
from wardrobe import Skull, arm_rings, around_hips, belt, boot, button, edging, front, hang, held, hemmed, jacket, nearest, roll, smooth, soft, strap, trousers, waist, with_legs

SETTINGS = {"extras": {"shows": ["head", "hands", "hair"], "covers": "hair"}}
TEXTURES = {"high": 2048, "medium": 1024, "low": 512}

cotton = lambda: cloth(weave=85.0, roughness=0.86, bump=0.0009, creases=0.55)
brass = lambda: paint("#e3d9c4", 0.32, 0.5, 0.5)


@material
def checks(n):
    """The small blue-grey checks that cooks' trousers have, woven from two threads."""
    at = n.add("ShaderNodeNewGeometry", output="Position")
    parts = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.tree.links.new(at, parts.inputs[0])
    line = lambda axis: n.smooth(n.math("PINGPONG", n.math("MULTIPLY", parts.outputs[axis], 26.0), 1.0), 0.44, 0.56)
    share = n.math("MULTIPLY", n.math("ADD", line(0), line(2)), 0.5)
    shade = n.mix(share, "#eceae4", "#5f6f86")
    return n.finish(shade, 0.84, height=n.noise(n.attribute("local", vector=True), 85.0, 2.0), bump=0.0008, creases=0.6)


def build(kit):
    trousers(kit, checks(), kit.pick(1500, 520, 170), lift=0.009, low=0.09)
    for side in "lr":
        clog(kit, side)
        cuff(kit, side)
    jacket(kit, cotton(), kit.pick(3600, 1250, 330), lift=0.015, zone="primary")
    breast(kit)
    apron(kit)
    neckerchief(kit)
    hat(kit)


def clog(kit, side):
    boot(kit, side, leather("#33363f", 0.36), kit.pick(900, 330, 110), ((0.0, 0.004), (0.085, 0.015), (0.15, 0.015), (0.17, 0.003)) if kit.detail != "low" else ((0.02, 0.012), (0.17, 0.006)), lift=0.015, sole=plain("#d9cfbd", 0.7, 50.0))


def cuff(kit, side):
    """The sleeve turned back once, in the second colour."""
    places = kit.pick(((1.6, 0.002), (1.59, 0.021), (1.61, 0.024), (1.75, 0.024), (1.89, 0.024), (1.91, 0.02), (1.88, 0.006), (1.88, -0.012)), ((1.6, 0.002), (1.6, 0.023), (1.9, 0.023), (1.88, 0.006), (1.88, -0.012)), ((1.6, 0.013), (1.61, 0.024), (1.91, 0.022), (1.9, -0.004)))
    rows, table = arm_rings(kit, side, places, kit.steps(26, 9))
    kit.add(kit.sheet(rows), cotton(), zone="secondary", bones=table, density=1.0, tint=0.5, shelter=0.6)


def breast(kit):
    """The front of the jacket, doubled over, with piping along its edge and two rows of buttons."""
    low, high = waist(kit) + 0.03, kit.joints["ribs"][2] + 0.062
    across, down = kit.pick(15, 9, 5), kit.pick(12, 7, 4)
    # Its edge slants from one shoulder to the other side of the waist.
    ends = lambda t: (-0.052 - 0.022 * t, 0.05 + 0.034 * t)
    rows = []
    for i in range(down + 1):
        t = i / down
        left, right = ends(t)
        rows.append([front(kit, left + (right - left) * j / (across - 1), low + (high - low) * t, 0.0195 + 0.0035 * math.sin(math.pi * j / (across - 1)) ** 0.3)[0] for j in range(across)])
    kit.add(kit.sheet(rows, closed=False), cotton(), zone="primary", faces=Vector((0, -1, 0)), bones=soft(kit, flat(rows)), tint=0.75, density=1.1, shelter=0.7)
    edge = [row[-1] for row in rows] + list(reversed(rows[-1][:-1])) + [row[0] for row in reversed(rows[:-1])]
    edging(kit, edge, kit.pick(0.0036, 0.004, 0.006), cotton(), lambda points: soft(kit, points), zone="secondary", density=1.0)
    for t in kit.pick((0.14, 0.38, 0.62, 0.86), (0.14, 0.38, 0.62, 0.86), (0.25, 0.75)):
        for share in (0.17, 0.83):
            left, right = ends(t)
            spot, out = front(kit, left + (right - left) * share, low + (high - low) * t, 0.0225)
            button(kit, spot, out, nearest(kit, spot), brass(), kit.pick(0.0095, 0.0105, 0.014))


def apron(kit):
    """A white apron from the waist to below the knees. It wraps around to the back, where its strings are tied."""
    across, down = kit.pick(37, 21, 11), kit.pick(12, 7, 4)
    high = waist(kit) + 0.006
    rows = around_hips(kit, across, down, high, 0.27, lift=0.022, flare=0.052, folds=(9, 0.008), arc=(-128, 128))
    # Its bottom corners are rounded.
    for i, row in enumerate(rows):
        for j, p in enumerate(row):
            side = abs(j / (across - 1) * 2 - 1)
            p.z += 0.06 * smooth(side, 0.72, 1.0) * (i / down) ** 2
    table = with_legs(kit, hang(kit, "apron", "hips", rows, 7, stiffness=0.5, drag=0.34, gravity=0.55, radius=0.03, hits="legs"), rows, 0.45)
    kit.add(kit.sheet(rows, closed=False), cloth("#f4f0e8", 85.0, 0.86, 0.0009, 0.55), bones=table, tint=0.55, density=1.0, shelter=0.3)
    inner = [[p + (Vector((0, 0.03, p.z)) - p).normalized() * 0.005 for p in row] for row in rows]
    kit.add(kit.sheet(inner, closed=False), cloth("#f4f0e8", 85.0, 0.86, 0.0009, 0.55), faces="in", bones=table, tint=0.35, density=0.35, shelter=0.3)
    middle_ = [[(p + q) / 2 for p, q in zip(a, b)] for a, b in zip(rows, inner)]
    hemmed(kit, middle_, table, cotton(), zone="secondary", width=0.0055, depth=0.0045)
    place = belt(kit, cloth("#f4f0e8", 85.0, 0.86, 0.0009, 0.4), tall=0.042, lift=0.024, thick=0.004)
    # A pocket on the front, seen from close by.
    i, j = round(down * 0.33), across // 2
    if kit.detail != "low":
        half, lines = kit.pick(5, 3, 0), kit.pick(4, 2, 0)
        pocket = [[rows[i + k][j - half + n] + Vector((0, -0.006, 0)) for n in range(2 * half + 1)] for k in range(lines + 1)]
        bones = np.concatenate([table[(i + k) * across + j - half : (i + k) * across + j + half + 1] for k in range(lines + 1)])
        kit.add(kit.sheet(pocket, closed=False), cloth("#f4f0e8", 85.0, 0.86, 0.0009, 0.4), faces=Vector((0, -1, 0)), bones=bones, tint=0.8, density=1.1, shelter=0.4)
        hemmed(kit, pocket, bones, cotton(), zone="secondary", width=0.0035, depth=0.004)
        spoon(kit, pocket[0], bones[half], [row[j] for row in rows])
    # The bow behind.
    spot, out = place(180, 0.004)
    hold = kit.row({"hips": 0.5, "spine": 0.5})
    linen = cloth("#f4f0e8", 85.0, 0.86, 0.0009, 0.4)
    knot = kit.ball((0.026, 0.02, 0.024), 14)
    kit.add(knot, linen, bones=held(kit, knot, hold), at=spot + out * 0.006, density=1.1, tint=0.6)
    for way_ in (-1, 1):
        line = [spot + out * 0.006, spot + Vector((way_ * 0.045, 0.014, 0.034)), spot + Vector((way_ * 0.086, 0.014, 0.01)), spot + Vector((way_ * 0.055, 0.016, -0.022)), spot + out * 0.008]
        strap(kit, kit.curve(line, kit.pick(12, 8, 4)), [Vector((0, 0.6, 0.8 if k < kit.pick(6, 4, 2) else -0.8)).normalized() for k in range(kit.pick(13, 9, 5))], 0.014, 0.004, linen, hold, solid=True)
        tail = [spot + out * 0.008, spot + Vector((way_ * 0.014, 0.022, -0.05)), spot + Vector((way_ * 0.024, 0.03, -0.115))]
        strap(kit, kit.curve(tail, kit.pick(6, 4, 2)), [Vector((0, 1, 0.1))] * kit.pick(7, 5, 3), 0.0105, 0.003, linen, "hips", solid=True)
    towel(kit, place)


def spoon(kit, edge, bones, down):
    """A wooden spoon that stands in the pocket."""
    spot = edge[len(edge) // 2] + Vector((0.012, 0.0015, 0.0))
    # It leans with the apron, which slopes out over a round body.
    size, tall = 1.45, 0.066 * 1.45
    above = np.interp(-(spot.z + tall), [-p.z for p in down], [p.y for p in down])
    back = math.atan2(float(above) - 0.0115 - spot.y, tall)
    lean = Matrix.Translation(spot) @ Matrix.Rotation(-back, 4, "X") @ Matrix.Rotation(math.radians(14), 4, "Y") @ Matrix.Scale(size, 4)
    surface = plain("#c9945a", 0.6, 40.0)
    handle = kit.tube([(0, 0, -0.03), (0, -0.002, 0.01), (0, -0.004, 0.05)], [0.0045, 0.004, 0.0045], segments=10, along=4)
    kit.add(handle, surface, matrix=lean, bones=held(kit, handle, bones), density=1.0, tint=0.5, shelter=0.2)
    bowl = kit.ball((0.03, 0.011, 0.042), 18)
    kit.add(bowl, surface, matrix=lean @ Matrix.Translation((0, -0.004, 0.066)), bones=held(kit, bowl, bones), density=1.3, tint=0.6, shelter=0.2)


def towel(kit, place):
    """A striped tea towel that hangs from the apron's string at one hip."""
    across, down = kit.pick(9, 5, 3), kit.pick(8, 5, 3)
    rows = []
    for i in range(down + 1):
        t = i / down
        row = []
        for j in range(across):
            s = j / (across - 1) * 2 - 1
            spot, out = place(74 + s * (9 + 7 * t), 0.012 + 0.03 * t + 0.0035 * math.cos(s * math.pi * 2) * t)
            row.append(spot + Vector((0, 0, 0.02 - 0.185 * t)))
        rows.append(row)
    table = hang(kit, "towel", "hips", rows, 2, links=(0.2, 0.6, 1.0), stiffness=0.5, drag=0.34, gravity=0.55, radius=0.02, hits="legs")
    out = place(74)[1]
    kit.add(kit.sheet(rows, closed=False), cotton(), zone="secondary", faces=out, bones=table, tint=0.6, density=1.1, shelter=0.3)
    inner = [[p - out * 0.006 for p in row] for row in rows]
    kit.add(kit.sheet(inner, closed=False), cotton(), zone="secondary", faces=-out, bones=table, tint=0.4, density=0.5, shelter=0.2)
    hemmed(kit, [[p - out * 0.003 for p in row] for row in rows], table, cotton(), zone="secondary", width=0.004, depth=0.0042)
    # Two woven stripes near its end.
    if kit.detail == "low":
        return
    for i in kit.pick((5, 6), (3,), ()):
        band = [[p + out * 0.0014 + Vector((0, 0, rise)) for p in rows[i]] for rise in (0.0045, -0.0045)]
        kit.add(kit.sheet(band, closed=False), cloth("#f4f0e8", 85.0, 0.86), faces=out, bones=np.concatenate([table[i * across : (i + 1) * across]] * 2), tint=0.6, density=0.8)


def neckerchief(kit):
    """A rolled scarf, knotted at the front, with two short ends."""
    fold = lambda turn, out: 0.0022 * math.cos(math.radians(turn) * 9 + out * 160)
    rings = ((-0.004, -0.004), (0.006, 0.016), (0.018, 0.021), (0.029, 0.012), (0.031, -0.004), (0.02, -0.014))
    rows = roll(kit, cotton(), kit.pick(rings, rings, (rings[0], rings[2], rings[4], rings[5])), zone="secondary", tint=0.5, wave=fold)
    spot = rows[-3][0] + Vector((0, -0.004, -0.006))
    hold = nearest(kit, spot)
    knot = kit.ball((0.036, 0.026, 0.03), kit.pick(16, 16, 20))
    kit.add(knot, cotton(), zone="secondary", bones=held(kit, knot, hold), at=spot, density=1.2, tint=0.7)
    steps = kit.pick(6, 4, 2)
    for way_ in (-1, 1):
        rows = []
        for i in range(steps + 1):
            t = i / steps
            wide = 0.009 + 0.017 * math.sin(math.pi * min(1, t * 0.72 + 0.1)) * (1 if t < 1 else 0.25)
            middle_ = Vector((way_ * (0.006 + 0.045 * t), 0, spot.z - 0.008 - 0.062 * t))
            rows.append([front(kit, middle_.x + s * wide, middle_.z + s * way_ * 0.4 * wide, lift)[0] for s, lift in ((-1, 0.024), (-0.4, 0.034), (0.4, 0.034), (1, 0.024))])
        kit.add(kit.sheet(rows, closed=False), cotton(), zone="secondary", faces=Vector((0, -1, 0)), bones=soft(kit, flat(rows), 0.04), density=1.1, tint=0.6)


def hat(kit):
    """A tall band, and above it a soft crown gathered into pleats that leans a little to one side."""
    skull, count, folds = Skull(kit), kit.pick(96, 48, 18), kit.pick(24, 12, 0)
    turns = [360 * j / count for j in range(count)]
    head = {"part": "headwear", "bones": "head"}
    foot = [skull.at(turn, hat_line(turn) + 2, 0.013) for turn in turns]
    centre = sum(foot, Vector()) / count
    # The band widens as it goes up, and covers any hair that lies flat on the crown.
    ring = lambda up, more: [Vector((centre.x + (p.x - centre.x) * more, centre.y + (p.y - centre.y) * more, p.z + (centre.z + up - p.z) * smooth(up, 0.0, 0.13) + up * (1 - smooth(up, 0.0, 0.13)))) for p in foot]
    under = [skull.at(turn, hat_line(turn) + 14, 0.004) for turn in turns]
    # Pleats are pressed into it above the stripe. Each rises slowly and turns back sharply.
    pleat = lambda j: (0.0, 0.35, 0.7, 1.0)[j * folds * 4 // count % 4] - 0.5
    pressed = lambda up, more, deep: [centre + Vector(((p.x - centre.x) * (1 + 0.034 * deep * pleat(j)), (p.y - centre.y) * (1 + 0.034 * deep * pleat(j)), p.z - centre.z)) for j, p in enumerate(ring(up, more))]
    band = [under, [p + (centre - p).normalized() * 0.006 for p in ring(0, 1)], ring(0.0, 1.03), ring(0.004, 1.045), ring(0.036, 1.047), pressed(0.05, 1.052, 1), pressed(0.128, 1.062, 1), ring(0.136, 1.045)]
    band = kit.pick(band, band, [band[0], band[2], ring(0.132, 1.06)])
    kit.add(kit.sheet(band), cotton(), zone="primary", density=1.1, tint=0.6, **head)
    stripe = [[p + (p - centre).normalized() * 0.003 for p in ring(up, more)] for up, more in ((0.012, 1.045), (0.034, 1.047))]
    kit.add(kit.sheet(stripe), cotton(), zone="secondary", density=0.9, tint=0.6, **head)
    # The crown: pleats are deepest where it is sewn to the band, and it folds over itself at the top.
    lean = Vector((0.03, 0.034, 0))
    profile = [(0.128, 1.02, 0.0), (0.142, 1.13, 0.4), (0.168, 1.29, 0.85), (0.203, 1.39, 1.0), (0.235, 1.37, 1.0), (0.257, 1.21, 0.9), (0.266, 0.94, 0.8), (0.263, 0.6, 0.6), (0.256, 0.3, 0.35)]
    if kit.detail == "low":
        profile = [profile[i] for i in (0, 2, 4, 6)]
    if kit.detail == "medium":
        profile = [profile[i] for i in (0, 1, 2, 3, 5, 6, 8)]
    pleats, rows = kit.pick(12, 12, 6), []
    for up, wide, deep in profile:
        t = smooth(up, 0.13, 0.26)
        row = []
        for j, p in enumerate(ring(0.136, 1.0)):
            a = 2 * math.pi * j / count
            gather = 1 - 0.12 * deep * (0.5 - 0.5 * math.cos(a * pleats)) ** 0.6 + 0.035 * deep * math.cos(a * 2 + 0.7)
            row.append(centre + Vector(((p.x - centre.x) * wide * gather, (p.y - centre.y) * wide * gather, up + 0.012 * deep * math.cos(a - 0.6))) + lean * t)
        rows.append(row)
    top = centre + lean + Vector((0, 0, 0.253))
    kit.add(kit.fan(rows, top), cotton(), zone="primary", density=1.0, tint=0.55, shelter=0.8, **head)
