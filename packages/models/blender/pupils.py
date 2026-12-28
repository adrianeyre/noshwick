"""Pupils in uniform, about eight years old. They differ in their hair, skin, jumper and what they wear below it.

The game swings their arms and legs, and finds them by where they are: arms hang straight down outside 0.155 of the
height, and legs are below 0.4 of it. Whatever is between them must stay inside those limits.
"""

import math

from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

from creatures import eyes
from kit import metal, paint, plain
from school import canvas

HEAD = Vector((0, -0.005, 1.06))


def ring_tube(kit, points, radii, look, segments=14, along=8, tint=0.5):
    kit.add(kit.tube(points, radii, segments=segments, along=along), look, tint=tint)


def hair_cap(kit, look, low=0.98, front=1.15, puff=1.0, fringe=True, count=46):
    """Hair that covers the top and back of the head. Fewer and larger spots of it make curls, and many make it smooth.

    Returns its surface, to put a hairband on.
    """
    balls = []
    for i in range(count):
        # Spots spread evenly over the head, without the face.
        z = 1 - 2 * (i + 0.5) / count
        a = math.pi * (3 - math.sqrt(5)) * i
        r = math.sqrt(1 - z * z)
        x, y = r * math.cos(a), r * math.sin(a)
        spot = Vector((x * 0.165, y * 0.16 + 0.008, z * 0.185)) + HEAD
        line = front if y < -0.15 else low + (front - low) * max(0.0, (0.35 - y) / 0.5)
        if spot.z < line:
            continue
        balls.append((tuple(spot), 0.135 * puff))
    if fringe:
        balls += [((x, -0.15 + 0.4 * x * x, 1.185 - 0.25 * abs(x)), (0.11, 0.075, 0.09)) for x in (-0.11, -0.055, 0.0, 0.055, 0.11)]
    cap = kit.blob(balls, 0.014, 4, kit.pick(1300, 460, 130))
    surface = BVHTree.FromPolygons([v.co for v in cap.vertices], [tuple(p.vertices) for p in cap.polygons])
    kit.add(cap, look, tint=0.5, density=1.3)
    return surface


def pupil(kit, skin, jumper, wears="shorts", stripe="sunshine", bag="barn red", sock="cream", hair=None):
    """A whole pupil apart from their hair, which `hair(kit)` adds."""
    face, wool, grey = plain(skin, 0.6, 20.0, 0.0004, 0.25), canvas(jumper, 0.85), canvas("#6b7280", 0.8)
    shirt, shoes = plain("#fbf6ea", 0.7), paint("#2e2a33", 0.3)
    for side in (-1, 1):
        x = side * 0.08
        # Shoes with a thick sole.
        toes = [((x, -0.075, 0.045), (0.1, 0.13, 0.08)), ((x, -0.01, 0.05), (0.095, 0.15, 0.09)), ((x, 0.03, 0.055), (0.09, 0.1, 0.1))]
        kit.add(kit.blob(toes, 0.011, 4, kit.pick(330, 130, 34)), shoes, tint=0.5)
        # Legs, in socks or tights or trousers.
        if wears == "trousers":
            ring_tube(kit, [(x, 0.012, 0.055), (x, 0.004, 0.3), (x * 0.95, 0, 0.5)], [0.062, 0.057, 0.074], grey, 16, 8)
        else:
            ring_tube(kit, [(x, 0.018, 0.06), (x, 0.012, 0.26)], [0.045, 0.05], plain(sock, 0.85, 45.0), 14, 4)
            kit.add(kit.lathe([(0.044, 0.0), (0.056, 0.008), (0.057, 0.026), (0.044, 0.034)], 16, sharp=80), plain(sock, 0.85, 45.0), at=(x, 0.012, 0.235), tint=0.65)
            ring_tube(kit, [(x, 0.012, 0.24), (x, 0.0, 0.48)], [0.045, 0.054], plain(sock, 0.85, 45.0) if wears == "tights" else face, 14, 4)
        if wears == "shorts":
            ring_tube(kit, [(x * 1.02, 0.004, 0.315), (x * 0.95, 0, 0.52)], [0.072, 0.08], grey, 18, 4)
            kit.add(kit.lathe([(0.06, 0.0), (0.075, 0.002), (0.076, 0.026), (0.06, 0.03)], 18, sharp=60), canvas("#59606d", 0.8), at=(x * 1.02, 0.004, 0.312), tint=0.6)
        # Arms: a sleeve, a cuff and a hand with a thumb. They hang clear of the body.
        a = side * 0.252
        ring_tube(kit, [(side * 0.165, 0.004, 0.86), (side * 0.225, 0.004, 0.81), (a, 0.0, 0.7), (a, -0.008, 0.565)], [0.058, 0.055, 0.05, 0.046], wool, 16, 10)
        kit.add(kit.lathe([(0.03, 0.0), (0.05, 0.003), (0.052, 0.03), (0.04, 0.036)], 16, sharp=70), canvas(stripe, 0.8), at=(a, -0.008, 0.55), tint=0.6)
        hand = [((a, -0.012, 0.518), (0.072, 0.075, 0.09)), ((a, -0.016, 0.488), (0.062, 0.07, 0.07)), ((a - side * 0.026, -0.042, 0.52), (0.032, 0.036, 0.055))]
        kit.add(kit.blob(hand, 0.01, 3, kit.pick(230, 90, 26)), face, tint=0.55)
    # What joins the legs.
    if wears in ("skirt", "tights"):
        count = kit.pick(40, 24, 12)
        vertices, faces = [], []
        for z, r in ((0.35, 0.185), (0.37, 0.184), (0.45, 0.152), (0.5, 0.122), (0.56, 0.1)):
            for i in range(count):
                pleat = 1 + (0.035 if i % 2 else -0.02) * min(1, (0.6 - z) * 5)
                t = 2 * math.pi * i / count
                vertices.append((r * pleat * math.cos(t), r * 0.88 * pleat * math.sin(t), z))
        for k in range(4):
            faces += [(k * count + i, k * count + (i + 1) % count, (k + 1) * count + (i + 1) % count, (k + 1) * count + i) for i in range(count)]
        faces += [tuple(reversed(range(count))), tuple(range(4 * count, 5 * count))]
        skirt = kit.triangulated(kit.mesh(vertices, faces))
        skirt.set_sharp_from_angle(angle=math.radians(35))
        kit.add(skirt, grey, tint=0.55)
    else:
        kit.add(kit.ball((0.3, 0.235, 0.2), 24), grey, at=(0, 0, 0.52), tint=0.5)
    # The jumper: a soft body with a striped hem, and a collar and tie at the neck.
    trunk = [(0.0, 0.5), (0.13, 0.5), (0.148, 0.52), (0.15, 0.58), (0.148, 0.68), (0.156, 0.78), (0.152, 0.84), (0.115, 0.9), (0.06, 0.925), (0.0, 0.925)]
    kit.add(kit.lathe(trunk, 32, sharp=85), wool, scale=(1.12, 0.84, 1), tint=0.5)
    kit.add(kit.lathe([(0.13, 0.5), (0.152, 0.503), (0.155, 0.535), (0.14, 0.542)], 32, sharp=70), canvas(stripe, 0.8), scale=(1.12, 0.84, 1), tint=0.6)
    ring_tube(kit, [(0, 0.004, 0.87), (0, 0, 0.99)], [0.062, 0.056], face, 16, 3)
    kit.add(kit.lathe([(0.06, 0.955), (0.078, 0.945), (0.112, 0.9), (0.105, 0.893), (0.064, 0.905)], 24, sharp=60), shirt, scale=(1.08, 0.95, 1), tint=0.75)
    kit.add(kit.plate([(-0.022, 0.912), (0.022, 0.912), (0.016, 0.88), (0.032, 0.79), (0.0, 0.755), (-0.032, 0.79), (-0.016, 0.88)], 0.022, 0.006, 1), canvas(stripe, 0.6), matrix=Matrix.Translation((0, -0.128, 0.83)) @ Matrix.Rotation(math.radians(-13), 4, "X") @ Matrix.Translation((0, 0, -0.83)), tint=0.6)
    # A rucksack.
    pack, dark = canvas(bag), canvas("#3a3542")
    balls = [((x, y, z), (0.15, 0.13, 0.15)) for x in (-0.06, 0, 0.06) for y in (0.155, 0.17) for z in (0.61, 0.67, 0.73, 0.79, 0.84)]
    kit.add(kit.blob(balls, 0.016, 5, kit.pick(560, 220, 60)), pack, tint=0.5)
    if kit.detail != "low":
        kit.add(kit.blob([((x, 0.232, z), (0.11, 0.05, 0.1)) for x in (-0.045, 0, 0.045) for z in (0.61, 0.66)], 0.012, 4, kit.pick(260, 100, 40)), pack, tint=0.7)
        kit.add(kit.box((0.15, 0.012, 0.014), 0.004, 1), metal("sunshine", 0.3), at=(0, 0.243, 0.71), density=0.8)
    for side in (-1, 1):
        ring_tube(kit, [(side * 0.09, 0.14, 0.86), (side * 0.1, 0.03, 0.925), (side * 0.105, -0.1, 0.84), (side * 0.12, -0.115, 0.72), (side * 0.145, 0.0, 0.62), (side * 0.11, 0.13, 0.6)], [0.018, 0.018], dark, 8, 22, 0.45)
    # The head, with ears, a nose, rosy cheeks, brows and a smile.
    skull = [((0, 0, 1.075), (0.34, 0.33, 0.35)), ((0, -0.02, 0.99), (0.27, 0.27, 0.2)), ((0.05, -0.045, 1.0), (0.18, 0.2, 0.17)), ((-0.05, -0.045, 1.0), (0.18, 0.2, 0.17))]
    head = kit.blob(skull, 0.014, 6, kit.pick(1000, 420, 130))
    kit.add(head, face, tint=0.55, density=1.4)
    for side in (-1, 1):
        kit.add(kit.ball((0.045, 0.06, 0.085), 14), face, at=(side * 0.168, 0.012, 1.045), turn=(0, 0, side * 18), tint=0.6)
        if kit.detail != "low":
            spot = kit.drape(head, [(side * 0.1, 0.995)])[0]
            blush = plain(tuple_mix(skin, "#e2574a", 0.32), 0.7, creases=0.0)
            kit.add(kit.ball((0.055, 0.014, 0.036), 12), blush, at=tuple(spot), turn=(0, 0, side * 32), tint=0.6)
            brow = kit.drape(head, [(side * x, z) for x, z in ((0.035, 1.128), (0.065, 1.138), (0.095, 1.125))], 0.002)
            kit.add(kit.tube([tuple(p) for p in brow], [0.0075, 0.0055], segments=6, along=6), plain("#3a2620", 0.8), tint=0.5)
    kit.add(kit.ball((0.042, 0.045, 0.036), 14), face, at=(0, -0.176, 1.035), tint=0.7)
    look = [kit.drape(head, [(side * 0.066, 1.068)])[0] for side in (-1, 1)]
    eyes(kit, [(tuple(p + Vector((0, 0.013, 0))), (side * 0.22, -1, 0)) for p, side in zip(look, (-1, 1))], 0.72)
    smile = kit.drape(head, [(x, 0.972 + 3.2 * x * x) for x in (-0.052, -0.026, 0.0, 0.026, 0.052)], 0.0)
    kit.add(kit.tube([tuple(p) for p in smile], [0.007, 0.007], segments=6, along=kit.pick(10, 6, 4)), plain("#8c2f2a", 0.5), tint=0.4)
    if hair:
        hair(kit)


def tuple_mix(first, second, share):
    """A colour between two others."""
    a, b = ([int(c[i : i + 2], 16) for i in (1, 3, 5)] for c in (first, second))
    return "#" + "".join(f"{round(x + (y - x) * share):02x}" for x, y in zip(a, b))
