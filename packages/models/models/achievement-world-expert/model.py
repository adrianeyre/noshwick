"""An award: a globe in a golden mount that has earned a graduate's cap."""

import math

from mathutils import Vector

from awards import Group, TOP, everything, gold, place, plinth
from kit import material, paint, plain


@material
def earth(n):
    """Sea, land with highlands, and ice at both ends."""
    at = n.add("ShaderNodeTexCoord", output="Object")
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], at)
    shape = n.noise(n.add("ShaderNodeVectorMath", operation="ADD", inputs={0: at, 1: (3.1, 1.7, 4.4)}), 3.1, 4.0, 0.25)
    land = n.smooth(shape, 0.515, 0.53)
    sea = n.mix(n.smooth(shape, 0.4, 0.515), "#2c74b8", "#69b7dc")
    ground = n.mix(n.smooth(shape, 0.54, 0.68), "#7fba45", "#d9b85e")
    shade = n.mix(land, sea, ground)
    far = n.math("ABSOLUTE", n.attribute("mask"))
    ice = n.smooth(n.math("ADD", far, n.math("MULTIPLY", shape, 0.25)), 1.02, 1.045)
    shade = n.mix(ice, shade, "#f8fbf4")
    return n.finish(shade, n.math("ADD", 0.14, n.math("MULTIPLY", land, 0.35)), height=n.math("MAXIMUM", land, ice), bump=0.012, creases=0.2)


def build(kit):
    plinth(kit, "barn red")
    group, shine = everything(kit), gold()
    foot = [(0.0, 0.0), (0.21, 0.0), (0.21, 0.02), (0.13, 0.042), (0.06, 0.07), (0.045, 0.1), (0.07, 0.125), (0.04, 0.15), (0.0, 0.15)]
    group.add(kit.lathe(foot, 56, sharp=50), shine, at=(0, 0, TOP - 0.004), tint=0.6)
    radius, middle = 0.325, TOP + 0.535
    globe = Group(kit, place((0, 0, middle), y=20))
    ball = kit.ball((radius * 2,) * 3, 104)
    globe.add(ball, earth(), mask=[v.co.z / radius for v in ball.vertices], tint=0.5, density=1.3)
    # Half a hoop holds it at its poles.
    steps = 14
    hoop = [((radius + 0.042) * math.sin(math.radians(a)), 0, (radius + 0.042) * math.cos(math.radians(a))) for a in [-8 + 196 * i / steps for i in range(steps + 1)]]
    hoop = [(-x, y, z) for x, y, z in hoop]
    globe.add(kit.tube(hoop, [0.019, 0.022, 0.024, 0.022, 0.019], segments=18, along=60), shine, tint=0.6)
    for side in (-1, 1):
        globe.add(kit.rod(0.015, 0.09, 18), shine, at=(0, 0, side * (radius + 0.022)), tint=0.6)
        if side < 0:
            globe.add(kit.ball((0.06, 0.06, 0.06), 24), shine, at=(0, 0, side * (radius + 0.066)), tint=0.6)
    group.add(kit.tube([(0, 0, TOP + 0.13), (-0.02, 0, TOP + 0.17), (-0.03, 0, TOP + 0.2)], [0.042, 0.036, 0.034], segments=22, along=6), shine, tint=0.6)

    # The cap.
    cap = Group(kit, place((0.075, -0.01, middle + radius + 0.02), x=-4, y=12, z=-22))
    cloth, lining = plain("#2b3a5c", 0.7, 50.0, 0.0008), paint("sunshine", 0.35)
    cap.add(kit.lathe([(0.0, 0.09), (0.19, 0.09), (0.2, 0.04), (0.215, -0.045), (0.2, -0.05), (0.18, 0.0), (0.0, 0.03)], 72, sharp=50), cloth, tint=0.4)
    cap.add(kit.ring(0.212, 0.0095, 72, 10), lining, at=(0, 0, -0.038), tint=0.6)
    cap.add(kit.box((0.56, 0.56, 0.032), 0.012, 4), cloth, at=(0, 0, 0.105), tint=0.6)
    cap.add(kit.lathe([(0.0, 0.022), (0.02, 0.019), (0.03, 0.006), (0.03, 0.0), (0.0, 0.0)], 28, sharp=70), shine, at=(0, 0, 0.12), tint=0.7)
    cord = [(0.0, 0.0, 0.134), (0.06, -0.11, 0.129), (0.13, -0.215, 0.129), (0.165, -0.284, 0.112), (0.17, -0.3, 0.05), (0.17, -0.302, -0.03)]
    cap.add(kit.tube(cord, [0.0105, 0.0105], segments=12, along=44), lining, tint=0.6)
    end = Vector((0.17, -0.302, -0.03))
    cap.add(kit.ball((0.046, 0.046, 0.05), 20), shine, at=end, tint=0.7)
    strands = kit.pick(16, 10, 6)
    for i in range(strands):
        a = 2 * math.pi * i / strands
        x, y = math.cos(a), math.sin(a)
        path = [tuple(end + Vector((x * 0.008, y * 0.008, -0.01))), tuple(end + Vector((x * 0.022, y * 0.022, -0.06))), tuple(end + Vector((x * 0.03, y * 0.03, -0.14)))]
        cap.add(kit.tube(path, [0.0085, 0.0095, 0.0085], segments=8, along=6), lining, tint=0.4 + 0.02 * i, density=0.7)
