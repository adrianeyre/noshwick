"""A long chest freezer with its lids slid back, full of ice cream and frozen peas."""

import math

from kit import material, metal, paint, plain
from shop import HERE, goods, packet, put, spot, stock, tub


@material
def lid_glass(n):
    """Pale glass with frost at its edges."""
    at = n.attribute("local", vector=True)
    bands = n.math("PINGPONG", n.math("MULTIPLY", n.noise(n.stretch(at, (0.5, 0.5, 0.5)), 1.4, 1.0), 5.0), 1.0)
    shade = n.mix(n.smooth(bands, 0.55, 0.75, 0.0, 0.6), "#9fcbd8", "#d9eff2")
    return n.finish(shade, 0.12, creases=0.5)


def build(kit):
    white, blue, steel = paint("cream", 0.25, edges=0.3), paint("sky", 0.28, edges=0.4), metal("steel", 0.28, 0.85)
    dark, frost = plain("charcoal", 0.55), plain("#e4f1f3", 0.55)
    kit.add(kit.box((2.9, 1.3, 0.12), 0.02, 2), dark, at=(0, 0, 0.08), tint=0.4)
    # Four walls round a well.
    for y in (-0.67, 0.67):
        kit.add(kit.box((3.06, 0.13, 1.02), 0.05, 4), white, at=(0, y, 0.64), tint=0.55)
    for x in (-1.465, 1.465):
        kit.add(kit.box((0.13, 1.44, 1.02), 0.05, 4), white, at=(x, 0, 0.64), tint=0.55)
    kit.add(kit.box((2.84, 1.24, 0.5), 0.02, 1), frost, at=(0, 0, 0.42), tint=0.5, density=0.6)
    # A wave of blue along the sides, with a snowflake on the front and back.
    for side in (-1, 1):
        face = spot((0, 0, 0), (0, 0, 0 if side < 0 else 180))
        count = kit.steps(40, 14)
        wave = [(-1.5 + 3.0 * i / count, 0.5 + 0.075 * math.sin(i / count * math.pi * 5)) for i in range(count + 1)]
        put(kit, face, kit.plate([(-1.5, 0.2), *wave, (1.5, 0.2)], 0.03, 0.01, 2), blue, (0, -0.735, 0), tint=0.55)
        put(kit, face, kit.rod(0.27, 0.03, 44, 0.01), blue, (0, -0.738, 0.72), (90, 0, 0), tint=0.6)
        for i in range(3):
            put(kit, face @ spot((0, -0.756, 0.72), (0, 60 * i, 0)), kit.box((0.42, 0.016, 0.036), 0.007, 2), white, tint=0.7)
        for i in range(6):
            arm = face @ spot((0, -0.756, 0.72), (0, 60 * i, 0))
            for way in (-1, 1):
                put(kit, arm, kit.box((0.09, 0.016, 0.028), 0.006, 1), white, (0.145, 0, way * 0.032), (0, way * -45, 0), tint=0.7)
    # The steel rim, and dark rails for the lids.
    for y in (-0.67, 0.67):
        kit.add(kit.box((3.1, 0.17, 0.06), 0.024, 3), steel, at=(0, y, 1.17), tint=0.55)
        kit.add(kit.box((2.84, 0.03, 0.05), 0.008, 1), dark, at=(0, y * 0.89, 1.2), tint=0.5)
    for x in (-1.465, 1.465):
        kit.add(kit.box((0.17, 1.5, 0.06), 0.024, 3), steel, at=(x, 0, 1.175), tint=0.55)
    # Goods, in sections kept apart by wire racks.
    for x in (-0.47, 0.47):
        for z in (0.78, 0.92, 1.06):
            kit.add(kit.rod(0.012, 1.2, 8), steel, at=(x, 0, z), turn=(90, 0, 0), tint=0.6)
    lift = 0.67
    stock(kit, lambda b: tub(kit, b, 0.165, 0.25, "blossom", fine=kit.pick(24, 22, 28), detailed=False), [spot((-1.22 + 0.36 * i, -0.4 + 0.38 * j, lift + 0.15), (0, 0, 9 * i - 7 * j)) for i in range(2) for j in range(3)])
    stock(kit, lambda b: tub(kit, b, 0.165, 0.25, "duck egg", "cream", "#7b4a2b", fine=kit.pick(24, 22, 28), detailed=False), [spot((-1.04 + 0.36, -0.4 + 0.38 * j, lift + 0.15), (0, 0, 12 * j)) for j in range(3)])
    if kit.detail != "low":
        # A round of colour on each lid, because lids are all that shows from above.
        for i in range(3):
            for j in range(3):
                look = "blossom" if i < 2 else "#7b4a2b"
                turn = 9 * i - 7 * j if i < 2 else 12 * j
                top = spot((-1.22 + 0.36 * i if i < 2 else -0.68, -0.4 + 0.38 * j, lift + 0.4), (0, 0, turn))
                put(kit, top, kit.rod(0.105, 0.02, 28, 0.006), plain(look, 0.4), tint=0.6)
                put(kit, top, kit.ball((0.09, 0.09, 0.03), 14), plain("cream", 0.4), (0, 0, 0.01), tint=0.7)
    for colour, accent, x, tilt in (("leaf", "cream", -0.24, 0), ("barn red", "sunshine", 0.12, 1)):
        stock(kit, lambda b, c=colour, a=accent: packet(kit, b, (0.4, 0.11, 0.34), c, a, "disc", 0.03, False), [spot((x + 0.03 * math.sin(j * 3), -0.52 + 0.15 * j, lift + 0.1), (-18, 0, 4 * math.sin(j * 2 + tilt))) for j in range(kit.pick(7, 7, 7))])
    # Ice lollies in a box, on the right.
    for i in range(kit.pick(4, 4, 4)):
        for j in range(3):
            look = ("pumpkin", "barn red", "leaf", "sky")[(i + j) % 4]
            kit.add(kit.box((0.13, 0.07, 0.3), 0.05, 3), paint(look, 0.35), at=(0.66 + 0.2 * i, -0.38 + 0.38 * j, lift + 0.3), turn=(0, 8 * math.sin(i + j), 6), tint=0.6)
    # Two sliding lids, one half over the other.
    for x, z in ((0.93, 1.245), (0.6, 1.29)):
        kit.add(kit.box((0.86, 1.1, 0.02), 0.006, 1), lid_glass(), at=(x, 0, z), tint=0.6)
        for side in (-1, 1):
            kit.add(kit.box((0.06, 1.18, 0.045), 0.014, 2), blue, at=(x + side * 0.42, 0, z), tint=0.6)
            kit.add(kit.box((0.9, 0.06, 0.045), 0.014, 2), blue, at=(x, side * 0.57, z), tint=0.6)
        kit.add(kit.box((0.05, 0.34, 0.05), 0.02, 3), steel, at=(x - 0.42, 0, z + 0.03), tint=0.65)
