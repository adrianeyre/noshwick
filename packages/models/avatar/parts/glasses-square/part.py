"""Square glasses with soft corners and thick frames."""

import math

from face import spectacles

SETTINGS = {"face": "still"}
TEXTURES = {"high": 256, "medium": 128, "low": 64}


def build(kit):
    def outline(a):
        c, s = math.cos(a), math.sin(a)
        reach = (abs(c) ** 5 + abs(s) ** 5) ** (-1 / 5)
        # A little narrower at the bottom.
        return (0.05 + 0.002 * s) * c * reach, 0.039 * s * reach

    spectacles(kit, outline, thick=0.0062, bridge=0.007)
