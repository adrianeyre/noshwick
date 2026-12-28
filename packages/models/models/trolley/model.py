"""A shopping trolley: a wire basket on four castors, with a red handle and a week's shopping."""

import math

from mathutils import Matrix, Vector

from kit import metal, paint, plain, rubber
from shop import HERE, bottle, carton, fruit, globe, packet, put, spot, stick, stock, tin


def wire(kit, points, look, thick=0.012, tint=0.6):
    """Straight bars between points, which bend at each one."""
    for a, b in zip(points, points[1:]):
        kit.add(stick(kit, a, b, thick), look, tint=tint, density=0.7)


def build(kit):
    steel, red, dark = metal("steel", 0.28, 0.8), paint("barn red", 0.3), plain("charcoal", 0.5)
    # The basket's corners: (half width, y) at the front and back, wider at the top and lower at the back.
    front, back = (0.3, -0.74), (0.42, 0.5)
    low, high_front, high_back = 0.66, 1.12, 1.22

    def corner(share, z):
        """The half width and y of the basket's side at a share of the way from front to back."""
        out = 0.05 * (z - low) / (high_back - low)
        return front[0] + (back[0] - front[0]) * share + out, front[1] - out + (back[1] - front[1] + 2 * out) * share

    top = lambda share: high_front + (high_back - high_front) * share
    rows, columns = kit.pick(6, 5, 3), kit.pick(12, 9, 5)
    for row in range(rows + 1):
        share = row / rows
        thick = 0.021 if row in (0, rows) else 0.0095
        rim = []
        for side, end in ((-1, 1), (-1, 0), (1, 0), (1, 1)):
            z = low + (top(end) - low) * share
            x, y = corner(end, z)
            rim.append((side * x, y, z))
        for a, b in zip(rim, rim[1:] + rim[:1]):
            wire(kit, [a, b], steel, thick)
        if row in (0, rows) and kit.detail != "low":
            for p in rim:
                kit.add(kit.ball((thick * 2.1,) * 3, 12), steel, at=p, tint=0.6)
    for i in range(columns + 1):
        share = i / columns
        for side in (-1, 1):
            z = top(share)
            a, b = corner(share, low), corner(share, z)
            wire(kit, [(side * a[0], a[1], low), (side * b[0], b[1], z)], steel, 0.0095)
        # The floor.
        x, y = corner(share, low)
        wire(kit, [(-x, y, low), (x, y, low)], steel, 0.0095)
    for i in range(1, columns // 2):
        share = i / (columns // 2) * 2 - 1
        for end in (0, 1):
            a, b = corner(end, low), corner(end, top(end))
            wire(kit, [(share * a[0], a[1], low), (share * b[0], b[1], top(end))], steel, 0.0095)
        a, b = corner(0, low), corner(1, low)
        wire(kit, [(share * a[0], a[1], low), (share * b[0], b[1], low)], steel, 0.0095)

    # The frame: from the handle down the back, then forward along the ground to the front castors.
    for side in (-1, 1):
        points = [(side * 0.47, 0.72, 1.42), (side * 0.47, 0.6, 1.26), (side * 0.47, 0.54, 0.95), (side * 0.47, 0.6, 0.4), (side * 0.45, 0.5, 0.27), (side * 0.36, -0.2, 0.3), (side * 0.29, -0.62, 0.32)]
        kit.add(kit.tube(points, [0.03, 0.03], segments=14, along=30), steel, tint=0.5)
        wire(kit, [(side * 0.31, -0.6, 0.32), (side * 0.33, -0.68, 0.66)], steel, 0.024, 0.5)
        # Clips that hold the handle, then the castors.
        kit.add(kit.box((0.09, 0.12, 0.13), 0.035, 3), dark, at=(side * 0.47, 0.73, 1.42), turn=(-30, 0, 0), tint=0.5)
        for x, y in ((side * 0.45, 0.52), (side * 0.3, -0.62)):
            kit.add(kit.rod(0.032, 0.09, 16), steel, at=(x, y, 0.255), tint=0.5)
            for way in (-1, 1):
                kit.add(kit.plate([(-0.03, 0.07), (0.035, 0.07), (0.075, -0.06), (0.035, -0.06)], 0.012, 0.005, 1), steel, at=(x + way * 0.044, y, 0.165), turn=(0, 0, 90), tint=0.55)
            kit.add(kit.rod(0.105, 0.06, 32, 0.02), rubber(), at=(x, y + 0.05, 0.105), turn=(0, 90, 0), tint=0.5)
            kit.add(kit.rod(0.05, 0.066, 20, 0.008), paint("cream", 0.4), at=(x, y + 0.05, 0.105), turn=(0, 90, 0), tint=0.6)
    kit.add(kit.rod(0.042, 0.88, 24), red, at=(0, 0.75, 1.44), turn=(0, 90, 0), tint=0.55)
    kit.add(kit.box((0.34, 0.03, 0.12), 0.014, 2), paint("cream", 0.4), at=(0, 0.713, 1.4), turn=(-32, 0, 0), tint=0.6)
    for z in (0.3,):
        for i in range(kit.pick(5, 4, 3)):
            share = i / (kit.pick(5, 4, 3) - 1)
            x = 0.44 - 0.13 * share
            wire(kit, [(-x, 0.42 - 0.94 * share, z), (x, 0.42 - 0.94 * share, z)], steel, 0.012)
    # The seat for a child, folded flat against the back.
    kit.add(kit.box((0.7, 0.035, 0.34), 0.016, 2), red, at=(0, 0.45, 1.01), turn=(4, 0, 0), tint=0.5)

    # The shopping.
    stock(kit, lambda b: packet(kit, b, (0.36, 0.17, 0.5), "sunshine", "barn red", "bowl", 0.01, False), [spot((-0.13, 0.27, 0.68), (-4, 0, 10))])
    stock(kit, lambda b: packet(kit, b, (0.3, 0.17, 0.42), "sky", "cream", "disc", 0.01, False), [spot((0.2, 0.25, 0.68), (-6, 0, -12))])
    stock(kit, lambda b: carton(kit, b, 0.21, 0.47, "leaf", False), [spot((-0.2, 0.0, 0.68), (0, 3, 20))])
    stock(kit, lambda b: bottle(kit, b, 0.09, 0.5, "pumpkin", fine=22, detailed=False), [spot((0.06, 0.04, 0.68), (0, -5, 0)), spot((0.24, -0.02, 0.68), (3, 6, 50))])
    stock(kit, lambda b: tin(kit, b, 0.11, 0.26, "barn red", "cream", fine=22, detailed=False), [spot((-0.16, -0.24, 0.68), (0, 0, 15)), spot((0.1, -0.22, 0.68), (0, 0, -20)), spot((-0.02, -0.46, 0.68), (0, 0, 5))])
    for colour, blush, places in (("#8fb63a", "#d9d65e", ((-0.17, -0.5, 0.75), (0.16, -0.46, 0.75), (0.0, -0.34, 0.86))), ("pumpkin", "sunshine", ((0.2, -0.32, 0.75), (-0.08, -0.62, 0.75), (0.11, -0.6, 0.75)))):
        stock(kit, lambda b, c=colour, d=blush: put(kit, b, globe(kit, (0.16, 0.16, 0.155), 20), fruit(c, d), tint=0.6), [spot(p) for p in places])
