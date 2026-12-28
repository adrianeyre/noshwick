"""A plump pillow in a striped case with a cream frill."""

import math

from bedroom import bands, cushion
from kit import plain


def build(kit):
    case, frill = bands("sky", "cream", 0.22, 0.5, 0), plain("cream", 0.88, 30.0, 0.001)
    kit.add(cushion(kit, (1.14, 0.8, 0.42), 44, 0.05, 0.4), case, at=(0, 0, 0.21), tint=0.6)
    # A wavy frill all round, which follows the seam.
    corners, count = [], kit.steps(32, 7)
    for (ax, ay), (bx, by) in zip(((-1, -1), (1, -1), (1, 1), (-1, 1)), ((1, -1), (1, 1), (-1, 1), (-1, -1))):
        corners += [(ax + (bx - ax) * i / count, ay + (by - ay) * i / count) for i in range(count)]
    vertices, total = [], len(corners)
    for i, (u, v) in enumerate(corners):
        hollow_x, hollow_y = 1 - 0.05 * (1 - v * v), 1 - 0.05 * (1 - u * u)
        x, y = u * hollow_x * 0.565, v * hollow_y * 0.395
        length = math.hypot(u, v)
        wave = 0.022 * math.sin(i * (math.pi / 4)) if kit.detail == "high" else 0
        out = 0.062
        for step, lift in ((0.0, 0.012), (1.0, 0.008 + wave), (1.0, -0.008 + wave), (0.0, -0.012)):
            vertices.append((x + u / length * out * step, y + v / length * out * step, 0.21 + lift))
    faces = [(i * 4 + k, ((i + 1) % total) * 4 + k, ((i + 1) % total) * 4 + (k + 1) % 4, i * 4 + (k + 1) % 4) for i in range(total) for k in range(4)]
    data = kit.mesh(vertices, faces)
    data.set_sharp_from_angle(angle=math.radians(70))
    kit.add(data, frill, tint=0.6)
