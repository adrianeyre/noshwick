"""The hook of the working crane: a striped block with two pulleys, and a big steel hook with a catch."""

from building_site import iron, warning
from kit import metal, paint
from shop import put, spot


def build(kit):
    steel = metal("steel", 0.28)
    for y in (-0.17, 0.17):
        kit.add(kit.plate([(-0.35, 0.72), (-0.35, 1.05), (-0.2, 1.2), (0.2, 1.2), (0.35, 1.05), (0.35, 0.72), (0.16, 0.52), (-0.16, 0.52)], 0.1, 0.03, 3), warning(width=0.13), at=(0, y, 0), tint=0.5)
    for x in (-0.17, 0.17):
        kit.add(kit.lathe([(0.0, -0.09), (0.19, -0.09), (0.15, 0.0), (0.19, 0.09), (0.0, 0.09)], 32, sharp=40), steel, at=(x, 0, 0.98), turn=(90, 0, 0), tint=0.55)
        kit.add(kit.rod(0.05, 0.5, 16, 0.015), iron(), at=(x, 0, 0.98), turn=(90, 0, 0), tint=0.5)
    kit.add(kit.rod(0.11, 0.18, 22, 0.03), iron(), at=(0, 0, 0.52), tint=0.5)
    curve = [(0, 0, 0.5), (0.0, 0, 0.38), (0.13, 0, 0.29), (0.2, 0, 0.16), (0.1, 0, 0.055), (-0.06, 0, 0.05), (-0.17, 0, 0.13), (-0.2, 0, 0.24)]
    kit.add(kit.tube(curve, [0.055, 0.06, 0.07, 0.08, 0.075, 0.07, 0.055, 0.025], segments=16, along=36), steel, tint=0.6)
    put(kit, spot((-0.1, 0, 0.33), (0, 38, 0)), kit.box((0.03, 0.06, 0.24), 0.012, 2), paint("barn red", 0.3), tint=0.6)
