"""Six kitchen rolls in a bright wrapper."""

import math

from kit import material, plain
from shop import HERE, card, put, spot, stock


@material
def quilt(n):
    """Soft white paper, pressed into small diamonds."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.attribute("local", vector=True))
    x, y, z = split.outputs
    one = n.math("PINGPONG", n.math("MULTIPLY", n.math("ADD", n.math("ADD", y, z), x), 9.0), 0.5)
    two = n.math("PINGPONG", n.math("MULTIPLY", n.math("ADD", n.math("SUBTRACT", y, z), x), 9.0), 0.5)
    puffy = n.math("MINIMUM", n.smooth(one, 0.0, 0.3), n.smooth(two, 0.0, 0.3))
    return n.finish(n.mix(puffy, "#e9dfcf", "#fbf3e4"), 0.9, height=puffy, bump=0.006, creases=0.45)


def roll(kit, base):
    r, h = 0.134, 0.57
    outline = [(0.045, 0.02), (0.052, 0.004), (r - 0.02, 0.0), (r - 0.004, 0.008), (r, 0.03), (r, h - 0.03), (r - 0.004, h - 0.008), (r - 0.02, h), (0.052, h - 0.004), (0.045, h - 0.02)]
    put(kit, base, kit.lathe(outline if kit.detail != "low" else [outline[i] for i in (1, 3, 6, 8)], kit.pick(36, 26, 28), sharp=60), quilt(), tint=0.55)
    put(kit, base, kit.lathe([(0.045, 0.03), (0.045, h - 0.012), (0.036, h - 0.012), (0.036, h - 0.09), (0.0, h - 0.09)], kit.pick(24, 16, 20), sharp=50), card(), tint=0.4, density=0.8)


def build(kit):
    stock(kit, lambda base: roll(kit, base), [spot((x, y, 0.01), (0, 0, 40 * x)) for x in (-0.272, 0, 0.272) for y in (-0.136, 0.136)])
    # The wrapper goes round all six, and hugs the rolls at its corners.
    count = kit.steps(12, 3)
    outline = []
    for x, y, start in ((0.272, 0.136, 0), (-0.272, 0.136, 90), (-0.272, -0.136, 180), (0.272, -0.136, 270)):
        for i in range(count + 1):
            a = math.radians(start + 90 * i / count)
            outline.append((x + 0.142 * math.cos(a), y + 0.142 * math.sin(a)))
    for low, high, out, look in ((0.13, 0.45, 1.0, plain("leaf", 0.32)), (0.16, 0.2, 1.012, plain("cream", 0.4)), (0.38, 0.42, 1.012, plain("cream", 0.4))):
        band = kit.plate([(x * out, y * out) for x, y in outline], high - low, 0.008, 1)
        put(kit, HERE, band, look, (0, 0, (low + high) / 2), (90, 0, 0), tint=0.6)
    for turn in (0, 180):
        face = spot((0, 0, 0), (0, 0, turn))
        put(kit, face, kit.rod(0.095, 0.02, 32, 0.006), plain("cream", 0.45), (0, -0.28, 0.29), (90, 0, 0), tint=0.7)
        put(kit, face, kit.rod(0.05, 0.02, 26, 0.006), plain("sunshine", 0.45), (0, -0.286, 0.29), (90, 0, 0), tint=0.7)
