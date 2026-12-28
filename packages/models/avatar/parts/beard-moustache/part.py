"""A moustache that sweeps out to both sides."""

from face import MOVING, moustache

SETTINGS = MOVING
TEXTURES = {"high": 256, "medium": 128, "low": 64}


def build(kit):
    moustache(kit, [(0.002, 1.166), (0.02, 1.166), (0.04, 1.157), (0.058, 1.15), (0.072, 1.156)], [0.008, 0.0125, 0.0125, 0.008, 0.002], 0.75, 0.005)
