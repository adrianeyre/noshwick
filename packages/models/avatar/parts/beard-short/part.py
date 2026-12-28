"""A short beard along the whole jaw, with a moustache."""

from face import MOVING, moustache, patch

SETTINGS = MOVING
TEXTURES = {"high": 256, "medium": 128, "low": 64}


def build(kit):
    moustache(kit, [(0.002, 1.165), (0.022, 1.164), (0.046, 1.155), (0.066, 1.138), (0.072, 1.118)], [0.006, 0.0085, 0.0085, 0.009, 0.007], 0.6, 0.002)
    patch(kit, 95, ([0, 12, 20, 28, 45, 70, 82, 95], [-19, -20, -13, -1, 2, 8, 24, 36]), ([0, 45, 80, 95], [-46, -38, -30, -10]), ([0, 40, 80, 95], [0.0105, 0.009, 0.0085, 0.008]), across=(36, 14, 12), down=(8, 4, 2))
