"""A steel bucket of water with its handle folded down."""

import math

from kit import material, metal, wood


@material
def water(n):
    at = n.attribute("local", vector=True)
    ripples = n.noise(at, 7.0, 2.0, 0.6)
    return n.finish(n.mix(n.smooth(ripples, 0.35, 0.75), "#5aa6dc", "#7fbfe0"), 0.06, height=ripples, bump=0.012, creases=0.2)


def build(kit):
    outside = [(0.0, 0.03), (0.255, 0.03), (0.262, 0.0), (0.285, 0.0), (0.292, 0.03), (0.3, 0.09), (0.31, 0.105), (0.312, 0.12), (0.305, 0.135), (0.332, 0.42), (0.343, 0.435), (0.345, 0.45), (0.337, 0.465), (0.362, 0.68)]
    rim = [(0.38, 0.69), (0.386, 0.71), (0.378, 0.73), (0.358, 0.732), (0.345, 0.715)]
    inside = [(0.335, 0.6), (0.33, 0.55), (0.0, 0.55)]
    kit.add(kit.lathe([*outside, *rim, *inside], 56, sharp=70), metal(roughness=0.34, metallic=0.4), tint=0.6)
    kit.add(kit.lathe([(0.0, 0.612), (0.2, 0.612), (0.338, 0.616)], 40), water(), tint=0.6)

    # The handle rests on the rim, towards the front.
    for side in (-1, 1):
        kit.add(kit.box((0.035, 0.1, 0.12), 0.014), metal(roughness=0.4), at=(side * 0.373, 0, 0.62), tint=0.3)
        kit.add(kit.rod(0.024, 0.05, 14), metal(), at=(side * 0.392, 0, 0.625), turn=(0, 90, 0), tint=0.5)
    arc = [(0.396 * math.cos(a), -0.4 * math.sin(a), 0.625 + 0.09 * math.sin(a)) for a in [math.pi * i / 10 for i in range(11)]]
    kit.add(kit.tube(arc, [0.013, 0.013], segments=10, along=40), metal("charcoal", 0.45), tint=0.7)
    grip = [(0.396 * math.cos(a), -0.4 * math.sin(a), 0.625 + 0.09 * math.sin(a)) for a in [math.pi * (0.36 + 0.28 * i / 4) for i in range(5)]]
    kit.add(kit.tube(grip, [0.026, 0.032, 0.026], segments=14, along=10), wood("oak"), tint=0.5)
