"""A grand gold frame on an easel, with a painted lady who winks."""

import math

from haunted import brass
from harbour import shift
from kit import plain, wood
from shop import HERE, put, spot
from snow import nub


def oval(wide, high, count):
    return [(wide / 2 * math.sin(2 * math.pi * i / count), -high / 2 * math.cos(2 * math.pi * i / count)) for i in range(count)]


def build(kit):
    oak, gold = wood("dark oak"), brass()
    for x in (-1, 1):
        put(kit, HERE, kit.tube([(x * 0.56, -0.38, 0.0), (x * 0.1, 0.02, 2.2)], [0.045, 0.036], kit.pick(10, 7, 5), 1), oak, tint=0.5)
    put(kit, HERE, kit.tube([(0, 0.52, 0.0), (0, 0.04, 2.1)], [0.045, 0.036], kit.pick(10, 7, 5), 1), oak, tint=0.4)
    put(kit, HERE, kit.box((1.16, 0.2, 0.08), 0.03, kit.pick(3, 2, 1)), oak, (0, -0.32, 0.56), tint=0.6)
    b = spot((0, -0.21, 1.36), (-10, 0, 0))
    count, fine = kit.pick(40, 36, 26), kit.pick(3, 2, 1)
    put(kit, b, kit.box((1.26, 0.1, 1.5), 0.045, fine), gold, tint=0.5)
    put(kit, b, kit.box((1.1, 0.13, 1.34), 0.03, fine), plain("#8a3f45", 0.7), tint=0.5)
    put(kit, b, kit.plate(oval(1.0, 1.24, count), 0.17, 0.02, fine), gold, tint=0.6)
    put(kit, b, kit.plate(oval(0.88, 1.12, count), 0.19, 0.005, 1), plain("#7fb0ab", 0.7, 9.0, 0.004), tint=0.55)
    put(kit, b, kit.box((1.2, 0.06, 1.44), 0.01, 1), oak, (0, 0.09, 0), tint=0.4)
    for x in (-1, 1):
        for z in (-1, 1):
            put(kit, b, nub(kit, (0.16, 0.08, 0.16), 16), gold, (x * 0.58, -0.05, z * 0.7), tint=0.7)
    # The lady: a green dress, a lace collar, silver hair in a bun, and one eye closed.
    face = b @ spot((0, -0.1, 0.12))
    put(kit, face, kit.plate([(-0.34, -0.53), (0.0, -0.66), (0.34, -0.53), (0.36, -0.42), (0.22, -0.26), (0.08, -0.21), (-0.08, -0.21), (-0.22, -0.26), (-0.36, -0.42)], 0.05, 0.02, fine), plain("#4f7d5a", 0.8), tint=0.5)
    put(kit, face, nub(kit, (0.3, 0.08, 0.14), 18), plain("#fbf4e4", 0.8), (0, -0.02, -0.24), tint=0.6)
    hair = plain("#d8d3d0", 0.8, 12.0, 0.01)
    put(kit, face, nub(kit, (0.24, 0.1, 0.22), 18), hair, (0, -0.01, 0.31), tint=0.6)
    put(kit, face, kit.ball((0.46, 0.1, 0.46), kit.pick(26, 16, 9)), hair, (0, 0.0, 0.05), tint=0.5)
    put(kit, face, kit.ball((0.36, 0.12, 0.4), kit.pick(26, 16, 9)), plain("#d9a07a", 0.7), (0, -0.02, -0.02), tint=0.6)
    dark = plain("#4a3438", 0.4)
    put(kit, face, nub(kit, (0.05, 0.04, 0.065), 12), dark, (-0.075, -0.075, 0.02), tint=0.4)
    for points in ([(0.04, -0.077, 0.015), (0.078, -0.079, 0.035), (0.115, -0.07, 0.015)], [(-0.065, -0.077, -0.09), (0, -0.082, -0.118), (0.075, -0.075, -0.08)]):
        put(kit, face, kit.tube(points, [0.011, 0.011], kit.pick(7, 5, 4), kit.pick(7, 4, 3)), dark, density=0.6)
    for x in (-0.115, 0.115):
        put(kit, face, nub(kit, (0.07, 0.03, 0.045), 10), plain("#e8867a", 0.7), (x, -0.062, -0.055), density=0.6)
    put(kit, face, nub(kit, (0.07, 0.04, 0.09), 12), plain("#e2574c", 0.3), (0, -0.065, -0.25), tint=0.6)
    shift(kit, 0, -0.06)
