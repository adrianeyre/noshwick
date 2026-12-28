"""A pair of odd socks, dropped on the floor: one striped, one spotted."""

import math

from mathutils import Matrix

from bedroom import bands, dots
from kit import plain
from shop import put, spot


def sock(kit, base, look, foot, tip):
    # Lies on its side: the leg runs towards -y and the foot turns off to the side.
    flat = base @ Matrix.Diagonal((1, 1, 0.62, 1))
    leg = [(0.0, 0.42, 0.17), (0.0, 0.2, 0.165), (0.0, -0.02, 0.17), (0.03, -0.22, 0.17)]
    put(kit, flat, kit.tube(leg, [0.135, 0.13, 0.135, 0.15], segments=28, along=16), look, tint=0.55, density=1.2)
    put(kit, flat, kit.tube([(0.03, -0.25, 0.17), (0.17, -0.3, 0.165), (0.34, -0.32, 0.155), (0.44, -0.32, 0.15)], [0.145, 0.15, 0.135, 0.12], segments=28, along=18), foot, tint=0.55, density=1.2)
    put(kit, flat, kit.ball((0.25, 0.27, 0.27), 24), plain(tip, 0.85, 30.0, 0.001), (0.44, -0.32, 0.15), tint=0.6)
    put(kit, flat, kit.ball((0.29, 0.29, 0.3), 24), plain(tip, 0.85, 30.0, 0.001), (0.035, -0.245, 0.17), tint=0.55)
    # A ribbed cuff, open at the end.
    cuff = plain(tip, 0.85, 30.0, 0.001)
    ribs = (lambda angle, _: 1 + 0.035 * math.cos(16 * angle)) if kit.detail == "high" else None
    put(kit, flat, kit.tube([(0, 0.32, 0.17), (0, 0.4, 0.17), (0, 0.49, 0.17)], [0.146, 0.15, 0.147], segments=64 if ribs else 28, along=4, ridges=ribs), cuff, tint=0.6)
    put(kit, flat, kit.rod(0.118, 0.012, 24, 0.004), plain("charcoal", 0.95), (0, 0.492, 0.17), (90, 0, 0), tint=0.4, density=0.5)


def build(kit):
    sock(kit, spot((-0.33, -0.05, 0.0), (0, 0, 8), 0.95), bands("barn red", "cream", 0.16, 0.5, 1), bands("barn red", "cream", 0.16, 0.5, 0), "sunshine")
    sock(kit, spot((0.3, -0.02, 0.0), (0, 0, 190), 0.95), dots("sky", "cream", 0.13, 0.25), dots("sky", "cream", 0.13, 0.25), "deep leaf")
