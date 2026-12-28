"""An award: someone peeps out of a toy chest, with a golden magnifying glass beside it."""

import math
import random

from mathutils import Vector

from awards import Group, TOP, everything, eye, gold, magnifier, place, plinth, star
from kit import material, paint, plain, wood


@material
def fluff(n):
    at = n.attribute("local", vector=True)
    pile = n.noise(at, 20.0, 3.0, 0.6)
    shade = n.mix(n.smooth(pile, 0.32, 0.68), "#d98a16", "#ffc84a")
    return n.finish(shade, 0.85, height=pile, bump=0.008, creases=0.55)


def build(kit):
    plinth(kit, "leaf")
    group, shine = everything(kit), gold()
    red, dark = wood("barn red", painted=True, roughness=0.5), plain("#3a1d14", 0.9)
    wide, deep, high, wall = 0.68, 0.42, 0.36, 0.032
    chest = Group(kit, place((0, 0.06, TOP - 0.004)))
    chest.add(kit.box((wide - 0.02, deep - 0.02, 0.05), 0.012, 2), red, at=(0, 0, 0.045), tint=0.5)
    planks = 3
    for side in (-1, 1):
        for i in range(planks):
            z = 0.03 + high * (i + 0.5) / planks
            chest.add(kit.box((wide, wall, high / planks - 0.004), 0.011, 3), red, at=(0, side * (deep - wall) / 2, z), tint=0.4 + 0.13 * i)
            chest.add(kit.box((wall, deep - wall * 2 + 0.01, high / planks - 0.004), 0.011, 3), red, at=(side * (wide - wall) / 2, 0, z), tint=0.45 + 0.1 * i)
    chest.add(kit.box((wide - 0.07, deep - 0.07, 0.02), 0.004, 1), dark, at=(0, 0, 0.15), tint=0.4)
    # Golden corners, feet and a star.
    for x in (-1, 1):
        for y in (-1, 1):
            chest.add(kit.box((0.066, 0.066, high + 0.012), 0.012, 3), shine, at=(x * (wide / 2 - 0.026), y * (deep / 2 - 0.026), 0.03 + high / 2), tint=0.6)
            chest.add(kit.ball((0.08, 0.08, 0.06), 20), shine, at=(x * (wide / 2 - 0.04), y * (deep / 2 - 0.04), 0.03), tint=0.6)
    chest.add(star(kit, 0.115, 0.036, 0.5, soft=0.004), shine, at=(0, -deep / 2, 0.03 + high * 0.47), tint=0.75)
    # The lid, which is part of a barrel, stands open.
    lid = Group(kit, place((0, deep / 2 - 0.01, 0.03 + high + 0.012), x=-46))
    lid.matrix = chest.matrix @ lid.matrix
    steps = kit.pick(16, 10, 5)
    curve = [(-deep / 2 * math.cos(math.pi * i / steps), 0.17 * math.sin(math.pi * i / steps) ** 0.85) for i in range(steps + 1)]
    inner = [(x * 0.86, z * 0.8) for x, z in reversed(curve)]
    lid.add(kit.plate([*curve, *inner], wide - 0.05, 0.008, 2), red, at=(0, -deep / 2, 0), turn=(0, 0, 90), tint=0.55, grain=1)
    for x in (-1, 1):
        lid.add(kit.plate([(a * 1.03, b * 1.05) for a, b in curve], 0.05, 0.012, 3), shine, at=(x * (wide / 2 - 0.02), -deep / 2, -0.002), turn=(0, 0, 90), tint=0.6)
        lid.add(kit.rod(0.02, 0.09, 18), shine, at=(x * 0.17, 0.0, -0.005), turn=(0, 90, 0), tint=0.6)
    lid.add(kit.box((0.085, 0.03, 0.09), 0.012, 3), shine, at=(0, -deep - 0.004, 0.02), tint=0.6)

    # Whoever hides inside: a ball of fluff with two big eyes and paws on the edge.
    shuffle = random.Random(2)
    middle = Vector((0.0, -0.02, 0.43))
    balls = [(tuple(middle), (0.42, 0.33, 0.34))]
    for out in kit.on_surface(70, 3):
        balls.append((tuple(middle + Vector((out.x * 0.2, out.y * 0.155, out.z * 0.16))), shuffle.uniform(0.045, 0.068)))
    chest.add(kit.blob(balls, kit.pick(0.009, 0.013, 0.02), 2, kit.pick(8000, 2600, 420)), fluff(), tint=0.6)
    for side in (-1, 1):
        eye(kit, chest, (side * 0.085, -0.165, 0.49), 0.135, look=(0.9, 0.1), turn=side * 8)
        chest.add(kit.ball((0.095, 0.085, 0.07), 22), fluff(), at=(side * 0.2, -deep / 2 + 0.012, 0.03 + high + 0.012), tint=0.7)
        for k in (-1, 0, 1):
            chest.add(kit.ball((0.034, 0.045, 0.04), 14), fluff(), at=(side * 0.2 + k * 0.03, -deep / 2 - 0.03, 0.03 + high + 0.004), tint=0.75)
        chest.add(kit.tube([(side * 0.06, 0.0, 0.58), (side * 0.085, -0.01, 0.65), (side * 0.12, -0.02, 0.69)], [0.012, 0.009, 0.008], segments=10, along=10), plain("#7a4a12", 0.6), tint=0.5)
        chest.add(kit.ball((0.05, 0.05, 0.05), 18), paint("barn red", 0.25, edges=0.0), at=(side * 0.125, -0.022, 0.7), tint=0.6)

    glass = Group(kit, place((0.3, -0.275, TOP + 0.31), x=-14, y=-20, z=-6))
    magnifier(kit, glass, 0.12, 0.15, "sky")
