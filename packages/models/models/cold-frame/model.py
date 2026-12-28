"""A low brick box with sloping glass lids, one propped open over lettuces."""

import math
import random

from mathutils import Matrix

from city import brick, glass
from garden import compost, leaf, leaf_skin
from kit import metal, wood
from shop import put, spot, stock


def lettuce(kit, base):
    """A rosette of ruffled leaves."""
    kit.double_sided = True
    for ring, (count, tilt, size, look) in enumerate(((7, 24, 0.24, ("#4f9139", "#7ab644")), (6, 48, 0.2, ("#5d9f3b", "#97c950")), (4, 72, 0.15, ("#8fc24d", "#c3de78")))):
        if kit.detail == "low" and ring == 2:
            continue
        for i in range(count if kit.detail != "low" else 5):
            data, mask = leaf(kit, 0.45, 0.1, 0.3)
            kit.add(data, leaf_skin(*look), mask=mask, matrix=base @ spot((0, 0, 0.02 + 0.03 * ring), (0, -tilt, i * 360 / count + ring * 31), size), tint=0.4 + 0.1 * ring, shelter=0.5)


def lid(kit, base):
    """A frame of glass 0.96 m wide that starts at its top edge and runs down along -y."""
    white, long = wood("cream", painted=True), 1.36
    put(kit, base, kit.box((0.86, long - 0.1, 0.02), 0.005, 1), glass("#6fa6b8", "#c4e6ea"), (0, -long / 2, 0.0), tint=0.6, density=0.6)
    for x in (-0.44, 0.44):
        put(kit, base, kit.box((0.085, long, 0.075), 0.016), white, (x, -long / 2, 0))
    for y in (-0.045, -long + 0.045):
        put(kit, base, kit.box((0.82, 0.09, 0.07), 0.016), white, (0, y, 0))
    put(kit, base, kit.box((0.035, long - 0.14, 0.05), 0.01, 2), white, (0, -long / 2, 0.005))
    put(kit, base, kit.box((0.82, 0.035, 0.05), 0.01, 2), white, (0, -long / 2, 0.005))
    put(kit, base, kit.tube([(-0.09, -long + 0.04, 0.04), (-0.08, -long + 0.03, 0.085), (0.08, -long + 0.03, 0.085), (0.09, -long + 0.04, 0.04)], [0.014, 0.014], 10, 10), metal("#dba63f", 0.3, 0.7))


def build(kit):
    shuffle = random.Random(2)
    walls = brick("#cf7a58", "#ecd9bb", 0.34, 0.13)
    front, back, half, deep, thick = 0.42, 0.86, 1.0, 0.66, 0.12
    kit.add(kit.box((2 * half, thick, front), 0.018, 2), walls, at=(0, -deep + thick / 2, front / 2), tint=0.5)
    kit.add(kit.box((2 * half, thick, back), 0.018, 2), walls, at=(0, deep - thick / 2, back / 2), tint=0.5)
    # The sides fit between the front and the back.
    inner = deep - thick
    for x in (-1, 1):
        side = kit.plate([(-inner, 0.0), (inner, 0.0), (inner, back - 0.025), (-inner, front + 0.025)], thick, 0.012, 2)
        kit.add(side, walls, at=(x * (half - thick / 2), 0, 0), turn=(0, 0, 90), tint=0.5)
    kit.add(kit.box((1.8, 1.12, 0.24), 0.02, 1), compost(), at=(0, 0, 0.12), density=0.5)
    stock(kit, lambda base: lettuce(kit, base), [spot((x, y, 0.24), (0, 0, shuffle.uniform(0, 360)), shuffle.uniform(0.95, 1.15)) for x in (-0.68, -0.23, 0.23, 0.68) for y in (-0.33, 0.02, 0.36)])
    slope = math.degrees(math.atan2(back - front, 2 * deep - 0.1))
    lid(kit, spot((-0.49, deep, back + 0.03), (slope, 0, 0)))
    lid(kit, spot((0.49, deep, back + 0.03), (slope - 26, 0, 0)))
    # The stick that holds the lid open.
    kit.add(kit.box((0.04, 0.04, 0.62), 0.01, 2), wood("oak"), at=(0.86, -0.55, 0.7), turn=(-6, 0, 0))
    kit.add(kit.rod(0.03, 1.9, 14, 0.005), wood("dark oak"), at=(0, deep, back), turn=(0, 90, 0))
