"""A round tent of hides over long poles, painted with animals, with a fur inside its door."""

import math

from kit import paint, plain
from shop import HERE, put, spot
from stoneage import CHALK, RED, YELLOW, hide, paint_on, pole
from garden import stones


def build(kit):
    r, top = 1.5, 3.0
    n = kit.pick(72, 40, 20)
    rows = kit.pick(16, 9, 5)
    vertices, faces = [], []
    ribs = 10
    for j in range(rows + 1):
        t = j / rows
        for i in range(n + 1):
            # The door is at the front, and its flaps open out.
            a = -math.pi / 2 + math.radians(17 + (360 - 34) * i / n)
            if t > 0.62:
                share = min(1, (t - 0.62) / 0.12)
                a = -math.pi / 2 + math.radians(17 * (1 - share) + (360 - 34 * (1 - share)) * i / n)
            sag = 0.05 * (0.5 - 0.5 * math.cos(ribs * (a + math.pi / 2))) * math.sin(math.pi * min(1, t + 0.1))
            q = r * (1 - t) ** 0.94 + 0.16 * t - sag
            vertices.append((q * math.cos(a), q * math.sin(a), 0.02 + top * 0.94 * t))
    for j in range(rows):
        for i in range(n):
            a = j * (n + 1) + i
            faces.append((a, a + 1, a + n + 2, a + n + 1))
    skin = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.045, "offset": 0}))
    put(kit, HERE, skin, hide("#d1a06a", "#b07a4c"), tint=0.55)
    for i in range(ribs):
        a = -math.pi / 2 + 2 * math.pi * i / ribs + (math.pi / ribs if i == 0 else 0)
        lean = 0.12
        tip = (-0.23 * math.cos(a), -0.23 * math.sin(a), 3.42)
        pole(kit, (0.06 * math.cos(a), 0.06 * math.sin(a), 2.66), tip, 0.036)
    put(kit, HERE, kit.lathe([(0.19, 2.7), (0.235, 2.72), (0.235, 2.8), (0.18, 2.82)], 30), plain("#efdcb4", 0.9), tint=0.5)
    put(kit, HERE, kit.lathe([(0.0, 0.03), (1.48, 0.03), (1.48, 0.0), (0.0, 0.0)], 40), hide("#8f6242", "#6f4a35"), tint=0.3)
    put(kit, HERE, kit.ball((0.95, 0.9, 0.2), 24), hide("#f0e6d6", "#d8c8b0"), (0, -1.0, 0.08), tint=0.6)
    # A band of paint and animals round the sides.
    for a, kind, wide, colour in ((-42, "bull", 0.86, RED), (42, "deer", 0.8, "#6d4a35"), (90, "bull", 0.8, YELLOW), (-90, "deer", 0.8, RED), (-135, "bull", 0.8, "#6d4a35"), (140, "hand", 0.5, CHALK), (180, "deer", 0.8, RED)) if kit.detail != "low" else ((-42, "bull", 0.86, RED), (42, "deer", 0.8, "#6d4a35")):
        paint_on(kit, skin, spot((0, 0, 0), (0, 0, a)), 0.55, kind, wide, colour, kit.pick(0.1, 0.16, 0.3))
    # Stones hold its edge down, and a toggle of bone closes the door.
    stones(kit, [((1.46 * math.cos(math.radians(a)), 1.46 * math.sin(math.radians(a)), 0.07), (0.26, 0.2, 0.17), a) for a in range(-62, 250, 26)], 7)
    for z in (1.98, 2.2) if kit.detail != "low" else ():
        q = -(r * (1 - z / 2.82) ** 0.94 + 0.16 * z / 2.82) - 0.0
        put(kit, spot((0, q, z), (28, 90, 0)), kit.rod(0.024, 0.24, 10, 0.01), paint("#efe3c8", 0.6), tint=0.6)
