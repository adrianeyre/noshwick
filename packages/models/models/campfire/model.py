"""A fire in a ring of stones, with a spit over it and a joint of meat."""

import math

from garden import stones
from kit import material, paint, plain
from shop import HERE, put, spot
from snow import nub
from stoneage import bone, lashing, pole


@material
def flame(n, low="#f2743a", high="#ffd766"):
    """Yellow at the middle, orange at the tips. By height above the ground."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    return n.finish(n.mix(n.smooth(split.outputs[2], 0.25, 0.8), high, low), 0.5, creases=0.0)


def build(kit):
    n = 11
    stones(kit, [((0.62 * math.cos(6.283 * i / n), 0.62 * math.sin(6.283 * i / n), 0.1), (0.3 + 0.05 * (i % 3), 0.26, 0.24 + 0.04 * (i % 2)), i * 37) for i in range(n)], 4)
    put(kit, HERE, kit.lathe([(0.0, 0.07), (0.3, 0.06), (0.55, 0.0), (0.0, 0.0)], 30), plain("#4d4344", 0.95, 30.0, 0.02), tint=0.3)
    log = plain("#7b4f33", 0.85, 24.0, 0.012)
    for i in range(5):
        a = 72 * i + 10
        put(kit, spot((0, 0, 0), (0, 0, a)), kit.tube([(0.46, 0, 0.12), (0.06, 0.02, 0.34)], [0.075, 0.06], 12, 2), log, tint=0.5)
        put(kit, spot((0, 0, 0), (0, 0, a)) @ spot((0.48, 0, 0.11), (0, -61, 0)), kit.rod(0.056, 0.02, 12, 0.004), plain("#d9b07a", 0.8), density=0.6)
    for x, y, high, wide, lean in ((0, 0, 0.82, 0.36, 0), (0.17, 0.06, 0.56, 0.26, 14), (-0.16, 0.05, 0.6, 0.26, -13), (0.03, -0.17, 0.5, 0.24, 4), (-0.05, 0.18, 0.54, 0.24, -5)):
        shape = kit.ball((wide, wide * 0.8, high), kit.pick(24, 16, 9))
        for v in shape.vertices:
            t = v.co.z / high + 0.5
            k = 1.35 * max(0, 1 - t) ** 0.8 + 0.06
            v.co.x = v.co.x * k + 0.05 * math.sin(t * 7 + x * 20) * t
            v.co.y *= k
        put(kit, spot((x, y, 0.2 + high * 0.42), (0, lean, 0)), shape, flame(), tint=0.6)
    # Forked sticks and the spit.
    for s in (-1, 1):
        pole(kit, (s * 0.88, 0, 0), (s * 0.8, 0, 1.16), 0.045)
        pole(kit, (s * 0.8, 0, 1.1), (s * 0.9, 0.02, 1.38), 0.034)
        pole(kit, (s * 0.8, 0, 1.1), (s * 0.68, -0.02, 1.36), 0.034)
        lashing(kit, (s * 0.8, 0, 1.1), 0.065)
    pole(kit, (-1.0, 0, 1.24), (1.0, 0, 1.24), 0.032)
    meat = [((0, 0, 1.24), (0.44, 0.36, 0.36)), ((0.2, 0, 1.24), (0.32, 0.26, 0.27)), ((-0.18, 0, 1.25), (0.34, 0.32, 0.31))]
    put(kit, HERE, kit.blob(meat, 0.02, 7, kit.pick(1400, 500, 130)), plain("#a85a36", 0.4, 12.0, 0.01), tint=0.55)
    put(kit, HERE, kit.tube([(0.3, 0, 1.24), (0.5, 0, 1.25)], [0.05, 0.045], 12, 3), bone(), tint=0.5)
    for y in (-0.045, 0.045):
        put(kit, HERE, nub(kit, (0.13, 0.11, 0.12), 14), bone(), (0.53, y, 1.25), tint=0.5)
