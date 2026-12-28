"""A pond with three koi, a stone lantern, a bamboo spout and maple leaves on the water."""

import math
import random

from city import water
from garden import blade_leaf, pebble, stones
from kit import paint, plain
from shop import HERE, put, spot, stock
from sushi import bamboo


def koi(kit, base, first, second):
    """A carp seen from above. It swims along -x with a bend in its tail."""
    bend = lambda t: 0.09 * math.sin((t - 0.3) * 3.4) * t
    line = [(-0.4 + 0.8 * t, bend(t), 0) for t in (0.0, 0.08, 0.25, 0.5, 0.75, 1.0)]
    data = kit.tube(line, [0.05, 0.1, 0.13, 0.125, 0.075, 0.025], kit.pick(18, 18, 14), kit.pick(22, 16, 11))
    put(kit, base, data, plain(first, 0.25), tint=0.6)
    for t, size in ((0.1, 0.15), (0.42, 0.21), (0.74, 0.13)):
        put(kit, base, kit.ball((size * 1.5, size * 1.15, 0.12), kit.pick(18, 18, 12)), plain(second, 0.25), (-0.4 + 0.8 * t, bend(t) + 0.012, 0.062 if t < 0.5 else 0.03), tint=0.55)
    fin = plain("#fdeadb", 0.35)
    put(kit, base, kit.plate([(0.0, 0.0), (0.2, 0.12), (0.15, 0.0), (0.2, -0.12)], 0.02, 0.006, 1), fin, (0.38, bend(1.0), 0), (90, 0, 14), tint=0.6)
    for side in (-1, 1):
        put(kit, base, kit.ball((0.16, 0.09, 0.02), kit.pick(14, 14, 10)), fin, (-0.13, side * 0.15 + bend(0.33), 0.02), (0, 0, side * 38), tint=0.6)
        # Too small to see from as far away as the lowest detail is used.
        if kit.pick(True, True, False):
            put(kit, base, kit.ball((0.04, 0.03, 0.04), 10), plain("#34303a", 0.3), (-0.34, side * 0.075, 0.045), tint=0.5)


def lamp(kit, base):
    """A stone lantern with a snow-viewing roof."""
    grey = pebble("#b9b2a6", "#8f897e")
    put(kit, base, kit.lathe([(0.0, 0.0), (0.2, 0.0), (0.18, 0.08), (0.09, 0.12), (0.08, 0.3), (0.2, 0.36), (0.2, 0.4), (0.0, 0.4)], 24, sharp=40), grey, tint=0.5)
    put(kit, base, kit.box((0.24, 0.24, 0.2), 0.02, 2), grey, (0, 0, 0.49), tint=0.6)
    for turn in range(0, 360, 90):
        put(kit, base @ spot((0, 0, 0.49), (0, 0, turn)), kit.box((0.12, 0.02, 0.12), 0.006, 1), paint("#ffd98a", 0.4), (0, -0.116, 0), tint=0.7)
    put(kit, base, kit.lathe([(0.3, 0.57), (0.31, 0.61), (0.17, 0.67), (0.05, 0.71), (0.0, 0.71)], kit.pick(24, 24, 20), sharp=40), grey, tint=0.55)
    put(kit, base, kit.ball((0.09, 0.09, 0.11), 14), grey, (0, 0, 0.74), tint=0.6)


def build(kit):
    kit.double_sided = True
    shuffle = random.Random(21)
    kit.add(kit.lathe([(1.66, 0.0), (1.66, 0.18), (1.5, 0.22), (1.4, 0.0)], kit.pick(64, 64, 40)), pebble("#7f766c", "#635a52"), tint=0.4, density=0.4)
    kit.add(kit.lathe([(1.64, 0.235), (1.0, 0.24), (0.0, 0.24)], kit.pick(64, 64, 40)), water("#2f8fa8", "#9fdbe0"), tint=0.5, density=0.8)
    ring = []
    for i in range(21):
        a = 360 * i / 21 + shuffle.uniform(-2, 2)
        size = shuffle.uniform(0.9, 1.2)
        r = 1.67
        ring.append(((r * math.cos(math.radians(a)), r * math.sin(math.radians(a)), 0.16), (0.36 * size, 0.55, 0.36 * size), a))
    stones(kit, ring, 6, (("#a7a19c", "#827c7a"), ("#8f8a86", "#6c6764"), ("#b9ae9d", "#93897b")))
    moss = [((1.62 * math.cos(math.radians(a)), 1.62 * math.sin(math.radians(a)), 0.34), (0.4, 0.42, 0.16)) for a in (52, 64, 78, 92, 104, 196, 208)]
    kit.add(kit.blob(moss, 0.032, 3, kit.pick(1300, 480, 80)), plain("#6d9a3f", 0.95, 26.0, 0.012), tint=0.5)
    # The fish swim round just under the surface, so their backs show.
    for (x, y, turn, size), first, second in (((-0.55, -0.55, 150, 1.2), "#fdf3e6", "#ee6a2f"), ((0.62, -0.25, -80, 1.1), "#f4822e", "#fbe3c6"), ((0.0, 0.42, 20, 1.15), "#fdf3e6", "#d8402f")):
        koi(kit, spot((x, y, 0.235), (0, 0, turn), size), first, second)
    lamp(kit, spot((0.62, 1.28, 0.3), (0, 0, -20), 0.88))
    # Water runs from a bamboo spout.
    cane = bamboo("#a9b95a", "#7f9440")
    put(kit, HERE, kit.tube([(-1.2, 1.12, 0.1), (-1.2, 1.12, 0.86)], [0.065, 0.065], 16, 1), cane, tint=0.5)
    put(kit, HERE, kit.tube([(-1.42, 1.36, 0.82), (-0.68, 0.56, 0.62)], [0.052, 0.052], 16, 1), cane, tint=0.6)
    for share in (0.15, 0.5):
        put(kit, HERE, kit.ring(0.056, 0.012, 18, 8), cane, (-1.42 + 0.74 * share, 1.36 - 0.8 * share, 0.82 - 0.2 * share), (79.6, 0, 42.8), tint=0.3, density=0.7)
    put(kit, HERE, kit.tube([(-0.69, 0.57, 0.6), (-0.64, 0.51, 0.52), (-0.62, 0.49, 0.24)], [0.034, 0.03, 0.045], 12, 8), paint("#d8f1f6", 0.08, edges=0), tint=0.7)
    for r in (0.12, 0.2):
        put(kit, HERE, kit.ring(r, 0.012, kit.pick(28, 28, 18), 6), paint("#d8f1f6", 0.1, edges=0), (-0.62, 0.49, 0.24), tint=0.7, density=0.6)
    # Reeds, and red leaves that float.
    blades = [spot((1.5 * math.cos(math.radians(a)), 1.5 * math.sin(math.radians(a)), 0.22), (0, 0, shuffle.uniform(0, 360)), shuffle.uniform(0.6, 0.9)) for a in [shuffle.uniform(150, 182) for _ in range(kit.pick(24, 18, 4))]]
    stock(kit, lambda b: blade_leaf(kit, b, 0.78, 0.07, ("#3b7a35", "#7fb545"), 0.35), blades)

    def maple(b):
        points = []
        for i in range(10):
            a = math.radians(-70 + 320 * i / 9)
            r = 0.1 if i % 2 == 0 else 0.05
            points.append((r * math.sin(a), r * math.cos(a)))
        put(kit, b, kit.plate(points, 0.012, 0.003, 1), plain("#d8472f", 0.6), turn=(90, 0, 0), tint=0.5)

    stock(kit, maple, [spot((x, y, 0.247), (0, 0, t), 1.25) for x, y, t in ((0.2, -1.05, 20), (-1.05, 0.0, 120), (1.05, 0.5, 200), (0.35, 0.05, 80), (-0.2, -0.15, 300))])
