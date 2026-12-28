"""A big wooden bed with a patchwork quilt, two pillows and plenty of dark space beneath."""

import math

from bedroom import bands, cushion, dots, heart, patchwork, star
from kit import paint, plain, wood

QUILT = ("#5aa3dc", "#f7b733", "#e8776c", "#86c3a4")


def cover(kit, wide, long, middle, top, drop, look, high=None):
    """A quilt over a mattress: it bends over both sides and the foot (-y), and hangs down in soft waves."""
    across, along = kit.pick(64, 32, 12), kit.pick(60, 30, 12)
    bend, vertices, faces = 0.2, [], []
    # Each direction is flat in the middle, then a quarter circle, then hangs straight down.
    half = wide / 2 - bend

    def turned(s, flat, down):
        """How far out and how far below the top a point is, some way along the cloth."""
        if s <= flat:
            return s, 0.0
        arc = bend * math.pi / 2
        if s <= flat + arc:
            a = (s - flat) / bend
            return flat + bend * math.sin(a), bend * (1 - math.cos(a))
        return flat + bend, bend + min(s - flat - arc, down)

    reach_x, reach_y = half + bend * math.pi / 2 + drop, long - bend + bend * math.pi / 2 + drop
    for j in range(along + 1):
        for i in range(across + 1):
            u, t = reach_x * (2 * i / across - 1), reach_y * j / along
            x, down_x = turned(abs(u), half, drop)
            y, down_y = turned(t, long - bend, drop)
            down = max(down_x, down_y)
            hang = max(0.0, down - bend) / drop
            # At a corner the cloth hangs in a round fold.
            if down_x > bend and down_y > bend:
                x, y = x - 0.05, y - 0.05
            wave = 0.035 * hang * math.sin((t if down_x >= down_y else u) * 7.5)
            x += wave if down_x >= down_y else 0
            y += wave if down_y > down_x else 0
            puff = 0.035 * math.sin(u * 2.1 + 0.4) * math.sin(t * 1.7) * (1 - min(1, down / bend))
            vertices.append((math.copysign(x, u), middle - y, top - down + puff))
    row = across + 1
    for j in range(along):
        for i in range(across):
            a = j * row + i
            faces.append((a, a + 1, a + row + 1, a + row))
    data = kit.mesh(vertices, faces)
    flat = max(data.polygons, key=lambda f: abs(f.normal.z))
    if flat.normal.z < 0:
        data.flip_normals()
    # Thickness, inwards.
    data = kit.modified(data, ("SOLIDIFY", {"thickness": 0.07, "offset": -1.0}))
    data.set_sharp_from_angle(angle=math.radians(60))
    kit.add(data, look, tint=0.6)


def build(kit):
    oak, dark = wood("oak", roughness=0.48), wood("dark oak", roughness=0.48)
    wide, long = 3.3, 4.94
    # Head and foot boards between turned posts.
    for y, high, board in ((long / 2 - 0.12, 2.12, 1.55), (-long / 2 + 0.12, 1.42, 0.9)):
        for x in (-1, 1):
            at = (x * (wide / 2 - 0.13), y, 0)
            post = [(0.0, 0.0), (0.09, 0.0), (0.13, 0.05), (0.13, 0.25), (0.1, 0.32), (0.13, 0.4), (0.13, high - 0.12), (0.09, high - 0.05), (0.13, high), (0.0, high)]
            kit.add(kit.lathe(post, 32, sharp=50), oak, at=at, tint=0.5, grain=2)
            kit.add(kit.ball((0.3, 0.3, 0.3), 30), paint("barn red", 0.28), at=(at[0], y, high + 0.12), tint=0.55)
        # The board has a wavy top.
        count, half = kit.steps(40, 14), wide / 2 - 0.2
        rise = 0.28 if y > 0 else 0.12
        top = [(half * (1 - 2 * i / count), high - 0.22 + rise * (0.5 + 0.5 * math.cos(math.pi * (1 - 2 * i / count))) ** 1.3) for i in range(count + 1)]
        kit.add(kit.plate([(-half, high - board), (half, high - board), *top], 0.12, 0.035, 3), oak, at=(0, y, 0), tint=0.6, grain=0)
        for side in (-1, 1):
            out = y + side * 0.066
            for x, size in ((-0.75, 0.15), (0.75, 0.15)):
                kit.add(kit.plate(star(size), 0.03, 0.01, 2), paint("sunshine", 0.35), at=(x, out, high - 0.42), tint=0.6)
            kit.add(kit.plate(heart(0.38), 0.03, 0.01, 2), paint("barn red", 0.35), at=(0, out, high - 0.26), tint=0.6)
    for x in (-1, 1):
        kit.add(kit.box((0.12, long - 0.3, 0.34), 0.035, 3), oak, at=(x * (wide / 2 - 0.13), 0, 0.72), tint=0.5, grain=1)
    if kit.detail != "low":
        for i in range(9):
            kit.add(kit.box((wide - 0.3, 0.3, 0.05), 0.012, 1), dark, at=(0, -2 + 0.5 * i, 0.68), tint=0.4, density=0.4, grain=0)
    # The mattress, a sheet turned down over the quilt, and pillows.
    kit.add(kit.box((wide - 0.34, long - 0.42, 0.46), 0.14, 5), bands("cream", "sky", 0.4, 0.22, 0), at=(0, 0, 0.94), tint=0.55)
    cover(kit, wide + 0.02, 3.26, 0.98, 1.27, 0.34, patchwork(QUILT, 0.55, 0.016))
    kit.add(kit.box((wide - 0.06, 0.5, 0.1), 0.048, 4), plain("cream", 0.88, 24.0, 0.0015), at=(0, 0.94, 1.3), tint=0.65)
    for x in (-1, 1):
        kit.add(kit.box((0.09, 0.5, 0.44), 0.042, 4), plain("cream", 0.88, 24.0, 0.0015), at=(x * (wide / 2 + 0.005), 0.94, 1.08), tint=0.62)
    for x, look, turn in ((-0.74, dots("blossom", "cream", 0.26, 0.2), 4), (0.74, dots("sky", "cream", 0.26, 0.2), -5)):
        kit.add(cushion(kit, (1.34, 0.9, 0.48), 36), look, at=(x, 1.76, 1.42), turn=(24, 0, turn), tint=0.6)
