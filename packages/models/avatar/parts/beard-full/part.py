"""A full, bushy beard in broad locks, with a moustache."""

from face import MOVING, moustache, patch

SETTINGS = MOVING
TEXTURES = {"high": 256, "medium": 128, "low": 64}


def build(kit):
    moustache(kit, [(0.002, 1.166), (0.024, 1.165), (0.05, 1.154), (0.072, 1.134), (0.08, 1.108)], [0.009, 0.0135, 0.0135, 0.0125, 0.006], 0.7, 0.007)
    patch(kit, 95, ([0, 12, 20, 28, 45, 70, 82, 95], [-18, -19, -12, 0, 5, 12, 26, 36]), ([0, 45, 80, 95], [-50, -42, -32, -10]), ([0, 30, 60, 82, 95], [0.044, 0.038, 0.026, 0.015, 0.009]), across=(38, 14, 12), down=(7, 4, 2), hang=0.9, combed=17)
