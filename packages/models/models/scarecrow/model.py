"""A cheerful scarecrow in a checked shirt and a straw hat, on a wooden post."""

import math
import random

from mathutils import Matrix, Vector

from kit import material, paint, plain, wood
from plants import straw, wisps


@material
def checked(n, colour, line):
    """Woven cloth with broad checks that run around and along each part."""
    at = n.attribute("local", vector=True)
    parts = n.add("ShaderNodeSeparateXYZ", output="X", inputs={"Vector": at})
    node = parts.node
    band = lambda socket: n.smooth(n.math("PINGPONG", n.math("MULTIPLY", socket, 7.5), 1.0), 0.45, 0.55)
    across, along = band(node.outputs["X"]), band(node.outputs["Y"])
    shade = n.mix(n.math("MULTIPLY", across, 0.55), colour, line)
    shade = n.mix(n.math("MULTIPLY", along, 0.55), shade, line)
    weave = n.noise(at, 26.0, 1.0)
    return n.finish(shade, 0.85, height=weave, bump=0.001, creases=0.55)


def build(kit):
    shuffle = random.Random(5)
    kit.add(kit.box((0.09, 0.09, 1.7), 0.02, bend=0.004), wood("dark oak"), at=(0, 0.06, 0.85))
    # A cross of boards holds it up.
    for turn in (0, 90):
        kit.add(kit.box((0.62, 0.11, 0.07), 0.02), wood("oak"), at=(0, 0.02, 0.04 + turn / 3000), turn=(0, 0, turn))
    kit.add(kit.rod(0.035, 1.5, 14), wood("oak"), at=(0, 0.03, 1.36), turn=(0, 90, 0))

    # The shirt: one soft shape with wide sleeves.
    body = [((0, 0, z), (w, d, 0.26)) for z, w, d in ((0.68, 0.6, 0.42), (0.8, 0.58, 0.42), (0.95, 0.56, 0.4), (1.1, 0.56, 0.39), (1.25, 0.57, 0.38), (1.36, 0.5, 0.33))]
    for side in (-1, 1):
        body += [((side * x, 0.0, 1.36 - 0.05 * (x - 0.25)), (0.24, d, d)) for x, d in ((0.25, 0.27), (0.36, 0.25), (0.47, 0.25), (0.57, 0.27))]
    shirt = kit.blob(body, 0.017, smooth=7, triangles=kit.pick(6000, 2000, 560))
    kit.add(shirt, checked("barn red", "cream"), tint=0.5, grain=2)
    # Straw at the hem, cuffs and neck.
    for side in (-1, 1):
        for i in range(kit.pick(26, 13, 5)):
            a = 2 * math.pi * i / kit.pick(26, 13, 5)
            r = 0.055 * (0.5 + 0.5 * shuffle.random())
            start = Vector((side * 0.62, r * math.cos(a), 1.34 + r * math.sin(a)))
            end = start + Vector((side * shuffle.uniform(0.1, 0.18), 0.09 * math.cos(a), 0.08 * math.sin(a) - 0.03))
            kit.add(kit.tube([start, (start + end) / 2 + Vector((0, 0, 0.012)), end], [0.012, 0.009], segments=5, along=3), straw(fine_share=0.1, bump=0.016), density=0.6, shelter=0.4)
        kit.add(kit.ring(0.105, 0.017, 24, 8), plain("oak", 0.8), at=(side * 0.655, 0, 1.335), turn=(0, 90, 0), tint=0.5)
    for i in range(kit.pick(54, 26, 10)):
        a = 2 * math.pi * i / kit.pick(54, 26, 10)
        start = Vector((0.2 * math.cos(a), 0.13 * math.sin(a), 0.66))
        end = start + Vector((0.09 * math.cos(a), 0.07 * math.sin(a), -shuffle.uniform(0.12, 0.22)))
        kit.add(kit.tube([start, (start + end) / 2 + Vector((0.02 * math.cos(a), 0.02 * math.sin(a), 0)), end], [0.014, 0.01], segments=5, along=3), straw(fine_share=0.1, bump=0.016), density=0.6, shelter=0.4)

    # Dungaree straps with a patch and two buttons.
    denim = plain("#3f6f9f", 0.8, 55.0, 0.002)
    front = kit.drape(shirt, [(x, z) for x in (-0.16, 0.16) for z in (1.36, 1.22, 1.08, 0.98)], 0.004)
    for k in (0, 4):
        kit.add(kit.tube([p + Vector((0, 0.004, 0)) for p in front[k : k + 4]], [0.032, 0.034], segments=10, along=10), denim, scale=(1, 1, 1), tint=0.5)
    bib = kit.box((0.44, 0.05, 0.34), 0.022, 3)
    kit.add(bib, denim, at=(0, -0.205, 0.87), turn=(-1, 0, 0), tint=0.55)
    kit.add(kit.box((0.17, 0.02, 0.15), 0.008, 2), checked("sunshine", "cream"), at=(0.08, -0.236, 0.86), turn=(0, 9, 0), tint=0.5)
    for x in (-0.16, 0.16):
        kit.add(kit.rod(0.032, 0.02, 18), paint("sunshine", 0.3), at=(x, -0.236, 1.0), turn=(90, 0, 0), density=2)

    # The head is a stuffed sack with a stitched smile.
    sack = kit.blob([((0, -0.01, 1.7), (0.44, 0.41, 0.42)), ((0, -0.01, 1.62), (0.36, 0.34, 0.3)), ((0, 0, 1.5), (0.2, 0.2, 0.2))], 0.014, smooth=8, triangles=kit.pick(2600, 900, 260))
    eyes = kit.drape(sack, [(-0.085, 1.72), (0.085, 1.72)], 0.0)
    smile = kit.drape(sack, [(-0.12, 1.625), (-0.065, 1.585), (0, 1.572), (0.065, 1.585), (0.12, 1.625)], 0.003)
    nose = kit.drape(sack, [(0, 1.66)], 0.0)[0]
    cheeks = kit.drape(sack, [(-0.145, 1.645), (0.145, 1.645)], -0.004)
    kit.add(sack, plain("#dcb986", 0.9, 32.0, 0.003), tint=0.6, density=1.6)
    thread = plain("charcoal", 0.6)
    for spot in eyes:
        kit.add(kit.ball((0.068, 0.03, 0.08), 18), paint("charcoal", 0.15, edges=0), at=spot, density=2, shelter=0.3)
        kit.add(kit.ball((0.02, 0.01, 0.022), 10), paint("#ffffff", 0.15, edges=0), at=spot + Vector((-0.012, -0.0135, 0.017)), shelter=0)
    kit.add(kit.tube(smile, [0.008, 0.01, 0.008], segments=8, along=18), thread)
    if kit.detail != "low":
        for x in (-0.09, -0.045, 0, 0.045, 0.09):
            spot = kit.drape(sack, [(x, 1.572 + 3.6 * x * x)], 0.004)[0]
            kit.add(kit.rod(0.006, 0.05, 8), thread, at=spot)
    for spot in cheeks:
        kit.add(kit.ball((0.075, 0.02, 0.06), 14), plain("blossom", 0.8), at=spot, density=1.5)
    kit.add(kit.tube([nose + Vector((0, 0.02, 0)), nose + Vector((0, -0.07, 0.003)), nose + Vector((0, -0.15, -0.012))], [0.034, 0.026, 0.008], segments=12, along=8), paint("pumpkin", 0.5, edges=0), density=1.5)
    kit.add(kit.lathe([(0.155, 0.025), (0.165, 0.0), (0.155, -0.025)], 28, sharp=180), plain("sky", 0.8), at=(0, 0, 1.475), tint=0.5)
    kit.add(kit.plate([(-0.02, 0.0), (0.05, 0.01), (0.07, -0.16), (-0.05, -0.14)], 0.025, 0.01), plain("sky", 0.8), at=(0.03, -0.16, 1.47), tint=0.5)

    # The hat, with straw hair under it.
    for side in (-1, 1):
        for i in range(kit.pick(12, 7, 3)):
            start = Vector((side * 0.17, 0.09 - 0.017 * i, 1.83))
            end = start + Vector((side * shuffle.uniform(0.05, 0.1), shuffle.uniform(-0.03, 0.03), -shuffle.uniform(0.12, 0.2)))
            kit.add(kit.tube([start, start + Vector((side * 0.07, 0, -0.05)), end], [0.012, 0.009], segments=5, along=4), straw(fine_share=0.1, bump=0.016), density=0.6, shelter=0.4)
    brim = [(0.0, 0.015), (0.2, 0.015), (0.3, -0.012), (0.375, -0.04), (0.385, -0.03), (0.37, -0.012), (0.29, 0.022), (0.215, 0.045), (0.2, 0.08), (0.185, 0.24), (0.165, 0.29), (0.11, 0.315), (0.0, 0.3)]
    hat = Matrix.Translation((0, 0.02, 1.86)) @ Matrix.Rotation(math.radians(6), 4, "Y") @ Matrix.Rotation(math.radians(5), 4, "X")
    kit.add(kit.lathe(brim, 44, sharp=60), straw(along=(5.0, 5.0, 5.0)), matrix=hat, tint=0.6)
    kit.add(kit.lathe([(0.2, 0.05), (0.213, 0.055), (0.205, 0.115), (0.196, 0.12)], 44, sharp=60), plain("barn red", 0.7), matrix=hat, tint=0.5)
