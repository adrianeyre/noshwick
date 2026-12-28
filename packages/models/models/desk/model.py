"""A desk with drawers, for drawing and homework: a lamp, a pot of pencils, books and a half-finished picture."""

import math

from bedroom import foot, heart, knob, panel, star
from kit import metal, paint, plain, wood
from school import bar, book
from shop import put, spot


def build(kit):
    body, front, oak = wood("sky", painted=True), wood("cream", painted=True), wood("oak", roughness=0.48)
    top = 1.78
    kit.add(kit.box((3.9, 1.8, 0.13), 0.05, 4), oak, at=(0, 0, top - 0.065), tint=0.6, grain=0)
    # Drawers on the right and a panel on the left.
    kit.add(kit.box((1.2, 1.5, 1.42), 0.03, 3), body, at=(1.22, 0.06, 0.93), tint=0.5, grain=2)
    kit.add(kit.box((0.14, 1.5, 1.42), 0.04, 3), body, at=(-1.74, 0.06, 0.93), tint=0.5, grain=2)
    kit.add(kit.box((2.4, 0.08, 0.9), 0.025, 2), body, at=(-0.55, 0.66, 1.2), tint=0.45, grain=0)
    for z, high in ((0.5, 0.48), (0.99, 0.42), (1.43, 0.38)):
        panel(kit, spot((1.22, -0.69, z)), 1.1, high, front, front, 0.08, 0.075)
        knob(kit, spot((1.22, -0.72, z)), 0.075, paint("barn red", 0.28))
    panel(kit, spot((-0.52, -0.6, 1.52)), 2.2, 0.28, front, front, 0.08, 0.06)
    kit.add(kit.box((2.25, 1.2, 0.26), 0.02, 2), body, at=(-0.52, 0.04, 1.52), tint=0.4, grain=0)
    knob(kit, spot((-0.52, -0.63, 1.52)), 0.065, paint("barn red", 0.28))
    for x, y in ((0.72, -0.55), (1.72, -0.55), (0.72, 0.68), (1.72, 0.68), (-1.74, -0.55), (-1.74, 0.68)):
        foot(kit, (x, y, 0), 0.12, 0.24, oak)
    for x, size in ((1.825, 1), (-1.815, -1)):
        kit.add(kit.plate(star(0.3), 0.03, 0.01, 2), paint("sunshine", 0.35), at=(x, 0.06, 1.0), turn=(0, 0, 90 * size), tint=0.6)
    # A lamp on a bent arm.
    red, brass = paint("barn red", 0.28), metal("sunshine", 0.28, 0.85)
    kit.add(kit.lathe([(0.0, 0.0), (0.25, 0.0), (0.26, 0.03), (0.22, 0.07), (0.05, 0.1), (0.0, 0.1)], 40, sharp=50), red, at=(-1.45, 0.42, top), tint=0.5)
    bar(kit, [(-1.45, 0.42, top + 0.08), (-1.62, 0.44, top + 0.42)], 0.028, brass)
    bar(kit, [(-1.62, 0.44, top + 0.42), (-1.32, 0.28, top + 0.72)], 0.028, brass)
    kit.add(kit.ball((0.1, 0.1, 0.1), 18), red, at=(-1.62, 0.44, top + 0.42), tint=0.6)
    hood = spot((-1.3, 0.27, top + 0.72), (-24, 24, 0))
    put(kit, hood, kit.lathe([(0.0, 0.1), (0.07, 0.1), (0.1, 0.04), (0.24, -0.2), (0.225, -0.2), (0.09, 0.0), (0.0, 0.02)], 40, sharp=50), red, tint=0.55)
    put(kit, hood, kit.ball((0.17, 0.17, 0.17), 20), plain("#fff8df", 0.3), (0, 0, -0.12), tint=0.8, shelter=0)
    # A jar of pencils.
    kit.add(kit.lathe([(0.0, 0.0), (0.15, 0.0), (0.16, 0.02), (0.16, 0.34), (0.14, 0.34), (0.135, 0.26), (0.0, 0.26)], 36, sharp=50), paint("duck egg", 0.25), at=(-0.92, 0.5, top), tint=0.5)
    for i, colour in enumerate(("sunshine", "barn red", "leaf", "sky", "pumpkin")):
        turn = 72 * i
        pencil = spot((-0.92, 0.5, top + 0.24), (0, 0, turn)) @ spot((0.05, 0, 0), (0, 11, 0))
        put(kit, pencil, kit.rod(0.025, 0.44, 7, 0.002), paint(colour, 0.4), (0, 0, 0.13), tint=0.6)
        put(kit, pencil, kit.lathe([(0.025, 0.0), (0.0, 0.075)], 8), plain("#e8c48f", 0.7), (0, 0, 0.35), tint=0.6)
    # Books that stand between two others.
    x = 0.72
    for wide, high, colour, turn in ((0.12, 0.6, "barn red", 0), (0.1, 0.52, "sunshine", 0), (0.14, 0.64, "deep leaf", 0), (0.1, 0.55, "blossom", 0), (0.12, 0.58, "sky", -9)):
        base = spot((x + wide / 2 + (0.05 if turn else 0), 0.48, top), (0, turn, 0))
        put(kit, base, kit.box((wide, 0.42, high), 0.02, 2), plain(colour, 0.5), (0, 0, high / 2), tint=0.55)
        put(kit, base, kit.box((wide * 0.7, 0.4, high - 0.04), 0.006, 1), plain("#fbf1dc", 0.8), (0, 0.02, high / 2 + 0.028), tint=0.6)
        put(kit, base, kit.box((wide * 1.02, 0.02, 0.05), 0.006, 1), paint("cream", 0.4), (0, -0.205, high * 0.75), tint=0.6)
        x += wide + 0.008
    book(kit, (1.5, -0.1, top), (0.56, 0.42, 0.1), "pumpkin", 14, band="cream")
    # A drawing of a house under the sun, with a crayon beside it.
    page = spot((-0.2, -0.32, top + 0.006), (0, 0, 6)) @ spot((0, 0, 0), (-90, 0, 0))
    put(kit, page, kit.box((1.0, 0.012, 0.76), 0.004, 1), plain("#fffaf0", 0.85), tint=0.7)
    marks = [(kit.plate([(-0.17, -0.2), (0.17, -0.2), (0.17, 0.06), (-0.17, 0.06)], 0.01, 0.003, 1), "sky", (-0.1, 0)), (kit.plate([(-0.24, 0.06), (0.24, 0.06), (0, 0.25)], 0.01, 0.003, 1), "barn red", (-0.1, 0)), (kit.plate(heart(0.17), 0.01, 0.003, 1), "blossom", (0.33, -0.08)), (kit.plate([(-0.46, -0.31), (0.46, -0.31), (0.46, -0.21), (-0.46, -0.21)], 0.01, 0.003, 1), "leaf", (0, 0))]
    for data, colour, (px, pz) in marks:
        put(kit, page, data, plain(colour, 0.85), (px, -0.009, pz), tint=0.6)
    put(kit, page, kit.rod(0.085, 0.01, 28, 0.003), plain("sunshine", 0.85), (0.34, -0.009, 0.22), (90, 0, 0), tint=0.6)
    kit.add(kit.rod(0.035, 0.32, 16, 0.008), plain("leaf", 0.6), at=(0.5, -0.5, top + 0.035), turn=(90, 0, 52), tint=0.6)
