"""A storm lantern that hangs from the fist by its ring, with a warm flame inside."""

import math

from held import TEXTURES, Holder  # noqa: F401
from kit import paint

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    iron_ = paint("#3f4a57", 0.42, 0.3, 0.6)
    low = -0.215
    hold.tube([(-0.052, 0, low + 0.1), (-0.06, 0, low + 0.165), (-0.034, 0, -0.008), (0, 0, 0.0), (0.034, 0, -0.008), (0.06, 0, low + 0.165), (0.052, 0, low + 0.1)], [0.0045, 0.0055, 0.0085, 0.0115, 0.0085, 0.0055, 0.0045], iron_, segments=10, along=24, density=0.8)
    hold.turned([(0.0, low - 0.014), (0.056, low - 0.014), (0.062, low - 0.004), (0.058, low + 0.01), (0.042, low + 0.022), (0.0, low + 0.022)], iron_, segments=26)
    hold.turned([(0.0, low + 0.166), (0.014, low + 0.164), (0.018, low + 0.15), (0.034, low + 0.142), (0.055, low + 0.12), (0.055, low + 0.112), (0.0, low + 0.112)], iron_, segments=26)
    for k in range(kit.pick(4, 4, 3)):
        a = math.pi / 4 + 2 * math.pi * k / kit.pick(4, 4, 3)
        x, y = math.cos(a) * 0.046, math.sin(a) * 0.046
        hold.tube([(x, y, low + 0.012), (x * 1.14, y * 1.14, low + 0.066), (x, y, low + 0.118)], [0.0042, 0.0042, 0.0042], iron_, segments=8, along=4, density=0.6)
    flame = [(0.0, low + 0.024), (0.019, low + 0.032), (0.027, low + 0.05), (0.018, low + 0.076), (0.006, low + 0.095), (0.0, low + 0.1)]
    hold.turned(flame, paint("#ffb52e", 0.5, edges=0), segments=16, shelter=0.0, tint=1.0, density=1.6)
    if kit.detail != "low":
        hold.turned([(r * 0.62, z - 0.002) for r, z in flame], paint("#fff0a8", 0.5, edges=0), segments=12, shelter=0.0, at=(0, -0.013, 0.0), tint=1.0)
    hold.turned([(0.036, low + 0.02), (0.045, low + 0.045), (0.045, low + 0.09), (0.036, low + 0.114)], paint("#fdf3d4", 0.05, edges=0), segments=24, part="glass", density=0.6)
