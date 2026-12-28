"""A small round bat with big ears, on a leafy twig, holding its wings out."""

import math

from bedroom import fur
from haunted import happy_face
from kit import plain, wood
from reef import arm
from shop import HERE, put, spot
from snow import ear, nub


def build(kit):
    coat, wing = fur("#6b5a63", "#8f7a80"), plain("#a4606b", 0.6)
    z = 0.6
    put(kit, HERE, kit.ball((0.46, 0.42, 0.5), kit.pick(30, 20, 11)), coat, (0, 0, z), tint=0.55)
    put(kit, HERE, kit.ball((0.3, 0.12, 0.26), kit.pick(18, 12, 7)), fur("#c9b0a4", "#e0cbbd"), (0, -0.175, z - 0.1), tint=0.6)
    for s in (-1, 1):
        ear(kit, (s * 0.155, 0.0, z + 0.27), (0.2, 0.12, 0.36), coat, "#e59a94", (0, s * 20, 0), True)
        if kit.detail == "low":
            put(kit, spot((s * 0.155, -0.045, z + 0.24), (0, s * 20, 0)), nub(kit, (0.1, 0.06, 0.2)), plain("#e59a94", 0.7), tint=0.6)
        # A wing: skin between long fingers.
        edge = [(0.16, 0.1), (0.3, 0.2), (0.46, 0.24), (0.6, 0.18), (0.57, 0.02), (0.55, -0.1), (0.46, -0.03), (0.4, -0.16), (0.32, -0.08), (0.24, -0.18), (0.16, -0.1)]
        line = [(s * x, y) for x, y in edge]
        put(kit, spot((0, 0.03, z), (0, 0, -s * 12)), kit.plate(line if s > 0 else line[::-1], 0.035, 0.012, kit.pick(2, 1, 1)), wing, tint=0.55)
        for tip in kit.pick(((0.6, 0.18), (0.55, -0.1), (0.4, -0.16)), ((0.6, 0.18), (0.55, -0.1), (0.4, -0.16)), ((0.6, 0.18), (0.4, -0.16))):
            put(kit, spot((0, 0.0, z), (0, 0, -s * 12)), arm(kit, [(s * 0.3, 0, 0.2), (s * tip[0], 0, tip[1])], [0.018, 0.012], 6, 1), coat, tint=0.4, density=0.6)
        put(kit, HERE, nub(kit, (0.09, 0.14, 0.07), 12), plain("#a4606b", 0.6), (s * 0.09, -0.04, z - 0.25), tint=0.5)
    happy_face(kit, spot((0, -0.2, z + 0.05)), 0.42, apart=0.5, cheeks="#e59a94")
    bark = wood("dark oak")
    put(kit, HERE, kit.tube([(-0.42, 0, 0.27), (-0.1, 0.0, 0.31), (0.2, -0.02, 0.3), (0.46, 0.02, 0.36)], [0.05, 0.045, 0.03], kit.pick(12, 8, 5), kit.pick(12, 7, 3)), bark, tint=0.5)
    put(kit, HERE, kit.tube([(-0.1, 0.03, 0.3), (-0.02, 0.05, 0.14), (0.0, 0.02, 0.0)], [0.045, 0.05], kit.pick(12, 8, 5), kit.pick(7, 4, 3)), bark, tint=0.45)
    put(kit, HERE, kit.lathe([(0.0, 0.07), (0.12, 0.06), (0.25, 0.02), (0.26, 0.0), (0.0, 0.0)], kit.pick(32, 32, 48)), plain("#7f9f52", 0.9, 14.0, 0.012), tint=0.5)
    # Leaves that grow out of the twig.
    for x, high, a in ((-0.36, 0.312, 30), (0.38, 0.35, -40), (0.28, 0.33, 20)):
        put(kit, spot((x, 0.0, high), (70, 0, a)), kit.plate([(0, -0.02), (0.045, 0.05), (0.0, 0.14), (-0.045, 0.05)], 0.016, 0.005, 1), plain("#d9893a", 0.7), tint=0.6)
