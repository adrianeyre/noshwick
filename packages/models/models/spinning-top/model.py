"""A tin spinning top with bright rings, stars and a handle to pump."""

import math

from mathutils import Matrix

from bedroom import sparing, star
from kit import metal, paint
from shop import put, spot


def build(kit):
    sparing(kit, 0.9)
    steel = metal("steel", 0.25, 0.8)
    # Each ring of colour is its own band of one smooth outline.
    line = kit.curve([(0.05, 0.1, 0), (0.24, 0.19, 0), (0.44, 0.33, 0), (0.49, 0.44, 0), (0.42, 0.55, 0), (0.24, 0.64, 0), (0.07, 0.7, 0)], 24)
    colours = ["barn red", "sunshine", "sky", "cream", "barn red", "sky", "sunshine", "barn red"]
    for i, colour in enumerate(colours):
        part = [(p.x, p.y) for p in line[i * 3 : i * 3 + 4]]
        part = part if kit.detail != "low" else part[::3]
        ends = [(part[0][0] - 0.03, part[0][1]), *part, (part[-1][0] - 0.03, part[-1][1])]
        kit.add(kit.lathe(ends, 72, sharp=45), paint(colour, 0.22), tint=0.55)
    kit.add(kit.lathe([(0.0, 0.0), (0.018, 0.0), (0.035, 0.03), (0.075, 0.11), (0.0, 0.12)], 28, sharp=60), steel, tint=0.5)
    # Stars around the upper side.
    count = kit.pick(8, 8, 6)
    slope = math.degrees(math.atan2(0.09, 0.18))
    for i in range(count):
        base = spot((0, 0, 0), (0, 0, 360 * i / count)) @ Matrix.Translation((0, -0.335, 0.606)) @ Matrix.Rotation(math.radians(-90 + slope), 4, "X")
        put(kit, base, kit.plate(star(0.062), 0.018, 0.006, 1), paint("cream" if i % 2 else "sunshine", 0.3), tint=0.65)
    kit.add(kit.lathe([(0.0, 0.69), (0.075, 0.69), (0.08, 0.71), (0.045, 0.735), (0.0, 0.74)], 28, sharp=50), steel, tint=0.6)
    kit.add(kit.rod(0.024, 0.2, 16, 0.004), steel, at=(0, 0, 0.81), tint=0.5)
    kit.add(kit.lathe([(0.0, 0.88), (0.05, 0.88), (0.085, 0.905), (0.09, 0.945), (0.06, 0.985), (0.0, 1.0)], 32, sharp=70), paint("barn red", 0.25), tint=0.6)
