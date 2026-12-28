"""The smallest boulder, with hands painted on it. The hole clears it first."""

from stoneage import RED, boulder, rock


def build(kit):
    boulder(kit, (1.25, 1.15, 1.0), 5, rock("#b9a58c", "#94806b", mossy=0.25), "hand", 0.66, 0.19, RED)
