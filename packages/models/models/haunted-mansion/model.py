"""The crooked old mansion: a tall front with a porch, a round tower, sagging roofs, lit windows and a waving ghost."""

import math

from haunted import BONE, GLOW, PLUM, boards, brass, cobweb, curl, finial, happy_face, iron, roof, slates, window
from kit import paint, plain, wood
from shop import HERE, put, spot
from snow import nub
from stoneage import rock

FRAME = "#efe2c4"


def gable(kit, base, wide, high, deep, wall, tile, frame):
    """A steep dormer with a window, that faces -y."""
    fine = kit.pick(3, 2, 1)
    put(kit, base, kit.plate([(-wide / 2, 0), (wide / 2, 0), (wide / 2, high * 0.5), (0, high), (-wide / 2, high * 0.5)], deep, 0.02, fine), wall, (0, deep / 2, 0), tint=0.55)
    window(kit, base @ spot((0, -0.02, 0.16)), wide * 0.44, high * 0.5, FRAME)
    long = math.hypot(wide / 2 + 0.14, high * 0.5 * (1 + 0.28 / wide))
    lean = math.degrees(math.atan2(high * 0.5, wide / 2))
    for s in (-1, 1):
        middle = (s * (wide / 4 + 0.05), deep / 2 - 0.06, high * 0.75 + 0.01)
        put(kit, base @ spot(middle, (0, s * lean, 0)), kit.box((long, deep + 0.24, 0.1), 0.03, fine), tile, tint=0.5)
        put(kit, base @ spot((middle[0], -0.17, middle[2]), (0, s * lean, 0)), kit.box((long, 0.06, 0.14), 0.02, 1), frame, tint=0.6)


def build(kit):
    wall, tile, cream = boards("#86aba2"), slates(), paint(FRAME, 0.55)
    stone, dark, oak = rock("#a8a29c", "#7f7a80", "#7f9f52", 0.4), iron(), wood("dark oak")
    fine = kit.pick(3, 2, 1)
    put(kit, HERE, kit.box((5.6, 3.5, 0.4), 0.08, fine), stone, (0.1, 0.36, 0.2), tint=0.45)
    # The main house leans one way and its upper floor the other.
    b = spot((0.45, 0.35, 0.38), (0, -1.4, 0))
    put(kit, b, kit.box((4.2, 3.0, 1.9), 0.05, fine), wall, (0, 0, 0.93), tint=0.5)
    put(kit, b, kit.box((4.44, 3.24, 0.16), 0.05, fine), cream, (0, 0, 1.88), tint=0.55)
    u = b @ spot((0, 0, 1.94), (0, 2.6, 0))
    put(kit, u, kit.box((3.9, 2.8, 1.2), 0.05, fine), wall, (0, 0, 0.58), tint=0.55)
    for x in (-1, 1):
        for y in (-1, 1):
            put(kit, b, kit.box((0.18, 0.18, 1.9), 0.04, fine), cream, (x * 2.08, y * 1.48, 0.93), tint=0.5)
            put(kit, u, kit.box((0.16, 0.16, 1.2), 0.04, fine), cream, (x * 1.93, y * 1.38, 0.58), tint=0.5)
    put(kit, u, kit.box((4.2, 3.1, 0.16), 0.05, fine), cream, (0, 0, 1.2), tint=0.55)
    roof(kit, u @ spot((0, 0, 1.3)), (4.6, 3.4), (2.3, 0.9), 1.3, tile, 0.6, (0.1, 0.0), rows=(9, 6, 3))
    ridge = u @ spot((0.1, 0, 2.6))
    put(kit, ridge, kit.box((2.4, 1.0, 0.08), 0.03, fine), cream, tint=0.5)
    for x in (-1.1, -0.55, 0.0, 0.55, 1.1) if kit.detail != "low" else (-1.1, 0.0, 1.1):
        put(kit, ridge @ spot((x, -0.42, 0.03)), kit.lathe([(0.0, 0.0), (0.03, 0.0), (0.03, 0.2), (0.06, 0.24), (0.0, 0.36)], kit.pick(9, 7, 5)), dark, density=0.7, tint=0.5)
    put(kit, ridge, kit.box((2.3, 0.04, 0.04), 0.01, 1), dark, (0, -0.42, 0.18), density=0.7, tint=0.5)
    # Dormers in the roof, and windows on every side.
    gable(kit, u @ spot((-0.86, -1.62, 1.3)), 1.0, 1.2, 0.95, wall, tile, cream)
    gable(kit, u @ spot((1.06, -1.62, 1.3)), 1.0, 1.2, 0.95, wall, tile, cream)
    for x in (-1.2, 0.1, 1.4):
        window(kit, u @ spot((x, -1.41, 0.12)), 0.56, 0.86, FRAME)
    for x in (-0.76, 1.44):
        window(kit, b @ spot((x, -1.51, 0.5)), 0.7, 1.06, FRAME, bars=(1, 1))
    for side, out, above, across, count in ((90, 2.1, 1.96, 0.8, 2), (180, 1.5, 1.41, 1.2, 3)):
        for i in range(count):
            x = across * (i - (count - 1) / 2) * (2 if count == 2 else 1)
            window(kit, b @ spot((0, 0, 0.5), (0, 0, side)) @ spot((x, -out - 0.01, 0)), 0.56, 1.0, FRAME, glow=(i + side) % 4 != 1)
            window(kit, u @ spot((0, 0, 0.12), (0, 0, side)) @ spot((x * 0.94, -above, 0)), 0.5, 0.82, FRAME, glow=i % 2 == 0)
    # The porch: steps, two posts, a roof and a front door.
    door = b @ spot((0.34, -1.5, 0.0))
    put(kit, door, kit.box((1.9, 1.0, 0.16), 0.04, fine), oak, (0, -0.5, 0.0), tint=0.5)
    for i in range(3):
        put(kit, spot((0.8, -1.9 - 0.2 * i, 0.3 - 0.11 * i)), kit.box((1.3, 0.34, 0.15), 0.03, fine), stone, tint=0.5 + 0.05 * i)
    put(kit, door @ spot((0, -0.02, 0.08)), kit.plate([(-0.52, 0), (0.52, 0), (0.52, 0.98), (0.36, 1.32), (0, 1.5), (-0.36, 1.32), (-0.52, 0.98)], 0.14, 0.03, fine), cream, tint=0.55)
    put(kit, door @ spot((0, -0.08, 0.08)), kit.plate([(-0.41, 0), (0.41, 0), (0.41, 0.95), (0.28, 1.22), (0, 1.37), (-0.28, 1.22), (-0.41, 0.95)], 0.1, 0.02, fine), paint("#b8453c", 0.4), tint=0.5)
    happy_face(kit, door @ spot((0, -0.15, 0.94)), 0.4, eye="#3b3440", apart=0.6, mouth=False)
    put(kit, door @ spot((0, -0.17, 0.72), (90, 0, 0)), kit.ring(0.09, 0.03, kit.pick(20, 14, 8), kit.pick(8, 6, 4)), brass(), tint=0.6)
    for x in (-0.86, 0.86):
        put(kit, door @ spot((x, -0.88, 0.08)), kit.lathe([(0.0, 0.0), (0.1, 0.0), (0.1, 0.1), (0.055, 0.16), (0.055, 1.24), (0.1, 1.32), (0.1, 1.4), (0.0, 1.4)], kit.pick(16, 11, 7), sharp=60), cream, tint=0.5)
        if kit.detail != "low":
            curl(kit, door @ spot((x, -0.88, 1.24)), 0.14, dark, 1 if x < 0 else -1, thick=0.024)
    roof(kit, door @ spot((0, -0.44, 1.56)), (2.2, 1.24), (1.3, 0.3), 0.44, tile, 0.4, rows=(5, 3, 2), thick=0.12)
    # A round tower with a tall pointed roof, which leans.
    t = spot((-1.98, -0.42, 0.36), (0, -2.4, 0))
    around = kit.pick(36, 24, 12)
    put(kit, t, kit.lathe([(0.0, 0.0), (0.92, 0.0), (0.88, 0.1), (0.86, 3.3), (1.0, 3.44), (1.0, 3.54), (0.0, 3.54)], around, sharp=40), wall, tint=0.5)
    for z in (0.08, 1.72, 3.36):
        put(kit, t, kit.lathe([(0.8, z - 0.06), (0.96, z - 0.05), (0.96, z + 0.05), (0.8, z + 0.06)], around, sharp=50), cream, tint=0.55)
    count = kit.pick(12, 8, 4)
    cone = [(0.0, 3.5), (1.16, 3.48)] + [(1.18 * (1 - i / count) ** 1.45 + 0.03, 3.54 + 1.72 * i / count) for i in range(count + 1)] + [(0.0, 5.27)]
    put(kit, t, kit.lathe(cone, around, sharp=50), tile, tint=0.5)
    finial(kit, t @ spot((0, 0, 5.2)), 0.42)
    for turn, z, glow in ((8, 0.7, True), (-44, 2.2, True), (22, 2.2, True), (-100, 0.7, False), (-110, 2.2, True), (190, 2.2, False)):
        window(kit, t @ spot((0, 0, z), (0, 0, turn)) @ spot((0, -0.87, 0)), 0.46, 0.86, FRAME, glow=glow, bars=(1, 1))
    # A chimney with a crooked pot.
    put(kit, u @ spot((1.5, 0.66, 1.5), (0, 5, 0)), kit.box((0.5, 0.5, 1.5), 0.04, fine), plain("#a5604c", 0.85, 12.0, 0.01), (0, 0, 0.6), tint=0.5)
    put(kit, u @ spot((1.5, 0.66, 1.5), (0, 5, 0)), kit.box((0.62, 0.62, 0.12), 0.03, fine), stone, (0, 0, 1.36), tint=0.55)
    put(kit, u @ spot((1.62, 0.66, 2.9), (0, 8, 0)), kit.lathe([(0.0, 0.0), (0.17, 0.0), (0.13, 0.26), (0.17, 0.32), (0.1, 0.32), (0.0, 0.2)], kit.pick(16, 11, 7), sharp=50), plain("#c97a4c", 0.8), tint=0.6)
    # A small ghost waves from the porch roof, and pumpkins stand by the steps.
    g = door @ spot((0.62, -0.62, 1.86), (0, 0, 14))
    sheet = plain("#eef3f2", 0.75)
    put(kit, g, kit.lathe([(0.0, 0.0), (0.24, 0.0), (0.25, 0.1), (0.2, 0.3), (0.19, 0.46), (0.12, 0.58), (0.0, 0.62)], kit.pick(24, 16, 9)), sheet, tint=0.6)
    for s in (-1, 1):
        put(kit, g, nub(kit, (0.14, 0.12, 0.2), 14), sheet, (s * 0.22, -0.05, 0.42 if s > 0 else 0.3), tint=0.6)
    happy_face(kit, g @ spot((0, -0.19, 0.42)), 0.26, apart=0.5, cheeks="#f0a89a")
    for x, y, r in ((-0.1, -1.86, 0.36), (-0.44, -1.72, 0.26), (1.74, -1.86, 0.4)):
        put(kit, HERE, kit.ball((r, r, r * 0.8), kit.pick(20, 14, 8)), plain("#ee7a22", 0.45), (x, y, r * 0.38), tint=0.55)
        put(kit, HERE, kit.tube([(x, y, r * 0.74), (x + 0.03, y, r * 0.98)], [0.035, 0.022], 7, 1), plain("#7f9f52", 0.8), tint=0.5)
        if kit.detail != "low":
            for s in (-1, 1):
                put(kit, HERE, nub(kit, (r * 0.18, r * 0.12, r * 0.22), 10), plain(GLOW, 0.3, creases=0.0), (x + s * r * 0.2, y - r * 0.45, r * 0.46), density=0.7)
    cobweb(kit, b @ spot((-1.98, -1.54, 1.76), (0, 90, 0)), 0.5)
