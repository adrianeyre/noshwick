"""A lacquer bowl of miso soup with tofu, seaweed and spring onion."""

import math

from kit import material, plain
from shop import HERE, put, spot
from sushi import lacquer, seaweed


@material
def broth(n):
    at = n.attribute("local", vector=True)
    cloud = n.noise(at, 5.0, 3.0, 1.5)
    return n.finish(n.mix(n.smooth(cloud, 0.35, 0.68), "#c98b45", "#e9bf7c"), 0.16, creases=0.2)


def build(kit):
    red, dark = lacquer("#b8342b"), lacquer("#3a2a2c")
    put(kit, HERE, kit.lathe([(0.0, 0.0), (0.2, 0.0), (0.225, 0.02), (0.2, 0.09), (0.3, 0.13), (0.42, 0.28), (0.465, 0.48), (0.475, 0.57), (0.462, 0.59), (0.445, 0.575), (0.435, 0.48), (0.4, 0.44)], 60, sharp=60), dark, tint=0.5)
    put(kit, HERE, kit.lathe([(0.464, 0.585), (0.445, 0.57), (0.43, 0.46), (0.4, 0.4)], 60, sharp=80), red, tint=0.55)
    put(kit, HERE, kit.lathe([(0.0, 0.485), (0.3, 0.482), (0.436, 0.478)], 48, sharp=180), broth(), tint=0.6)
    for x, y, turn in ((-0.16, -0.12, 20), (0.1, -0.2, 50), (0.02, 0.12, 5), (-0.2, 0.14, 65), (0.22, 0.06, 33)):
        put(kit, HERE, kit.box((0.13, 0.13, 0.1), 0.018, 2), plain("#fff4df", 0.45), (x, y, 0.5), (6, -5, turn), tint=0.6)
    if kit.detail == "low":
        return
    for i in range(kit.pick(12, 7, 0)):
        a = 2.4 * i
        r = 0.08 + 0.27 * ((i * 0.618) % 1)
        put(kit, HERE, kit.ring(0.03, 0.011, 16, 8), plain("#8cc152" if i % 3 else "#cfe6a0", 0.4), (r * math.cos(a), r * math.sin(a), 0.492), (0, 8 * (i % 3), 0), tint=0.5, density=0.8)
    for x, y, turn in ((0.2, -0.08, 30), (-0.04, -0.02, 100), (-0.3, 0.0, 70)):
        put(kit, HERE, kit.ball((0.15, 0.09, 0.02), 14), seaweed(), (x, y, 0.49), (0, 0, turn), tint=0.5)
