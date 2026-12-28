"""An old carriage with tall wheels, lit windows, lanterns, a leaning roof and a trunk on its back."""

import math

from haunted import GLOW, PLUM, brass, curl, finial, iron, roof, slates, window
from kit import paint, plain, wood
from shop import HERE, put, spot
from snow import nub


def wheel(kit, base, radius, look, spokes=10):
    dark = iron()
    put(kit, base @ spot(turn=(90, 0, 0)), kit.ring(radius - 0.05, 0.1, kit.pick(44, 40, 56), kit.pick(10, 7, 4)), look, tint=0.5)
    put(kit, base @ spot(turn=(90, 0, 0)), kit.lathe([(radius - 0.02, -0.05), (radius, -0.05), (radius, 0.05), (radius - 0.02, 0.05)], kit.pick(44, 40, 56), sharp=50), dark, tint=0.4)
    put(kit, base @ spot(turn=(90, 0, 0)), kit.rod(0.12, 0.22, kit.pick(18, 12, 8), 0.03), brass(), tint=0.6)
    count = kit.pick(spokes, spokes, 6)
    for i in range(count):
        a = 2 * math.pi * i / count
        put(kit, base, kit.tube([(0.08 * math.cos(a), 0, 0.08 * math.sin(a)), ((radius - 0.07) * math.cos(a), 0, (radius - 0.07) * math.sin(a))], [0.034, 0.026], kit.pick(8, 6, 4), 1), look, tint=0.5, density=0.7)


def build(kit):
    body, trim, dark, oak = paint("#3f7f8c", 0.35), brass(), iron(), wood("dark oak")
    red = paint("#b8453c", 0.4)
    fine = kit.pick(3, 2, 1)
    for s in (-1, 1):
        wheel(kit, spot((s * 0.98, 1.0, 0.72), (0, 0, 90)), 0.72, red)
        wheel(kit, spot((s * 0.92, -1.2, 0.52), (0, 0, 90)), 0.52, red, 8)
        put(kit, HERE, kit.tube([(s * 0.5, 1.72, 0.9), (s * 0.5, 1.0, 0.68), (s * 0.5, -0.6, 0.72), (s * 0.5, -1.7, 0.66)], [0.05, 0.05], kit.pick(10, 7, 5), kit.pick(16, 9, 4)), dark, tint=0.5)
        curl(kit, spot((s * 0.5, 1.72, 0.92), (0, 0, 90)), 0.17, dark, 1, thick=0.04)
    for y, z in ((1.0, 0.72), (-1.2, 0.52)):
        put(kit, spot((0, y, z), (0, 90, 0)), kit.rod(0.06, 1.9, kit.pick(12, 8, 6), 0.01), dark, tint=0.5)
    # The body: wider at the top, with a rounded bottom.
    side = [(-0.62, 0.0), (0.62, 0.0), (0.88, 0.16), (1.0, 0.6), (0.98, 1.36), (-0.98, 1.36), (-1.0, 0.6), (-0.88, 0.16)]
    put(kit, spot((0, 0.24, 0.86), (0, 0, 90)), kit.plate(side, 1.44, 0.09, kit.pick(4, 2, 1)), body, tint=0.55)
    for x in (-1, 1):
        b = spot((x * 0.725, 0.24, 0.86), (0, 0, x * 90))
        put(kit, b, kit.box((0.82, 0.05, 1.2), 0.04, fine), paint("#326874", 0.35), (0, 0, 0.7), tint=0.5)
        window(kit, b @ spot((0, -0.03, 0.72)), 0.44, 0.52, "#e0ac3f", bars=(1, 0), deep=0.06)
        for q in (-0.68, 0.68):
            window(kit, b @ spot((q, 0.0, 0.76)), 0.26, 0.44, "#e0ac3f", bars=(0, 0), deep=0.06)
        put(kit, b, nub(kit, (0.09, 0.09, 0.09), 14), trim, (0.32, -0.06, 0.56), tint=0.7)
        put(kit, b, kit.box((0.6, 0.26, 0.06), 0.02, fine), oak, (0, -0.14, -0.14), tint=0.5)
        put(kit, b, kit.box((1.9, 0.05, 0.06), 0.02, 1), trim, (0, -0.0, 0.62), tint=0.6)
        # Lanterns beside the driver.
        put(kit, HERE, kit.tube([(x * 0.7, -0.74, 1.62), (x * 0.92, -0.84, 1.62)], [0.025, 0.025], 6, 1), dark, density=0.7)
        c = spot((x * 0.95, -0.86, 1.46))
        put(kit, c, kit.lathe([(0.0, 0.0), (0.09, 0.03), (0.11, 0.26), (0.0, 0.26)], kit.pick(16, 11, 7), sharp=50), plain(GLOW, 0.3, creases=0.0), tint=0.6)
        put(kit, c, kit.lathe([(0.0, 0.42), (0.04, 0.36), (0.14, 0.28), (0.13, 0.25), (0.0, 0.25)], kit.pick(16, 11, 7), sharp=50), dark, tint=0.5)
    put(kit, HERE, kit.box((1.66, 2.16, 0.1), 0.04, fine), trim, (0, 0.24, 2.24), tint=0.5)
    roof(kit, spot((0, 0.24, 2.32)), (1.74, 2.26), (0.4, 0.8), 0.52, slates("#5b4a58", 0.26), 0.5, (0.08, 0.0), (7, 5, 2), 0.06)
    finial(kit, spot((0.08, 0.24, 2.8)), 0.34)
    # The driver's seat, with a pumpkin on it.
    put(kit, HERE, kit.box((1.2, 0.56, 0.1), 0.03, fine), oak, (0, -1.2, 1.06), tint=0.5)
    put(kit, HERE, kit.box((1.14, 0.5, 0.16), 0.07, fine), plain(PLUM, 0.85), (0, -1.2, 1.18), tint=0.6)
    put(kit, spot((0, -1.72, 0.86), (-50, 0, 0)), kit.box((1.1, 0.5, 0.06), 0.02, fine), oak, tint=0.5)
    put(kit, HERE, kit.box((0.9, 1.1, 0.12), 0.03, fine), oak, (0, -1.2, 0.84), tint=0.45)
    put(kit, HERE, kit.ball((0.46, 0.46, 0.36), kit.pick(24, 16, 9)), plain("#ee7a22", 0.45), (0.26, -1.18, 1.42), tint=0.6)
    put(kit, HERE, kit.tube([(0.26, -1.18, 1.58), (0.3, -1.18, 1.7)], [0.035, 0.025], 7, 1), plain("#7f9f52", 0.8), tint=0.5)
    # A trunk behind.
    put(kit, HERE, kit.box((1.1, 0.46, 0.5), 0.06, fine), plain("#9a5b3a", 0.7, 20.0, 0.003), (0, 1.56, 1.2), tint=0.5)
    for x in (-0.34, 0.34):
        put(kit, HERE, kit.box((0.09, 0.5, 0.54), 0.02, 1), trim, (x, 1.56, 1.2), tint=0.6)
