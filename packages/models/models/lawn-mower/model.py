"""A push mower: a red deck with a cream engine, a grass bag and a long handle."""

import math

from city import wheels
from garden import brass
from kit import metal, paint, plain, rubber
from shop import HERE, put, spot
from bedroom import bands


def build(kit):
    red, cream, dark, steel = paint("barn red", 0.28, edges=0.5), paint("cream", 0.35), plain("charcoal", 0.6), metal("#c4ccd2", 0.34, 0.5)
    # The deck, with its skirt open under it.
    deck = [((0, -0.47, 0.27), (0.96, 0.9, 0.28)), ((0, -0.25, 0.27), (0.98, 0.8, 0.28)), ((0, -0.42, 0.36), (0.7, 0.72, 0.24))]
    kit.add(kit.blob(deck, 0.03, 8, kit.pick(2600, 860, 260)), red, tint=0.6)
    kit.add(kit.lathe([(0.0, 0.12), (0.47, 0.12), (0.5, 0.14), (0.5, 0.21), (0.47, 0.23), (0.0, 0.23)], 48, sharp=40), dark, at=(0, -0.38, 0), tint=0.5)
    wheels(kit, 0.2, 0.15, [(x * 0.545, -0.74) for x in (-1, 1)], "cream", "barn red")
    wheels(kit, 0.25, 0.15, [(x * 0.565, 0.17) for x in (-1, 1)], "cream", "barn red")
    # The engine.
    kit.add(kit.lathe([(0.0, 0.42), (0.29, 0.42), (0.31, 0.45), (0.3, 0.5), (0.27, 0.52), (0.27, 0.62), (0.0, 0.62)], 40, sharp=45), steel, at=(0, -0.42, 0), tint=0.5)
    if kit.detail == "high":
        for i in range(3):
            kit.add(kit.ring(0.275, 0.016, 40, 8), steel, at=(0, -0.42, 0.535 + 0.032 * i), tint=0.6)
    kit.add(kit.lathe([(0.0, 0.61), (0.3, 0.61), (0.32, 0.64), (0.31, 0.72), (0.25, 0.79), (0.12, 0.81), (0.0, 0.81)], 44, sharp=50), cream, at=(0, -0.42, 0), tint=0.6)
    kit.add(kit.lathe([(0.0, 0.8), (0.17, 0.8), (0.18, 0.82), (0.16, 0.845), (0.0, 0.85)], 32, sharp=50), dark, at=(0, -0.42, 0), tint=0.5)
    kit.add(kit.rod(0.075, 0.09, 24, 0.02), paint("sunshine", 0.35), at=(0.2, -0.22, 0.79), tint=0.6)
    kit.add(kit.box((0.18, 0.13, 0.13), 0.03), dark, at=(-0.3, -0.5, 0.56))
    kit.add(kit.rod(0.045, 0.2, 18, 0.01), brass(), at=(-0.34, -0.3, 0.56), turn=(90, 0, 0))
    # A striped bag for the grass, with some of it showing.
    bag = [((0, 0.58, 0.5), (0.72, 0.6, 0.52)), ((0, 0.4, 0.45), (0.66, 0.5, 0.42)), ((0, 0.7, 0.44), (0.7, 0.48, 0.4))]
    kit.add(kit.blob(bag, 0.03, 8, kit.pick(1900, 640, 200)), bands("leaf", "cream", 0.24, 0.5, 0), tint=0.6)
    kit.add(kit.tube([(-0.34, 0.24, 0.6), (-0.33, 0.45, 0.78), (0, 0.5, 0.8), (0.33, 0.45, 0.78), (0.34, 0.24, 0.6)], [0.025, 0.025], 12, 16), steel)
    # The handle.
    for x in (-1, 1):
        kit.add(kit.tube([(x * 0.4, 0.08, 0.36), (x * 0.41, 0.3, 0.64), (x * 0.41, 0.78, 1.2), (x * 0.39, 0.93, 1.36), (x * 0.3, 0.97, 1.4), (0, 0.98, 1.41)], [0.034, 0.034], 14, 22), steel, tint=0.5)
        kit.add(kit.rod(0.052, 0.27, 18, 0.02), rubber("barn red"), at=(x * 0.18, 0.978, 1.408), turn=(0, 90, 0), tint=0.6)
        kit.add(kit.rod(0.06, 0.05, 18, 0.015), dark, at=(x * 0.44, 0.35, 0.7), turn=(0, 90, 0))
    kit.add(kit.rod(0.022, 0.8, 12, 0.004), steel, at=(0, 0.62, 1.01), turn=(0, 90, 0))
    kit.add(kit.box((0.16, 0.07, 0.11), 0.025), paint("sunshine", 0.35), at=(0.25, 0.62, 1.02), turn=(-40, 0, 0))
