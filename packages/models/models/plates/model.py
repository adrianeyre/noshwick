"""A stack of dinner plates in cream and blue, not quite straight, with a bowl on top."""

import math

from city import bowl
from kitchen import ceramic


def build(kit):
    looks = [ceramic(), ceramic("sky"), ceramic(), ceramic("duck egg"), ceramic()]
    for i, look in enumerate(looks):
        z = i * 0.055
        x, y = 0.014 * math.cos(i * 2.2), 0.014 * math.sin(i * 2.2)
        plate = [(0.0, 0.02), (0.27, 0.02), (0.28, 0.0), (0.31, 0.0), (0.32, 0.022), (0.42, 0.045), (0.525, 0.085), (0.535, 0.098), (0.525, 0.107), (0.42, 0.075), (0.31, 0.05), (0.0, 0.045)]
        if kit.detail == "low":
            plate = [plate[0], plate[1], plate[4], plate[8], plate[10], plate[11]]
        if kit.detail == "medium":
            plate = [p for k, p in enumerate(plate) if k not in (2, 3, 7, 9)]
        kit.add(kit.lathe(plate, kit.pick(64, 56, 48), sharp=40), look, at=(x, y, z), tint=0.35 + 0.12 * i)
    top = len(looks) * 0.055 - 0.01
    # A painted band and dots around the uppermost rim.
    kit.add(kit.lathe([(0.45, 0.081), (0.47, 0.089), (0.485, 0.095), (0.484, 0.086), (0.45, 0.076)], 64, sharp=40), ceramic("barn red"), at=(0.014 * math.cos(8.8), 0.014 * math.sin(8.8), 4 * 0.055 + 0.004), tint=0.5, density=0.8)
    outside = bowl(0.13, 0.03, 0.31, 0.22, kit.pick(9, 5, 2))
    inside = [(0.305, 0.232), (0.2, 0.09), (0.0, 0.055)] if kit.detail == "low" else [(0.305, 0.232), (0.29, 0.226), (0.275, 0.2), (0.2, 0.09), (0.1, 0.06), (0.0, 0.055)]
    kit.add(kit.lathe([(0.0, 0.02), (0.11, 0.02), (0.12, 0.0), (0.14, 0.0), *outside, *inside], 56, sharp=55), ceramic("barn red"), at=(0.02, 0, top), tint=0.6)
    if kit.detail != "low":
        for i in range(14):
            a = 2 * math.pi * i / 14
            kit.add(kit.ball((0.05, 0.05, 0.05), 10), ceramic(), at=(0.02 + 0.292 * math.cos(a), 0.292 * math.sin(a), top + 0.165), tint=0.7, density=0.6)
