"""The Firefighter: a heavy coat and trousers with bright bands, large boots, an air cylinder on the back, and a helmet with a
comb, a long brim behind and a badge."""

import math

from head import hat_line
from kit import paint, plain, rubber
from mathutils import Matrix, Vector
from tailor import cloth, facing, leather
from wardrobe import Skull, arm_rings, belt, boot, coat_skirt, crimped, edging, front, held, jacket, leg_bones, leg_rings, nearest, roll, smooth, soft, strap, stripe, trousers, upright, waist

SETTINGS = {"extras": {"shows": ["head", "hands", "hair"], "covers": "hair"}}
TEXTURES = {"high": 2048, "medium": 1024, "low": 512}

canvas = lambda: cloth(weave=58.0, roughness=0.84, bump=0.0014, creases=0.6)
tape = lambda: plain("#f0f0f0", 0.38, 160.0, 0.0006)
steel_ = lambda: paint("#aeb8c1", 0.32, 0.5, 0.5)
black = lambda: rubber("#2f3138")


def build(kit):
    trousers(kit, canvas(), kit.pick(1700, 560, 180), lift=0.014, low=kit.pick(0.2, 0.2, 0.23), zone="secondary")
    for side in "lr":
        leg(kit, side)
        sleeve(kit, side)
    jacket(kit, canvas(), kit.pick(3600, 1250, 330), lift=0.017, arms=0.015)
    rows, table = coat_skirt(kit, canvas(), canvas(), waist(kit) + 0.012, 0.43, arc=(7, 353), lining_zone="secondary", flare=0.04, lift=0.026, folds=(5, 0.006), chains=8)
    stripe(kit, rows, table, tape(), 0.66, 0.84)
    chest(kit)
    collar(kit)
    cylinder(kit)
    helmet(kit)


def leg(kit, side):
    """A tall rubber boot with a thick sole and a bright rim, and a band around the trousers above it."""
    shaft = kit.pick(((0.0, 0.004), (0.09, 0.018), (0.4, 0.021), (0.5, 0.024), (0.52, 0.03), (0.56, 0.03), (0.575, 0.024), (0.56, 0.008)), ((0.0, 0.004), (0.09, 0.018), (0.5, 0.024), (0.56, 0.03), (0.56, 0.01)), ((0.02, 0.014), (0.5, 0.024), (0.57, 0.026)))
    boot(kit, side, black(), kit.pick(1000, 340, 110), shaft, lift=0.017, sole=plain("#e0b43a", 0.7, 50.0))
    count = kit.steps(30, 9)
    for low, high in ((0.68, 0.79),):
        places = kit.pick(((low, 0.012), (low, 0.0205), (high, 0.0205), (high, 0.012)), ((low, 0.014), (low, 0.0215), (high, 0.0215), (high, 0.014)), ((low, 0.023), (high, 0.023)))
        kit.add(kit.sheet(leg_rings(kit, side, places, count)), tape(), zone="trim", bones=leg_bones(kit, side, places, count), density=0.9, tint=0.6, shelter=0.5)


def sleeve(kit, side):
    count = kit.steps(26, 9)
    def ring(places, surface, zone, tint=0.6):
        rows, table = arm_rings(kit, side, places, count)
        kit.add(kit.sheet(rows), surface, zone=zone, bones=table, density=0.9, tint=tint, shelter=0.5)
    ring(kit.pick(((1.42, 0.012), (1.42, 0.0215), (1.58, 0.0215), (1.58, 0.012)), ((1.42, 0.014), (1.42, 0.023), (1.58, 0.023), (1.58, 0.014)), ((1.42, 0.0245), (1.58, 0.0245))), tape(), "trim")
    ring(kit.pick(((1.78, 0.006), (1.78, 0.022), (1.8, 0.026), (1.91, 0.027), (1.94, 0.022), (1.92, 0.004), (1.9, -0.012)), ((1.78, 0.008), (1.79, 0.026), (1.93, 0.026), (1.91, 0.002), (1.9, -0.012)), ((1.78, 0.018), (1.8, 0.027), (1.93, 0.024), (1.92, -0.004))), canvas(), "secondary", 0.5)


def chest(kit):
    """The flap over the zip, its clasps, the band around the chest, and a pocket with a radio."""
    low, high = waist(kit) + 0.012, kit.joints["ribs"][2] + 0.07
    steps = kit.pick(12, 7, 4)
    belt(kit, tape(), tall=0.036, lift=0.021, zone="trim", at=0.105, thick=0.0045)
    line = [front(kit, 0, low + (high - low) * k / steps, 0.0265) for k in range(steps + 1)]
    strap(kit, [p for p, _ in line], [o for _, o in line], 0.021, 0.0055, canvas(), lambda points: soft(kit, points), zone="primary", tint=0.75, density=1.0)
    for share in kit.pick((0.1, 0.38, 0.66, 0.92), (0.1, 0.38, 0.66, 0.92), (0.2, 0.75)):
        spot, out = front(kit, 0, low + (high - low) * share, 0.033)
        hold = nearest(kit, spot)
        clasp = kit.box((0.05, 0.007, 0.0145), 0.003, 1)
        kit.add(clasp, steel_(), bones=held(kit, clasp, hold), matrix=facing(spot, out), density=1.2, tint=0.6)
        if kit.detail == "high":
            hook = kit.box((0.014, 0.01, 0.021), 0.003, 1)
            kit.add(hook, steel_(), bones=held(kit, hook, hold), matrix=facing(spot + out * 0.002, out) @ Matrix.Translation((0.009, 0, 0)), density=1.2, tint=0.4)
    place = belt(kit, leather("#3a3230", 0.5), tall=0.04, lift=0.032)
    spot, out = place(0, 0.004)
    hold = kit.row({"hips": 0.5, "spine": 0.5})
    buckle = kit.box((0.056, 0.012, 0.046), 0.006, 2)
    kit.add(buckle, steel_(), bones=held(kit, buckle, hold), matrix=facing(spot, out), density=1.4, tint=0.6)
    # A radio on the right of the chest, which is the left of the picture.
    spot, out = front(kit, -0.078, 0.945, 0.03)
    out = Vector((out.x * 0.8, out.y, 0.05)).normalized()
    hold = nearest(kit, spot, 0.05)
    add = lambda data, surface, at=(0, 0, 0), zone=None, tint=0.5: kit.add(data, surface, zone=zone, bones=held(kit, data, hold), matrix=facing(spot, out) @ Matrix.Translation(at), density=1.2, tint=tint)
    add(kit.box((0.042, 0.024, 0.064), 0.006, 2), black())
    if kit.detail != "low":
        add(kit.rod(0.0042, 0.05, 10), black(), (0.013, 0, 0.052))
        add(kit.box((0.026, 0.004, 0.018), 0.002, 1), paint("#9fd6c0", 0.2, edges=0), (0, -0.0125, 0.013), tint=0.7)
        for x in (-0.009, 0.0, 0.009):
            add(kit.box((0.005, 0.004, 0.02), 0.001, 1), steel_(), (x, -0.0125, -0.015))


def collar(kit):
    """A tall collar, open at the throat."""
    gap = lambda turn, out: -0.004 * math.exp(-((((turn + 180) % 360 - 180) / 14) ** 2))
    rings = ((0.0, 0.0), (0.012, 0.018), (0.02, 0.036), (0.027, 0.036), (0.033, 0.022), (0.034, 0.0), (0.03, -0.016))
    roll(kit, canvas(), kit.pick(rings, (rings[0], rings[2], rings[3], rings[5], rings[6]), (rings[0], rings[2], rings[4], rings[6])), zone="secondary", count=40, tint=0.55, wave=gap)


def cylinder(kit):
    """The air cylinder on the back, on two straps that come over the shoulders."""
    y = max(front(kit, x, h, 0.0, True)[0].y for x in (-0.05, 0, 0.05) for h in (0.84, 0.9, 0.96))
    middle_ = Vector((0, y + 0.074, 0.885))
    add = lambda data, surface, at=(0, 0, 0), zone=None, density=1.0, tint=0.5: kit.add(data, surface, zone=zone, bones=held(kit, data, "chest"), at=middle_ + Vector(at), density=density, tint=tint)
    profile = [(0.0, -0.125), (0.03, -0.124), (0.044, -0.112), (0.049, -0.095), (0.049, 0.075), (0.043, 0.098), (0.026, 0.113), (0.0135, 0.118), (0.0135, 0.132), (0.0, 0.132)]
    if kit.detail == "low":
        profile = [(0.0, -0.125), (0.046, -0.105), (0.049, 0.08), (0.018, 0.118), (0.0, 0.13)]
    add(kit.lathe(profile, 30, sharp=50), paint(kit.tint(), 0.3), zone="trim", tint=0.6)
    for z in (-0.06, 0.045):
        add(kit.lathe([(0.048, 0.011), (0.0535, 0.009), (0.0535, -0.009), (0.048, -0.011)], 30, sharp=50), black(), (0, 0, z), density=0.8)
    plate = kit.box((0.11, 0.022, 0.19), 0.009, 2)
    add(plate, black(), (0, -0.054, -0.01), density=0.7)
    if kit.detail != "low":
        add(kit.rod(0.019, 0.014, 18), black(), (0, 0, 0.136))
    steps = kit.pick(9, 6, 4)
    neck, arm = kit.bone("neck"), kit.bone("arm-l")
    for way_ in (-1, 1):
        x = way_ * (neck.x + (arm.x - neck.x) * 0.52)
        hit, normal, _, _ = kit.tree("helper-tights").ray_cast(Vector((x, arm.y + 0.012, 1.3)), Vector((0, 0, -1)))
        spots, outs = [middle_ + Vector((way_ * 0.04, -0.05, 0.075)), hit + normal * 0.024], [Vector((0, 0.5, 0.9)).normalized(), normal]
        for k in range(1, steps + 1):
            t = k / steps
            p, o = front(kit, x + way_ * 0.02 * t, hit.z - 0.025 + (waist(kit) + 0.03 - hit.z + 0.025) * t, 0.0285)
            spots.append(p)
            outs.append(o)
        spots = spots[:2] + [(a + b * 2 + c) / 4 for a, b, c in zip(spots[1:], spots[2:], spots[3:])] + spots[-1:]
        strap(kit, spots, outs, 0.0125, 0.0055, black(), lambda points: soft(kit, points, 0.035), tint=0.4, density=0.8, faces="out" if kit.detail == "high" else Vector((0, -1, 0.5)))


def helmet(kit):
    skull, count = Skull(kit), kit.pick(64, 40, 20)
    turns = [360 * j / count for j in range(count)]
    head = {"part": "headwear", "bones": "head"}
    shell = lambda: paint(kit.tint(), 0.26, edges=0.4)
    base = [skull.at(turn, hat_line(turn) + 3, 0.014) for turn in turns]
    centre = sum(base, Vector()) / count
    out = [Vector((p.x - centre.x, p.y - centre.y, 0)).normalized() for p in base]

    def brim(j, share, under=0.0):
        # Short at the front, and long and low behind, where it keeps water off the neck.
        back = smooth(0.5 - 0.5 * math.cos(math.radians(turns[j])), 0.35, 1.0)
        long = 0.042 + 0.058 * back
        return base[j] + out[j] * long * share + Vector((0, 0, -(0.008 + 0.034 * back) * share**1.3 - under))

    steps = kit.pick(5, 3, 1)
    lower = [[skull.at(turn, hat_line(turn) + 14, 0.004) for turn in turns]] + [[brim(j, i / steps, 0.007) for j in range(count)] for i in range(steps + 1)]
    upper = [[brim(j, i / steps) for j in range(count)] for i in range(steps + 1)]
    kit.add(kit.sheet(lower), plain("#33363f", 0.7), faces=Vector((0, 0, -1)), tint=0.4, density=0.6, **head)
    kit.add(kit.sheet(upper), shell(), zone="primary", faces=Vector((0, 0, 1)), tint=0.5, density=0.8, **head)
    edging(kit, [(a + b) / 2 for a, b in zip(lower[-1], upper[-1])], kit.pick(0.0055, 0.006, 0.0075), black(), "head", zone=None, part="headwear", closed=True, density=0.7, tint=0.4)
    down = kit.pick(10, 6, 4)
    lift = lambda t: 0.014 + 0.017 * smooth(t, 0.0, 0.5)
    rows = [[skull.at(turn, hat_line(turn) + 3 + (89 - hat_line(turn) - 3) * i / down, lift(i / down)) for turn in turns] for i in range(down + 1)]
    kit.add(kit.fan(rows, skull.at(0, 89.9, lift(1))), shell(), zone="primary", tint=0.55, density=1.0, **head)
    band = [[skull.at(turn, hat_line(turn) + tilt, more) for turn in turns] for tilt, more in kit.pick(((5, 0.012), (5, 0.0235), (13, 0.0285), (13, 0.018)), ((5, 0.014), (5, 0.025), (13, 0.03), (13, 0.02)), ((4, 0.029), (14, 0.035)))]
    kit.add(kit.sheet(band), tape(), zone="trim", tint=0.6, density=1.0, **head)
    # The comb runs from the brow over the top to the back, and is highest at the crown. Two ribs lie on each side.
    many = kit.pick(22, 13, 8)
    def ridge(turn_front, wide, tall, zone):
        spine = []
        for i in range(many + 1):
            t = i / many
            tilt = 26 + 128 * t
            turn, up = (turn_front, tilt) if tilt <= 90 else (180 - turn_front, 180 - tilt)
            spine.append((skull.at(turn, up, 0.028), 0.25 + 0.75 * math.sin(math.pi * (0.08 + 0.84 * t)) ** 0.7))
        line = []
        for i, (spot, high) in enumerate(spine):
            ahead = (spine[min(many, i + 1)][0] - spine[max(0, i - 1)][0]).normalized()
            away = (spot - skull.centre).normalized()
            away = (away - ahead * away.dot(ahead)).normalized()
            side = ahead.cross(away)
            shape = ((-1, -0.4), (-0.75, 0.62), (-0.32, 1.0), (0.32, 1.0), (0.75, 0.62), (1, -0.4)) if kit.detail != "low" else ((-1, -0.4), (0, 1.0), (1, -0.4))
            line.append([spot + side * wide * a + away * tall * high * b for a, b in shape])
        for end in (0, -1):
            middle_ = sum(line[end], Vector()) / len(line[end])
            line.insert(0 if end == 0 else len(line), [middle_] * len(line[0]))
        kit.add(kit.sheet(line), shell(), zone=zone, tint=0.65, density=1.0, **head)
    ridge(0, 0.016, 0.034, "secondary")
    if kit.detail != "low":
        for way_ in (-1, 1):
            ridge(way_ * 40, 0.007, 0.008, "primary")
    # The badge stands at the front.
    spot = skull.at(0, hat_line(0) + 21, 0.036)
    out_ = Vector((0, -1, 0.3)).normalized()
    shape = [(-0.036, 0.03), (-0.02, 0.036), (0, 0.045), (0.02, 0.036), (0.036, 0.03), (0.034, -0.012), (0.02, -0.034), (0, -0.044), (-0.02, -0.034), (-0.034, -0.012)]
    if kit.detail == "low":
        shape = [shape[i] for i in (0, 2, 4, 5, 7, 9)]
    kit.add(kit.plate(shape, 0.012, 0.004, 2), steel_(), matrix=facing(spot, out_), density=1.4, tint=0.7, **head)
    kit.add(kit.plate([(x * 0.8, z * 0.8) for x, z in shape], 0.008, 0.002, 1), shell(), zone="secondary", matrix=facing(spot + out_ * 0.004, out_), density=1.2, tint=0.6, **head)
    crust = crimped(kit, 0.0145, 0.0038, kit.pick(9, 7, 6))
    kit.add(crust, steel_(), matrix=upright(spot + out_ * 0.0085, out_), density=1.5, tint=0.7, **head)
