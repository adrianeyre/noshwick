"""Warehouse racking: blue uprights and orange beams, with boxes, drums of oil and sacks on two decks."""

import math

from kit import metal, paint, plain, wood
from shop import HERE, card, globe, put, spot, stock


def carton_box(kit, base, w, d, h, accent, look="#d6a066"):
    put(kit, base, kit.box((w, d, h), 0.016, 2), card(look), (0, 0, h / 2), tint=0.5, grain=0)
    put(kit, base, kit.box((w * 1.004, 0.08, h * 1.004), 0.005, 1), plain("#ecca96", 0.4), (0, 0, h / 2), tint=0.5)
    for turn in (0, 180):
        put(kit, base @ spot((0, 0, 0), (0, 0, turn)), kit.box((w * 0.46, 0.014, h * 0.36), 0.005, 1), plain(accent, 0.5), (0, -d / 2, h * 0.5), tint=0.6)
        put(kit, base @ spot((0, 0, 0), (0, 0, turn)), kit.box((w * 0.3, 0.014, h * 0.08), 0.004, 1), plain("cream", 0.5), (0, -d / 2 - 0.006, h * 0.5), tint=0.6)


def build(kit):
    blue, orange, steel = paint("sky", 0.36, edges=0.6), paint("pumpkin", 0.34, edges=0.5), metal("steel", 0.35, 0.8)
    dark = plain("#5b5160", 0.6)
    # The uprights, braced at the sides and drilled along their fronts.
    for x in (-1.8, 1.8):
        for y in (-0.7, 0.7):
            kit.add(kit.box((0.13, 0.13, 3.5), 0.02, 2), blue, at=(x, y, 1.78), tint=0.5)
            kit.add(kit.box((0.22, 0.2, 0.035), 0.01, 1), steel, at=(x, y, 0.02), tint=0.5)
            for i in range(kit.pick(14, 8, 0)):
                kit.add(kit.box((0.035, 0.012, 0.075), 0.004, 1), dark, at=(x, math.copysign(0.766, y), 0.3 + i * (0.24 if kit.detail == "high" else 0.42)), tint=0.5, density=0.6)
        for i in range(4):
            low, high = 0.25 + 0.8 * i, 0.95 + 0.8 * i
            a, b = (-0.66, 0.66) if i % 2 else (0.66, -0.66)
            kit.add(kit.tube([(x, a, low), (x, b, high)], [0.032, 0.032], segments=8, along=2), blue, tint=0.55)
            kit.add(kit.box((0.05, 1.34, 0.055), 0.014, 1), blue, at=(x, 0, low - 0.07), tint=0.6)
    # A deck on the ground and two above. Each has a beam at the front and back.
    decks = (0.16, 1.32, 2.5)
    for level, z in enumerate(decks):
        for y in (-0.71, 0.71):
            kit.add(kit.box((3.5, 0.08, 0.15), 0.02, 2), orange, at=(0, y, z - 0.075), tint=0.5)
            for x in (-1.71, 1.71):
                kit.add(kit.box((0.05, 0.1, 0.24), 0.012, 1), orange, at=(x, y * 1.02, z - 0.08), tint=0.6)
        for i in range(6):
            kit.add(kit.box((0.54, 1.4, 0.035), 0.01, 1), wood("#cb9459"), at=(-1.43 + 0.572 * i, 0, z - 0.005), tint=0.35 + 0.05 * ((i * 3 + level) % 5))
    # The boxes, drawn once for each size.
    for accent, look, size, places in (
        ("barn red", "#d6a066", (0.78, 0.6, 0.62), [(-1.2, y, decks[0], t) for y, t in ((-0.34, 2), (0.34, -3))] + [(0.36, y, decks[1], t) for y, t in ((-0.34, -2), (0.34, 3))] + [(-0.36, -0.34, decks[2], 3), (-0.36, 0.34, decks[2], -1)]),
        ("leaf", "#cf9759", (0.62, 0.6, 0.46), [(-1.22, y, decks[0] + 0.62, t) for y, t in ((-0.3, -5), (0.32, 4))] + [(1.18, y, decks[1], t) for y, t in ((-0.34, 3), (0.34, -2))] + [(1.18, -0.33, decks[1] + 0.46, -4)] + [(-1.2, y, decks[2], t) for y, t in ((-0.34, 1), (0.34, 4))]),
        ("sunshine", "#ddaa72", (0.5, 0.56, 0.38), [(0.36, -0.32, decks[1] + 0.62, 6), (-1.22, -0.33, decks[2] + 0.46, -6), (-0.36, 0.33, decks[2] + 0.62, 5)]),
    ):
        stock(kit, lambda b, s=size, a=accent, c=look: carton_box(kit, b, *s, a, c), [spot((x, y, z + 0.015), (0, 0, t)) for x, y, z, t in places])

    def drum(b):
        """A blue drum with ribs and a cap."""
        outline = [(0.0, 0.0), (0.25, 0.0), (0.27, 0.02), (0.27, 0.22), (0.285, 0.24), (0.27, 0.26), (0.27, 0.48), (0.285, 0.5), (0.27, 0.52), (0.27, 0.72), (0.25, 0.75), (0.22, 0.73), (0.0, 0.73)]
        put(kit, b, kit.lathe(outline if kit.detail == "high" else [outline[i] for i in (0, 1, 2, 9, 10, 12)], kit.pick(32, 28, 36), sharp=50), paint("deep leaf", 0.35, edges=0.4), tint=0.5)
        put(kit, b, kit.lathe([(0.262, 0.29), (0.276, 0.29), (0.276, 0.45), (0.262, 0.45)], kit.pick(32, 28, 36), sharp=50), plain("sunshine", 0.45), tint=0.6)
        put(kit, b, kit.rod(0.05, 0.05, 16), steel, (0.1, 0, 0.745), tint=0.6)

    stock(kit, drum, [spot((x, y, decks[0] + 0.015), (0, 0, 40 * i)) for i, (x, y) in enumerate(((0.64, -0.34), (1.26, -0.34), (0.64, 0.34), (1.26, 0.34)))])

    def sack(b):
        """A plump paper sack, lying down."""
        if kit.detail == "low":
            put(kit, b, globe(kit, (0.78, 0.56, 0.2), 8), plain("#ead9b8", 0.85, 9.0, 0.006), (0, 0, 0.1), tint=0.5)
            return
        put(kit, b, kit.blob([((x, y, 0.1), (0.34, 0.3, 0.2)) for x in (-0.2, 0, 0.2) for y in (-0.1, 0.1)], 0.03, 5, kit.pick(700, 320, 120)), plain("#ead9b8", 0.85, 9.0, 0.006), tint=0.5)
        put(kit, b, kit.ball((0.34, 0.24, 0.05), 14), plain("barn red", 0.7), (0, 0, 0.188), tint=0.5)

    stock(kit, sack, [spot((-0.98 + 0.03 * i, y, decks[1] + 0.015 + 0.17 * i), (0, 0, 90 * (i % 2) + 6 * i)) for i in range(4) for y in (0.0,)] + [spot((1.0, y, decks[2] + 0.015 + 0.17 * i), (0, 0, 5 * i - 6)) for i in range(4) for y in (-0.33, 0.33)] + [spot((-0.3, 0.0, decks[0] + 0.015 + 0.17 * i), (0, 0, 90 + 5 * i)) for i in range(3)])
