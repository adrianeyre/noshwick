"""A gardener's trug that holds a trowel, a hand fork, a glove and a ball of twine."""

import math

from garden import stem
from kit import metal, plain, wood
from shop import put, spot


def tool(kit, base, colour, fork):
    """A hand tool that lies along +x, with its handle at the origin."""
    put(kit, base, kit.lathe([(0.0, -0.15), (0.03, -0.145), (0.038, -0.1), (0.032, 0.0), (0.036, 0.09), (0.026, 0.13), (0.0, 0.135)][:: 1 if kit.detail != "low" else 2], 18, sharp=80), wood(colour, painted=True), turn=(0, 90, 0), tint=0.6)
    put(kit, base, kit.lathe([(0.031, -0.02), (0.031, 0.02), (0.0, 0.02)], 14), metal("#dba63f", 0.3, 0.7), (0.13, 0, 0), (0, 90, 0))
    steel = metal("#c4ccd2", 0.34, 0.55)
    put(kit, base, kit.tube([(0.13, 0, 0), (0.2, 0, 0.0), (0.25, 0, -0.03), (0.3, 0, -0.035)], [0.013, 0.013, 0.014, 0.016], 10, 8), steel)
    if fork:
        put(kit, base, kit.rod(0.014, 0.15, 10), steel, (0.3, 0, -0.035), (90, 0, 0))
        for y in (-0.065, 0, 0.065):
            put(kit, base, kit.tube([(0.3, y, -0.035), (0.38, y, -0.05), (0.5, y, -0.02)], [0.014, 0.013, 0.005], 8, 7) if kit.detail != "low" else stem(kit, [(0.3, y, -0.035), (0.5, y, -0.02)], 0.011), steel)
        return
    rows, across = kit.steps(8, 4), kit.steps(6, 4)
    vertices, faces = [], []
    for skin in (0.0, 0.012):
        for i in range(rows + 1):
            share = i / rows
            half = 0.072 * min(1, 0.55 + share * 2.2) * math.sqrt(max(0.004, 1 - max(0, share - 0.45) ** 2 / 0.304))
            for k in range(across + 1):
                v = 2 * k / across - 1
                vertices.append((0.27 + 0.26 * share, v * half, -0.055 + 0.045 * v * v * (1 - share * 0.4) + 0.02 * share + skin))
    n, m = across + 1, (rows + 1) * (across + 1)
    for i in range(rows):
        for k in range(across):
            a = i * n + k
            faces += [(a, a + 1, a + n + 1, a + n), (m + a, m + a + n, m + a + n + 1, m + a + 1)]
    edge = [k for k in range(n)] + [i * n + across for i in range(1, rows + 1)] + [rows * n + k for k in range(across - 1, -1, -1)] + [i * n for i in range(rows - 1, 0, -1)]
    faces += [(a, b, m + b, m + a) for a, b in zip(edge, edge[1:] + edge[:1])]
    put(kit, base, kit.mesh(vertices, faces), steel)


def build(kit):
    oak, dark = wood("#d9a35f"), wood("dark oak")
    # Thin boards that curve up at the sides, between two shaped ends.
    boards, radius = 7, 0.4
    for i in range(boards):
        angle = math.radians(-66 + 132 * i / (boards - 1))
        y, z = radius * 0.95 * math.sin(angle), 0.45 - (radius - 0.02) * math.cos(angle)
        kit.add(kit.box((1.12, 0.15, 0.024), 0.008, 2, bend=0.003), oak, at=(0, y, z), turn=(math.degrees(angle), 0, 0))
    steps = kit.steps(20, 8)
    for side in (-1, 1):
        arc = [(0.352 * math.sin(math.radians(-68 + 136 * i / steps)), 0.45 - 0.352 * math.cos(math.radians(-68 + 136 * i / steps))) for i in range(steps + 1)]
        kit.add(kit.plate(arc, 0.035, 0.008), dark, at=(side * 0.53, 0, 0), turn=(0, 0, 90))
    for x in (-0.36, 0.36):
        kit.add(kit.box((0.09, 0.56, 0.05), 0.014), dark, at=(x, 0, 0.03))
    # The handle goes right round.
    hoop = [(0, 0.41 * math.sin(a), 0.45 - 0.41 * math.cos(a) * (1.0 if math.cos(a) > 0 else 1.05)) for a in [math.radians(360 * i / 24) for i in range(25)]]
    kit.add(kit.tube([p for p in hoop], [0.027] * 25, 10, kit.pick(44, 28, 24), ridges=lambda angle, share: 1.0 if abs(math.sin(angle)) < 0.75 else 1.15), dark, density=0.8)
    tool(kit, spot((-0.42, -0.11, 0.33), (0, 17, -5)), "barn red", False)
    tool(kit, spot((-0.42, 0.12, 0.33), (0, 17, 5)), "sunshine", True)
    # A glove with a striped cuff, thrown over the edge.
    glove = plain("leaf", 0.8, 22.0, 0.002)
    base = spot((0.27, -0.259, 0.313), (-42, 0, 8))
    palm = [((0, 0, 0), (0.19, 0.2, 0.07)), ((0, 0.06, 0), (0.17, 0.12, 0.07))]
    for i, x in enumerate((-0.072, -0.025, 0.025, 0.072)):
        palm += [((x * 1.1, -0.1 - 0.035 * k, -0.003 * k), (0.056, 0.07, 0.05)) for k in range(4 if i in (1, 2) else 3)]
    palm += [((0.1 + 0.024 * k, 0.03 - 0.03 * k, 0), (0.06, 0.07, 0.05)) for k in range(3)]
    put(kit, base, kit.blob(palm, 0.011, 3, kit.pick(1300, 420, 90)), glove, tint=0.6)
    put(kit, base, kit.ball((0.21, 0.09, 0.09), 16), plain("cream", 0.85), (0, 0.13, 0))
    # Twine, wound in crossing turns.
    ball = spot((0.36, 0.14, 0.235))
    put(kit, ball, kit.ball((0.22, 0.22, 0.21), 20), plain("#d9b06a", 0.9, 24.0, 0.006))
    if kit.detail != "low":
        for i in range(kit.pick(9, 4, 0)):
            put(kit, ball, kit.ring(0.107, 0.009, 24, 6), plain("#e8c688", 0.9), turn=(i * 41, i * 67, 0), tint=0.4 + 0.05 * i)
