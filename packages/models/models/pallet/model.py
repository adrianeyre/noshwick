"""A pallet of cardboard boxes, strapped together and level on top."""

import math
import random

from kit import paint, plain, wood
from shop import HERE, card, put, spot


def box(kit, at, size, turn, seed, accent):
    """A taped box with a coloured mark on its outer sides."""
    base = spot(at, (0, 0, turn))
    w, d, h = size
    look = card(("#d6a066", "#cf9759", "#ddaa72")[seed % 3])
    put(kit, base, kit.box(size, 0.018, 3, bend=0.004), look, tint=0.4 + 0.06 * (seed % 5), grain=0)
    put(kit, base, kit.box((w * 1.004, 0.1, h * 1.004), 0.006, 1), plain("#e7c48f", 0.4), tint=0.5)
    for turned, wide in ((0, w), (180, w)):
        face = base @ spot((0, 0, 0), (0, 0, turned))
        # Two arrows that show which way is up, or a round mark.
        if seed % 2:
            for x in (-0.09, 0.09):
                arrow = [(-0.02, -0.11), (0.02, -0.11), (0.02, 0.02), (0.06, 0.02), (0.0, 0.11), (-0.06, 0.02), (-0.02, 0.02)]
                put(kit, face, kit.plate(arrow, 0.012, 0.003, 1), plain("charcoal", 0.6), (x, -d / 2, 0.02), tint=0.6)
        else:
            put(kit, face, kit.rod(0.13, 0.012, 32, 0.004), plain(accent, 0.5), (0, -d / 2, 0), (90, 0, 0), tint=0.6)
            put(kit, face, kit.rod(0.07, 0.014, 24, 0.004), plain("cream", 0.5), (0, -d / 2 - 0.003, 0), (90, 0, 0), tint=0.7)
    for turned in (90, 270):
        face = base @ spot((0, 0, 0), (0, 0, turned))
        put(kit, face, kit.box((d * 0.5, 0.012, h * 0.34), 0.004, 1), plain(accent, 0.5), (d * 0.0, -w / 2, -0.02), tint=0.6)


def build(kit):
    shuffle = random.Random(6)
    # The pallet: three bearers under seven boards.
    for x in (-0.98, 0, 0.98):
        for y in (-0.8, 0, 0.8):
            kit.add(kit.box((0.18, 0.2, 0.1), 0.012, 2, bend=0.003), wood("oak"), at=(x, y, 0.08), tint=shuffle.random())
        kit.add(kit.box((0.18, 1.84, 0.03), 0.008, 1, bend=0.003), wood("oak"), at=(x, 0, 0.018), tint=shuffle.random())
    for i in range(7):
        kit.add(kit.box((2.16, 0.2, 0.035), 0.01, 2, bend=0.003), wood("#cb9459"), at=(0, -0.83 + 0.277 * i, 0.148), tint=shuffle.random())
    # Two layers of six.
    accents = ["barn red", "leaf", "sky", "sunshine"]
    for layer in range(2):
        for i in range(3):
            for j in range(2):
                seed = layer * 7 + i * 2 + j
                box(kit, (-0.69 + 0.69 * i, -0.45 + 0.9 * j, 0.168 + 0.306 + 0.614 * layer), (0.675, 0.88, 0.608), shuffle.uniform(-0.7, 0.7) if layer == 0 else 0, seed, accents[(seed * 3 + layer) % 4])
    # Green straps, each with a steel-coloured buckle, over the top.
    strap = paint("deep leaf", 0.4)
    for x in (-0.69, 0.69):
        for size, at in (((0.055, 1.82, 0.014), (x, 0, 1.393)), ((0.055, 0.014, 1.24), (x, -0.902, 0.78)), ((0.055, 0.014, 1.24), (x, 0.902, 0.78))):
            kit.add(kit.box(size, 0.005, 1), strap, at=at, tint=0.5)
        kit.add(kit.box((0.09, 0.022, 0.08), 0.008, 2), paint("steel", 0.3, 0.5), at=(x, -0.908, 1.06), tint=0.6)
