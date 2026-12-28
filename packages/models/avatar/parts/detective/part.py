"""The Detective: a long checked coat with a cape over its shoulders, a waistcoat with a watch chain, a bow tie, polished shoes and
a cap with a peak at both ends."""

import math

import numpy as np
from head import hat_line
from kit import material, paint, plain
from mathutils import Vector
from tailor import cloth, flat, leather, lining, strip
from wardrobe import Skull, arm_rings, belt, boot, button, coat_skirt, edging, front, held, jacket, nearest, roll, shoulder_cape, smooth, soft, strap, trousers, waist

SETTINGS = {"extras": {"shows": ["head", "hands", "hair"], "covers": "hair"}}
TEXTURES = {"high": 2048, "medium": 1024, "low": 512}

wool = lambda: cloth(weave=70.0, roughness=0.9, bump=0.0013, creases=0.6)
silk = lambda: cloth(weave=100.0, roughness=0.55, bump=0.0005, creases=0.5)
brass = lambda: paint("#e3d9c4", 0.3, 0.5, 0.5)


@material
def tweed(n):
    """Thick wool in large soft checks, with a thin line through the middle of each."""
    at = n.add("ShaderNodeNewGeometry", output="Position")
    parts = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.tree.links.new(at, parts.inputs[0])
    wave = lambda axis, scale: n.math("PINGPONG", n.math("MULTIPLY", n.math("ADD", parts.outputs[axis], 3.0), scale), 1.0)
    broad = n.math("MULTIPLY", n.math("ADD", n.smooth(wave(0, 15.0), 0.42, 0.58), n.smooth(wave(2, 15.0), 0.42, 0.58)), 0.5)
    shade = n.mix(broad, "#f1f1f1", "#a9a9a9")
    for axis in (0, 2):
        shade = n.mix(n.smooth(wave(axis, 15.0), 0.93, 0.97, 0.0, 0.55), shade, "#6f6a66")
    threads = n.noise(n.attribute("local", vector=True), 95.0, 2.0)
    shade = n.mix(n.smooth(threads, 0.35, 0.7, 0.0, 0.16), shade, "#ffffff")
    return n.finish(shade, 0.92, height=threads, bump=0.0014, creases=0.55)


def build(kit):
    trousers(kit, cloth("#4d4a50", 75.0, 0.85), kit.pick(1500, 520, 170), lift=0.01, low=0.09)
    for side in "lr":
        shoe(kit, side)
        cuff(kit, side)
    jacket(kit, tweed(), kit.pick(3600, 1250, 330), lift=0.017, arms=0.015)
    coat_skirt(kit, tweed(), silk(), waist(kit) + 0.012, 0.27, arc=(17, 343), lining_zone="secondary", flare=0.062, lift=0.024, folds=(6, 0.01), across=(41, 23, 13), chains=9)
    waistcoat(kit)
    belted(kit)
    cape(kit)
    tie(kit)
    hat(kit)


def shoe(kit, side):
    shaft = ((0.0, 0.004), (0.085, 0.012), (0.12, 0.012), (0.13, 0.003)) if kit.detail != "low" else ((0.02, 0.012), (0.13, 0.008))
    boot(kit, side, leather("#5a3322", 0.3), kit.pick(900, 330, 110), shaft, lift=0.014, sole=plain("#2f2a28", 0.6, 50.0))


def cuff(kit, side):
    places = kit.pick(((1.62, 0.002), (1.61, 0.021), (1.64, 0.025), (1.76, 0.026), (1.9, 0.026), (1.92, 0.021), (1.9, 0.006), (1.88, -0.012)), ((1.62, 0.004), (1.62, 0.025), (1.91, 0.025), (1.89, 0.006), (1.88, -0.012)), ((1.62, 0.015), (1.64, 0.026), (1.91, 0.024), (1.9, -0.004)))
    rows, table = arm_rings(kit, side, places, kit.steps(26, 9))
    kit.add(kit.sheet(rows), tweed(), zone="primary", bones=table, density=1.0, tint=0.75, shelter=0.6)
    if kit.detail != "low":
        # Two buttons on the outside of each.
        for share in (1.7, 1.82):
            ring, weights = arm_rings(kit, side, [(share, 0.027)], 24)
            centre = sum(ring[0], Vector()) / 24
            outside = Vector((1 if side == "l" else -1, -0.35, 0.3)).normalized()
            j = kit.keep(("button", side, share), lambda: max(range(24), key=lambda k: (ring[0][k] - centre).normalized().dot(outside)))
            button(kit, ring[0][j], (ring[0][j] - centre).normalized(), weights[j], brass(), 0.0075)


def waistcoat(kit):
    """What shows between the fronts of the coat: a waistcoat with buttons, and a watch chain. The coat's lapels lie on its edges."""
    low, high = waist(kit) + 0.004, kit.joints["ribs"][2] + 0.07
    down, across = kit.pick(12, 7, 4), kit.pick(9, 7, 5)
    half = lambda t: 0.02 + 0.03 * t
    rows = [[front(kit, half(i / down) * s, low + (high - low) * i / down, kit.pick(0.0205, 0.0215, 0.024))[0] for s in [j / (across - 1) * 2 - 1 for j in range(across)]] for i in range(down + 1)]
    kit.add(kit.sheet(rows, closed=False), silk(), zone="secondary", faces=Vector((0, -1, 0)), bones=soft(kit, flat(rows)), density=1.1, tint=0.55, shelter=0.7)
    for share in kit.pick((0.12, 0.34, 0.56), (0.12, 0.34, 0.56), ()):
        spot, out = front(kit, 0, low + (high - low) * share, 0.0235)
        button(kit, spot, out, nearest(kit, spot), brass(), 0.0072)
    steps = kit.pick(12, 7, 4)
    for way_ in (-1, 1):
        spots, outs = [], []
        for k in range(steps + 1):
            t = k / steps
            # Each lapel is widest at the chest, and narrow at the waist.
            spot, out = front(kit, way_ * (half(t) + 0.016 + 0.008 * math.sin(math.pi * t)), low + (high - low) * t, 0.0255)
            spots.append(spot)
            outs.append(out)
        strap(kit, spots, outs, 0.018, 0.0055, tweed(), lambda points: soft(kit, points, 0.03), zone="primary", tint=0.8, density=1.1, faces=Vector((0, -1, 0)))
    if kit.detail != "low":
        ends = [(-0.026, 0.3), (-0.012, 0.21), (0.006, 0.19), (0.026, 0.27)]
        chain = [front(kit, x, low + (high - low) * t, 0.029)[0] for x, t in ends]
        edging(kit, kit.curve(chain, kit.pick(10, 6, 4)), 0.0024, brass(), lambda points: soft(kit, points, 0.04), density=0.9)


def belted(kit):
    """The coat's belt, which is only sewn on behind and at the sides, with a large buckle."""
    place = belt(kit, tweed(), tall=0.046, lift=0.03, zone="primary", thick=0.006)
    spot, out = place(0, 0.005)
    hold = kit.row({"hips": 0.5, "spine": 0.5})
    w, h = 0.027, 0.029
    outline = [spot + Vector((x * w, 0, z * h)) for x, z in ((-1, -0.9), (0, -1), (1, -0.9), (1, 0), (1, 0.9), (0, 1), (-1, 0.9), (-1, 0))]
    edging(kit, outline, 0.005, leather("#5a3322", 0.4), hold, zone=None, closed=True, density=1.4)


def cape(kit):
    """The cape falls from the collar to the elbows, and hides where the sleeves join."""
    count, down = kit.pick(64, 36, 18), kit.pick(12, 7, 4)
    rows, table = shoulder_cape(kit, count, down, fall=100, lift=0.027, folds=(9, 0.006))
    pick = lambda order: np.concatenate([table[i * count : (i + 1) * count] for i in order]) if kit.average else "ribs"
    kit.add(kit.sheet(rows), tweed(), zone="primary", bones=table, tint=0.6, density=1.0, shelter=0.6)
    if kit.detail != "low":
        start = down // 2
        inner = lining(rows, 0.0055)
        order = [down, *range(down, start - 1, -1)]
        kit.add(kit.sheet([rows[-1], *(inner[i] for i in order[1:])]), silk(), zone="secondary", faces="in", shelter=0.4, bones=pick(order), tint=0.45, density=0.5)
    kit.add(kit.sheet(strip(kit, rows[-2:], 0.003, 0.003)) if kit.detail == "low" else kit.sheet(strip(kit, [[p.lerp(q, 0.72) for p, q in zip(rows[-2], rows[-1])], rows[-1]], 0.0035, 0.003)), wool(), zone="primary", shelter=0.4, bones=pick([down - 1, down] if kit.detail == "low" else [down, down, down, down]), tint=0.2, density=0.8)
    # A collar that stands at the back and lies down at the front.
    rings = ((-0.002, 0.004), (0.006, 0.026), (0.016, 0.034), (0.028, 0.026), (0.04, 0.006), (0.046, -0.012), (0.036, -0.02))
    roll(kit, wool(), kit.pick(rings, (rings[0], rings[1], rings[3], rings[5], rings[6]), (rings[0], rings[2], rings[4], rings[6])), zone="primary", count=40, tint=0.35)


def tie(kit):
    """A large bow tie."""
    spot = front(kit, 0, kit.joints["ribs"][2] + 0.058, 0.058)[0]
    hold = nearest(kit, spot, 0.04)
    knot = kit.ball((0.024, 0.022, 0.026), kit.pick(16, 16, 20))
    kit.add(knot, silk(), zone="secondary", bones=held(kit, knot, hold), at=spot, density=1.2, tint=0.7)
    for way_ in (-1, 1):
        many, around = kit.pick(8, 5, 3), kit.pick(12, 8, 6)
        rows = []
        for i in range(many + 1):
            t = i / many
            tall = 0.0085 + 0.021 * smooth(t, 0.0, 0.75) if i < many else 0.0245
            thick = 0.008 * (1 - 0.5 * t) if i < many else 0.001
            middle_ = spot + Vector((way_ * (0.005 + 0.06 * t), 0.004 + 0.012 * t**2, 0.002 * t))
            rows.append([middle_ + Vector((0, math.cos(a) * thick, math.sin(a) * tall * (1 + 0.05 * math.cos(3 * a)))) for a in [2 * math.pi * j / around for j in range(around)]])
        data = kit.sheet(rows)
        kit.add(data, silk(), zone="secondary", bones=held(kit, data, hold), density=1.2, tint=0.55)


def hat(kit):
    """A cap of six panels with a peak in front and another behind. Its ear flaps are tied up over the top with a bow."""
    skull, count = Skull(kit), kit.pick(72, 42, 20)
    turns = [360 * j / count for j in range(count)]
    head = {"part": "headwear", "bones": "head"}
    down = kit.pick(11, 7, 4)
    more = kit.pick(0.014, 0.017, 0.022)
    # Each panel swells a little between its seams.
    panel = lambda turn, t: 0.0065 * abs(math.sin(math.radians(turn * 3))) ** 0.7 * math.sin(math.pi * min(1, t * 1.05 + 0.1))
    shell = [[skull.at(turn, 89.5 + (hat_line(turn) + 1 - 89.5) * i / down, more + 0.006 * math.sin(math.pi * i / down) + panel(turn, i / down)) for turn in turns] for i in range(down + 1)]
    under = [skull.at(turn, hat_line(turn) + 12, 0.004) for turn in turns]
    kit.add(kit.sheet([*shell, under]), tweed(), zone="primary", density=1.0, tint=0.55, **head)
    band = [[skull.at(turn, hat_line(turn) + tilt, more + lift) for turn in turns] for tilt, lift in kit.pick(((1, -0.004), (1, 0.0045), (9, 0.0065), (9, 0.0)), ((1, -0.004), (1, 0.006), (9, 0.008), (9, 0.0)), ((0, 0.009), (10, 0.011)))]
    kit.add(kit.sheet(band), silk(), zone="secondary", density=1.0, tint=0.5, **head)

    across, steps = kit.pick(21, 13, 7), kit.pick(5, 3, 2)
    for way_ in (0, 180):
        spread = [-62 + 124 * j / (across - 1) for j in range(across)]
        def peak(s, t, drop=0.0):
            turn = way_ + s
            start = skull.at(turn, hat_line(turn) + 3, more - 0.003)
            wide = math.cos(math.radians(s / 62 * 90)) ** 0.62 if abs(s) < 62 else 0.0
            a = math.radians(turn * 0.86 + way_ * 0.14)
            return start + Vector((math.sin(a), -math.cos(a), 0)) * (0.084 if way_ == 0 else 0.076) * wide * t + Vector((0, 0, -0.03 * wide * t**1.5 - drop))
        top = [[peak(s, i / steps) for s in spread] for i in range(steps + 1)]
        low = [[peak(s, i / steps, 0.0075) for s in spread] for i in range(steps + 1)]
        kit.add(kit.sheet(top, closed=False), tweed(), zone="primary", faces=Vector((0, 0, 1)), density=1.0, tint=0.7, **head)
        kit.add(kit.sheet(low, closed=False), silk(), zone="secondary", faces=Vector((0, 0, -1)), density=0.6, tint=0.4, **head)
        edging(kit, [(p + q) / 2 for p, q in zip(top[-1], low[-1])], kit.pick(0.005, 0.0055, 0.007), wool(), "head", zone="primary", part="headwear", density=0.8, tint=0.3)
    # The flaps lie against the sides and meet at the top.
    for way_ in (90, 270):
        rows, wide, tall = [], kit.pick(9, 7, 5), kit.pick(8, 5, 3)
        for i in range(tall + 1):
            t = i / tall
            half = 33 * (1 - 0.62 * smooth(t, 0.25, 1.0))
            tilt = 8 + 68 * t
            row = []
            for j in range(wide):
                s = j / (wide - 1) * 2 - 1
                # Nearer to the crown the same width takes up more of a turn.
                row.append(skull.at(way_ + s * half / max(0.32, math.cos(math.radians(tilt))), tilt, more + 0.0175 - 0.012 * abs(s) ** 5))
            rows.append(row)
        kit.add(kit.sheet(rows, closed=False), tweed(), zone="primary", faces=Vector((1 if way_ == 90 else -1, 0, 0.4)), density=1.0, tint=0.8, **head)
        line = [row[0] for row in rows] + rows[-1][1:-1] + [row[-1] for row in reversed(rows)]
        edging(kit, line, kit.pick(0.0042, 0.0045, 0.006), wool(), "head", zone="primary", part="headwear", density=0.7, tint=0.25)
    crown = skull.at(0, 89.9, more + 0.02)
    ribbon = {"zone": "secondary", **head}
    kit.add(kit.ball((0.026, 0.024, 0.02), kit.pick(16, 16, 20)), silk(), at=crown + Vector((0, 0, 0.004)), density=1.1, tint=0.7, **ribbon)
    for way_ in (-1, 1):
        loop_ = [crown + Vector(p) for p in ((0, 0, 0.004), (way_ * 0.035, -0.022, 0.026), (way_ * 0.066, -0.004, 0.016), (way_ * 0.035, 0.018, 0.012), (0, 0.002, 0.004))]
        line = kit.curve(loop_, kit.pick(14, 9, 5))
        strap(kit, line, [Vector((0, -1, 0.6)).normalized()] * len(line), 0.0115, 0.003, silk(), "head", zone="secondary", part="headwear", solid=True, density=0.9, tint=0.6)
        tail = kit.curve([crown + Vector(p) for p in ((0, 0, 0.002), (way_ * 0.03, -0.035, 0.006), (way_ * 0.05, -0.07, -0.012))], kit.pick(6, 4, 2))
        strap(kit, tail, [Vector((0, -0.3, 1)).normalized()] * len(tail), 0.0085, 0.003, silk(), "head", zone="secondary", part="headwear", solid=True, density=0.9, tint=0.5)
