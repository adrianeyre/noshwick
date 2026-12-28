"""A lawn sprinkler with three brass arms on a red base. Its first arm points to the front, and the jets follow the arms."""

import math

from mathutils import Matrix

from city import dome
from garden import brass
from kit import metal, paint, rubber
from shop import HERE, put, spot, stock


def arm(kit, base):
    """An arm that points to the front, with a nozzle that tips up."""
    gold = brass()
    put(kit, base, kit.tube([(0, -0.06, 0.7), (0, -0.4, 0.72), (0, -0.66, 0.735), (0, -0.8, 0.8)], [0.05, 0.047, 0.045, 0.045], 16, 14), gold, tint=0.55)
    put(kit, base, kit.lathe([(0.0, -0.07), (0.05, -0.07), (0.075, -0.05), (0.078, 0.04), (0.06, 0.06), (0.055, 0.1), (0.036, 0.1), (0.032, 0.06), (0.0, 0.06)], 24, sharp=40), paint("sunshine", 0.3), (0, -0.815, 0.815), (62, 0, 0), tint=0.6)
    put(kit, base, kit.lathe([(0.049, -0.03), (0.066, -0.02), (0.066, 0.02), (0.049, 0.03)], 20, sharp=50), gold, (0, -0.4, 0.72), (87, 0, 0), tint=0.7)


def build(kit):
    red, gold = paint("barn red", 0.3, edges=0.5), brass()
    # Three broad feet.
    stock(kit, lambda base: put(kit, base, kit.blob([((0, -0.2, 0.17), (0.3, 0.4, 0.2)), ((0, -0.45, 0.12), (0.27, 0.4, 0.16)), ((0, -0.68, 0.075), (0.3, 0.3, 0.13))], 0.02, 7, kit.pick(1100, 340, 110)), red, tint=0.6), [spot(turn=(0, 0, 60 + 120 * i)) for i in range(3)])
    stock(kit, lambda base: put(kit, base, kit.rod(0.17, 0.05, 28, 0.015), rubber(), (0, -0.7, 0.025), tint=0.5), [spot(turn=(0, 0, 60 + 120 * i)) for i in range(3)])
    body = [(0.0, 0.06), (0.36, 0.06), (0.4, 0.1), (0.38, 0.2), (0.27, 0.28), (0.18, 0.34), (0.15, 0.42), (0.15, 0.52), (0.0, 0.52)]
    kit.add(kit.lathe(body if kit.detail != "low" else [body[k] for k in (1, 2, 4, 6, 7)], 44, sharp=50), red, tint=0.5)
    kit.add(kit.lathe([(0.0, 0.47), (0.18, 0.47), (0.19, 0.49), (0.19, 0.55), (0.18, 0.57), (0.0, 0.57)], 32, sharp=50), metal("steel", 0.3, 0.6), tint=0.6)
    hub = [(0.0, 0.57), (0.12, 0.57), (0.13, 0.62), (0.19, 0.64), (0.2, 0.7), (0.19, 0.77), *dome(0.17, 0.79, 0.0, 0.9, kit.pick(7, 4, 2))]
    kit.add(kit.lathe(hub, 40, sharp=45), gold, tint=0.5)
    kit.add(kit.ball((0.1, 0.1, 0.09), 18), paint("sunshine", 0.3), at=(0, 0, 0.9), tint=0.6)
    stock(kit, lambda base: arm(kit, base), [spot(turn=(0, 0, 120 * i)) for i in range(3)])
