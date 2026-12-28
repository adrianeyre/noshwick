"""A delivery drone with four rotors in rings, standing on its legs with a parcel in its claws."""

import math

from shop import HERE, card, put, spot, stock
from kit import plain
from robots import BLUE, DARK, RED, WHITE, YELLOW, face, glow, shell, steel
from snow import nub


def build(kit):
    white, blue, dark = shell(WHITE), shell(BLUE), shell(DARK)
    body = kit.lathe([(0.0, -0.17), (0.26, -0.16), (0.4, -0.06), (0.42, 0.02), (0.34, 0.12), (0.18, 0.19), (0.0, 0.2)], 44, sharp=60)
    put(kit, spot((0, 0, 0.66)), body, white, tint=0.55)
    put(kit, spot((0, 0, 0.66)), kit.lathe([(0.39, -0.04), (0.44, -0.03), (0.44, 0.03), (0.39, 0.04)], 44, sharp=50), blue, tint=0.5)
    face(kit, spot((0, -0.37, 0.7), (-16, 0, 0)), 0.36, 0.13, 0.075, smiling=False)

    def rotor(b):
        put(kit, b, kit.lathe([(0.4, -0.07), (0.44, -0.08), (0.455, 0.0), (0.44, 0.08), (0.4, 0.07), (0.41, 0.0), (0.4, -0.07)], 44, sharp=60), blue, tint=0.5)
        put(kit, b, kit.lathe([(0.0, -0.12), (0.08, -0.12), (0.09, 0.03), (0.05, 0.09), (0.0, 0.1)], 20, sharp=60), dark, tint=0.5)
        for i in range(3):
            put(kit, b @ spot((0, 0, 0.045), (0, 0, 120 * i)) @ spot((0.21, 0, 0), (14, 0, 0)), kit.box((0.34, 0.075, 0.014), 0.006, 1), shell(YELLOW), tint=0.5)
        for i in range(3):
            put(kit, b @ spot(turn=(0, 0, 120 * i + 60)), kit.tube([(0.06, 0, -0.07), (0.42, 0, -0.03)], [0.02, 0.016], 6, 1), dark, density=0.7)

    places = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * 0.72, sy * 0.72
            places.append(spot((x, y, 0.8), (0, 0, 45 * sx * sy)))
            put(kit, HERE, kit.tube([(sx * 0.26, sy * 0.26, 0.68), (x * 0.95, y * 0.95, 0.72)], [0.055, 0.04], 12, 1), white, tint=0.5)
            put(kit, HERE, kit.tube([(sx * 0.24, sy * 0.24, 0.58), (sx * 0.5, sy * 0.5, 0.06)], [0.034, 0.028], 10, 1), steel(), tint=0.5)
            put(kit, HERE, nub(kit, (0.13, 0.13, 0.09), 14), dark, (sx * 0.5, sy * 0.5, 0.045), tint=0.5)
    stock(kit, rotor, places)
    # The parcel it is carrying.
    put(kit, HERE, kit.box((0.46, 0.4, 0.3), 0.015, 2), card(), (0, 0, 0.29), tint=0.5)
    put(kit, HERE, kit.box((0.09, 0.41, 0.31), 0.006, 1), plain(RED, 0.6), (0, 0, 0.29), tint=0.5)
    for x in (-1, 1):
        put(kit, HERE, kit.tube([(x * 0.14, 0, 0.54), (x * 0.3, 0, 0.44), (x * 0.26, 0, 0.26)], [0.03, 0.022], 8, 8), dark, tint=0.5)
    put(kit, HERE, nub(kit, (0.08, 0.08, 0.08), 14), shell(RED), (0, 0.05, 0.88), tint=0.6)
