"""An award: a cucumber in sunglasses that leans on blocks of ice."""

import math
import random

from awards import Group, TOP, everything, gold, place, plinth
from kit import material, paint, plain


@material
def peel(n):
    """Deep green with paler stripes from end to end."""
    at = n.attribute("local", vector=True)
    stripe = n.attribute("mask")
    speck = n.noise(at, 18.0, 3.0)
    shade = n.mix(n.smooth(n.math("ADD", stripe, n.math("MULTIPLY", speck, 0.35)), 0.55, 1.15), "#2f7a34", "#9ccb58")
    return n.finish(shade, 0.24, height=speck, bump=0.0012, creases=0.35)


@material
def ice(n):
    at = n.attribute("local", vector=True)
    cracks = n.noise(at, 5.0, 4.0, 1.2)
    shade = n.mix(n.smooth(cracks, 0.35, 0.68), "#9fd8ee", "#eefbff")
    return n.finish(shade, 0.07, height=cracks, bump=0.003, edges=0.8, creases=0.25)


@material
def slice_face(n):
    """The cut side of a cucumber. The mask is how far a point is from the middle."""
    far = n.attribute("mask")
    at = n.attribute("local", vector=True)
    shade = n.mix(n.smooth(far, 0.45, 0.62), "#d9ecae", "#eef6cf")
    seeds = n.add("ShaderNodeTexVoronoi", output="Distance", inputs={"Vector": at, "Scale": 26.0})
    ring = n.math("MULTIPLY", n.smooth(far, 0.16, 0.26), n.smooth(far, 0.6, 0.48))
    shade = n.mix(n.math("MULTIPLY", n.smooth(seeds, 0.3, 0.2), ring), shade, "#fbfbe2")
    shade = n.mix(n.smooth(far, 0.88, 0.95), shade, "#7fb64a")
    return n.finish(shade, 0.2, creases=0.15)


def cut(kit, group, radius, thick):
    group.add(kit.rod(radius, thick, 48, 0.008), peel(), mask=0.2, tint=0.5)
    for side in (-1, 1):
        rings = kit.pick(12, 7, 3)
        edge = radius * 0.93
        face = kit.lathe([*[(edge * i / rings, 0.0) for i in range(rings + 1)], (edge, -0.003), (0.0, -0.003)], 48, sharp=60)
        group.add(face, slice_face(), at=(0, 0, side * (thick / 2 + 0.0015)), turn=(0 if side > 0 else 180, 0, 0), mask=[math.hypot(v.co.x, v.co.y) / radius for v in face.vertices], tint=0.6)


def build(kit):
    plinth(kit, "sky")
    group, shine = everything(kit), gold()
    radius, high = 0.185, 1.08
    body = Group(kit, place((0.0, 0.02, TOP - 0.012), y=5))
    around, rows = kit.pick(96, 48, 24), kit.pick(60, 28, 14)
    vertices, faces, mask = [], [], []
    bend = lambda s: 0.06 * math.sin(math.pi * s) - 0.02 * s
    for row in range(rows + 1):
        s = 0.5 - 0.5 * math.cos(math.pi * row / rows)
        end = min(1.0, math.sqrt(max(0.0, 1 - max(0.0, 1 - s * high / 0.17) ** 2)) if s < 0.5 else math.sqrt(max(0.0, 1 - max(0.0, 1 - (1 - s) * high / 0.2) ** 2)))
        for i in range(around):
            a = 2 * math.pi * i / around
            rib = math.cos(9 * a)
            r = radius * end * (1 + 0.014 * rib) * (0.97 + 0.05 * math.sin(math.pi * s))
            vertices.append((bend(s) + r * math.cos(a), r * math.sin(a), high * s))
            mask.append(max(0.0, rib) * (0.55 + 0.45 * abs(2 * s - 1)))
    for row in range(rows):
        for i in range(around):
            j = (i + 1) % around
            faces.append((row * around + i, row * around + j, (row + 1) * around + j, (row + 1) * around + i))
    lookup = {tuple(round(c, 3) for c in v): m for v, m in zip(vertices, mask)}
    data = kit.clean(kit.mesh(vertices, faces))
    body.add(data, peel(), mask=[lookup.get(tuple(round(c, 3) for c in v.co), 0.4) for v in data.vertices], tint=0.5, grain=2)
    if kit.detail != "low":
        bumps, shuffle = [], random.Random(6)
        for i in range(kit.pick(64, 28, 0)):
            s, a = 0.18 + 0.62 * (i + shuffle.random()) / kit.pick(64, 28, 1), shuffle.uniform(0, 2 * math.pi)
            # None where the face is.
            if abs(math.sin(a) + 1) < 0.35 and s > 0.42:
                continue
            bumps.append(place((bend(s) + radius * math.cos(a), radius * math.sin(a), high * s)))
        body.copies(kit.ball((0.02, 0.02, 0.02), 10), plain("#4c9440", 0.35), bumps, tint=0.6, density=0.8)
    body.add(kit.tube([(bend(1), 0, high - 0.015), (bend(1) + 0.005, 0, high + 0.045), (bend(1) + 0.035, 0, high + 0.085)], [0.03, 0.022, 0.028], segments=16, along=10), plain("#7a8f3f", 0.6), tint=0.5)

    # The face.
    face = Group(kit, body.matrix @ place((bend(0.7), -radius * 0.985, high * 0.7)))
    dark = paint("charcoal", 0.07, edges=0.0)
    steps = kit.pick(8, 5, 2)
    for side in (-1, 1):
        lens = []
        for cx, cz, start in ((0.052, 0.034, 0), (-0.056, 0.034, 90), (-0.036, -0.03, 180), (0.036, -0.03, 270)):
            lens += [(cx + 0.034 * math.cos(math.radians(start + 90 * i / steps)), cz + 0.034 * math.sin(math.radians(start + 90 * i / steps))) for i in range(steps + 1)]
        spot = place((side * 0.1, -0.012, 0), z=side * 14)
        face.add(kit.plate([(x * 1.13, z * 1.14) for x, z in lens], 0.026, 0.008, 3), shine, matrix=spot, tint=0.6)
        face.add(kit.plate(lens, 0.03, 0.007, 3), dark, matrix=spot @ place((0, -0.006, 0)), tint=0.4)
        face.add(kit.box((0.012, 0.004, 0.07), 0.002, 1), paint("#f4fbff", 0.1, edges=0.0), matrix=spot @ place((-0.034, -0.0215, 0.006), y=28), tint=0.8)
        face.add(kit.tube([(side * 0.183, 0.014, 0.03), (side * 0.2, 0.09, 0.03), (side * 0.192, 0.185, 0.025), (side * 0.182, 0.235, -0.02)], [0.0105, 0.0105, 0.012], segments=12, along=20), shine, tint=0.6)
    face.add(kit.tube([(-0.036, -0.016, 0.022), (0, -0.024, 0.032), (0.036, -0.016, 0.022)], [0.0105, 0.0105], segments=12, along=10), shine, tint=0.6)
    smile = [(x, math.sqrt(max(0.0, 1 - (x / radius) ** 2)) * -radius + radius * 0.985 - 0.004, z) for x, z in ((-0.075, -0.135), (-0.045, -0.163), (0.0, -0.176), (0.05, -0.16), (0.09, -0.118))]
    face.add(kit.tube(smile, [0.008, 0.012, 0.012, 0.008], segments=12, along=24), plain("#1c3f20", 0.5), tint=0.4)
    # Arms, one on the ice and one that gives a wave.
    for path in ([(-0.16, -0.03, 0.47), (-0.27, -0.06, 0.44), (-0.31, -0.08, 0.35), (-0.27, -0.09, 0.27)], [(0.2, -0.02, 0.5), (0.3, -0.05, 0.5), (0.365, -0.07, 0.6), (0.37, -0.09, 0.72)]):
        body.add(kit.tube(path, [0.026, 0.023, 0.022, 0.024], segments=16, along=22), peel(), mask=0.1, tint=0.6)
        body.add(kit.ball((0.085, 0.07, 0.085), 24), peel(), at=path[-1], mask=0.2, tint=0.7)
    x, y, z = 0.37, -0.09, 0.72
    body.add(kit.tube([(x - 0.02, y, z + 0.02), (x - 0.035, y - 0.005, z + 0.09)], [0.017, 0.014], segments=12, along=3), peel(), mask=0.2, tint=0.7)
    body.add(kit.ball((0.028, 0.028, 0.03), 12), peel(), at=(x - 0.036, y - 0.005, z + 0.092), mask=0.2, tint=0.7)

    # Ice, and slices of a friend.
    for x, y, z, size, turn, lean in ((-0.27, -0.09, 0.115, 0.235, 18, 0), (-0.13, -0.29, 0.085, 0.17, -28, 0), (0.28, 0.12, 0.1, 0.2, 40, 0), (-0.2, 0.22, 0.1, 0.2, 60, 0)):
        group.add(kit.box((size,) * 3, 0.026, 4, 0.006), ice(), at=(x, y, TOP + z), turn=(lean, 0, turn), tint=0.7)
    cut(kit, Group(kit, place((0.2, -0.27, TOP + 0.022))), 0.13, 0.044)
    cut(kit, Group(kit, place((0.275, -0.13, TOP + 0.125), x=62, z=28)), 0.13, 0.044)
