"""A wooden toy engine with a smile, painted in bright colours."""

import math

from mathutils import Matrix

from bedroom import sparing
from kit import paint, plain, wood
from shop import put, spot


def build(kit):
    sparing(kit, 0.62)
    red, blue, gold, oak, dark = paint("barn red", 0.3), paint("sky", 0.3), paint("sunshine", 0.3), wood("oak", roughness=0.5), paint("charcoal", 0.4)
    kit.add(kit.box((0.46, 1.1, 0.1), 0.03, 3), oak, at=(0, 0.01, 0.22), tint=0.5)
    # The boiler, with bands and a round face.
    kit.add(kit.rod(0.2, 0.62, kit.pick(44, 44, 72), 0.03), red, at=(0, -0.22, 0.46), turn=(90, 0, 0), tint=0.55)
    kit.add(kit.box((0.3, 0.6, 0.12), 0.03, 3), oak, at=(0, -0.2, 0.31), tint=0.6)
    # Far away, only what is round matters: the wheels, the boiler and the face.
    around = kit.pick(44, 44, 72)
    for y in (-0.42, -0.2, 0.02) if kit.detail != "low" else ():
        kit.add(kit.lathe([(0.19, -0.02), (0.21, -0.016), (0.21, 0.016), (0.19, 0.02)], 44, sharp=50), gold, at=(0, y, 0.46), turn=(90, 0, 0), tint=0.6, density=0.8)
    kit.add(kit.rod(0.185, 0.045, around, 0.014), plain("#fbe6c4", 0.45), at=(0, -0.54, 0.46), turn=(90, 0, 0), tint=0.6)
    for side in (-1, 1):
        kit.add(kit.ball((0.052, 0.022, 0.07), 16), paint("charcoal", 0.15, edges=0), at=(side * 0.068, -0.563, 0.5), tint=0.4, density=1.6)
        if kit.detail == "low":
            continue
        kit.add(kit.ball((0.016, 0.01, 0.02), 8), paint("#ffffff", 0.2, edges=0), at=(side * 0.068 - 0.01, -0.574, 0.515), tint=0.8)
        kit.add(kit.ball((0.05, 0.012, 0.035), 12), plain("blossom", 0.6), at=(side * 0.12, -0.562, 0.435), tint=0.6)
    kit.add(kit.tube([(-0.062, -0.564, 0.42), (-0.03, -0.566, 0.394), (0.03, -0.566, 0.394), (0.062, -0.564, 0.42)], [0.007, 0.01, 0.01, 0.007], segments=8, along=14), paint("charcoal", 0.3, edges=0), tint=0.4)
    # A chimney, a dome and a whistle.
    funnel = [(0.0, 0.0), (0.065, 0.0), (0.06, 0.12), (0.1, 0.2), (0.108, 0.225), (0.1, 0.25), (0.075, 0.25), (0.06, 0.2), (0.0, 0.18)]
    kit.add(kit.lathe(funnel, 32, sharp=40), gold, at=(0, -0.38, 0.63), tint=0.55)
    if kit.detail != "low":
        kit.add(kit.ball((0.16, 0.16, 0.18), 24), gold, at=(0, -0.09, 0.66), tint=0.6)
    # The cab, with round windows and a curved roof.
    kit.add(kit.box((0.5, 0.36, 0.56), 0.035, 4), blue, at=(0, 0.33, 0.54), tint=0.55)
    kit.add(kit.box((0.62, 0.48, 0.07), 0.032, 4), red, at=(0, 0.33, 0.86), tint=0.6)
    kit.add(kit.box((0.46, 0.4, 0.05), 0.022, 3), red, at=(0, 0.33, 0.905), tint=0.65)
    for turn in (90, 180, 270):
        face = spot((0, 0.33, 0.62), (0, 0, turn)) @ Matrix.Translation((0, -0.25 if turn != 180 else -0.18, 0))
        if kit.detail != "low":
            put(kit, face, kit.ring(0.1, 0.02, 32, 10), gold, turn=(90, 0, 0), tint=0.6)
        put(kit, face, kit.rod(0.098, 0.012, kit.pick(28, 28, 56), 0.003), paint("#3a5870", 0.18, edges=0), turn=(90, 0, 0), tint=0.4)
    # Big wheels under the cab and small ones in front.
    for x in (-1, 1):
        for y, radius in ((0.33, 0.19), (-0.06, 0.135), (-0.38, 0.135)):
            base = spot((x * 0.275, y, radius), (0, 0, 90 * x))
            put(kit, base, kit.rod(radius, 0.08, kit.pick(36, 36, 72), 0.02), gold if radius > 0.15 else blue, turn=(90, 0, 0), tint=0.5)
            put(kit, base, kit.rod(radius * 0.66, 0.02, kit.pick(30, 30, 72), 0.008), paint("cream", 0.35), (0, -0.042, 0), (90, 0, 0), tint=0.6)
            if kit.detail == "low":
                continue
            put(kit, base, kit.ball((radius * 0.5, 0.04, radius * 0.5), 16), red, (0, -0.05, 0), tint=0.6)
        kit.add(kit.box((0.022, 0.38, 0.035), 0.01, 2), dark, at=(x * 0.338, -0.22, 0.135), tint=0.5)
    for y in (0.33, -0.06, -0.38):
        kit.add(kit.rod(0.022, 0.5, 12, 0.004), dark, at=(0, y, 0.19 if y > 0 else 0.135), turn=(0, 90, 0), tint=0.4, density=0.5)
    kit.add(kit.ring(0.045, 0.014, 20, 8), dark, at=(0, 0.6, 0.23), tint=0.5)
