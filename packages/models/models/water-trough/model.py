"""A stone drinking trough full of water, with a pump at the back."""

import math
import random

from mathutils import Matrix, Vector

from kit import material, metal, paint


@material
def stone(n):
    at = n.attribute("local", vector=True)
    broad = n.noise(at, 2.6, 3.0)
    pits = n.noise(at, 16.0, 4.0)
    shade = n.mix(n.smooth(broad, 0.35, 0.65), "#a89f94", "#cbc1b2")
    shade = n.mix(n.math("MULTIPLY", n.smooth(n.noise(at, 3.4, 3.0), 0.58, 0.72), 0.55), shade, "#8c9a5c")
    return n.finish(shade, 0.88, height=n.math("ADD", n.math("MULTIPLY", pits, 0.6), n.math("MULTIPLY", broad, 0.4)), bump=0.02, edges=0.7, creases=0.55, edge_width=0.025)


@material
def water(n):
    at = n.attribute("local", vector=True)
    ripples = n.noise(at, 4.0, 2.0, 0.6)
    return n.finish(n.mix(n.smooth(ripples, 0.35, 0.75), "#4f9bd0", "#7fbfe0"), 0.06, height=ripples, bump=0.018, creases=0.25)


def build(kit):
    shuffle = random.Random(2)
    wide, long, tall, thick, low = 1.2, 2.2, 0.62, 0.17, 0.08
    # Blocks of stone, each slightly uneven.
    for side in (-1, 1):
        for i, (start, end) in enumerate(((-1.1, -0.35), (-0.35, 0.4), (0.4, 1.1))):
            size = (thick, end - start - 0.012, tall)
            kit.add(kit.box(size, 0.035, 3, bend=0.01), stone(), at=(side * (wide - thick) / 2, (start + end) / 2, low + tall / 2), grain=1)
        kit.add(kit.box((wide - 2 * thick + 0.02, thick, tall - 0.01), 0.035, 3, bend=0.008), stone(), at=(0, side * (long - thick) / 2, low + tall / 2), grain=0)
        kit.add(kit.box((wide - 0.06, 0.32, 0.12), 0.03, 3, bend=0.008), stone(), at=(0, side * 0.72, 0.06), grain=0)
    kit.add(kit.box((wide - 0.1, long - 0.1, 0.1), 0.02, 1), stone(), at=(0, 0, 0.16), density=0.3)
    kit.add(kit.box((wide - 2 * thick + 0.03, long - 2 * thick + 0.03, 0.05), 0.005, 1), water(), at=(0, 0, 0.58), density=0.8)

    # The tap, on a pipe that leans over one end.
    iron = metal("#6f7b86", 0.42)
    kit.add(kit.tube([(0, 1.06, 0.66), (0, 1.07, 0.84), (0, 1.0, 0.93), (0, 0.85, 0.93), (0, 0.77, 0.86), (0, 0.76, 0.8)], [0.042, 0.04], segments=16, along=30), iron, tint=0.5)
    kit.add(kit.lathe([(0.0, 0.035), (0.075, 0.035), (0.085, 0.02), (0.085, 0.0), (0.0, 0.0)], 24, sharp=50), iron, at=(0, 1.06, 0.695), tint=0.4)
    kit.add(kit.lathe([(0.035, 0.03), (0.053, 0.025), (0.053, -0.02), (0.035, -0.025)], 18, sharp=50), iron, at=(0, 0.76, 0.81), tint=0.6)
    if kit.detail != "low":
        kit.add(kit.lathe([(0.02, 0.0), (0.017, -0.08), (0.02, -0.19)], 12, sharp=180), water(), at=(0, 0.76, 0.79), tint=0.8)
    kit.add(kit.ring(0.06, 0.014, 24, 8), paint("barn red", 0.35), at=(0.1, 0.95, 0.93), turn=(0, 90, 0), tint=0.5)
    kit.add(kit.rod(0.014, 0.12, 10), iron, at=(0.05, 0.95, 0.93), turn=(0, 90, 0))
    for turn in (0, 90):
        kit.add(kit.rod(0.009, 0.11, 8), paint("barn red", 0.35), at=(0.1, 0.95, 0.93), turn=(turn, 0, 0))
