"""A squashy beanbag in two colours, with a dent where somebody sat."""

import math

from kit import plain


def side(share):
    """The outline: how far out and how high, from the ground (0) to the button on top (1)."""
    angle = -math.pi / 2 + math.pi * share
    out = max(0.0, math.cos(angle)) ** 0.62
    height = 0.5 + 0.5 * math.copysign(abs(math.sin(angle)) ** 0.8, math.sin(angle))
    return 1.09 * out * (1 - 0.32 * height**2.2), 1.34 * height


def build(kit):
    panels = 8
    across, rows = kit.pick(9, 5, 2), kit.pick(40, 20, 10)
    looks = [plain("barn red", 0.85, 26.0, 0.0012), plain("sunshine", 0.85, 26.0, 0.0012)]

    def skin(angle, share):
        r, z = side(share)
        # Each panel bulges between its seams.
        bulge = abs(math.sin(angle * panels / 2)) ** 0.7
        r *= 0.95 + 0.055 * bulge
        x, y = r * math.sin(angle), -r * math.cos(angle)
        # A dent towards the front.
        dent = math.exp(-((x / 0.42) ** 2 + ((y + 0.2) / 0.4) ** 2)) * max(0.0, share - 0.45) * 0.62
        slump = 0.02 * math.sin(3 * angle + 0.5) * math.sin(math.pi * share)
        return (x * (1 + slump), y * (1 - slump), max(0.0, z - dent))

    for k in range(panels):
        vertices = [skin(2 * math.pi * (k + i / across) / panels, j / rows) for j in range(rows + 1) for i in range(across + 1)]
        faces = [(j * (across + 1) + i, j * (across + 1) + i + 1, (j + 1) * (across + 1) + i + 1, (j + 1) * (across + 1) + i) for j in range(rows) for i in range(across)]
        data = kit.clean(kit.mesh(vertices, faces))
        middle = max(data.polygons, key=lambda f: f.center.xy.length)
        if middle.normal.xy.dot(middle.center.xy) < 0:
            data.flip_normals()
        kit.add(data, looks[k % 2], tint=0.55)
        # Piping along the seam.
        seam = [skin(2 * math.pi * k / panels, 0.12 + 0.84 * j / 14) for j in range(15)]
        kit.add(kit.tube(seam, [0.017, 0.019, 0.017], segments=8, along=kit.pick(34, 34, 40)), plain("cream", 0.85), tint=0.6)
    x, y, z = skin(0, 1.0)
    kit.add(kit.ball((0.24, 0.24, 0.08), 26), plain("barn red", 0.8), at=(0, 0, z + 0.0), tint=0.55)
    # A loop to carry it by.
    kit.add(kit.tube([(0.02, 0.1, z - 0.02), (0.02, 0.2, z + 0.07), (0.02, 0.32, z + 0.05), (0.02, 0.36, z - 0.07)], [0.035, 0.035], segments=10, along=14), plain("cream", 0.85), tint=0.6)
