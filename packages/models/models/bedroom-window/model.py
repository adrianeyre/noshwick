"""Scenery: a stretch of bedroom wall with a tall window on the night sky, curtains, a window seat and a heater."""

import math

from bedroom import cushion, dots, sheet, star, wallpaper
from kit import material, metal, paint, plain, wood


@material
def dusk(n):
    """An evening sky, lighter towards the ground."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    height = split.outputs[2]
    shade = n.mix(n.smooth(height, 1.2, 2.4), "#f7c9a4", "#9fb4e0")
    return n.finish(n.mix(n.smooth(height, 2.2, 3.7), shade, "#4c64a8"), 0.3, creases=0.15)


def build(kit):
    trim, oak = wood("cream", painted=True), wood("oak", roughness=0.5)
    kit.add(kit.box((7.98, 0.3, 4.2), 0.02, 2), wallpaper("#a9d3cf", "#dcebdd", 0.5), at=(0, 0.25, 2.1), tint=0.55)
    kit.add(kit.box((8.0, 0.44, 0.16), 0.05, 4), trim, at=(0, 0.2, 4.3), tint=0.6, grain=0)
    kit.add(kit.box((8.0, 0.1, 0.5), 0.035, 3), trim, at=(0, 0.07, 0.25), tint=0.55, grain=0)
    kit.add(kit.box((8.0, 0.16, 0.1), 0.04, 3), trim, at=(0, 0.05, 0.52), tint=0.6, grain=0)
    # The window, with hills, a moon and stars.
    wide, low, high = 3.1, 1.25, 3.55
    kit.add(kit.box((wide, 0.03, high - low), 0.006, 1), dusk(), at=(0, 0.09, (low + high) / 2), tint=0.55)
    count = kit.steps(30, 10)
    for lift, grow, look, y in ((0.42, 0.2, "#6d9a86", 0.072), (0.22, 0.14, "#4f7f68", 0.066)):
        hill = [(wide / 2 * (1 - 2 * i / count), low + lift + grow * math.sin(5 * i / count + lift * 9)) for i in range(count + 1)]
        kit.add(kit.plate([(-wide / 2, low), (wide / 2, low), *hill], 0.02, 0.004, 1), plain(look, 0.8), at=(0, y, 0), tint=0.55)
    kit.add(kit.rod(0.24, 0.02, 36, 0.006), plain("#fff2c4", 0.4), at=(0.86, 0.07, 3.08), turn=(90, 0, 0), tint=0.8)
    for x, z in ((-1.1, 3.2), (-0.5, 2.85), (0.35, 3.3), (-0.85, 2.5), (1.25, 2.55)):
        kit.add(kit.plate(star(0.075), 0.02, 0.005, 1), plain("#fff2c4", 0.4), at=(x, 0.07, z), tint=0.8)
    for side in (-1, 1):
        kit.add(kit.box((0.16, 0.16, high - low + 0.3), 0.04, 3), trim, at=(side * (wide / 2 + 0.06), 0.04, (low + high) / 2), tint=0.6, grain=2)
        kit.add(kit.box((wide + 0.28, 0.16, 0.16), 0.04, 3), trim, at=(0, 0.04, (low + high) / 2 + side * ((high - low) / 2 + 0.07)), tint=0.6, grain=0)
    for x in (-wide / 6, wide / 6):
        kit.add(kit.box((0.08, 0.1, high - low), 0.02, 2), trim, at=(x, 0.05, (low + high) / 2), tint=0.6, grain=2)
    kit.add(kit.box((wide, 0.1, 0.08), 0.02, 2), trim, at=(0, 0.048, 2.75), tint=0.6, grain=0)
    # Curtains on a pole, gathered at their middle.
    cloth = plain("#e0685c", 0.85, 22.0, 0.0015)
    for side in (-1, 1):

        def curtain(u, v, side=side):
            z = 3.85 - 3.3 * v
            gather = math.exp(-(((v - 0.62) / 0.24) ** 2))
            inner = 0.82 + 0.6 * gather + 0.1 * v
            x = inner + (2.42 - inner) * u
            fold = 0.075 * math.cos(u * 2 * math.pi * 6) * (1 - 0.45 * gather)
            return (side * x, -0.12 + fold * (1 if side > 0 else 1), z)

        shape = curtain if side < 0 else (lambda u, v: curtain(1 - u, v))
        kit.add(sheet(kit, shape, 0.03, 72, 24, 8), cloth, tint=0.55)
        kit.add(kit.tube([(side * 1.4, 0.02, 1.8), (side * 1.42, -0.26, 1.8), (side * 1.95, -0.29, 1.83), (side * 2.44, -0.24, 1.88), (side * 2.5, 0.05, 1.92)], [0.05, 0.05], segments=12, along=24), plain("sunshine", 0.8), tint=0.6)
        kit.add(kit.ball((0.2, 0.2, 0.2), 22), paint("sunshine", 0.3), at=(side * 2.7, -0.14, 3.92), tint=0.6)
    kit.add(kit.rod(0.055, 5.3, 20, 0.01), oak, at=(0, -0.14, 3.92), turn=(0, 90, 0), tint=0.5)
    # A window seat with a drawer front, and cushions.
    kit.add(kit.box((2.9, 0.42, 0.78), 0.04, 3), trim, at=(0, -0.14, 0.42), tint=0.55, grain=0)
    kit.add(kit.box((3.0, 0.5, 0.14), 0.06, 4), plain("sky", 0.85), at=(0, -0.16, 0.88), tint=0.55)
    for x in (-0.74, 0.74):
        kit.add(kit.box((1.2, 0.05, 0.46), 0.018, 2), wood("blossom", painted=True), at=(x, -0.35, 0.44), tint=0.6, grain=0)
        kit.add(kit.ball((0.1, 0.09, 0.1), 16), paint("sunshine", 0.3), at=(x, -0.4, 0.46), tint=0.6)
        kit.add(cushion(kit, (0.62, 0.6, 0.26), 22), dots("sunshine", "cream", 0.17, 0.22), at=(x * 1.2, -0.12, 1.19), turn=(72, 0, 10 * x), tint=0.6)
    # A heater under each end of the wall.
    for side in (-1, 1):
        for i in range(kit.pick(6, 6, 3)):
            each = 0.18 if kit.detail != "low" else 0.36
            kit.add(kit.box((each * 0.86, 0.16, 0.82), 0.05, 4), paint("cream", 0.35), at=(side * 3.25 - 0.45 + each * i, -0.08, 0.66), tint=0.55)
        kit.add(kit.rod(0.035, 1.05, 12, 0.006), metal("steel", 0.35), at=(side * 3.25, -0.06, 0.4), turn=(0, 90, 0), tint=0.5)
        kit.add(kit.plate(star(0.26), 0.04, 0.012, 2), paint("sunshine", 0.4), at=(side * 3.3, 0.08, 2.6), tint=0.6)
        kit.add(kit.plate(star(0.15), 0.04, 0.012, 2), paint("barn red", 0.4), at=(side * 3.0, 0.08, 3.15), tint=0.6)
