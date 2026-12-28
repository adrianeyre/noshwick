"""One length of a farm fence: two round posts with three rails."""

import math
import random

from kit import metal, wood


def build(kit):
    shuffle = random.Random(8)
    for x in (-1.06, 1.06):
        post = kit.tube([(0, 0, 0), (0.008, 0.005, 0.5), (0, 0, 1.04)], [0.135, 0.128, 0.122], segments=24, along=8, ridges=lambda angle, share: 1 + 0.025 * math.cos(3 * angle + 2 * share))
        kit.add(post, wood("dark oak"), at=(x, 0.02, 0), grain=2)
        kit.add(kit.lathe([(0.0, 1.135), (0.05, 1.125), (0.118, 1.055), (0.124, 1.035), (0.116, 1.02)], 24, sharp=50), wood("cream", painted=True), at=(x, 0.02, 0), grain=0, tint=0.5)
    for i, z in enumerate((0.24, 0.55, 0.86)):
        kit.add(kit.box((2.36, 0.06, 0.17), 0.024, 3, bend=0.008), wood(("oak", "#cb9459", "#b98350")[i]), at=(0, -0.1, z), turn=(0, shuffle.uniform(-0.7, 0.7), 0))
        if kit.detail != "low":
            for x in (-1.06, 1.06):
                for dz in (-0.04, 0.04):
                    kit.add(kit.rod(0.014, 0.014, 10), metal("charcoal", 0.5), at=(x + dz * 0.6, -0.133, z + dz), turn=(90, 0, 0), density=0.6)
