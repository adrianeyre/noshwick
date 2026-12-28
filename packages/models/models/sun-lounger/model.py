"""A wooden sun lounger with a striped mattress, a rolled towel, and a drink beside the head."""

import math

from bedroom import bands, cushion
from kit import paint, plain, rubber, wood
from shop import put, spot


def build(kit):
    oak, dark = wood("oak"), wood("dark oak")
    # The bed runs from its foot at the front to a raised back.
    for x in (-1, 1):
        kit.add(kit.box((0.08, 2.86, 0.13), 0.022), oak, at=(x * 0.6, 0, 0.42), tint=0.5)
        kit.add(kit.box((0.09, 0.1, 0.4), 0.02), dark, at=(x * 0.6, -1.2, 0.2))
        kit.add(kit.rod(0.2, 0.09, 32, 0.025), rubber(), at=(x * 0.6, 1.1, 0.2), turn=(0, 90, 0))
        kit.add(kit.rod(0.1, 0.12, 24, 0.02), paint("sunshine", 0.35), at=(x * 0.6, 1.1, 0.2), turn=(0, 90, 0))
    for y in (-1.39, 1.39):
        kit.add(kit.box((1.13, 0.078, 0.12), 0.022), oak, at=(0, y * 0.995, 0.418))
    for i in range(8):
        kit.add(kit.box((1.14, 0.17, 0.04), 0.012, 2), oak, at=(0, -1.24 + 0.215 * i, 0.47))
    back = spot((0, 0.42, 0.48), (38, 0, 0))
    for x in (-0.52, 0.52):
        put(kit, back, kit.box((0.07, 1.16, 0.07), 0.018), oak, (x, 0.56, 0))
    for i in range(5):
        put(kit, back, kit.box((1.12, 0.17, 0.035), 0.012, 2), oak, (0, 0.13 + 0.225 * i, 0.03))
    for x in (-0.4, 0.4):
        kit.add(kit.tube([(x, 1.18, 1.05), (x, 1.32, 0.46)], [0.026, 0.026], 12, 3), dark)
    cloth = bands("#3f8fc4", "cream", 0.3, 0.5, 0)
    kit.add(cushion(kit, (1.12, 1.94, 0.17), 20, 0.015, 0.2), cloth, at=(0, -0.5, 0.57), tint=0.6)
    put(kit, back, cushion(kit, (1.12, 1.2, 0.17), 18, 0.015, 0.2), cloth, (0, 0.62, 0.125), tint=0.6)
    put(kit, back, cushion(kit, (0.86, 0.38, 0.2), 16, 0.04), plain("sunshine", 0.8, 18.0, 0.002), (0, 0.92, 0.27), tint=0.6)
    # A rolled towel at the foot.
    kit.add(kit.rod(0.13, 0.86, 32, 0.04), plain("blossom", 0.9, 30.0, 0.004), at=(0, -1.18, 0.76), turn=(0, 90, 0), tint=0.6)
    for x in (-0.28, 0.28):
        kit.add(kit.lathe([(0.132, -0.045), (0.136, 0.0), (0.132, 0.045)], 32), plain("cream", 0.9), at=(x, -1.18, 0.76), turn=(0, 90, 0), tint=0.6)
    for x in (-0.431, 0.431):
        for r in (0.045, 0.085):
            if kit.detail == "high":
                kit.add(kit.ring(r, 0.009, 24, 6), plain("#d9788a", 0.9), at=(x, -1.18, 0.76), turn=(0, 90, 0))
