"""A small yellow submarine for looking at the reef, with a glass bow, a periscope and two grippers."""

import math

from harbour import porthole
from kit import metal, paint, plain
from robots import glow
from shop import HERE, put, spot
from snow import nub


def build(kit):
    yellow, red, steel, dark = paint("#f4c23f", 0.3), paint("#e8705a", 0.35), metal("steel", 0.34), paint("#4a4658", 0.5)
    z = 1.56
    # The hull lies along y, with its glass bow at the front.
    lie = spot((0, 0, z), (90, 0, 0))
    steps = kit.pick(9, 6, 3)
    stern = [(1.14 * math.cos(math.pi / 2 * i / steps), -1.0 - 1.35 * math.sin(math.pi / 2 * i / steps)) for i in range(steps + 1)]
    put(kit, lie, kit.lathe([(0.0, -2.35), *[(max(0.12, r), q) for r, q in reversed(stern[:-1])], (1.16, 0.6), (1.08, 1.2), (0.0, 1.2)], kit.pick(64, 38, 18), sharp=60), yellow, tint=0.55, grain=2)
    glass = [(1.0 * math.cos(math.pi / 2 * i / steps), 1.16 + 0.86 * math.sin(math.pi / 2 * i / steps)) for i in range(steps + 1)]
    put(kit, lie, kit.lathe([(0.0, 1.1), *glass[:-1], (0.0, 2.02)], kit.pick(48, 30, 16), sharp=80), paint("#9fd6de", 0.06, edges=0), tint=0.7)
    put(kit, lie, kit.lathe([(0.98, 1.08), (1.16, 1.06), (1.18, 1.12), (1.18, 1.24), (1.12, 1.3), (0.98, 1.3)], kit.pick(56, 34, 18), sharp=50), steel, tint=0.6)
    for i in range(kit.pick(12, 12, 0)):
        a = math.pi / 6 * i
        put(kit, lie, nub(kit, (0.1, 0.1, 0.07), 10), plain("#6d7482", 0.5), (1.1 * math.cos(a), 1.1 * math.sin(a), 1.3), density=0.6)
    for a in (0, 60, 120):
        q = [(1.015 * math.cos(math.pi * i / 16) * math.cos(math.radians(a)), 1.015 * math.cos(math.pi * i / 16) * math.sin(math.radians(a)), 1.16 + 0.875 * math.sin(math.pi * i / 16)) for i in range(17)]
        put(kit, lie, kit.tube(q, [0.034, 0.034], 8, kit.pick(20, 14, 8)), steel, tint=0.6)
    for q in (0.62, -0.95):
        put(kit, lie, kit.lathe([(1.12, q - 0.09), (1.2, q - 0.07), (1.2, q + 0.07), (1.12, q + 0.09)], kit.pick(56, 34, 18), sharp=50), red, tint=0.5)
    for s in (-1, 1):
        for y in (-0.14, 0.42):
            b = spot((s * 1.13, y, z + 0.12), (0, 0, 0)) @ spot(turn=(0, s * 90, 0))
            porthole(kit, b, 0.21, "steel", "#4d7a94")
        # Skids, lamps, fins and arms.
        put(kit, HERE, kit.tube([(s * 0.86, -1.5, 0.26), (s * 0.86, -1.3, 0.12), (s * 0.86, 1.1, 0.12), (s * 0.86, 1.36, 0.26)], [0.12, 0.12], 14, 16), dark, tint=0.5)
        for y in (-0.8, 0.6):
            put(kit, HERE, kit.tube([(s * 0.86, y, 0.14), (s * 0.66, y, 0.78)], [0.075, 0.075], 12, 1), dark, tint=0.5)
        put(kit, spot((s * 0.78, -1.32, z + 0.92), (100, 0, s * 10)), kit.lathe([(0.0, 0.2), (0.17, 0.2), (0.21, 0.16), (0.2, -0.06), (0.1, -0.16), (0.0, -0.18)], 28, sharp=50), red, tint=0.5)
        put(kit, spot((s * 0.79, -1.53, z + 0.89), (100, 0, s * 10)), kit.lathe([(0.0, 0.03), (0.15, 0.015), (0.16, 0.0), (0.0, 0.0)], 24), glow("#fff3c4"), tint=0.6)
        put(kit, spot((s * 1.1, 1.36, z), (0, 0, 0)), kit.box((0.76, 0.62, 0.13), 0.05, 3), red, tint=0.5)
        put(kit, HERE, kit.tube([(s * 0.76, -1.0, z - 0.8), (s * 0.94, -1.6, z - 0.95), (s * 0.7, -2.0, z - 0.84)], [0.085, 0.075], 12, 12), steel, tint=0.6)
        for k in (-1, 1):
            put(kit, HERE, kit.tube([(s * 0.7, -2.0, z - 0.84), (s * 0.7 + k * 0.17, -2.16, z - 0.84), (s * 0.7 + k * 0.05, -2.34, z - 0.84)], [0.05, 0.03], 10, 8), red, tint=0.6)
    put(kit, spot((0, 1.36, z + 0.94)), kit.box((0.13, 0.66, 0.76), 0.05, 3), red, tint=0.5)
    put(kit, spot((0, 1.36, z - 0.9)), kit.box((0.13, 0.62, 0.5), 0.05, 3), red, tint=0.5)
    # The propeller, in a ring.
    put(kit, spot((0, 2.34, z), (90, 0, 0)), kit.ring(0.52, 0.12, kit.pick(44, 28, 16), 12), dark, tint=0.5)
    for i in range(4):
        blade = kit.ball((0.44, 0.2, 0.06), 16)
        put(kit, spot((0, 2.38, z), (90, 0, 0)) @ spot(turn=(0, 0, 90 * i + 20)) @ spot((0.27, 0, 0), (28, 0, 0)), blade, metal("#e0a63e", 0.3, 0.75), tint=0.6)
    put(kit, spot((0, 2.4, z)), nub(kit, (0.22, 0.34, 0.22), 18), steel, tint=0.6)
    # The tower, its hatch and the periscope.
    tower = kit.lathe([(0.0, 0.9), (0.62, 0.9), (0.6, 1.62), (0.66, 1.66), (0.66, 1.76), (0.58, 1.8), (0.0, 1.82)], kit.pick(44, 28, 16), sharp=50)
    for v in tower.vertices:
        v.co.y *= 1.3
    put(kit, spot((0, 0.3, z)), tower, yellow, tint=0.6)
    for s in (-1, 0, 1):
        porthole(kit, spot((s * 0.42, -0.42 + 0.17 * abs(s), z + 1.32), (90, 0, s * 38)), 0.14, "steel", "#4d7a94")
    put(kit, spot((0.0, 0.34, z + 1.8)), kit.lathe([(0.0, 0.1), (0.3, 0.08), (0.36, 0.03), (0.36, 0.0), (0.0, 0.0)], 30, sharp=50), red, tint=0.6)
    put(kit, HERE, kit.tube([(0.26, 0.78, z + 1.72), (0.26, 0.78, z + 2.5), (0.26, 0.74, z + 2.62), (0.26, 0.52, z + 2.64)], [0.07, 0.07], 14, 16), steel, tint=0.6)
    put(kit, spot((0.26, 0.5, z + 2.64), (90, 0, 0)), kit.rod(0.08, 0.05, 18, 0.01), glow("#9fe3df"), tint=0.6)
