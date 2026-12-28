"""Locs to the jaw, which fall to both sides of the face."""

import math
import random

from head import add_hair, close_cap, falling, lock, spin
from kit import material

SETTINGS = {"fits": ["covered"]}
TEXTURES = {"high": 1024, "medium": 512, "low": 192}


@material
def rolled(n):
    """Hair rolled into a rope: soft rings around it, which are never quite even."""
    at = n.attribute("local", vector=True)
    warp = n.noise(at, 28.0, 2.0)
    fuzz = n.noise(at, 170.0, 2.0)
    split = n.add("ShaderNodeSeparateXYZ", inputs={0: at})
    rings = n.math("SINE", n.math("ADD", n.math("MULTIPLY", split, 330.0), n.math("MULTIPLY", warp, 9.0)))
    height = n.math("ADD", n.math("MULTIPLY", rings, 0.32), n.math("MULTIPLY", fuzz, 0.5))
    shade = n.mix(n.smooth(height, -0.1, 0.6), "#a39c99", "#efebe9")
    return n.finish(shade, 0.74, height=height, bump=0.0032, creases=0.7)


def build(kit):
    shuffle = random.Random(12)
    close_cap(kit, 0.011, rolled(), segments=(60, 36, 20), rings=(10, 6, 4))
    around = kit.pick(7, 5, 3)
    layers = ((kit.pick(27, 21, 17), 0.02, 0.013), (kit.pick(23, 17, 13), 0.036, 0.024), (kit.pick(15, 11, 8), 0.05, 0.034))
    for ring, (count, spread, lift) in enumerate(layers):
        for i in range(count):
            turn = (360 * i / count + spin(ring, count) + shuffle.uniform(-3, 3) + 180) % 360 - 180
            # The front ones fall beside the face.
            if abs(turn) < 62:
                turn = math.copysign(62 + (62 - abs(turn)) * 0.22, turn or 1)
            size = shuffle.uniform(0.0125, 0.0155) * kit.pick(1, 1.25, 1.75) * (1.2 if ring == 0 else 1)
            end = 1.082 + 0.022 * ring + shuffle.uniform(-0.012, 0.016)
            path, out = falling(kit, turn, end, spread + shuffle.uniform(-0.003, 0.003), lift, wave=0.005, phase=shuffle.uniform(0, 6), start=84 - 5 * (i % 3), steps=9, parting=math.copysign(26, turn) if abs(turn) < 138 else None)
            sizes = [size * shuffle.uniform(0.9, 1.1) for _ in range(6)]
            data = lock(kit, path, [size * 0.7, *sizes, size * 0.75, size * 0.2], 0.95, segments=7, along=kit.pick(12, 15, 15), out=out)
            add_hair(kit, data, rolled(), around, tint=shuffle.random(), density=1.0)
