"""An award: a cake of three tiers with ten cherries that wears the crown for clearing Course 10."""

import math

from awards import TOP, dish, everything, glaze, gold, place, plinth, sauce
from kit import paint, plain

# The points of the crown.
POINTS = 6


def skirt(kit, radius, high, drips):
    """The sauce from far away: a cap whose edge hangs down in points."""
    count = drips * 2
    vertices, faces = [(0, 0, high + 0.016)], []
    for i in range(count):
        a = 2 * math.pi * i / count - math.pi / 2
        for r, z in ((radius, high + 0.014), (radius + 0.02, high - 0.02), (radius + 0.018, high * (0.45 if i % 2 == 0 else 0.76))):
            vertices.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(count):
        a, b = 1 + i * 3, 1 + (i + 1) % count * 3
        faces += [(0, a, b), (a + 1, b + 1, b, a), (a + 2, b + 2, b + 1, a + 1)]
    return kit.mesh(vertices, faces)


def tier(kit, group, z, radius, high, colour, trim, drips, seed):
    """A round of cake in smooth icing, with sauce that runs over its edge and a row of piped dots at its foot."""
    soft = 0.028
    steps = kit.pick(7, 4, 2)
    edge = [(radius - soft + soft * math.sin(a), high - soft + soft * math.cos(a)) for a in [math.pi / 2 * i / steps for i in range(steps + 1)]]
    group.add(kit.lathe([(0.0, high), (radius * 0.6, high), *edge, (radius, 0.0), (0.0, 0.0)], kit.pick(64, 40, 28), sharp=180), plain(colour, 0.42), at=(0, 0, z), tint=0.55)
    if kit.detail == "low":
        group.add(skirt(kit, radius, high, drips), sauce(trim, 0.1), at=(0, 0, z), tint=0.6)
        return
    # The sauce covers the top, and runs down in tongues of different lengths.
    top = z + high
    balls = [((0, 0, top), (radius * 1.7, radius * 1.7, 0.034))]
    around = 40
    balls += [((math.cos(a) * (radius - 0.02), math.sin(a) * (radius - 0.02), top - 0.006), (0.062, 0.062, 0.04)) for a in [2 * math.pi * i / around for i in range(around)]]
    for i in range(drips):
        a = 2 * math.pi * (i + 0.18 * math.sin(i * 2.6 + seed)) / drips - math.pi / 2
        long = high * (0.3 + 0.24 * math.sin(i * 2.1 + seed))
        x, y = math.cos(a) * radius, math.sin(a) * radius
        count = max(3, int(long / 0.016))
        balls += [((x, y, top - 0.018 - long * k / count), (0.044, 0.044, 0.05)) for k in range(count + 1)]
        balls.append(((x, y, top - 0.02 - long), 0.054))
    group.add(kit.blob(balls, kit.pick(0.0075, 0.011, 0), 4, kit.pick(3000, 1050, 0)), sauce(trim, 0.1), tint=0.6)
    count = round(radius * kit.pick(92, 56, 0))
    dots = [place((math.cos(a) * (radius + 0.004), math.sin(a) * (radius + 0.004), z + 0.017)) for a in [2 * math.pi * i / count for i in range(count)]]
    group.copies(kit.ball((0.04, 0.04, 0.036), kit.pick(10, 7, 0)), glaze("#fffaf0"), dots, tint=0.6)


def crown(kit, group, z, radius, tilt):
    """A golden crown that opens towards its six points, with a stone beneath each and red velvet inside."""
    own = type(group)(kit, group.matrix @ place((0, 0, z), x=tilt, y=5))
    shine = gold(0.16)
    around = POINTS * kit.pick(14, 8, 2)
    band, tall, thick = 0.078, 0.125, 0.015
    vertices, faces = [], []
    for i in range(around):
        a = 2 * math.pi * i / around - math.pi / 2
        share = abs((i * POINTS / around + 0.5) % 1 - 0.5) * 2
        high = band + tall * (1 - share) ** 1.25
        for inside in (0, thick):
            for level in (0.0, high * 0.5, high):
                r = radius + 0.22 * level - inside
                vertices.append((r * math.cos(a), r * math.sin(a), level))
    for i in range(around):
        a, b = i * 6, (i + 1) % around * 6
        for k in (0, 1):
            faces += [(a + k, b + k, b + k + 1, a + k + 1), (b + 3 + k, a + 3 + k, a + 4 + k, b + 4 + k)]
        faces += [(a + 2, b + 2, b + 5, a + 5), (b, a, a + 3, b + 3)]
    data = kit.mesh(vertices, faces)
    data.set_sharp_from_angle(angle=math.radians(40))
    own.add(data, shine, tint=0.6)
    own.add(kit.ring(radius + 0.004, 0.0145, kit.pick(60, 36, 14), kit.pick(10, 8, 5)), shine, at=(0, 0, 0.012), tint=0.7)
    if kit.detail != "low":
        own.add(kit.ring(radius + 0.016, 0.0095, kit.pick(60, 36, 14), kit.pick(8, 6, 4)), shine, at=(0, 0, band - 0.004), tint=0.7)
    velvet = [(0.0, 0.13), (radius * 0.4, 0.124), (radius * 0.75, 0.1), (radius * 0.94, 0.056), (radius * 0.94, 0.01), (0.0, 0.01)]
    own.add(kit.lathe(velvet, 48, sharp=180), plain("#a81f2d", 0.85), tint=0.5)
    turns = [2 * math.pi * i / POINTS - math.pi / 2 for i in range(POINTS)]
    tip = radius + 0.22 * (band + tall) - thick / 2
    own.copies(kit.ball((0.043, 0.043, 0.043), kit.pick(18, 12, 5)), shine, [place((tip * math.cos(a), tip * math.sin(a), band + tall + 0.01)) for a in turns], tint=0.7)
    for index, colour in enumerate(("#d3213a", "#2467d6", "#13915b")):
        mine = [a for i, a in enumerate(turns) if i % 3 == index]
        spots = [place(((radius + 0.011) * math.cos(a), (radius + 0.011) * math.sin(a), 0.044), z=math.degrees(a) + 90) for a in mine]
        own.copies(kit.ball((0.05, 0.026, 0.04), kit.pick(18, 12, 5)), paint(colour, 0.08, edges=0.0), spots, tint=0.6)


def build(kit):
    plinth(kit, "blossom")
    group, shine = everything(kit), gold()
    dish(kit, group, 0.43, glaze(), shine, TOP - 0.004)
    z = TOP + 0.018
    raspberry = "#b3163f"
    tier(kit, group, z, 0.335, 0.235, "#fdeecb", raspberry, 17, 1.0)
    tier(kit, group, z + 0.235, 0.24, 0.205, "#f4a7b5", "#fff3dc", 13, 2.4)
    tier(kit, group, z + 0.44, 0.15, 0.175, "#fdeecb", raspberry, 9, 4.1)
    ledge = z + 0.235 + 0.045
    turns = [2 * math.pi * i / 10 - math.pi / 2 + 0.18 for i in range(10)]
    group.copies(kit.ball((0.074, 0.074, 0.07), kit.pick(20, 14, 6)), sauce("#c4161f"), [place((0.289 * math.cos(a), 0.289 * math.sin(a), ledge + 0.006)) for a in turns], tint=0.6)
    crown(kit, group, z + 0.44 + 0.175 + 0.012, 0.118, -5)
