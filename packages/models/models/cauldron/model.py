"""A round iron cauldron of bubbling green soup on a small wood fire, with a wooden ladle."""

import math

from haunted import iron
from kit import plain, wood
from shop import HERE, put, spot
from snow import nub


def build(kit):
    look, soup = iron("#4b4853"), plain("#8fc552", 0.18, 8.0, 0.01, 0.1)
    belly = kit.curve([(-0.3, 0, 0.31), (0.0, 0, 0.29), (0.3, 0, 0.32), (0.6, 0, 0.46), (0.755, 0, 0.74), (0.725, 0, 1.0), (0.6, 0, 1.18)], kit.pick(42, 24, 12))
    belly = [(p.x, p.z) for p in belly if p.x > 0.01]
    put(kit, HERE, kit.lathe([(0.0, 0.29), *belly, (0.62, 1.24), (0.74, 1.28), (0.74, 1.35), (0.62, 1.36), (0.55, 1.28), (0.0, 1.26)], kit.pick(56, 56, 72), sharp=60, radius=0.01), look, tint=0.5)
    put(kit, HERE, kit.lathe([(0.0, 1.3), (0.3, 1.3), (0.58, 1.27), (0.58, 1.24), (0.0, 1.24)], kit.pick(48, 48, 64)), soup, tint=0.6)
    for i, (x, y, r) in enumerate(((0.1, -0.2, 0.26), (-0.24, 0.02, 0.2), (0.22, 0.18, 0.18), (-0.1, 0.3, 0.14), (-0.12, -0.36, 0.13), (0.36, -0.08, 0.12))[: kit.pick(6, 5, 4)]):
        put(kit, HERE, nub(kit, (r, r, r), 18), soup, (x, y, 1.31), tint=0.75)
    for i in range(3):
        a = math.radians(90 + 120 * i)
        put(kit, HERE, kit.tube([(0.5 * math.cos(a), 0.5 * math.sin(a), 0.5), (0.62 * math.cos(a), 0.62 * math.sin(a), 0.2), (0.66 * math.cos(a), 0.66 * math.sin(a), 0.0)], [0.09, 0.07, 0.08], kit.pick(12, 8, 5), kit.pick(7, 4, 3)), look, tint=0.45)
    for s in (-1, 1):
        put(kit, spot((s * 0.78, 0, 1.08), (90, 0, 90)), kit.ring(0.12, 0.05, kit.pick(24, 16, 8), kit.pick(9, 6, 4)), look, tint=0.6)
    # Logs with small, round flames.
    log, end = wood("dark oak"), plain("#d9a566", 0.8)
    for i in range(5):
        a = 36 + 72 * i
        b = spot((0, 0, 0.09), (0, 0, a)) @ spot((0.33, 0, 0), (0, 84, 0))
        put(kit, b, kit.rod(0.085, 0.46, kit.pick(14, 9, 6), 0.02), log, tint=0.5)
        put(kit, b, kit.rod(0.066, 0.475, kit.pick(14, 9, 6), 0.004), end, tint=0.6)
    for i in range(kit.pick(6, 5, 4)):
        a = 1.05 * i
        q, high = 0.24 + 0.05 * (i % 2), 0.24 + 0.06 * (i % 3)
        put(kit, spot((q * math.cos(a), q * math.sin(a), 0.08)), kit.lathe([(0.0, 0.0), (0.08, 0.05), (0.09, 0.1), (0.04, 0.2), (0.0, high + 0.04)], kit.pick(14, 9, 6)), plain("#f7952f" if i % 2 else "#ffc545", 0.35, creases=0.0), tint=0.6)
    ladle = wood("oak")
    put(kit, HERE, kit.tube([(0.2, 0.05, 1.28), (0.42, 0.26, 1.5), (0.56, 0.42, 1.76)], [0.034, 0.03], kit.pick(10, 7, 5), kit.pick(8, 4, 3)), ladle, tint=0.6)
    put(kit, HERE, nub(kit, (0.1, 0.1, 0.1), 14), ladle, (0.56, 0.42, 1.77), tint=0.7)
