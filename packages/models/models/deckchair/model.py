"""A folding deckchair with a striped seat, and a straw hat hung on its corner."""

import math

from bedroom import bands
from kit import plain, wood
from shop import HERE, put, spot
from shore import CORAL, CREAM, SEA


def build(kit):
    oak = wood("#c58d52")
    for s in (-1, 1):
        put(kit, HERE, kit.tube([(s * 0.52, -0.78, 0.06), (s * 0.52, 0.72, 1.56)], [0.036, 0.036], 8, 1), oak, tint=0.5)
        put(kit, HERE, kit.tube([(s * 0.46, 0.66, 0.05), (s * 0.46, -0.6, 0.78)], [0.036, 0.036], 8, 1), oak, tint=0.55)
        put(kit, HERE, kit.box((0.09, 0.76, 0.05), 0.016, 2), oak, (s * 0.55, -0.12, 0.94), (6, 0, 0), tint=0.6)
        put(kit, HERE, kit.tube([(s * 0.52, -0.4, 0.44), (s * 0.55, -0.42, 0.9)], [0.026, 0.026], 8, 1), oak, tint=0.5)
    for y, z, w in ((0.7, 1.55, 1.16), (-0.6, 0.78, 1.04), (-0.74, 0.1, 1.04), (0.62, 0.08, 0.92)):
        put(kit, spot((0, y, z), (0, 90, 0)), kit.rod(0.036, w, 14, 0.012), oak, tint=0.6)
    # The seat hangs between the two top bars.
    n, m = kit.pick(22, 14, 7), kit.pick(4, 3, 1)
    path = kit.curve([(0.71, 1.58), (0.42, 1.06), (0.05, 0.5), (-0.3, 0.46), (-0.62, 0.8)], n)
    vertices = [(-0.42 + 0.84 * i / m, p[0], p[1]) for p in path for i in range(m + 1)]
    count = len(path)
    faces = [(j * (m + 1) + i, j * (m + 1) + i + 1, (j + 1) * (m + 1) + i + 1, (j + 1) * (m + 1) + i) for j in range(count - 1) for i in range(m)]
    put(kit, HERE, kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.03, "offset": 0})), bands(SEA, CREAM, 0.24), tint=0.55)
    hat = plain("#e5bf74", 0.85, 40.0, 0.012)
    b = spot((0.34, 0.58, 1.66), (-34, 24, 0))
    put(kit, b, kit.lathe([(0.0, 0.17), (0.11, 0.165), (0.15, 0.12), (0.17, 0.02), (0.3, 0.0), (0.31, -0.012), (0.16, -0.012), (0.0, -0.01)], 36, sharp=70), hat, tint=0.6)
    put(kit, b, kit.lathe([(0.163, 0.02), (0.176, 0.022), (0.168, 0.07), (0.155, 0.072)], 36), plain(CORAL, 0.8), tint=0.5)
