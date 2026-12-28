"""An award: a striped box that bursts with popcorn."""

import math
import random

from mathutils import Matrix

from awards import TOP, everything, gold, place, plinth, star_line
from kit import material, paint


@material
def popped(n):
    """Fluffy white with warm, buttery hollows."""
    at = n.attribute("local", vector=True)
    shelter = n.add("ShaderNodeAmbientOcclusion", output="AO", samples=16, inputs={"Distance": 0.035})
    shade = n.mix(n.smooth(n.noise(at, 8.0, 3.0), 0.4, 0.7, 0.0, 0.5), "#fff6dc", "#fde3a0")
    shade = n.mix(n.smooth(shelter, 0.75, 0.3), shade, "#e3a23c")
    return n.finish(shade, 0.62, height=n.noise(at, 22.0, 3.0), bump=0.002, creases=0.2)


def kernel(kit, seed):
    shuffle = random.Random(seed)
    balls = [((0, 0, 0), 0.075)]
    for i in range(7):
        a, b = 2.4 * i + shuffle.uniform(-0.3, 0.3), shuffle.uniform(-0.6, 1.1)
        r = shuffle.uniform(0.036, 0.05)
        balls.append(((r * math.cos(a) * math.cos(b), r * math.sin(a) * math.cos(b), r * math.sin(b)), shuffle.uniform(0.05, 0.075)))
    return kit.blob(balls, kit.pick(0.0065, 0.008, 0.012), 3, kit.pick(350, 120, 30))


def build(kit):
    plinth(kit, "sunshine")
    group, shine = everything(kit), gold()
    red, white = paint("barn red", 0.36), paint("cream", 0.36)
    foot, brim, high, strips = 0.205, 0.292, 0.66, 5
    lean = math.degrees(math.atan2(brim - foot, high))
    long = math.hypot(high, brim - foot)
    arc = kit.pick(8, 5, 2)
    for side in range(4):
        for strip in range(strips):
            low = [(-foot + 2 * foot * s / strips) for s in (strip, strip + 1)]
            up = [(-brim + 2 * brim * s / strips) for s in (strip, strip + 1)]
            half, centre = (up[1] - up[0]) / 2, (up[0] + up[1]) / 2
            top = [(centre + half * math.cos(math.pi * i / arc), long + half * 0.75 * math.sin(math.pi * i / arc)) for i in range(arc + 1)]
            turn = Matrix.Rotation(math.pi / 2 * side, 4, "Z") @ place((0, -foot, TOP - 0.004), x=lean)
            thick = 0.022 if (strip + side) % 2 else 0.024
            group.add(kit.plate([(low[0], 0), (low[1], 0), *top], thick, 0.004, 2), red if strip % 2 == 0 else white, matrix=turn, tint=0.6)
    for side in range(4):
        corner = Matrix.Rotation(math.pi / 2 * side, 4, "Z")
        group.add(kit.tube([(-foot, -foot, TOP), (-brim, -brim, TOP + high)], [0.013, 0.014], segments=12, along=2), red, matrix=corner, tint=0.6)
    # A golden badge on the front.
    badge = place((0, -foot - (brim - foot) * 0.47 - 0.02, TOP + high * 0.45), x=lean)
    group.add(kit.plate([(0.135 * math.cos(a), 0.135 * math.sin(a)) for a in [2 * math.pi * i / kit.steps(64, 16) for i in range(kit.steps(64, 16))]], 0.03, 0.009, 3), shine, matrix=badge, tint=0.6)
    group.add(kit.plate(star_line(0.105, 0.52), 0.03, 0.007, 3), red, matrix=badge @ place((0, -0.012, 0)), tint=0.6)
    # A heap of it, a few that jump out, and some that got away.
    group.add(kit.box((0.5, 0.5, 0.05), 0.02, 2), popped(), at=(0, 0, TOP + high - 0.03), tint=0.6)
    shuffle, spots = random.Random(11), []
    for layer, (count, reach) in enumerate(((22, 0.25), (17, 0.215), (12, 0.155), (6, 0.085), (1, 0.0))):
        golden = math.pi * (3 - math.sqrt(5))
        for i in range(count):
            r, a = reach * math.sqrt((i + 0.6) / count) * 1.12, golden * i + layer
            x, y = r * math.cos(a), r * math.sin(a)
            spots.append((x, y, TOP + high + 0.03 + 0.074 * layer + shuffle.uniform(-0.012, 0.012), 1.15))
    spots += [(-0.3, -0.12, TOP + high + 0.16, 1.05), (0.31, -0.05, TOP + high + 0.24, 1.0), (0.17, -0.16, TOP + high + 0.42, 0.95), (-0.2, 0.0, TOP + high + 0.44, 1.0)]
    spots += [(0.3, -0.19, TOP + 0.045, 1.1), (-0.3, -0.18, TOP + 0.045, 1.15), (-0.34, 0.02, TOP + 0.045, 1.0), (0.35, 0.06, TOP + 0.045, 1.0), (0.12, -0.335, TOP + 0.045, 1.0)]
    kinds = 3
    for kind in range(kinds):
        mine = [place((x, y, z), shuffle.uniform(0, 360), shuffle.uniform(0, 360), shuffle.uniform(0, 360), size) for x, y, z, size in spots[kind::kinds]]
        # The one that gets the texture stands apart, or the heap that it is in would darken every copy.
        apart = place((3 + kind, 0, 1))
        first = kit.add(kernel(kit, kind), popped(), matrix=apart, tint=0.45 + 0.1 * kind, density=2.0, template=True)
        kit.repeat(first, [each @ apart.inverted() for each in mine])
