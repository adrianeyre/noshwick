"""A round house with a low wall of woven sticks and mud, and a tall thatched roof that almost reaches the ground."""

import math
import random

from kit import paint, plain
from plants import straw
from shop import HERE, put, spot
from snow import nub
from stoneage import CHALK, RED, hide, lashing, on_stone, painting, pole, rock
from garden import stones


def build(kit):
    r, wall = 2.1, 1.15
    n = kit.pick(80, 44, 22)
    door = 24
    vertices, faces = [], []
    for z in (0.0, wall * 0.5, wall):
        for i in range(n + 1):
            a = math.radians(-90 + door + (360 - 2 * door) * i / n)
            vertices.append((r * math.cos(a), r * math.sin(a), z))
    for j in range(2):
        for i in range(n):
            q = j * (n + 1) + i
            faces.append((q, q + 1, q + n + 2, q + n + 1))
    put(kit, HERE, kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.16, "offset": 0})), plain("#d9b586", 0.9, 9.0, 0.02), tint=0.55)
    count = kit.pick(22, 16, 10)
    for i in range(count):
        a = math.radians(-90 + door + (360 - 2 * door) * i / (count - 1))
        pole(kit, ((r + 0.1) * math.cos(a), (r + 0.1) * math.sin(a), 0), ((r + 0.08) * math.cos(a), (r + 0.08) * math.sin(a), wall + 0.1), 0.045)
    # The roof lies in thick rings of thatch.
    thatch = straw("#d8ac5e", (5.5, 5.5, 0.5), 0.16, 1.0, 0.012)
    rings = 7
    eaves, tip, low = 2.72, 0.2, 0.86
    top = 4.35
    # With fewer sides, the wall and the lintel would come through the thatch.
    seg = kit.pick(72, 40, 48)
    for k in range(rings):
        t0, t1 = k / rings, (k + 1) / rings
        ro, ri = eaves + (tip - eaves) * t0, eaves + (tip - eaves) * t1
        zo, zi = low + (top - low) * t0, low + (top - low) * t1
        profile = [(max(0.0, ri - 0.3), zi - 0.12), (ro - 0.16, zo - 0.02), (ro, zo), (ro + 0.02, zo + 0.09), (ri + 0.02, zi + 0.12), (max(0.0, ri - 0.3), zi + 0.1)]
        shape = kit.lathe(profile, seg, sharp=70)
        for v in shape.vertices:
            a = math.atan2(v.co.y, v.co.x)
            v.co.z += 0.03 * math.sin(a * 9 + k * 2) + 0.022 * math.sin(a * 17 + k * 5)
            # It lifts above the door.
            if k < 2:
                v.co.z += 0.34 * (1 - k * 0.5) * max(0, -math.sin(a)) ** 14
        put(kit, HERE, shape, thatch, tint=0.42 + 0.05 * (k % 3))
    put(kit, HERE, kit.lathe([(0.0, 4.86), (0.1, 4.82), (0.2, 4.6), (0.3, 4.3), (0.36, 4.2), (0.0, 4.2)], 28, sharp=60), thatch, tint=0.6)
    put(kit, spot((0, 0, 4.52)), kit.lathe([(0.2, -0.05), (0.27, -0.03), (0.27, 0.03), (0.2, 0.05)], 24), plain("#8d5c38", 0.8), tint=0.5)
    # Door posts, a lintel, and a hide drawn to one side.
    for s in (-1, 1):
        pole(kit, (s * 0.88, -2.0, 0), (s * 0.84, -2.06, 1.46), 0.085)
        lashing(kit, (s * 0.84, -2.06, 1.34), 0.12)
    pole(kit, (-0.98, -2.04, 1.4), (0.98, -2.04, 1.4), 0.08)
    put(kit, spot((-0.62, -2.0, 0.7), (0, 4, 8)), kit.box((0.42, 0.07, 1.24), 0.03, 3), hide("#b2743f", "#8f5534"), tint=0.55)
    put(kit, HERE, kit.lathe([(0.0, 0.03), (2.05, 0.03), (2.05, 0.0), (0.0, 0.0)], 40), plain("#7a5b45", 0.95), tint=0.3)
    put(kit, HERE, kit.box((1.5, 0.06, 1.4), 0.02, 1), plain("#4a3630", 0.95), (0, -1.5, 0.7), tint=0.2)
    stones(kit, [((x, -2.42 + 0.06 * abs(x), 0.05), (0.42, 0.34, 0.14), i * 50) for i, x in enumerate((-0.5, 0.0, 0.5))], 5)
    stones(kit, [(((r + 0.25) * math.cos(math.radians(a)), (r + 0.25) * math.sin(math.radians(a)), 0.1), (0.38, 0.3, 0.26), a) for a in range(-60, 241, 20)], 8)
    for a, kind, colour in ((-52, "hand", RED), (52, "hand", CHALK)) if kit.detail != "low" else ():
        painting(kit, spot((0, 0, 0.28), (0, 0, a)) @ spot((0, -r - 0.09, 0)), kind, 0.44, colour)
