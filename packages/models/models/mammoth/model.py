"""A woolly mammoth with a high crown, a sloping back, long hair and great curled tusks."""

import math

from garden import small_eyes
from harbour import shift
from kit import plain
from snow import along, nub
from stoneage import bone, shaggy


def build(kit):
    wool, dark, crown = shaggy("#8a5439", "#b27a50", 3.0), shaggy("#64402f", "#84563d", 3.0), shaggy("#744631", "#9c6846", 3.0)
    body = along([((0, 1.5, 2.1), (2.1, 1.7, 2.2)), ((0, 0.75, 2.5), (2.6, 2.1, 2.7)), ((0, -0.2, 2.75), (2.6, 2.0, 2.9)), ((0, -0.85, 2.85), (2.0, 1.4, 2.1))], 3)
    skirt = [((side * 0.98, y, 1.3), (0.56, 0.9, 1.3)) for side in (-1, 1) for y in (-0.5, 0.05, 0.6, 1.15, 1.6)] + [((side * 0.86, -0.95, 1.42), (0.5, 0.8, 1.2)) for side in (-1, 1)]
    kit.add(kit.blob(body + skirt, 0.07, 14, kit.pick(8000, 3000, 700)), wool, tint=0.5, grain=2)
    head = [((0, -1.5, 3.1), (1.5, 1.4, 1.6)), ((0, -1.42, 3.72), (1.16, 1.1, 0.9)), ((0, -1.95, 2.72), (1.0, 0.8, 1.0)), ((-0.42, -1.85, 2.5), (0.52, 0.6, 0.6)), ((0.42, -1.85, 2.5), (0.52, 0.6, 0.6))]
    kit.add(kit.blob(head, 0.045, 12, kit.pick(3600, 1300, 320)), wool, tint=0.6, density=1.2)
    kit.add(kit.blob([((0, -1.4, 4.0), (0.84, 0.84, 0.56)), ((0, -1.72, 3.84), (0.6, 0.4, 0.5)), ((0, -1.1, 3.94), (0.6, 0.6, 0.5))], 0.035, 8, kit.pick(1200, 440, 120)), crown, tint=0.5)
    trunk = [(0, -2.1, 2.7), (0, -2.42, 2.2), (0, -2.46, 1.5), (0.04, -2.38, 0.9), (0.1, -2.6, 0.56), (0.12, -2.86, 0.72)]
    kit.add(kit.tube(trunk, [0.46, 0.34, 0.27, 0.22, 0.18, 0.15], kit.pick(26, 18, 10), kit.pick(34, 20, 10)), wool, tint=0.55, density=1.2)
    small_eyes(kit, [((side * 0.56, -2.02, 3.16), (side * 0.8, -1, 0.05)) for side in (-1, 1)], 1.8)
    for side in (-1, 1):
        tusk = [(side * 0.42, -2.0, 2.42), (side * 0.72, -2.5, 1.86), (side * 1.08, -3.0, 1.52), (side * 1.12, -3.36, 1.78), (side * 0.72, -3.42, 2.28)]
        kit.add(kit.tube(tusk, [0.17, 0.16, 0.14, 0.1, 0.02], kit.pick(24, 16, 9), kit.pick(34, 20, 9)), bone(), tint=0.6)
        ear = kit.ball((0.2, 0.62, 0.78), 26)
        for v in ear.vertices:
            v.co.z -= 0.24 * abs(v.co.y)
        kit.add(ear, crown, at=(side * 0.86, -1.24, 3.06), turn=(0, side * -10, side * 24), tint=0.5)
        for y in (-0.7, 1.4):
            kit.add(kit.tube([(side * 0.3, y, 2.3), (side * 0.48, y, 1.6), (side * 0.72, y, 0.7), (side * 0.72, y, 0.0)], [0.26, 0.36, 0.4, 0.44], kit.pick(28, 18, 10), 7), dark, tint=0.5)
            for k in range(-1, 2) if kit.detail != "low" else ():
                kit.add(nub(kit, (0.24, 0.14, 0.2), 14), plain("#d6c4a4", 0.5), at=(side * 0.72 + k * 0.22, y - 0.4 + 0.07 * abs(k), 0.11), tint=0.6)
    if kit.detail != "low":
        kit.add(kit.tube([(-0.3, -2.3, 2.36), (0, -2.4, 2.28), (0.3, -2.3, 2.36)], [0.02, 0.02], 6, 8), dark, density=0.6)
    kit.add(kit.tube([(0, 2.3, 2.3), (0, 2.52, 1.8), (0, 2.5, 1.3)], [0.12, 0.08, 0.06], 12, 8), wool, tint=0.5)
    kit.add(nub(kit, (0.26, 0.24, 0.5), 14), dark, at=(0, 2.5, 1.1), tint=0.4)
    shift(kit, y=0.43)
