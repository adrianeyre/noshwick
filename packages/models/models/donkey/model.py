"""A grey donkey with two reed panniers full of bread, the animal that carried Egypt's goods."""

import math

from bedroom import wicker
from creatures import coat, eyes, leg
from egypt import BLUE, GOLD, RED
from harbour import rope
from kit import plain
from shop import HERE, put, spot, stock
from snow import nub


def build(kit):
    grey, pale, dark = coat("#a79c98"), coat("#e9dfd3"), plain("#4a4048", 0.7)
    body = [((0, 0.1, 1.05), (0.68, 1.1, 0.66)), ((0, 0.5, 1.08), (0.66, 0.6, 0.66)), ((0, -0.32, 1.08), (0.6, 0.6, 0.66)), ((0, -0.62, 1.3), (0.34, 0.46, 0.56)), ((0, -0.76, 1.52), (0.29, 0.38, 0.46))]
    kit.add(kit.blob(body, 0.02, 16, kit.pick(4200, 1500, 320)), grey, tint=0.5, grain=1)
    head = [((0, -0.88, 1.72), (0.34, 0.42, 0.4)), ((0, -1.08, 1.58), (0.26, 0.34, 0.3))]
    kit.add(kit.blob(head, 0.014, 8, kit.pick(1700, 600, 150)), grey, tint=0.55, density=1.4)
    kit.add(kit.blob([((0, -1.22, 1.48), (0.27, 0.26, 0.26)), ((0, -1.24, 1.42), (0.25, 0.2, 0.18))], 0.013, 6, kit.pick(1100, 400, 100)), pale, tint=0.6, density=1.4)
    eyes(kit, [((side * 0.15, -1.0, 1.74), (side, -0.6, 0.1)) for side in (-1, 1)], 0.95)
    for side in (-1, 1):
        ear = kit.ball((0.13, 0.08, 0.5), 20)
        for v in ear.vertices:
            v.co.x *= 1.0 - 0.7 * max(0, v.co.z / 0.5)
        kit.add(ear, grey, at=(side * 0.15, -0.8, 2.07), turn=(-10, side * 16, side * 14), tint=0.5)
        if kit.detail != "low":
            kit.add(kit.ball((0.075, 0.04, 0.36), 14), plain("#e0b9a8", 0.8), at=(side * 0.155, -0.835, 2.06), turn=(-10, side * 16, side * 14), tint=0.4)
            kit.add(kit.ball((0.045, 0.02, 0.035), 10), dark, at=(side * 0.06, -1.345, 1.5), density=0.6)
        for y, back in ((-0.42, 0), (0.62, 1)):
            points = [(side * 0.165, y, 1.02), (side * 0.2, y + 0.06 * back, 0.48), (side * 0.2, y + 0.02 * back, 0.1)]
            leg(kit, points, [0.12, 0.085, 0.062], grey, dark, 0.085)
    if kit.detail != "low":
        kit.add(kit.tube([(-0.07, -1.33, 1.39), (0, -1.355, 1.375), (0.07, -1.33, 1.39)], [0.007, 0.007], 6, 8), dark, density=0.6)
    # Mane, the dark cross over the shoulders, and the tail.
    for i in range(kit.pick(9, 9, 4)):
        t = i / (kit.pick(9, 9, 4) - 1)
        kit.add(nub(kit, (0.09, 0.16, 0.17), 12), dark, at=(0, -0.92 + 0.56 * t, 1.94 - 0.42 * t - 0.12 * t * t), turn=(-35, 0, 0), tint=0.4)
    kit.add(kit.tube([(0, 0.76, 1.16), (0, 0.92, 1.0), (0, 0.95, 0.72)], [0.045, 0.035, 0.03], 10, 8), grey, tint=0.5)
    kit.add(nub(kit, (0.12, 0.12, 0.3), 14), dark, at=(0, 0.95, 0.58), tint=0.4)
    # A woven blanket and two panniers.
    vertices, faces = [], []
    n, rows = kit.pick(20, 12, 8), kit.pick(8, 5, 3)
    for j in range(rows + 1):
        for i in range(n + 1):
            a = math.radians(-112 + 224 * i / n)
            vertices.append((0.385 * math.sin(a), -0.18 + 0.72 * j / rows, 1.07 + 0.375 * math.cos(a)))
    faces = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(rows) for i in range(n)]
    cloth = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.03, "offset": 0}))
    kit.add(cloth, plain(RED, 0.9, 50.0, 0.002), tint=0.5)
    for y in (-0.16, 0.52):
        arc = [(0.408 * math.sin(math.radians(a)), y, 1.07 + 0.398 * math.cos(math.radians(a))) for a in range(-108, 109, 24)]
        kit.add(kit.tube(arc, [0.022, 0.022], 6, 18), plain(GOLD if y > 0 else BLUE, 0.85), density=0.8)
    straw = wicker("#d9b063")
    for side in (-1, 1):
        b = spot((side * 0.5, 0.18, 0.72))
        basket = kit.lathe([(0.0, 0.0), (0.17, 0.0), (0.25, 0.26), (0.25, 0.4), (0.22, 0.4), (0.2, 0.3), (0.0, 0.28)], 32, sharp=60)
        for v in basket.vertices:
            v.co.x *= 0.72
            v.co.y *= 1.25
        put(kit, b, basket, straw, tint=0.5)
        rope(kit, [(side * 0.62, 0.0, 1.1), (side * 0.42, 0.06, 1.34), (0, 0.08, 1.475), (-side * 0.42, 0.06, 1.34)], 0.018, along=16, around=6)
    loaf = lambda b: put(kit, b, nub(kit, (0.17, 0.26, 0.15), 14), plain("#cf8f4a", 0.7), tint=0.5)
    stock(kit, loaf, [spot((side * 0.5 + dx, 0.18 + dy, 1.12 + dz), (0, 0, t)) for side in (-1, 1) for dx, dy, dz, t in ((0, -0.16, 0, 20), (0.02, 0.05, 0.05, 80), (-0.02, 0.2, 0.0, -30))])
