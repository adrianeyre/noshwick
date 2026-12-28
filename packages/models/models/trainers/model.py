"""A pair of red trainers with cream soles, laces and a star on each side."""

import math

from mathutils import Matrix

from bedroom import sparing, star
from kit import paint, plain
from school import canvas
from shop import put, spot


def outline(share):
    """Half the width of a shoe's sole, from its heel (0) to its toe (1)."""
    return 0.155 * (1 - (1 - min(1, share / 0.14)) ** 2.4 * 0.75) * (0.86 + 0.2 * math.sin(math.pi * min(1, max(0, share - 0.25) / 0.7))) * max(0.0, 1 - max(0, (share - 0.8) / 0.2) ** 2.6) ** 0.5


def shoe(kit, base):
    red, cream, dark = canvas("barn red"), paint("cream", 0.45), plain("#5e2a2a", 0.9)
    sole = kit.plate([(x, y) for x, y in _line(kit, 0.018)], 0.1, 0.03, 3)
    lay = Matrix.Translation((0, 0, 0.055)) @ Matrix.Rotation(math.radians(-90), 4, "X")
    put(kit, base @ lay, sole, cream, tint=0.6)
    put(kit, base @ Matrix.Translation((0, 0, 0.012)) @ Matrix.Rotation(math.radians(-90), 4, "X"), kit.plate(_line(kit, 0.012), 0.024, 0.008, 1), paint("pumpkin", 0.6), tint=0.5)
    put(kit, base @ Matrix.Translation((0, 0, 0.07)) @ Matrix.Rotation(math.radians(-90), 4, "X"), kit.plate(_line(kit, 0.0225), 0.016, 0.005, 1), paint("sky", 0.45), tint=0.5)
    upper = kit.blob([
        ((0, 0.3, 0.2), (0.28, 0.32, 0.3)), ((0, 0.33, 0.33), (0.24, 0.23, 0.26)), ((0, 0.12, 0.2), (0.3, 0.38, 0.28)), ((0, 0.14, 0.3), (0.23, 0.26, 0.24)),
        ((0, -0.06, 0.18), (0.31, 0.38, 0.27)), ((0, -0.24, 0.13), (0.32, 0.36, 0.21)), ((0, -0.32, 0.12), (0.27, 0.27, 0.17)),
    ], 0.0125, 8, kit.pick(2600, 800, 220))
    put(kit, base, upper, red, tint=0.55, density=1.2)
    # The toe cap and the padded opening.
    put(kit, base, kit.ball((0.285, 0.25, 0.2) if kit.detail != "low" else (0.36, 0.32, 0.25), 28), cream, (0, -0.348, 0.115), tint=0.62)
    collar = Matrix.Translation((0, 0.255, 0.425)) @ Matrix.Rotation(math.radians(-11), 4, "X") @ Matrix.Diagonal((0.82, 1.25, 1, 1))
    put(kit, base @ collar, kit.ring(0.108, 0.026, 40, 12), plain("cream", 0.85), tint=0.6)
    put(kit, base @ collar, kit.ball((0.21, 0.21, 0.05), 24), dark, tint=0.3, density=0.7)
    if kit.detail == "low":
        return
    # The tongue, and laces across it.
    put(kit, base, kit.box((0.13, 0.05, 0.2), 0.022, 3), cream, (0, 0.085, 0.415), (24, 0, 0), tint=0.55)
    for i in range(4):
        y, z = 0.035 - 0.068 * i, 0.388 - 0.043 * i
        put(kit, base, kit.tube([(-0.098, y - 0.02, z - 0.055), (-0.05, y, z), (0.05, y, z), (0.098, y - 0.02, z - 0.055)], [0.013, 0.0145, 0.0145, 0.013], segments=8, along=10), cream, tint=0.7, density=0.7)
    for way in (-1, 1):
        put(kit, base, kit.tube([(0, 0.05, 0.405), (way * 0.05, 0.02, 0.455), (way * 0.105, -0.02, 0.43), (way * 0.06, -0.012, 0.392), (0, 0.035, 0.4)], [0.0125, 0.0125, 0.0125], segments=8, along=18), cream, tint=0.75, density=0.7)
        put(kit, base, kit.plate(star(0.068), 0.03, 0.008, 2), paint("sunshine", 0.4), (way * 0.147, 0.1, 0.21), (0, 0, 90), tint=0.65)
    put(kit, base, kit.box((0.05, 0.035, 0.13), 0.014, 2), paint("sky", 0.5), (0, 0.452, 0.33), tint=0.6)


def _line(kit, grow):
    """The sole's outline, a little larger or smaller, for a plate that is then laid flat."""
    count = kit.steps(26, 9)
    spots = [(outline(i / count) + grow * (1 if i < count else 0), 0.455 - 0.94 * i / count) for i in range(count + 1)]
    return [(-x, -y) for x, y in spots] + [(x, -y) for x, y in reversed(spots[:-1])]


def build(kit):
    sparing(kit, 0.57)
    shoe(kit, spot((-0.24, 0.0, 0), (0, 0, 5), 1.0))
    shoe(kit, spot((0.24, 0.02, 0), (0, 0, -9), 1.0))
