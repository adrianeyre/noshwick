"""The largest boulder, with bulls painted on it. The hole clears it last."""

from stoneage import RED, boulder, rock


def build(kit):
    boulder(kit, (2.5, 2.1, 2.3), 23, rock("#97959b", "#73727a", mossy=0.45), "bull", 1.6, 0.5, RED)
