"""A pet carrier in duck egg and cream. A ginger cat looks out through the door."""

import math

from city import cut
from kit import metal, paint, plain
from shop import HERE, put, spot


def build(kit):
    lower, upper, dark, chrome = paint("cream", 0.42, edges=0.4), paint("sky", 0.4, edges=0.4), plain("charcoal", 0.7), metal("steel", 0.3)
    fur, pale = plain("pumpkin", 0.8, 40.0, 0.002), plain("cream", 0.8, 40.0, 0.002)
    hole = kit.box((0.74, 0.5, 0.56), 0.08, 4)
    hole.transform(spot((0, -0.4, 0.47)))
    low = kit.box((1.16, 0.8, 0.46), 0.1, 5)
    low.transform(spot((0, 0, 0.23)))
    top = kit.box((1.12, 0.78, 0.6), 0.16, 6)
    top.transform(spot((0, 0, 0.62)))
    kit.add(cut(kit, low, [hole]), lower, tint=0.6)
    kit.add(cut(kit, top, [hole]), upper, tint=0.5)
    put(kit, HERE, kit.box((0.78, 0.02, 0.6), 0.01, 1), dark, (0, -0.13, 0.47), tint=0.3, density=0.5)
    # The seam goes round the sides and the back.
    for x in (-1, 1):
        put(kit, HERE, kit.box((0.05, 0.6, 0.06), 0.02, 2), lower, (x * 0.572, 0.01, 0.46), tint=0.5)
        put(kit, HERE, kit.box((0.06, 0.12, 0.13), 0.02, 2), plain("barn red", 0.5), (x * 0.582, 0, 0.46), tint=0.5)
        for i in range(kit.pick(3, 3, 0)):
            put(kit, HERE, kit.box((0.02, 0.09, 0.05), 0.012, 2), dark, (x * 0.556, -0.18 + 0.18 * i, 0.68), tint=0.4, density=0.6)
    put(kit, HERE, kit.box((0.92, 0.05, 0.06), 0.02, 2), lower, (0, 0.395, 0.46), tint=0.5)
    put(kit, HERE, kit.tube([(-0.24, 0, 0.9), (-0.2, 0, 1.0), (0.2, 0, 1.0), (0.24, 0, 0.9)], [0.036, 0.036], segments=14, along=16), dark, tint=0.5)
    # The cat.
    put(kit, HERE, kit.ball((0.5, 0.24, 0.42), 28), fur, (0, -0.2, 0.36), tint=0.4)
    put(kit, HERE, kit.ball((0.42, 0.28, 0.35), 32), fur, (0, -0.25, 0.49), tint=0.6)
    for x in (-1, 1):
        put(kit, HERE, kit.lathe([(0.0, 0.12), (0.02, 0.1), (0.075, -0.03), (0.0, -0.04)], 16), fur, (x * 0.13, -0.22, 0.66), (0, x * 18, 0), tint=0.5)
        put(kit, HERE, kit.ball((0.06, 0.03, 0.08), 16), paint("charcoal", 0.12), (x * 0.085, -0.378, 0.52), tint=0.3)
        if kit.detail != "low":
            put(kit, HERE, kit.ball((0.02, 0.012, 0.024), 10), paint("cream", 0.2), (x * 0.085 + 0.012, -0.392, 0.54), tint=0.9)
        put(kit, HERE, kit.ball((0.11, 0.06, 0.08), 16), pale, (x * 0.04, -0.375, 0.43), tint=0.6)
        if kit.detail != "low":
            put(kit, HERE, kit.ball((0.13, 0.13, 0.1), 18), pale, (x * 0.12, -0.31, 0.24), tint=0.6)
    put(kit, HERE, kit.ball((0.04, 0.03, 0.028), 12), plain("blossom", 0.5), (0, -0.408, 0.462), tint=0.5)
    # The door is a wire grille in a frame.
    frame = [(-0.36, 0.21), (-0.36, 0.73), (0.36, 0.73), (0.36, 0.21), (-0.36, 0.21)]
    for (ax, az), (bx, bz) in zip(frame, frame[1:]):
        put(kit, HERE, kit.tube([(ax, -0.405, az), (bx, -0.405, bz)], [0.022, 0.022], segments=10, along=1), chrome, tint=0.6)
    bars = kit.pick(6, 6, 4)
    for i in range(1, bars):
        x = -0.36 + 0.72 * i / bars
        put(kit, HERE, kit.tube([(x, -0.405, 0.21), (x, -0.405, 0.73)], [0.009, 0.009], segments=8, along=1), chrome, tint=0.6)
    for z in (0.33, 0.61) if kit.detail != "low" else ():
        put(kit, HERE, kit.tube([(-0.36, -0.405, z), (0.36, -0.405, z)], [0.009, 0.009], segments=8, along=1), chrome, tint=0.6)
    put(kit, HERE, kit.box((0.09, 0.05, 0.1), 0.02, 2), plain("barn red", 0.5), (0.34, -0.415, 0.47), tint=0.5)
