"""A row of three seats from the departure lounge. Somebody has left a book and a neck pillow behind."""

import math

from kit import metal, paint, plain
from school import bar, book, canvas
from shop import put, spot


def build(kit):
    chrome, dark = metal("steel", 0.25, 0.85), plain("charcoal", 0.6)
    bar(kit, [(-1.52, 0.1, 0.36), (1.52, 0.1, 0.36)], 0.065, chrome)
    for x in (-1.05, 1.05):
        bar(kit, [(x, 0.1, 0.38), (x, 0.1, 0.12)], 0.06, chrome)
        bar(kit, [(x, -0.5, 0.06), (x, -0.2, 0.14), (x, 0.3, 0.14), (x, 0.52, 0.06)], 0.05, chrome, 14)
        for y in (-0.5, 0.52):
            put(kit, spot((x, y, 0.03)), kit.rod(0.075, 0.06, 20, 0.02), dark, tint=0.5)
    for i, colour in enumerate(("sky", "sunshine", "sky")):
        x = (i - 1) * 1.03
        look, shade = canvas(colour), canvas("deep leaf" if colour == "sky" and False else colour)
        put(kit, spot((x, -0.12, 0.56), (5, 0, 0)), kit.box((0.88, 0.84, 0.24), 0.1, 5), look, tint=0.55)
        put(kit, spot((x, 0.37, 0.95), (-12, 0, 0)), kit.box((0.88, 0.22, 0.86), 0.1, 5), shade, tint=0.5)
        # Quilting: one line across the back and one across the seat.
        put(kit, spot((x, 0.258, 1.02), (-12, 0, 0)), kit.box((0.74, 0.02, 0.022), 0.008, 1), dark, tint=0.5, density=0.5)
        put(kit, spot((x, 0.44, 0.93), (-12, 0, 0)), kit.box((0.8, 0.14, 0.78), 0.05, 3), dark, tint=0.5)
        bar(kit, [(x, 0.1, 0.36), (x, 0.38, 0.62)], 0.045, chrome)
    for i in range(4):
        x = (i - 1.5) * 1.03
        put(kit, spot((x, -0.1, 0.86)), kit.box((0.11, 0.66, 0.07), 0.03, 3), dark, tint=0.55)
        bar(kit, [(x, -0.34, 0.84), (x, -0.32, 0.5), (x, 0.1, 0.36)], 0.028, chrome, 12)
        bar(kit, [(x, 0.18, 0.84), (x, 0.14, 0.4)], 0.028, chrome)
    book(kit, (-1.05, -0.16, 0.69), (0.42, 0.32, 0.1), "barn red", 24)
    put(kit, spot((1.02, -0.12, 0.74)), kit.tube([(-0.17, -0.16, 0), (-0.2, 0.05, 0), (0, 0.2, 0), (0.2, 0.05, 0), (0.17, -0.16, 0)], [0.07, 0.1, 0.115, 0.1, 0.07], segments=18, along=22), canvas("blossom"), tint=0.6)
