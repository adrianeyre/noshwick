"""Round glasses."""

import math

from face import spectacles

SETTINGS = {"face": "still"}
TEXTURES = {"high": 256, "medium": 128, "low": 64}


def build(kit):
    spectacles(kit, lambda a: (0.049 * math.cos(a), 0.047 * math.sin(a)))
