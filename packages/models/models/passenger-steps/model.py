"""Steps on wheels that lead up to an aeroplane's door, with a striped awning over the top."""

import math

from airport import hazard, plane_sign, resized
from city import awning, wheels
from kit import metal, paint, plain
from school import bar, straight
from shop import put, spot


def build(kit):
    blue, cream, dark, chrome = paint("sky", 0.32, edges=0.45), paint("cream", 0.35, edges=0.45), plain("charcoal", 0.6), metal("steel", 0.26, 0.9)
    count, low, high = 9, 0.42, 2.35
    first, last = -1.72, 0.72
    rise, run = (high - low) / count, (last - first) / count
    for i in range(count):
        y, z = first + run * (i + 0.5), low + rise * (i + 1)
        put(kit, spot((0, y, z - 0.045)), kit.box((1.62, run + 0.06, 0.09), 0.025, 2), cream, tint=0.6)
        put(kit, spot((0, y - run / 2, z - 0.045)), kit.box((1.64, 0.05, 0.1), 0.018, 2), paint("sunshine", 0.4), tint=0.6)
        put(kit, spot((0, y + run / 2 - 0.01, z + 0.05)), kit.box((1.58, 0.03, rise), 0.008, 1), dark, tint=0.5, density=0.5)
    # The sides, the platform and the legs below it.
    for x in (-1, 1):
        side = [(first - 0.12, low - 0.1), (first - 0.12, low + 0.22), (last, high + 0.06), (1.9, high + 0.06), (1.9, high - 0.24), (last + 0.1, high - 0.24)]
        put(kit, spot((x * 0.88, 0, 0), (0, 0, 90)), kit.plate(side, 0.13, 0.035, 3), blue, tint=0.5)
        bar(kit, [(x * 0.8, 1.72, 0.5), (x * 0.8, 1.72, high - 0.1)], 0.07, chrome)
        bar(kit, [(x * 0.8, 0.62, 0.5), (x * 0.8, 0.62, high - 0.3)], 0.07, chrome)
        bar(kit, [(x * 0.8, 0.62, 0.6), (x * 0.8, 1.72, 2.0)], 0.045, chrome)
        # Handrails.
        rail = [(x * 0.9, first - 0.05, low + 0.95), (x * 0.9, last, high + 0.92), (x * 0.9, 1.84, high + 0.92)]
        straight(kit, rail, 0.045, chrome)
        straight(kit, [(a, b, c - 0.42) for a, b, c in rail], 0.03, chrome)
        for y in (first - 0.05, -0.9, -0.08, last, 1.84):
            foot = low + 0.1 if y < first else min(high, low + 0.1 + (y - first) * rise / run)
            top = min(high + 0.92, low + 0.95 + (y - first + 0.05) * (high - low - 0.03) / (last - first + 0.05))
            bar(kit, [(x * 0.9, y, foot), (x * 0.9, y, top)], 0.035, chrome)
        plane_sign(kit, spot((x * 0.955, 1.3, high - 0.09), (0, 0, 90 * x)), 0.24, cream, 0.03, 90)
        for y in (0.78, 1.8):
            bar(kit, [(x * 0.9, y, high + 0.9), (x * 0.9, y, 3.6)], 0.035, chrome)
    put(kit, spot((0, 1.32, high)), kit.box((1.76, 1.2, 0.1), 0.03, 2), cream, tint=0.6)
    put(kit, spot((0, 1.32, high + 0.055)), kit.box((1.56, 1.06, 0.02), 0.006, 1), plain("#8b8691", 0.8, 50.0, 0.002), tint=0.5)
    put(kit, spot((0, 1.94, high - 0.04)), kit.box((1.86, 0.12, 0.26), 0.05, 3), plain("charcoal", 0.85), tint=0.5)
    # The awning.
    awning(kit, 2.16, 1.36, 0.34, (0, 1.9, 3.86), "barn red", "cream", 0.24)
    # The frame that it all rolls on.
    put(kit, spot((0, 0.06, 0.4)), kit.box((1.5, 3.6, 0.2), 0.05, 3), blue, tint=0.4)
    wheels(kit, 0.31, 0.22, [(0.85, -1.15), (-0.85, -1.15), (0.85, 1.25), (-0.85, 1.25)], hub="cream", cap="barn red")
    hazard(kit, spot((0, -1.78, 0.4)), 1.44, 0.15, thick=0.05)
    hazard(kit, spot((0, 1.89, 0.4), (0, 0, 180)), 1.44, 0.15, thick=0.05)
    resized(kit, 0.93)
