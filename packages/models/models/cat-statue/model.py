"""A seated cat in dark bronze, like those left at the temple of Bastet, with a gold collar and earring."""

from egypt import glaze, gold, sandstone
from kit import metal, paint
from shop import HERE, put, spot
from snow import nub


def build(kit):
    bronze = metal("#4d5a58", 0.36, 0.55)
    put(kit, HERE, kit.box((0.64, 0.96, 0.13), 0.03, 3), sandstone(), (0, 0.02, 0.065), tint=0.5)
    body = [((0, 0.2, 0.36), (0.44, 0.52, 0.48)), ((0, 0.06, 0.55), (0.34, 0.38, 0.5)), ((0, -0.04, 0.76), (0.25, 0.27, 0.38)), ((-0.15, 0.17, 0.27), (0.2, 0.46, 0.34)), ((0.15, 0.17, 0.27), (0.2, 0.46, 0.34))]
    kit.add(kit.blob(body, 0.013, 9, kit.pick(3200, 1100, 230)), bronze, tint=0.5, grain=2)
    head = [((0, -0.1, 1.02), (0.31, 0.32, 0.27)), ((0, -0.23, 0.98), (0.17, 0.14, 0.14))]
    kit.add(kit.blob(head, 0.01, 7, kit.pick(1500, 550, 120)), bronze, tint=0.6, density=1.5)
    for side in (-1, 1):
        ear = nub(kit, (0.13, 0.055, 0.26), 18)
        for v in ear.vertices:
            v.co.x *= 1 - 0.75 * max(0, v.co.z / 0.26 + 0.15)
        kit.add(ear, bronze, at=(side * 0.105, -0.06, 1.19), turn=(-8, side * 7, side * 14), tint=0.55)
        kit.add(kit.tube([(side * 0.075, -0.1, 0.72), (side * 0.08, -0.2, 0.42), (side * 0.08, -0.23, 0.16)], [0.075, 0.052, 0.046], 14, 8), bronze, tint=0.45)
        kit.add(nub(kit, (0.11, 0.2, 0.09), 16), bronze, at=(side * 0.08, -0.28, 0.165), tint=0.5)
        kit.add(nub(kit, (0.13, 0.32, 0.09), 16), bronze, at=(side * 0.2, -0.04, 0.165), tint=0.5)
        kit.add(nub(kit, (0.068, 0.03, 0.05), 14), gold(), at=(side * 0.076, -0.247, 1.045), turn=(0, side * -14, side * 26), density=1.4)
        if kit.detail != "low":
            kit.add(nub(kit, (0.02, 0.02, 0.044), 8), paint("#2a1c1e", 0.2, edges=0), at=(side * 0.08, -0.262, 1.045), density=0.7)
    kit.add(nub(kit, (0.045, 0.03, 0.03), 10), gold(), at=(0, -0.3, 1.0), density=0.7)
    # Collar of beads, a scarab on the brow, an earring, and the tail round the side.
    put(kit, spot((0, -0.06, 0.83), (-14, 0, 0)), kit.lathe([(0.1, 0.03), (0.135, 0.03), (0.19, -0.05), (0.18, -0.075), (0.11, -0.03)], 32, sharp=60), gold(), tint=0.6)
    if kit.detail != "low":
        put(kit, spot((0, -0.06, 0.815), (-14, 0, 0)), kit.ring(0.166, 0.017, 32, 8), glaze(), tint=0.5)
        put(kit, spot((-0.16, -0.075, 1.1), (90, 0, 20)), kit.ring(0.04, 0.009, 18, 8), gold(), density=0.6)
    kit.add(nub(kit, (0.06, 0.03, 0.07), 12), glaze(), at=(0, -0.225, 1.125), turn=(-30, 0, 0), density=0.7)
    kit.add(kit.tube([(0.02, 0.46, 0.2), (0.24, 0.44, 0.165), (0.29, 0.1, 0.16), (0.25, -0.2, 0.155)], [0.05, 0.042, 0.03], 12, 20), bronze, tint=0.6)
