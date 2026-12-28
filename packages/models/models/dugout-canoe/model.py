"""A canoe hollowed from one tree trunk, with two paddles, a net and a catch of fish."""

import math

from harbour import fish, rope
from kit import plain
from shop import HERE, put, spot
from stoneage import hide


def build(kit):
    bark, inside = plain("#8a5a3a", 0.85, 14.0, 0.016), plain("#c8935c", 0.8, 20.0, 0.006)
    long, n, m = 5.2, kit.pick(44, 26, 14), kit.pick(18, 12, 8)
    for look, thin, floor in ((bark, 0.0, 0.0), (inside, 0.075, 0.12)):
        vertices, faces = [], []
        for j in range(n + 1):
            t = -1 + 2 * j / n
            half = 0.56 * (1 - abs(t) ** 3.2) ** 0.6 + 0.02 - thin
            half = max(0.004, half)
            rise = 0.24 * abs(t) ** 2.4
            deep = 0.72 - floor
            for i in range(m + 1):
                a = math.pi * i / m
                vertices.append((-math.cos(a) * half, t * (long / 2 - thin * 1.5), floor + rise * (1 - 0.0) + deep * (1 - math.sin(a) ** 0.75)))
        for j in range(n):
            for i in range(m):
                q = j * (m + 1) + i
                faces.append((q, q + 1, q + m + 2, q + m + 1))
        shell = kit.mesh(vertices, faces)
        if thin:
            # An open shape is turned to face outwards, but this one is only seen from inside.
            shell.flip_normals()
        put(kit, HERE, shell, look, tint=0.5, grain=1)
        if not thin:
            outer = vertices
        else:
            rim, at = [], []
            for j in range(n + 1):
                for side in (0, m):
                    rim += [outer[j * (m + 1) + side], vertices[j * (m + 1) + side]]
            for j in range(n):
                a = 4 * j
                rim_faces = [(a, a + 1, a + 5, a + 4), (a + 3, a + 2, a + 6, a + 7)]
                at += rim_faces
            put(kit, HERE, kit.mesh(rim, at), inside, tint=0.7, grain=1)
    for s in (-1, 1):
        put(kit, HERE, kit.tube([(0, s * 2.5, 0.3), (0, s * 2.565, 0.6), (0, s * 2.56, 0.95)], [0.075, 0.06, 0.05], 12, 6), bark, tint=0.5)
    for y in (-1.15, 1.05):
        put(kit, HERE, kit.box((0.98, 0.26, 0.07), 0.025, 2), inside, (0, y, 0.56), tint=0.6)
    wood = plain("#a9743f", 0.7, 30.0, 0.004)
    for x, y, turn in ((0.2, 0.0, 7), (-0.22, 0.1, -6)):
        b = spot((x, y, 0.72), (0, 0, turn))
        put(kit, b, kit.tube([(0, -1.2, 0), (0, 0.9, 0.0)], [0.032, 0.032], 10, 4), wood, tint=0.6)
        blade = kit.ball((0.26, 0.72, 0.05), 20)
        put(kit, b, blade, wood, (0, 1.12, 0), tint=0.6)
        put(kit, b, kit.tube([(-0.1, -1.22, 0), (0.1, -1.22, 0)], [0.03, 0.03], 10, 2), wood, tint=0.6)
    for i, (x, y, t) in enumerate(((0.04, -0.62, 80), (-0.12, -0.35, 100), (0.12, -0.2, 72))):
        fish(kit, spot((x, y, 0.4 + 0.03 * i), (0, 0, t)), 0.56, ("#6f93a8", "#8a8f6d", "#5f86a0")[i], "#efe9da", 0.6)
    put(kit, HERE, kit.blob([((0, 1.7, 0.5), (0.5, 0.5, 0.34)), ((0.1, 1.86, 0.56), (0.34, 0.34, 0.3)), ((-0.12, 1.6, 0.54), (0.36, 0.34, 0.3))], 0.025, 7, kit.pick(900, 340, 100)), hide("#c9a56f", "#a5804d"), tint=0.5)
    rope(kit, [(0, -2.5, 0.92), (0.0, -2.3, 0.98), (0.1, -2.0, 0.7), (-0.05, -1.7, 0.42)], 0.03, "#dcc08c", 14, around=6)
