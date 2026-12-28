"""A round barbecue with its lid propped open on sausages and corn, and a side table."""

import math

from mathutils import Matrix

from city import dome
from garden import brass
from kit import material, metal, paint, plain, rubber, wood
from shop import put, spot, stock


@material
def coals(n):
    at = n.attribute("local", vector=True)
    lumps = n.add("ShaderNodeTexVoronoi", output="Distance", inputs={"Vector": at, "Scale": 9.0})
    shade = n.mix(n.smooth(lumps, 0.25, 0.6), "#5b5456", "#ff8a3c")
    return n.finish(shade, 0.8, height=lumps, bump=-0.01, creases=0.2)


def build(kit):
    red, steel, oak = paint("barn red", 0.24, edges=0.4), metal("#c4ccd2", 0.34, 0.5), wood("oak")
    x0 = -0.3
    bowl = [(r, 0.62 + 0.44 - z) for r, z in dome(0.56, 0.0, 0.0, 0.44, kit.pick(10, 6, 3))][::-1]
    kit.add(kit.lathe([*[(r, z) for r, z in bowl], (0.585, 1.06), (0.585, 1.09), (0.55, 1.1), (0.52, 1.07), (0.0, 1.0)], 52, sharp=50), red, at=(x0, 0, 0), tint=0.6)
    kit.add(kit.lathe([(0.53, 1.065), (0.3, 1.085), (0.0, 1.09)], 32), coals(), at=(x0, 0, 0), density=0.8, tint=0.6)
    bars = kit.pick(11, 9, 5)
    for i in range(bars):
        y = -0.45 + 0.9 * i / (bars - 1)
        long = 2 * math.sqrt(0.53**2 - y * y)
        kit.add(kit.rod(0.011 if kit.detail != "low" else 0.016, long, 8, 0.002), steel, at=(x0, y, 1.115), turn=(0, 90, 0), density=0.5)
    # The lid leans back on its hinge.
    lid = spot((x0, 0.55, 1.1), (-72, 0, 0))
    skin = dome(0.575, 0.0, 0.0, 0.36, kit.pick(10, 6, 3))
    put(kit, lid, kit.lathe([(0.545, 0.02), (0.575, -0.015), *skin], 52, sharp=60), red, (0, -0.57, 0), tint=0.6)
    # Its inside faces the other way.
    inside = kit.lathe([(r * 0.955, z * 0.95 + 0.004) for r, z in skin], 52, sharp=80)
    inside.flip_normals()
    put(kit, lid, inside, plain("#544c4e", 0.7), (0, -0.57, -0.004), tint=0.4)
    put(kit, lid, kit.tube([(-0.12, -0.57, 0.34), (-0.1, -0.57, 0.42), (0.1, -0.57, 0.42), (0.12, -0.57, 0.34)], [0.022, 0.022], 12, 12), oak)
    # Food.
    sausage = plain("#a9552f", 0.4)
    spots = [(-0.52, -0.2, 12), (-0.4, -0.23, 4), (-0.28, -0.22, -6), (-0.5, 0.14, 80)]
    stock(kit, lambda base: put(kit, base, kit.tube([(0, -0.11, 0), (0.012, 0, 0.004), (0, 0.11, 0)], [0.03, 0.036, 0.03], 12, 8), sausage, tint=0.6), [spot((x, y, 1.155), (0, 0, t)) for x, y, t in spots])
    corn = plain("sunshine", 0.45, 34.0, 0.006)
    stock(kit, lambda base: put(kit, base, kit.lathe([(0.0, -0.13), (0.04, -0.12), (0.052, -0.03), (0.044, 0.08), (0.0, 0.14)], 18, sharp=80), corn, turn=(90, 0, 0), tint=0.6), [spot((-0.12, 0.14, 1.165), (0, 0, 25)), spot((0.03, -0.05, 1.165), (0, 0, 8))])
    # Legs, two wheels and a shelf.
    for a in (45, 135, 225, 315):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        kit.add(kit.tube([(x0 + 0.36 * c, 0.36 * s, 0.78), (x0 + 0.52 * c, 0.52 * s, 0.06)], [0.032, 0.03], 12, 3), steel, tint=0.5)
    kit.add(kit.lathe([(0.0, 0.0), (0.38, 0.0), (0.39, 0.02), (0.38, 0.04), (0.0, 0.04)], 36, sharp=50), oak, at=(x0, 0, 0.3), tint=0.5)
    for y in (-0.42, 0.42):
        kit.add(kit.lathe([(0.0, -0.04), (0.08, -0.05), (0.12, -0.045), (0.135, 0.0), (0.12, 0.045), (0.08, 0.05), (0.0, 0.04)], 28, sharp=60), rubber(), at=(x0 - 0.37, y, 0.135), turn=(90, 0, 0))
        kit.add(kit.rod(0.055, 0.12, 18, 0.01), paint("sunshine", 0.35), at=(x0 - 0.37, y, 0.135), turn=(90, 0, 0))
    # The table, with sauce and a plate.
    for i in range(4):
        kit.add(kit.box((0.62, 0.17, 0.045), 0.014), oak, at=(0.6, -0.27 + 0.18 * i, 0.98))
    for y in (-0.24, 0.24):
        kit.add(kit.box((0.86, 0.05, 0.06), 0.012, 2), wood("dark oak"), at=(0.44, y, 0.93))
        kit.add(kit.box((0.06, 0.06, 0.92), 0.014), wood("dark oak"), at=(0.82, y, 0.46))
    kit.add(kit.box((0.05, 0.5, 0.05), 0.012, 2), wood("dark oak"), at=(0.82, 0, 0.3))
    for x, colour in ((0.42, "barn red"), (0.55, "sunshine")):
        kit.add(kit.lathe([(0.0, 0.0), (0.05, 0.0), (0.055, 0.02), (0.055, 0.15), (0.03, 0.18), (0.014, 0.25), (0.0, 0.25)], 20, sharp=50), paint(colour, 0.35, edges=0), at=(x, 0.2, 1.0), tint=0.6)
    kit.add(kit.lathe([(0.0, 0.01), (0.08, 0.0), (0.17, 0.02), (0.175, 0.03), (0.08, 0.018), (0.0, 0.018)], 32, sharp=70), paint("duck egg", 0.25), at=(0.62, -0.13, 1.002), tint=0.6)
    for x in (0.57, 0.67):
        kit.add(kit.blob([((x, -0.13, 1.05), (0.09, 0.2, 0.06))], 0.012, 3, kit.pick(260, 110, 50)), plain("#e9b56b", 0.8), tint=0.6)
        kit.add(kit.tube([(x, -0.235, 1.075), (x, -0.13, 1.082), (x, -0.025, 1.075)], [0.022, 0.026, 0.022], 10, 6), sausage)
