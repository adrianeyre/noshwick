"""A leaning clock tower with weatherboards, a big bell under its roof, lit windows and a weather vane."""

import math

from haunted import BONE, boards, brass, cobweb, finial, happy_face, iron, roof, slates, window
from kit import paint, plain, wood
from shop import HERE, put, spot
from snow import nub
from stoneage import rock


def build(kit):
    wall, tile, dark, cream = boards("#7fa39b"), slates(), wood("dark oak"), paint("#efe2c4", 0.55)
    fine = kit.pick(3, 2, 1)
    put(kit, HERE, kit.box((3.9, 3.9, 0.36), 0.08, fine), rock("#a8a29c", "#7f7a80"), (0, 0, 0.18), tint=0.45)
    for x, y in ((0, -1),):
        put(kit, HERE, kit.box((1.3, 0.5, 0.2), 0.05, fine), rock("#b5afa8", "#8a858a"), (x, -2.0 + 0.18, 0.1), tint=0.6)
    b = spot((0, 0, 0.34), (0, 1.6, 0))
    put(kit, b, kit.box((3.0, 3.0, 2.5), 0.05, fine), wall, (0, 0, 1.22), tint=0.5)
    for x in (-1, 1):
        for y in (-1, 1):
            put(kit, b, kit.box((0.2, 0.2, 2.5), 0.04, fine), cream, (x * 1.47, y * 1.47, 1.22), tint=0.5)
    put(kit, b, kit.box((3.3, 3.3, 0.16), 0.05, fine), cream, (0, 0, 2.5), tint=0.55)
    roof(kit, b @ spot((0, 0, 2.6)), (3.7, 3.7), (2.1, 2.1), 0.62, tile, 0.5, rows=(6, 4, 2))
    # A front door, windows, and a clock with a face.
    put(kit, b @ spot((0, -1.5, 0.0)), kit.plate([(-0.5, 0), (0.5, 0), (0.5, 1.0), (0.34, 1.32), (0, 1.5), (-0.34, 1.32), (-0.5, 1.0)], 0.12, 0.03, fine), cream, tint=0.55)
    put(kit, b @ spot((0, -1.56, 0.0)), kit.plate([(-0.4, 0), (0.4, 0), (0.4, 0.96), (0.27, 1.22), (0, 1.38), (-0.27, 1.22), (-0.4, 0.96)], 0.08, 0.02, fine), paint("#b8453c", 0.45), tint=0.5)
    put(kit, b, nub(kit, (0.1, 0.1, 0.1), 14), brass(), (0.26, -1.63, 0.62), tint=0.6)
    for turn in (90, 180, 270):
        side = b @ spot((0, 0, 0), (0, 0, turn))
        for x in (-0.7, 0.7):
            window(kit, side @ spot((x, -1.52, 0.9)), 0.56, 1.0, "#efe2c4")
    for x in (-1.02, 1.02):
        window(kit, b @ spot((x, -1.52, 0.9)), 0.4, 0.86, "#efe2c4", bars=(1, 1))
    clock = b @ spot((0, -1.53, 1.98))
    put(kit, clock @ spot(turn=(90, 0, 0)), kit.rod(0.44, 0.14, kit.pick(40, 26, 13), 0.03), brass(), tint=0.6)
    put(kit, clock @ spot((0, -0.03, 0), (90, 0, 0)), kit.rod(0.37, 0.13, kit.pick(40, 26, 13), 0.01), plain(BONE, 0.5), tint=0.6)
    happy_face(kit, clock @ spot((0, -0.1, -0.02)), 0.46, apart=0.5, cheeks="#e8a08e")
    # The open belfry above, with its bell.
    up = b @ spot((0, 0, 3.2), (0, -1.0, 0))
    put(kit, up, kit.box((2.1, 2.1, 0.16), 0.04, fine), cream, (0, 0, 0.0), tint=0.5)
    for x in (-1, 1):
        for y in (-1, 1):
            put(kit, up, kit.box((0.2, 0.2, 1.1), 0.04, fine), cream, (x * 0.86, y * 0.86, 0.6), tint=0.55)
    for turn in range(4):
        put(kit, up @ spot((0, 0, 0), (0, 0, 90 * turn)), kit.box((1.6, 0.08, 0.1), 0.02, 1), cream, (0, -0.86, 0.42), tint=0.5)
        put(kit, up @ spot((0, 0, 0), (0, 0, 90 * turn)) @ spot((0, -0.86, 0.94)), kit.plate([(-0.78, 0.2), (-0.78, 0.0), (-0.5, 0.12), (0.0, 0.17), (0.5, 0.12), (0.78, 0.0), (0.78, 0.2)][::-1], 0.1, 0.02, 1), cream, tint=0.5)
    put(kit, up, kit.lathe([(0.0, 0.3), (0.4, 0.28), (0.42, 0.33), (0.33, 0.44), (0.27, 0.66), (0.22, 0.86), (0.1, 0.94), (0.0, 0.95)], kit.pick(36, 24, 12), sharp=60), brass(), tint=0.55)
    put(kit, up, nub(kit, (0.16, 0.16, 0.16), 16), iron(), (0, 0, 0.26), tint=0.5)
    put(kit, up, kit.box((1.8, 0.14, 0.14), 0.03, fine), dark, (0, 0, 1.0), tint=0.5)
    put(kit, up, kit.box((2.2, 2.2, 0.14), 0.05, fine), cream, (0, 0, 1.2), tint=0.5)
    roof(kit, up @ spot((0, 0, 1.3)), (2.6, 2.6), (0.1, 0.1), 1.5, tile, 0.75, (0.14, 0.0), rows=(9, 6, 3))
    top = up @ spot((0.14, 0, 2.72))
    finial(kit, top, 0.42)
    put(kit, top @ spot((0, 0, 0.36)), kit.box((0.7, 0.04, 0.04), 0.01, 1), iron(), tint=0.5)
    cat = [(-0.26, 0.0), (0.2, 0.0), (0.2, 0.22), (0.24, 0.36), (0.16, 0.3), (0.1, 0.3), (0.04, 0.36), (0.05, 0.2), (-0.12, 0.2), (-0.2, 0.34), (-0.3, 0.32), (-0.24, 0.16)]
    put(kit, top @ spot((0, 0, 0.38)), kit.plate(cat, 0.05, 0.01, 1), iron(), tint=0.5)
    cobweb(kit, b @ spot((-1.36, -1.58, 0.3)), 0.6)
