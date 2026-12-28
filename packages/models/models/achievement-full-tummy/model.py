"""An award: a towering burger with everything in it."""

import math
import random

from mathutils import Matrix, Vector

from awards import TOP, baked, crumb, everything, gold, plinth, sauce
from kit import paint, plain


def frill(kit, radius, waves, drop, seed):
    """A lettuce leaf: a thin round sheet with a wavy edge."""
    shuffle = random.Random(seed)
    around, rings = kit.pick(160, 66, 30), kit.pick(6, 4, 2)
    phase = [shuffle.uniform(0, 6) for _ in range(3)]
    vertices, faces = [(0, 0, 0)], []
    for ring in range(1, rings + 1):
        share = ring / rings
        for i in range(around):
            a = 2 * math.pi * i / around
            wave = math.sin(waves * a + phase[0]) + 0.5 * math.sin((waves * 2 + 1) * a + phase[1])
            r = radius * share * (1 + 0.05 * math.sin(5 * a + phase[2]) * share)
            vertices.append((r * math.cos(a), r * math.sin(a), share**4 * (0.024 * wave - drop)))
    faces += [(0, 1 + i, 1 + (i + 1) % around) for i in range(around)]
    for ring in range(rings - 1):
        for i in range(around):
            j = (i + 1) % around
            a, b = 1 + ring * around, 1 + (ring + 1) * around
            faces.append((a + i, b + i, b + j, a + j))
    data = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.012, "offset": 0.0}))
    data.shade_smooth()
    return data


def cheese(kit, wide, radius, drop):
    """A square slice whose corners hang down over the edge."""
    count = kit.pick(24, 10, 6)
    vertices, faces = [], []
    for i in range(count + 1):
        for j in range(count + 1):
            x, y = wide * (i / count - 0.5), wide * (j / count - 0.5)
            over = max(0.0, math.hypot(x, y) - radius)
            pull = 1 - 0.42 * over / max(math.hypot(x, y), 0.01)
            vertices.append((x * pull, y * pull, -drop * (over / 0.12) ** 1.35 * 0.8))
    for i in range(count):
        for j in range(count):
            a = i * (count + 1) + j
            faces.append((a, a + count + 1, a + count + 2, a + 1))
    data = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.02, "offset": 0.0}))
    data.shade_smooth()
    return data


def patty(kit, radius, high, seed):
    shuffle = random.Random(seed)
    steps = kit.pick(10, 6, 3)
    edge = [(radius - high * 0.45 + high * 0.45 * math.sin(a), high / 2 + high / 2 * math.cos(a)) for a in [math.pi * i / steps for i in range(steps + 1)]]
    data = kit.lathe([(0.0, high), (radius * 0.6, high), *edge, (radius * 0.6, 0.0), (0.0, 0.0)], 84, sharp=180)
    for v in data.vertices:
        out = Vector((v.co.x, v.co.y, 0))
        if out.length > radius * 0.6:
            v.co += out.normalized() * shuffle.uniform(-0.006, 0.006)
    return data


def build(kit):
    plinth(kit, "sunshine")
    group, shine = everything(kit), gold()
    meat = crumb("#8a4f2c", "#4d2814", 20.0, 0.62)
    melted, green, tomato = sauce("#fbb02a", 0.3), plain("#86bd45", 0.4, 14.0, 0.004), sauce("#d3301f", 0.2)
    bun = baked("#f3c987", "#c9782f", 0.34)
    z = TOP - 0.004
    low = kit.lathe([(0.0, 0.12), (0.3, 0.12), (0.345, 0.115), (0.37, 0.09), (0.372, 0.055), (0.35, 0.018), (0.31, 0.0), (0.0, 0.0)], 80, sharp=180)
    group.add(low, bun, at=(0, 0, z), mask=[0.15 if v.co.z > 0.105 else 0.75 for v in low.vertices], tint=0.5)
    z += 0.125
    group.add(frill(kit, 0.43, 11, 0.02, 3), green, at=(0, 0, z + 0.012), tint=0.6)
    group.add(patty(kit, 0.375, 0.115, 1), meat, at=(0, 0, z + 0.022), tint=0.5)
    group.add(cheese(kit, 0.64, 0.33, 0.1), melted, at=(0, 0, z + 0.15), turn=(0, 0, 38), tint=0.6)
    z += 0.16
    # Slices of tomato, each with a paler edge of skin.
    for i in range(4):
        a = math.radians(-90 + 90 * i + 40)
        group.add(kit.lathe([(0.0, 0.04), (0.14, 0.04), (0.155, 0.032), (0.158, 0.02), (0.155, 0.008), (0.14, 0.0), (0.0, 0.0)], 44, sharp=180), tomato, at=(0.205 * math.cos(a), 0.205 * math.sin(a), z + 0.004 * i), turn=(2, 0, 0), tint=0.4 + 0.1 * i)
    z += 0.052
    group.add(patty(kit, 0.37, 0.115, 2), meat, at=(0, 0, z), tint=0.6)
    group.add(cheese(kit, 0.63, 0.325, 0.095), melted, at=(0, 0, z + 0.128), turn=(0, 0, 8), tint=0.7)
    group.add(frill(kit, 0.415, 12, 0.0, 8), green, at=(0, 0, z + 0.16), tint=0.75)
    z += 0.165
    steps = kit.pick(20, 12, 6)
    crown = [(0.375 * math.sin(a) ** 0.9, 0.03 + 0.27 * math.cos(a) ** 0.85) for a in [math.pi / 2 * i / steps for i in range(steps)]]
    top = kit.lathe([*crown, (0.378, 0.025), (0.365, 0.004), (0.33, 0.0), (0.0, 0.0)], 88, sharp=180)
    group.add(top, bun, at=(0, 0, z), mask=[max(0.1, min(1.0, v.co.z * 4.2)) for v in top.vertices], tint=0.6)
    if kit.detail != "low":
        shuffle, seeds = random.Random(5), []
        golden = math.pi * (3 - math.sqrt(5))
        count = kit.pick(70, 32, 0)
        for i in range(count):
            a = math.radians(9 + 56 * math.sqrt((i + 0.5) / count))
            turn = golden * i
            spot = Vector((0.375 * math.sin(a) ** 0.9 * math.cos(turn), 0.375 * math.sin(a) ** 0.9 * math.sin(turn), z + 0.03 + 0.27 * math.cos(a) ** 0.85))
            out = Vector((math.sin(a) * math.cos(turn) * 0.75, math.sin(a) * math.sin(turn) * 0.75, math.cos(a)))
            seeds.append(Matrix.Translation(spot) @ out.to_track_quat("Z", "Y").to_matrix().to_4x4() @ Matrix.Rotation(shuffle.uniform(0, 6), 4, "Z"))
        group.copies(kit.ball((0.034, 0.02, 0.014), 10), plain("#fdf0cf", 0.45), seeds, tint=0.7)
    # A golden pick with an olive and a flag.
    z += 0.28
    group.add(kit.rod(0.0085, 0.34, 12), shine, at=(0, 0, z + 0.12), tint=0.6)
    group.add(kit.ball((0.09, 0.09, 0.1), 26), paint("#7f9a3a", 0.2, edges=0.0), at=(0, 0, z + 0.06), tint=0.6)
    group.add(kit.ball((0.034, 0.034, 0.034), 16), shine, at=(0, 0, z + 0.295), tint=0.7)
    steps = kit.pick(12, 6, 3)
    wave = lambda x: 0.014 * math.sin(x * 34)
    vertices = [(x, wave(x), h) for i in range(steps + 1) for x in [0.005 + 0.17 * i / steps] for h in (0.055 * (1 - i / steps * 0.98), -0.055 * (1 - i / steps * 0.98))]
    faces = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(steps)]
    flag = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.01, "offset": 0.0}))
    group.add(flag, paint("barn red", 0.35, edges=0.0), at=(0, 0, z + 0.215), tint=0.6)
