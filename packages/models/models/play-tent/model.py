"""A play tent: striped cloth on wooden poles, with flags, bunting and an opening to crawl in."""

import math

from bedroom import bands, sheet, star
from kit import paint, plain, wood
from shop import put, spot

SIDES = 6


def build(kit):
    oak = wood("oak", roughness=0.55)
    look = [plain("cream", 0.85, 22.0, 0.0015), plain("#4d9a9c", 0.85, 22.0, 0.0015)]
    foot, neck, tall = 1.82, 0.2, 3.25
    corner = lambda k, share: ((foot + (neck - foot) * share) * math.sin(2 * math.pi * k / SIDES + math.pi / SIDES), -(foot + (neck - foot) * share) * math.cos(2 * math.pi * k / SIDES + math.pi / SIDES), tall * share)

    def wall(k, start, end, low=0.0):
        """Part of one side's cloth, which sags a little between its poles."""

        def shape(u, v):
            share = low + (1 - low) * v
            a, b = corner(k - 1, share), corner(k, share)
            along = start(share) + (end(share) - start(share)) * u
            sag = 0.09 * math.sin(math.pi * along) * math.sin(math.pi * min(1, share + 0.08))
            x, y = a[0] + (b[0] - a[0]) * along, a[1] + (b[1] - a[1]) * along
            out = math.hypot(x, y) or 1
            return (x * (1 - sag / out), y * (1 - sag / out), a[2])

        return shape

    for k in range(1, SIDES):
        # Two stripes of cloth on each side.
        for half in range(2):
            data = sheet(kit, wall(k, lambda _, h=half: h / 2, lambda _, h=half: (h + 1) / 2), 0.035, 12, 20, 4)
            kit.add(data, look[(k + half) % 2], tint=0.55)
    # The front has a gap that closes near the top, with its flaps turned back.
    gap = lambda share: 0.31 * max(0.0, 1 - share / 0.72) ** 0.75
    kit.add(sheet(kit, wall(0, lambda _: 0.0, lambda s: 0.5 - gap(s)), 0.035, 12, 26, 4), look[1], tint=0.5)
    kit.add(sheet(kit, wall(0, lambda s: 0.5 + gap(s), lambda _: 1.0), 0.035, 12, 26, 4), look[0], tint=0.55)
    for side in (-1, 1):
        edge = []
        for i in range(9):
            share = 0.72 * i / 8
            a, b = corner(-1, share), corner(0, share)
            along = 0.5 + side * gap(share)
            sag = 0.09 * math.sin(math.pi * along) * math.sin(math.pi * min(1, share + 0.08))
            edge.append((a[0] + (b[0] - a[0]) * along, a[1] + sag - 0.03, a[2] + 0.02))
        kit.add(kit.tube(edge, [0.07, 0.075, 0.06, 0.03], segments=14, along=26), plain("barn red", 0.85, 22.0, 0.0015), tint=0.55)
    # Inside: a mat, and cushions that can just be seen.
    kit.add(kit.lathe([(0.0, 0.0), (1.55, 0.0), (1.56, 0.02), (1.53, 0.045), (0.0, 0.045)], 40, sharp=50), bands("sky", "cream", 0.4, 0.4, 0), tint=0.5)
    for x, y, size, colour in ((-0.45, 0.35, 0.8, "sunshine"), (0.42, 0.45, 0.72, "barn red")):
        kit.add(kit.ball((size, size * 0.8, size * 0.5), 26), plain(colour, 0.85), at=(x, y, 0.2), turn=(20, 0, 0), tint=0.55)
    for k in range(SIDES):
        low, high = corner(k, 0.0), corner(k, 1.0)
        reach = lambda s: tuple(a + (b - a) * s for a, b in zip(low, high))
        out = 1.018
        points = [(reach(s)[0] * out, reach(s)[1] * out, max(0.02, reach(s)[2])) for s in (0.0, 1.0)]
        # The poles go on past the cloth and cross.
        tip = tuple(b + (b - a) * 0.175 for a, b in zip(*points))
        kit.add(kit.tube([points[0], tip], [0.05, 0.042], segments=14, along=2), oak, tint=0.5, grain=2)
        kit.add(kit.ball((0.13, 0.13, 0.13), 18), paint("barn red" if k % 2 else "sunshine", 0.3), at=tip, tint=0.6)
        for data in (0,):
            kit.add(kit.ball((0.15, 0.15, 0.08), 16), plain("charcoal", 0.8), at=(points[0][0], points[0][1], 0.04 + data), tint=0.4)
    kit.add(kit.lathe([(0.2, -0.07), (0.262, -0.05), (0.262, 0.05), (0.2, 0.07)], 30, sharp=50), plain("barn red", 0.85), at=(0, 0, 3.2), tint=0.5)
    # Bunting all round, and a star over the way in.
    colours = ("barn red", "sunshine", "sky", "blossom", "leaf")
    for k in range(SIDES):
        a, b = corner(k - 1, 0.62), corner(k, 0.62)
        count = kit.pick(4, 4, 2)
        for i in range(count):
            share = (i + 0.5) / count
            sink = 0.09 * math.sin(math.pi * share)
            x, y = a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share
            turn = 360 * k / SIDES
            base = spot((x * 1.045, y * 1.045, 2.015 - sink), (0, 0, turn)) @ spot((0, 0, 0), (-26, 0, 0))
            half = 0.36 / count
            put(kit, base, kit.plate([(-half, 0.0), (half, 0.0), (0, -0.23)], 0.025, 0.008, 1), plain(colours[(k * 4 + i) % 5], 0.8), tint=0.6)
        rope = [(a[0] * 1.045, a[1] * 1.045, 2.03), ((a[0] + b[0]) / 2 * 1.045, (a[1] + b[1]) / 2 * 1.045, 1.935), (b[0] * 1.045, b[1] * 1.045, 2.03)]
        kit.add(kit.tube(rope, [0.014, 0.014], segments=8, along=12), plain("cream", 0.8), tint=0.6)
    y = corner(-1, 0.8)[1]
    kit.add(kit.plate(star(0.17), 0.035, 0.012, 2), paint("sunshine", 0.35), at=(0, y - 0.0, tall * 0.8), turn=(-26, 0, 0), tint=0.65)
