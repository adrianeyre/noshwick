"""One tier of supermarket shelving, open at the front and back and full of goods. Others stand on top of it."""

import math

from kit import paint, plain, wood
from shop import HERE, put, shelve, spot


def build(kit):
    frame, trim, inside = paint("duck egg", 0.4, edges=0.5), paint("barn red", 0.35, edges=0.4), plain("cream", 0.7)
    # The foot, the ends, a board down the middle and a thick top that carries whatever stands on it.
    kit.add(kit.box((2.14, 0.8, 0.09), 0.018, 2), frame, at=(0, 0, 0.045), tint=0.4)
    kit.add(kit.box((2.06, 0.05, 0.74), 0.01, 1), inside, at=(0, 0, 0.45), tint=0.5, density=0.5)
    for x in (-1.06, 1.06):
        kit.add(kit.box((0.07, 0.86, 0.86), 0.022, 3), frame, at=(x, 0, 0.43), tint=0.55)
        kit.add(kit.box((0.02, 0.62, 0.5), 0.02, 2), paint("cream", 0.4), at=(math.copysign(1.096, x), 0, 0.45), tint=0.6)
        kit.add(kit.rod(0.15, 0.02, 36, 0.006), trim, at=(math.copysign(1.106, x), 0, 0.45), turn=(0, 90, 0), tint=0.6)
        for y, z, size in ((-0.035, 0.47, 0.1), (0.04, 0.44, 0.1)):
            kit.add(kit.rod(size / 2, 0.02, 24, 0.006), paint("cream", 0.4), at=(math.copysign(1.112, x), y, z), turn=(0, 90, 0), tint=0.6)
    kit.add(kit.box((2.2, 0.9, 0.07), 0.024, 3), wood("oak", roughness=0.6), at=(0, 0, 0.863), tint=0.6)
    rows = []
    for turn, kinds in ((0, (0, 1, 2, 5, 4, 3)), (180, (6, 10, 8, 7, 11, 1))):
        side = spot((0, 0, 0), (0, 0, turn))
        # A strip for prices along the edge of the floor and the top, with tickets on it.
        for z in (0.075, 0.855):
            put(kit, side, kit.box((2.06, 0.02, 0.062), 0.007, 1), trim, (0, -0.443 if z > 0.5 else -0.402, z), tint=0.55)
            for i in range(kit.pick(6, 6, 0)):
                put(kit, side, kit.box((0.13, 0.012, 0.045), 0.004, 1), plain("sunshine" if (i + turn // 90) % 3 == 0 else "cream", 0.5), (-0.84 + 0.336 * i, -0.455 if z > 0.5 else -0.414, z), tint=0.6)
        rows.append((side @ spot((0, -0.4, 0.09)), kinds))
    # Goods stand two deep, so no gap shows between them and the board behind.
    shelve(kit, [(matrix, kinds) for matrix, kinds in rows], 2.02, copies=2, step=0.165)
    # A narrow second row of small things above, on a rail against the board.
    for turn, kinds in ((0, (3, 9, 0, 9, 6, 3, 9)), (180, (0, 6, 9, 3, 0, 9, 6))):
        side = spot((0, 0, 0), (0, 0, turn))
        put(kit, side, kit.box((2.04, 0.2, 0.025), 0.008, 1), frame, (0, -0.11, 0.5), tint=0.6)
        shelve(kit, [(side @ spot((0, -0.21, 0.513)), kinds)], 2.0, copies=1)
