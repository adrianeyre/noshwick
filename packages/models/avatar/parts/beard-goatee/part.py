"""A neat beard on the chin, joined to a moustache."""

from face import MOVING, moustache, patch

SETTINGS = MOVING
TEXTURES = {"high": 256, "medium": 128, "low": 64}


def build(kit):
    moustache(kit, [(0.002, 1.165), (0.022, 1.164), (0.046, 1.154), (0.064, 1.134), (0.062, 1.108)], [0.007, 0.0095, 0.009, 0.0085, 0.006], 0.65, 0.003)
    patch(kit, 30, ([0, 12, 20, 30], [-19, -20, -15, -8]), ([0, 30], [-46, -38]), ([0, 18, 30], [0.019, 0.013, 0.007]), across=(24, 10, 6), down=(12, 4, 3), hang=0.5, combed=7)
