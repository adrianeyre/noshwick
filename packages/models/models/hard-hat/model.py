"""A yellow hard hat with raised ribs, a peak and a badge."""

import math

from mathutils import Matrix, Vector

from city import dome, on_skin
from kit import paint, plain


def rib(kit, look, across, wide, lift):
    """A raised strip over the crown, from the front to the back."""
    count = kit.steps(26, 8)
    vertices, faces = [], []
    for i in range(count + 1):
        angle = math.pi * (0.1 + 0.8 * i / count)
        swell = max(0.0, math.sin(math.pi * i / count)) ** 0.4
        for side, out in ((-1, 0.0), (-0.7, 1.0), (0.7, 1.0), (1, 0.0)):
            x = across + side * wide / 2
            level = math.sqrt(max(0.05, 1 - (x / 0.42) ** 2))
            reach, high = 0.46 * level, 0.45 * level
            grow = 1 + lift * out * swell - 0.01
            vertices.append((x, -reach * grow * math.cos(angle), 0.12 + high * grow * math.sin(angle)))
    for i in range(count):
        for k in range(3):
            a = i * 4 + k
            faces.append((a, a + 1, a + 5, a + 4))
    data = kit.triangulated(kit.mesh(vertices, faces))
    kit.add(data, look, tint=0.6)


def build(kit):
    yellow = paint("sunshine", 0.24, edges=0.35)
    shell = kit.lathe([(0.41, 0.0), (0.425, 0.05), *dome(0.425, 0.08, 0.0, 0.46, kit.pick(16, 9, 5))], 64, sharp=70)
    kit.add(shell, yellow, at=(0, 0, 0.09), scale=(1, 1.1, 1), tint=0.5)
    for across, wide in ((0, 0.13), (-0.17, 0.07), (0.17, 0.07)):
        rib(kit, yellow, across, wide, 0.07)
    # The brim runs all the way round and grows into a peak at the front.
    count = kit.steps(72, 18)
    vertices, faces = [], []
    for i in range(count):
        angle = 2 * math.pi * i / count
        ahead = max(0.0, -math.sin(angle)) ** 2.2
        for r, z in ((0.39, 0.115), (0.45, 0.115), (0.462 + 0.14 * ahead, 0.085 - 0.035 * ahead), (0.468 + 0.145 * ahead, 0.062 - 0.035 * ahead), (0.455 + 0.14 * ahead, 0.045 - 0.035 * ahead), (0.39, 0.06)):
            vertices.append((r * math.cos(angle) * (1 - 0.0 * ahead), r * math.sin(angle) * (1.06 - 0.05 * ahead), z))
    for i in range(count):
        for k in range(6):
            a, b = i * 6, ((i + 1) % count) * 6
            faces.append((a + k, b + k, b + (k + 1) % 6, a + (k + 1) % 6))
    kit.add(kit.triangulated(kit.mesh(vertices, faces)), yellow, tint=0.55)
    kit.add(kit.rod(0.4, 0.02, 40, 0.004), plain("charcoal", 0.8), at=(0, 0, 0.06), scale=(1, 1.08, 1), density=0.3)
    # A round badge at the front.
    lie = Matrix.Translation((0, -0.468, 0.27)) @ Vector((0, -1, 0.36)).to_track_quat("Z", "Y").to_matrix().to_4x4()
    kit.add(kit.rod(0.085, 0.05, 32, 0.012), paint("cream", 0.35), matrix=lie, tint=0.6)
    kit.add(kit.rod(0.06, 0.06, 28, 0.01), paint("barn red", 0.3), matrix=lie, tint=0.6)
    # Studs on both sides.
    for side in (-1, 1):
        kit.add(kit.rod(0.035, 0.05, 18, 0.012), plain("charcoal", 0.5), at=(side * 0.425, 0.02, 0.2), turn=(0, 90, 0), tint=0.5)
