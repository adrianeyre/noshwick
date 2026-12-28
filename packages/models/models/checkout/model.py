"""A checkout with goods on its belt, a till, a packing shelf with a bag and a lit lane sign."""

import math

from mathutils import Matrix

from city import glass
from kit import metal, paint, plain, rubber, wood
from shop import HERE, bottle, carton, fruit, packet, put, spot, stock, tin


def build(kit):
    blue, red, cream = paint("sky", 0.32, edges=0.45), paint("barn red", 0.3, edges=0.4), paint("cream", 0.35, edges=0.4)
    steel, dark = metal("steel", 0.28, 0.8), plain("charcoal", 0.5)
    # The long counter, and the part beside it where the cashier sits.
    kit.add(kit.box((3.86, 0.82, 0.12), 0.02, 2), dark, at=(0, -0.36, 0.06), tint=0.4)
    kit.add(kit.box((3.92, 0.92, 0.72), 0.05, 4), blue, at=(0, -0.36, 0.46), tint=0.5)
    kit.add(kit.box((1.5, 0.76, 0.1), 0.02, 2), dark, at=(0.5, 0.42, 0.05), tint=0.4)
    for x in (-0.24, 1.2):
        kit.add(kit.box((0.09, 0.8, 0.82), 0.03, 3), blue, at=(x, 0.43, 0.43), tint=0.55)
    for side, y in ((0, -0.822), (180, 0.102)):
        for x in (-1.45, -0.72, 0.0, 0.72, 1.45) if side == 0 else (-1.45, -0.72, 1.55):
            put(kit, spot((x, y, 0.46), (0, 0, side)), kit.box((0.6, 0.02, 0.5), 0.01, 2), cream, tint=0.6)
            put(kit, spot((x, y, 0.46), (0, 0, side)), kit.box((0.52, 0.03, 0.12), 0.01, 2), red, tint=0.6)
    kit.add(kit.box((4.0, 1.0, 0.07), 0.026, 3), cream, at=(0, -0.36, 0.85), tint=0.6)
    # The belt on the left, with rollers at its ends.
    kit.add(kit.box((2.1, 0.68, 0.045), 0.02, 3), rubber("#4a4650"), at=(-0.84, -0.36, 0.89), tint=0.5)
    for i in range(kit.pick(13, 9, 5)):
        kit.add(kit.box((0.014, 0.66, 0.006), 0.002, 1), plain("#6b6673", 0.7), at=(-1.8 + 1.92 * i / (kit.pick(13, 9, 5) - 1), -0.36, 0.9145), tint=0.5, density=0.6)
    for x in (-1.92, 0.24):
        kit.add(kit.box((0.05, 0.74, 0.05), 0.016, 2), steel, at=(x, -0.36, 0.895), tint=0.6)
    for y in (-0.735, 0.015):
        kit.add(kit.box((2.16, 0.045, 0.07), 0.016, 2), steel, at=(-0.84, y, 0.9), tint=0.55)
    # The scanner: a glass plate with a red line.
    kit.add(kit.box((0.5, 0.56, 0.03), 0.012, 2), steel, at=(0.56, -0.36, 0.893), tint=0.6)
    kit.add(kit.box((0.34, 0.36, 0.02), 0.008, 1), glass(), at=(0.56, -0.36, 0.905), tint=0.5)
    kit.add(kit.box((0.28, 0.02, 0.012), 0.004, 1), paint("#e2402f", 0.2, edges=0), at=(0.56, -0.36, 0.914), tint=0.8)
    # A packing area that slopes to a rail.
    kit.add(kit.box((0.98, 0.72, 0.03), 0.012, 2), steel, at=(1.42, -0.36, 0.893), tint=0.5)
    for y in (-0.74, 0.02):
        kit.add(kit.tube([(0.95, y, 0.88), (0.98, y, 1.0), (1.88, y, 1.0), (1.93, y, 0.88)], [0.022, 0.022], segments=10, along=18), steel, tint=0.6)
    # The till: a screen, keys, a drawer and a receipt.
    kit.add(kit.box((0.62, 0.52, 0.2), 0.035, 3), dark, at=(0.42, 0.4, 0.93), tint=0.45)
    kit.add(kit.box((1.44, 0.72, 0.06), 0.02, 2), cream, at=(0.48, 0.44, 0.84), tint=0.55)
    screen = spot((0.42, 0.34, 1.26), (0, 0, 180)) @ Matrix.Rotation(math.radians(-16), 4, "X")
    kit.add(kit.rod(0.045, 0.26, 16), dark, at=(0.42, 0.36, 1.1), tint=0.4)
    put(kit, screen, kit.box((0.58, 0.07, 0.4), 0.03, 3), dark, tint=0.5)
    put(kit, screen, kit.box((0.5, 0.02, 0.32), 0.012, 2), paint("#cfe9ee", 0.15, edges=0), (0, -0.032, 0), tint=0.7)
    for i, (look, x) in enumerate((("leaf", -0.16), ("sunshine", 0.0), ("barn red", 0.16))):
        put(kit, screen, kit.box((0.12, 0.012, 0.1), 0.008, 1), plain(look, 0.4), (x, -0.045, -0.07), tint=0.7)
        put(kit, screen, kit.box((0.12, 0.012, 0.028), 0.004, 1), plain("sky", 0.4), (x, -0.045, 0.07), tint=0.7)
    put(kit, screen, kit.box((0.34, 0.03, 0.2), 0.012, 2), glass(), (0, 0.04, 0.02), tint=0.5)
    if kit.detail != "low":
        for i in range(4):
            for j in range(3):
                kit.add(kit.box((0.07, 0.06, 0.03), 0.01, 1), plain("cream" if (i + j) % 4 else "leaf", 0.4), at=(0.27 + 0.1 * i, 0.5 + 0.075 * j, 1.035), tint=0.6)
    kit.add(kit.box((0.16, 0.012, 0.2), 0.004, 1), plain("#fbf6ea", 0.7), at=(0.84, 0.36, 1.03), turn=(-18, 0, 0), tint=0.7)
    kit.add(kit.box((0.2, 0.2, 0.12), 0.03, 3), dark, at=(0.84, 0.42, 0.92), tint=0.5)
    # The card reader, on a stalk towards the customer.
    kit.add(kit.rod(0.025, 0.2, 12), steel, at=(0.95, -0.02, 0.98), tint=0.5)
    reader = spot((0.95, -0.05, 1.1), (35, 0, 0))
    put(kit, reader, kit.box((0.15, 0.05, 0.24), 0.02, 3), dark, tint=0.5)
    put(kit, reader, kit.box((0.11, 0.012, 0.07), 0.005, 1), paint("#cfe9ee", 0.15, edges=0), (0, -0.025, 0.065), tint=0.7)
    # The lane sign on its post.
    kit.add(kit.rod(0.035, 1.2, 18), steel, at=(-0.24, 0.44, 1.42), tint=0.55)
    kit.add(kit.rod(0.25, 0.1, 48, 0.03), paint("leaf", 0.25, edges=0.3), at=(-0.24, 0.44, 1.84), turn=(90, 0, 0), tint=0.6)
    for side in (-1, 1):
        face = spot((-0.24, 0.44, 1.84), (0, 0, 0 if side < 0 else 180))
        put(kit, face, kit.rod(0.2, 0.02, 40, 0.006), cream, (0, -0.05, 0), (90, 0, 0), tint=0.7)
        # A figure one.
        put(kit, face, kit.plate([(-0.02, -0.12), (0.045, -0.12), (0.045, 0.13), (0.0, 0.13), (-0.075, 0.07), (-0.05, 0.03), (-0.02, 0.05)], 0.016, 0.005, 2), dark, (0, -0.064, 0), tint=0.6)
    # A stool for the cashier.
    kit.add(kit.rod(0.03, 0.5, 14), steel, at=(0.5, 0.56, 0.3), tint=0.5)
    kit.add(kit.rod(0.19, 0.09, 36, 0.035), red, at=(0.5, 0.56, 0.6), tint=0.5)

    # Shopping on the belt.
    fine = kit.pick(22, 20, 26)
    top = 0.913
    stock(kit, lambda b: packet(kit, b, (0.3, 0.15, 0.42), "sunshine", "barn red", "bowl", 0.01, False), [spot((-1.6, -0.3, top), (0, 0, 14)), spot((-0.2, -0.24, top), (0, 0, -10))])
    stock(kit, lambda b: carton(kit, b, 0.2, 0.42, "sky", False), [spot((-1.25, -0.46, top), (0, 0, -12)), spot((-1.24, -0.2, top), (0, 0, 8))])
    stock(kit, lambda b: tin(kit, b, 0.12, 0.27, "deep leaf", "sunshine", "leaf", fine=fine, detailed=False), [spot((-0.92, -0.42, top)), spot((-0.78, -0.18, top), (0, 0, 25))])
    stock(kit, lambda b: bottle(kit, b, 0.09, 0.44, "pumpkin", fine=fine, detailed=False), [spot((-0.52, -0.46, top)), spot((-0.46, -0.24, top))])
    # A paper bag, with a loaf and leaves showing at its top.
    paper = plain("#d3a469", 0.85, 18.0, 0.003)
    for x, y, w, d in ((1.5, -0.53, 0.44, 0.025), (1.5, -0.23, 0.44, 0.025), (1.29, -0.38, 0.025, 0.32), (1.71, -0.38, 0.025, 0.32)):
        kit.add(kit.box((w, d, 0.5), 0.008, 2, bend=0.01), paper, at=(x, y, 1.155), tint=0.5)
    kit.add(kit.box((0.4, 0.28, 0.3), 0.02, 1), plain("#6b4a2c", 0.8), at=(1.5, -0.38, 1.1), density=0.3)
    kit.add(kit.ball((0.16, 0.16, 0.5), 20), plain("#c98a43", 0.7, 12.0, 0.005), at=(1.42, -0.36, 1.36), turn=(8, -12, 0), tint=0.5)
    for i, (x, y) in enumerate(((1.58, -0.42), (1.64, -0.33), (1.56, -0.31))):
        kit.add(kit.ball((0.14, 0.14, 0.14), 16), fruit("#cf2a20", "#ec7a3a"), at=(x, y, 1.4 + 0.03 * i), tint=0.5)
