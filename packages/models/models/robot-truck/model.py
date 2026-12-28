"""A driverless truck that carries robot parts: heads, cogs and batteries, in bins on its back."""

import math

from city import wheels
from kit import metal, paint
from robots import BLUE, DARK, RED, TEAL, WHITE, YELLOW, antenna, block, bolts, cog, face, glow, hazard, shell, steel, vents
from shop import HERE, put, spot, stock
from snow import nub


def build(kit):
    blue, white, dark, yellow = shell(BLUE), shell(WHITE), shell(DARK), shell(YELLOW)
    put(kit, HERE, kit.box((2.2, 5.0, 0.42), 0.1, 3), dark, (0, 0, 0.72), tint=0.4)
    wheels(kit, 0.5, 0.42, [(side * 1.12, y) for side in (-1, 1) for y in (-1.6, 0.6, 1.72)])
    # A round, friendly cab without windows for a driver.
    put(kit, HERE, block(kit, (2.4, 1.46, 1.6), 0.36, 6), blue, (0, -1.78, 1.66), tint=0.55)
    put(kit, HERE, kit.box((2.46, 1.0, 0.22), 0.08, 4), white, (0, -1.72, 1.06), tint=0.5)
    face(kit, spot((0, -2.485, 1.86)), 1.5, 0.62, 0.24)
    hazard(kit, spot((0, -2.5, 0.72)), 2.0, 0.2, 0.08)
    for x in (-1, 1):
        put(kit, spot((x * 0.86, -2.47, 1.2), (90, 0, 0)), kit.lathe([(0.0, 0.06), (0.13, 0.04), (0.17, 0.0), (0.17, -0.06), (0.0, -0.06)], 28, sharp=50), glow("#fff3c4"), tint=0.6)
        vents(kit, spot((x * 1.205, -1.74, 1.62), (0, 0, 90 * x)), 0.6, 0.4, 4)
        put(kit, HERE, kit.box((0.34, 1.2, 0.12), 0.05, 3), white, (x * 1.12, -1.6, 1.28), tint=0.5)
    put(kit, spot((0, -1.7, 2.45)), kit.lathe([(0.0, 0.34), (0.1, 0.32), (0.15, 0.2), (0.15, 0.07), (0.22, 0.06), (0.22, 0.0), (0.0, 0.0)], 28, sharp=50), glow("#f5b13a", 0.15), tint=0.6)
    antenna(kit, (0.8, -1.4, 2.42), 0.34, RED, 0.025)
    # The bed: three bins with parts in them.
    put(kit, HERE, kit.box((2.5, 3.6, 0.16), 0.04, 2), white, (0, 0.8, 1.02), tint=0.5)
    for i, (y, colour) in enumerate(((-0.42, RED), (0.78, YELLOW), (1.98, TEAL))):
        for x, w, dy, d in ((0, 2.36, -0.53, 0.08), (0, 2.36, 0.53, 0.08), (-1.14, 0.08, 0, 1.14), (1.14, 0.08, 0, 1.14)):
            put(kit, HERE, kit.box((w, d, 0.78), 0.025, 2), shell(colour), (x, y + dy, 1.46), tint=0.5)
        put(kit, HERE, kit.box((2.2, 1.0, 0.5), 0.02, 1), dark, (0, y, 1.36), tint=0.2)

    def head(b):
        put(kit, b, kit.box((0.62, 0.52, 0.5), 0.13, 4), shell(TEAL), tint=0.5)
        put(kit, b, kit.box((0.46, 0.04, 0.26), 0.02, 2), paint("#2f4a5a", 0.1, edges=0), (0, -0.255, 0.02), tint=0.6)
        for x in (-0.11, 0.11):
            put(kit, b, nub(kit, (0.1, 0.04, 0.13), 14), glow(), (x, -0.275, 0.03), density=1.2, shelter=0.2)
            put(kit, b @ spot((x * 3, 0, 0), (0, 90, 0)), kit.rod(0.09, 0.08, 18, 0.02), shell(RED), tint=0.5)

    def battery(b):
        put(kit, b, kit.lathe([(0.0, 0.0), (0.17, 0.0), (0.19, 0.03), (0.19, 0.44), (0.0, 0.44)], 26, sharp=50), dark, tint=0.5)
        put(kit, b, kit.lathe([(0.0, 0.42), (0.19, 0.42), (0.19, 0.58), (0.16, 0.62), (0.07, 0.62), (0.07, 0.7), (0.0, 0.7)], 26, sharp=50), metal("#e0a63e", 0.3, 0.75), tint=0.5)

    stock(kit, head, [spot((x, -0.42 + dy, z), (0, 0, t)) for x, dy, z, t in ((-0.72, 0.02, 1.82, 12), (0.02, -0.05, 1.86, -8), (0.76, 0.04, 1.8, 20))])
    brass = metal("#e0a63e", 0.3, 0.75)
    for x, dy, z, r, lean in ((-0.7, 0, 1.68, 0.44, 10), (0.12, 0.05, 1.72, 0.42, -12), (0.78, -0.06, 1.7, 0.36, 18)):
        cog(kit, spot((x, 0.78 + dy, z), (lean, lean * 0.6, x * 40)), r, 0.16, brass if x != 0.12 else steel(), 10)
    stock(kit, battery, [spot((-0.84 + 0.42 * i, 1.98 + 0.12 * (-1) ** i, 1.46), (0, 0, i * 30)) for i in range(5)])
    for x in (-0.86, 0.86):
        put(kit, spot((x, 2.51, 0.8), (-90, 0, 0)), kit.lathe([(0.0, 0.05), (0.1, 0.03), (0.12, 0.0), (0.0, 0.0)], 20), glow("#e5533f"), tint=0.6)
