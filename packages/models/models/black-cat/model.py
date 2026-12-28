"""A black cat with green eyes and a red collar, sitting with its tail curled up."""

import math

from bedroom import fur
from haunted import brass
from harbour import shift
from kit import plain
from reef import arm
from shop import HERE, put, spot
from snow import ear, nub


def build(kit):
    coat = fur("#45414f", "#625d6e")
    body = [((0, 0.1, 0.26), (0.5, 0.6, 0.5)), ((0, 0.02, 0.44), (0.38, 0.4, 0.46)), ((0, -0.05, 0.6), (0.27, 0.28, 0.28))]
    # The shoulders are part of the body, so that the front legs grow out of it.
    body += [((s * 0.105, -0.11, 0.42), (0.2, 0.22, 0.3)) for s in (-1, 1)]
    put(kit, HERE, kit.blob(body, 0.016, 8, kit.pick(2600, 900, 150)), coat, tint=0.5)
    put(kit, HERE, kit.blob([((0, -0.08, 0.83), (0.42, 0.36, 0.34)), ((-0.08, -0.2, 0.78), (0.16, 0.14, 0.13)), ((0.08, -0.2, 0.78), (0.16, 0.14, 0.13))], 0.014, 8, kit.pick(1900, 700, 130)), coat, tint=0.55)
    put(kit, HERE, kit.ball((0.25, 0.14, 0.36), kit.pick(18, 12, 7)), fur("#d9d2cf", "#f0ebe6"), (0, -0.15, 0.48), (-10, 0, 0), tint=0.6)
    for s in (-1, 1):
        put(kit, HERE, arm(kit, [(s * 0.105, -0.115, 0.4), (s * 0.11, -0.195, 0.2), (s * 0.11, -0.23, 0.04)], [0.066, 0.06, 0.055], kit.pick(14, 9, 5), kit.pick(8, 5, 3)), coat, tint=0.5)
        put(kit, HERE, nub(kit, (0.13, 0.19, 0.09), 16), fur("#d9d2cf", "#f0ebe6"), (s * 0.11, -0.27, 0.045), tint=0.6)
        put(kit, HERE, kit.ball((0.18, 0.36, 0.3), kit.pick(18, 12, 7)), coat, (s * 0.2, 0.12, 0.17), tint=0.45)
        ear(kit, (s * 0.13, -0.07, 0.995), (0.17, 0.11, 0.28), coat, "#e59a94", (0, s * 14, 0), True)
        put(kit, spot((s * 0.095, -0.235, 0.88), (0, 0, s * 18)), nub(kit, (0.11, 0.06, 0.12), 18), plain("#a9d65c", 0.12), tint=0.6)
        put(kit, spot((s * 0.095, -0.262, 0.88), (0, 0, s * 18)), nub(kit, (0.045, 0.03, 0.095), 14), plain("#2c2733", 0.1), tint=0.3)
        if kit.detail != "low":
            put(kit, HERE, kit.ball((0.022, 0.014, 0.026), 8), plain("#ffffff", 0.1), (s * 0.095 - 0.016, -0.279, 0.91), density=0.6)
            for k in (-1, 0, 1):
                put(kit, HERE, kit.tube([(s * 0.1, -0.265, 0.77 + 0.02 * k), (s * 0.27, -0.27, 0.77 + 0.055 * k)], [0.006, 0.004], 5, 1), plain("#f0ebe6", 0.6), density=0.5)
    put(kit, HERE, nub(kit, (0.05, 0.035, 0.035), 12), plain("#e58a88", 0.4), (0, -0.272, 0.8), tint=0.6)
    put(kit, spot((0, -0.055, 0.665), (8, 0, 0)), kit.ring(0.145, 0.045, kit.pick(30, 20, 8), kit.pick(10, 7, 4)), plain("#d9473a", 0.5), tint=0.6)
    put(kit, HERE, nub(kit, (0.075, 0.075, 0.08), 16), brass(), (0, -0.215, 0.61), tint=0.6)
    put(kit, HERE, kit.tube([(0.02, 0.36, 0.12), (0.18, 0.44, 0.1), (0.3, 0.4, 0.28), (0.27, 0.36, 0.52), (0.33, 0.34, 0.68), (0.4, 0.33, 0.64)], [0.055, 0.05, 0.05, 0.045, 0.045, 0.03], kit.pick(12, 8, 5), kit.pick(26, 14, 6)), coat, tint=0.5)
    shift(kit, -0.06, -0.05)
