"""Short, thick hair, swept over to one side."""

import math
import random

from head import add_hair, hairline, lock, lock_sides, scalp, scalp_cap, strands, way

SETTINGS = {"fits": ["covered"]}
TEXTURES = {"high": 1024, "medium": 512, "low": 192}


def build(kit):
    shuffle = random.Random(4)
    scalp_cap(kit, 0.016, strands())
    around = lock_sides(kit)
    # The outer locks reach the hairline, and shorter ones lie on top of them.
    # The simplest version has fewer and broader ones, so that each still has a place in its small texture.
    counts, broad = kit.pick((23, 17, 11), (23, 17, 11), (15, 11, 6)), kit.pick(1, 1, 1.45)
    for ring, (count, reach, width) in enumerate(zip(counts, (1.0, 0.72, 0.42), (0.036, 0.037, 0.034))):
        for i in range(count):
            turn = 360 * (i + 0.5 * (ring % 2)) / count + shuffle.uniform(-4, 4)
            edge = hairline(turn)
            front = max(0.0, math.cos(math.radians(turn - 5)))
            side = (turn + 180) % 360 - 180
            path, out = [], []
            # At the back they fall straight down, or a parting would open between those that bend left and right.
            # From near the crown, over the head and just past the hairline.
            for k in range(5):
                t = k / 4
                tilt = 82 - (86 - edge) * t * reach
                bend = (26 * front + 10) * math.sin(t * math.pi * 0.6) * (1 if side > -24 else -0.6) * min(1, (180 - abs(side)) / 60)
                lift = 0.017 + 0.026 * math.sin(math.pi * min(1, t * 1.05)) * (1 + 0.9 * front) + 0.004 * ring
                if k == 4:
                    lift = 0.012 + 0.03 * front + 0.006 * ring
                path.append(scalp(kit, turn - bend, tilt, lift))
                out.append(way(turn - bend, tilt))
            wide = width * broad * shuffle.uniform(0.9, 1.15)
            data = lock(kit, path, [wide * 0.45, wide, wide * 1.05, wide * 0.8, wide * 0.12], 0.42, out=out)
            add_hair(kit, data, strands(), around, tint=shuffle.random(), density=1.2 - 0.2 * ring)
    # A fringe that falls across the forehead.
    for i, turn in enumerate((-34, -20, -7, 6, 19)):
        path, out = [], []
        for k, (across, tilt, lift) in enumerate(((52, 66, 0.03), (40, 52, 0.052), (24, 38, 0.054), (8, 27, 0.04), (-8, 19 - 2 * abs(i - 2), 0.02))):
            path.append(scalp(kit, turn + across * 0.75, tilt, lift + 0.002 * i))
            out.append(way(turn + across * 0.75, tilt))
        add_hair(kit, lock(kit, path, [0.018, 0.034, 0.037, 0.028, 0.004], 0.45, out=out), strands(), around, tint=0.3 + 0.1 * i, density=1.4)
