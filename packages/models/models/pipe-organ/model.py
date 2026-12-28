"""A pipe organ with a row of golden pipes, two keyboards and a stool. Its pipes have open, singing mouths."""

import math

from haunted import PLUM, brass, candle, finial
from harbour import shift
from kit import paint, plain, wood
from shop import HERE, put, spot
from snow import nub


def build(kit):
    oak, dark, gold = wood("#8d5537", roughness=0.5), wood("dark oak", roughness=0.5), brass()
    fine = kit.pick(3, 2, 1)
    put(kit, HERE, kit.box((2.8, 0.94, 0.18), 0.05, fine), dark, (0, 0.28, 0.09), tint=0.5)
    put(kit, HERE, kit.box((2.6, 0.8, 1.16), 0.05, fine), oak, (0, 0.3, 0.72), tint=0.55, grain=2)
    put(kit, HERE, kit.box((2.76, 0.9, 0.14), 0.05, fine), dark, (0, 0.3, 1.36), tint=0.5)
    for x in (-1, 1):
        put(kit, HERE, kit.box((0.62, 0.06, 0.8), 0.03, fine), dark, (x * 0.92, -0.11, 0.7), tint=0.6)
        put(kit, spot((x * 0.92, -0.15, 0.7)), nub(kit, (0.2, 0.08, 0.3), 18), plain(PLUM, 0.6), tint=0.6)
        put(kit, HERE, kit.box((0.14, 0.42, 0.86), 0.04, fine), oak, (x * 0.6, -0.28, 0.43), tint=0.5)
    # Two keyboards on a shelf.
    put(kit, HERE, kit.box((1.42, 0.52, 0.12), 0.03, fine), dark, (0, -0.32, 0.9), tint=0.6)
    put(kit, HERE, kit.box((1.3, 0.24, 0.14), 0.02, fine), dark, (0, -0.18, 1.02), tint=0.5)
    ivory, black = plain("#fbf4e2", 0.3), plain("#3a3540", 0.3)
    count = kit.pick(16, 11, 1)
    for y, z in ((-0.46, 0.97), (-0.21, 1.1)):
        wide = 1.24 / count
        for i in range(count):
            x = -0.62 + wide * (i + 0.5)
            put(kit, HERE, kit.box((wide * 0.92, 0.2, 0.04), 0.008, 1), ivory, (x, y, z), density=0.7, tint=0.5 + 0.03 * (i % 3))
            if kit.detail != "low" and i % 7 not in (2, 6) and i < count - 1:
                put(kit, HERE, kit.box((wide * 0.5, 0.11, 0.05), 0.008, 1), black, (x + wide / 2, y + 0.045, z + 0.025), density=0.6)
    if kit.detail == "low":
        for y, z in ((-0.42, 0.985), (-0.17, 1.115)):
            for x in (-0.4, 0.0, 0.4):
                put(kit, HERE, kit.box((0.24, 0.1, 0.04), 0.006, 1), black, (x, y, z), density=0.6)
    # The pipes stand in a rising and falling row, in front of a carved back.
    top = [(-1.34, 0.0), (1.34, 0.0), (1.34, 1.5), (0.95, 1.6), (0.5, 1.98), (0.0, 2.16), (-0.5, 1.98), (-0.95, 1.6), (-1.34, 1.5)]
    put(kit, spot((0, 0.52, 1.4)), kit.plate(top, 0.3, 0.05, fine), oak, tint=0.5)
    pipes = kit.pick(11, 9, 7)
    r = 1.16 / pipes
    for i in range(pipes):
        t = 2 * i / (pipes - 1) - 1
        x, high = t * (1.18 - r), 1.88 - 0.72 * abs(t) ** 1.2 + 0.0
        look = gold if i % 2 == 0 else paint("#d9dfe2", 0.28, 0.5)
        put(kit, spot((x, 0.24, 1.42)), kit.lathe([(0.0, 0.0), (r * 0.35, 0.0), (r * 0.92, 0.26), (r * 0.92, high - 0.03), (r, high - 0.02), (r, high + 0.04), (r * 0.8, high + 0.04), (r * 0.76, high - 0.12), (0.0, high - 0.12)], kit.pick(22, 14, 7), sharp=50), look, tint=0.55)
        if kit.detail != "low":
            put(kit, spot((x, 0.24 - r * 0.9, 1.42 + 0.44)), kit.ball((r * 0.95, 0.05, 0.15), 14), plain("#4a3a3a", 0.6), tint=0.3)
    put(kit, HERE, kit.box((2.62, 0.14, 0.12), 0.04, fine), dark, (0, 0.14, 1.74), tint=0.55)
    for x in (-1.32, 1.32):
        put(kit, HERE, kit.box((0.2, 0.5, 1.6), 0.04, fine), dark, (x, 0.42, 2.2), tint=0.55)
        finial(kit, spot((x, 0.42, 2.98)), 0.5)
    for x in (-1.16, 1.16):
        candle(kit, spot((x, 0.0, 1.43)), 0.24, 0.05)
    # The stool.
    put(kit, HERE, kit.box((0.9, 0.4, 0.14), 0.06, fine), plain("#a3403a", 0.85), (0, -0.92, 0.6), tint=0.6)
    for x in (-0.36, 0.36):
        for y in (-1.04, -0.8):
            put(kit, HERE, kit.tube([(x, y, 0.56), (x * 1.08, y, 0.0)], [0.045, 0.03], kit.pick(10, 7, 4), 1), dark, tint=0.5)
    shift(kit, 0, 0.18)
