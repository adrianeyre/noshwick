"""Glasses that sweep up at the outer corners."""

import math

from face import spectacles

SETTINGS = {"face": "still"}
TEXTURES = {"high": 256, "medium": 128, "low": 64}


def build(kit):
    def outline(a):
        c, s = math.cos(a), math.sin(a)
        # The outer top corner is drawn out to a point.
        wing = max(0.0, math.cos(a - math.radians(38))) ** 7
        return 0.048 * c + 0.014 * wing, (0.038 if s > 0 else 0.042) * s + 0.016 * wing

    spectacles(kit, outline, thick=0.0054)
