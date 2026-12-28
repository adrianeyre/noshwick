"""A yellow wedge that stops an aeroplane from rolling, with grips on its slope and a loop of rope."""

import math

from airport import hazard
from city import body
from kit import paint, plain, rubber
from shop import HERE, put, spot


def build(kit):
    yellow = paint("sunshine", 0.5, edges=0.6)
    body(kit, [(-0.38, 0.03), (-0.38, 0.12), (0.12, 0.5), (0.3, 0.5), (0.38, 0.4), (0.38, 0.03)], 0.55, yellow, radius=0.045)
    slope = math.degrees(math.atan2(0.38, 0.5))
    for i in range(5):
        share = 0.12 + 0.19 * i
        put(kit, HERE, kit.box((0.86, 0.05, 0.035), 0.014, 2), rubber(), (0, -0.38 + 0.5 * share, 0.12 + 0.38 * share + 0.005), (slope, 0, 0), tint=0.5)
    put(kit, HERE, kit.box((1.06, 0.72, 0.05), 0.015, 2), rubber(), (0, 0, 0.025), tint=0.5)
    hazard(kit, spot((0, 0.385, 0.24), (0, 0, 180)), 0.98, 0.16)
    # Rope through both ends.
    for x in (-1, 1):
        put(kit, HERE, kit.rod(0.075, 0.03, 24, 0.008), plain("charcoal", 0.6), (x * 0.552, 0.14, 0.27), (0, 90, 0), tint=0.4)
        put(kit, HERE, kit.ball((0.09, 0.11, 0.11), 16), plain("barn red", 0.7), (x * 0.575, 0.14, 0.27), tint=0.5)
