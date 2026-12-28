"""The middle boulder, with deer painted on it. The hole clears it second."""

from stoneage import CHALK, boulder, rock


def build(kit):
    boulder(kit, (1.8, 1.55, 1.55), 11, rock("#a8a29b", "#827d79", mossy=0.4), "deer", 0.95, 0.3, CHALK)
