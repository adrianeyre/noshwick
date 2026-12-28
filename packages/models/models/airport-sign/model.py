"""A sign on two posts, with yellow boards that show the way to the aeroplanes, the luggage and the tea room."""

import math

from airport import plane_sign
from kit import metal, paint, plain
from shop import put, spot


def arrow(kit, base, size, look):
    s = size
    put(kit, base, kit.plate([(-0.5 * s, 0.09 * s), (0.05 * s, 0.09 * s), (0.05 * s, 0.32 * s), (0.5 * s, 0), (0.05 * s, -0.32 * s), (0.05 * s, -0.09 * s), (-0.5 * s, -0.09 * s)], 0.024, 0.006, 1), look, tint=0.5)


def build(kit):
    chrome, dark = metal("steel", 0.28, 0.85), plain("charcoal", 0.6)
    for x in (-1, 1):
        put(kit, spot((x * 0.72, 0, 0.05)), kit.box((0.46, 0.66, 0.1), 0.04, 3), dark, tint=0.5)
        put(kit, spot((x * 0.72, 0, 1.17)), kit.rod(0.065, 2.2, 28, 0.02), chrome, tint=0.6)
        put(kit, spot((x * 0.72, 0, 2.26)), kit.ball((0.16, 0.16, 0.12), 24), paint("barn red", 0.3), tint=0.6)
    boards = ((1.93, "sunshine", dark), (1.41, "sunshine", dark), (0.93, "deep leaf", paint("cream", 0.35)))
    for z, colour, ink in boards:
        put(kit, spot((0, 0, z)), kit.box((1.94, 0.2, 0.46 if z > 1.9 else 0.42), 0.05, 4), paint(colour, 0.35), tint=0.6)
        for x in (-1, 1):
            put(kit, spot((x * 0.72, 0, z)), kit.rod(0.085, 0.12, 24, 0.01), chrome, tint=0.5)
    for turn in (0, 180):
        top, middle, low = (spot((0, 0, z), (0, 0, turn)) @ spot((0, -0.106, 0)) for z in (1.93, 1.41, 0.93))
        plane_sign(kit, top @ spot((-0.62, 0, 0.0)), 0.36, dark, 0.026, 45)
        arrow(kit, top @ spot((0.5, 0, 0), (0, 0 if turn == 0 else 180, 0)), 0.5, dark)
        # A suitcase, an arrow and a cup of tea.
        put(kit, middle @ spot((-0.6, 0, -0.03)), kit.box((0.36, 0.026, 0.22), 0.012, 2), dark, tint=0.5)
        put(kit, middle @ spot((-0.6, 0, 0.08)), kit.ring(0.065, 0.017, 24, 6), dark, turn=(90, 0, 0), tint=0.5)
        arrow(kit, middle @ spot((0.5, 0, 0), (0, -90, 0)), 0.34, dark)
        cream = paint("cream", 0.35)
        put(kit, low @ spot((-0.6, 0, -0.02)), kit.plate([(-0.13, 0.1), (0.13, 0.1), (0.1, -0.06), (0.06, -0.1), (-0.06, -0.1), (-0.1, -0.06)], 0.026, 0.008, 1), cream, tint=0.6)
        put(kit, low @ spot((-0.45, 0, 0.0)), kit.ring(0.05, 0.015, 24, 6), cream, turn=(90, 0, 0), tint=0.6)
        put(kit, low @ spot((-0.6, 0, -0.15)), kit.box((0.36, 0.026, 0.026), 0.008, 1), cream, tint=0.6)
        arrow(kit, low @ spot((0.5, 0, 0), (0, 180 if turn == 0 else 0, 0)), 0.42, cream)
