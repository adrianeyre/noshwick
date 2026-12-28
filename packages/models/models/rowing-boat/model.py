"""A small clinker rowing boat with its oars laid across the seats."""

import math

from harbour import Hull, decking, planks, rope
from kit import metal, paint, wood
from mathutils import Matrix


def build(kit):
    hull = Hull(kit, 3.1, 1.46, 0.86, nose=0.62, blunt=0.62, taper=0.3, belly=0.5, rake=0.13, lift=0.34, stern=0.14, back=0.06)
    strakes = hull.strakes(6)
    hull.skin([(0.17, planks("barn red", True)), (0.83, planks("cream", True)), (1.0, planks("#2f7fae", True))], 12, strakes)
    hull.well(0.17, planks("#d9a868"), decking("#c98f52", 0.14, 0), 0.06, mask=strakes)
    oak, dark = wood("oak"), wood("dark oak")
    hull.cap(oak, 0.085, 0.045, 0.985, 0.025)
    # The stem.
    stem = [hull.point(1, 0.0, level) for level in (0.0, 0.25, 0.5, 0.75, 1.0)]
    kit.add(kit.tube([(0, p.y - 0.005, p.z) for p in stem] + [(0, stem[-1].y - 0.01, stem[-1].z + 0.07)], [0.045, 0.045], 12, 12), oak, tint=0.4)
    # Seats, with ribs between them.
    for y, z in ((-0.72, 0.5), (0.18, 0.47), (1.12, 0.48)):
        share = (y + 1.55) / 3.1
        half = hull.half(share, 0.72) - 0.05
        kit.add(kit.box((half * 2, 0.3, 0.055), 0.016, 2), oak, at=(0, y, z), tint=0.5)
        kit.add(kit.box((0.09, 0.09, z - 0.16), 0.014, 1), dark, at=(0, y, (z + 0.16) / 2), tint=0.4)
    for y in (-0.27, 0.66) if kit.detail != "low" else ():
        share = (y + 1.55) / 3.1
        for side in (-1, 1):
            points = [hull.point(side, share, level) for level in (0.2, 0.45, 0.7, 0.96)]
            kit.add(kit.tube([(p.x - side * 0.095, p.y, max(0.16, p.z)) for p in points], [0.028, 0.028], 8, 8), dark, tint=0.5)
    # Oars, and the pins that hold them.
    white = wood("cream", painted=True)
    for side in (-1, 1):
        base = Matrix.Translation((side * 0.24, 0.12, 0.56)) @ Matrix.Rotation(math.radians(side * 5), 4, "Z") @ Matrix.Rotation(math.radians(-1.5), 4, "X")
        kit.add(kit.tube([(0, -0.95, 0), (0, 0.98, 0)], [0.028, 0.026], 12, 2), oak, matrix=base, tint=0.6)
        blade = [(-0.03, -0.24), (-0.085, -0.1), (-0.09, 0.2), (-0.06, 0.26), (0.06, 0.26), (0.09, 0.2), (0.085, -0.1), (0.03, -0.24)]
        kit.add(kit.plate(blade, 0.03, 0.01, 2), white, matrix=base @ Matrix.Translation((0, -0.98, 0.0)) @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.6)
        kit.add(kit.rod(0.036, 0.2, 12, 0.012), paint("barn red", 0.5), matrix=base @ Matrix.Translation((0, 0.92, 0)) @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.5)
        p = hull.point(side, 0.63, 1.0)
        for way in (-0.045, 0.045):
            kit.add(kit.tube([(p.x - side * 0.03, p.y + way, p.z), (p.x - side * 0.03, p.y + way * 1.25, p.z + 0.13)], [0.014, 0.016], 8, 2), metal("#6d6670", 0.4, 0.6), tint=0.6)
    # The painter: a rope that is tied to the bow and coiled inside it.
    bow = stem[-1]
    rope(kit, [(0.0, bow.y + 0.05, bow.z + 0.045), (0.03, bow.y + 0.22, bow.z + 0.02), (0.06, bow.y + 0.4, 0.5), (0.02, bow.y + 0.62, 0.32)], 0.026, along=16, around=8)
