"""An Arctic hare in its white winter coat, sitting up, with black tips to its ears."""

from kit import plain
from snow import face, muzzle, nub, paw_leg, pelt, smile


def build(kit):
    fur = pelt("#b9aea6", "#f8f5ef", 0.62, 0.3)
    body = [((0, 0.14, 0.33), (0.5, 0.62, 0.56)), ((0, 0.02, 0.46), (0.38, 0.42, 0.46)), ((0, -0.08, 0.6), (0.27, 0.28, 0.32))]
    body += [((side * 0.1, -0.13, 0.48), (0.18, 0.2, 0.3)) for side in (-1, 1)]
    kit.add(kit.blob(body, 0.015, 16, kit.pick(3000, 1000, 130)), fur, tint=0.5, grain=2)
    head = [((0, -0.15, 0.79), (0.3, 0.33, 0.28)), ((0, -0.27, 0.745), (0.2, 0.18, 0.17)), ((-0.06, -0.29, 0.73), 0.13), ((0.06, -0.29, 0.73), 0.13)]
    skull = kit.blob(head, 0.011, 7, kit.pick(1900, 700, 90))
    smile(kit, skull, [(-0.05, 0.7), (-0.02, 0.692), (0, 0.704), (0.02, 0.692), (0.05, 0.7)], 0.005)
    kit.add(skull, fur, tint=0.6, density=1.6)
    muzzle(kit, (0, -0.366, 0.772), 0.045, plain("blossom", 0.5))
    face(kit, (0.108, -0.262, 0.835), 0.72)
    for side in (-1, 1):
        # Long ears, a little apart, pink inside and black at the tips.
        ear = nub(kit, (0.125, 0.07, 0.44), 20)
        kit.add(ear, fur, at=(side * 0.085, -0.09, 1.1), turn=(-6, side * 9, side * 8), tint=0.6, density=1.3)
        kit.add(nub(kit, (0.09, 0.066, 0.13), 14), plain("#4a4450", 0.8), at=(side * 0.118, -0.108, 1.265), turn=(-6, side * 9, side * 8), tint=0.5)
        if kit.detail != "low":
            kit.add(nub(kit, (0.066, 0.025, 0.29), 14), plain("blossom", 0.7), at=(side * 0.084, -0.122, 1.08), turn=(-6, side * 9, side * 8), tint=0.5)
            for k in (-1, 0, 1):
                kit.add(kit.tube([(side * 0.06, -0.345, 0.745), (side * 0.2, -0.36, 0.75 + 0.03 * k)], [0.0035, 0.001], 5, 1), plain("#a39ba0", 0.7), density=0.4)
        kit.add(nub(kit, (0.2, 0.46, 0.4), 22), fur, at=(side * 0.21, 0.16, 0.27), turn=(-14, 0, side * 6), tint=0.42)
        kit.add(nub(kit, (0.14, 0.5, 0.11), 18), fur, at=(side * 0.2, -0.2, 0.055), turn=(0, 0, side * 5), tint=0.6)
        paw_leg(kit, [(side * 0.105, -0.13, 0.5), (side * 0.095, -0.24, 0.28), (side * 0.085, -0.27, 0.06)], [0.07, 0.052, 0.046], fur, (0.105, 0.15, 0.08), 3)
    kit.add(kit.blob([((0, 0.47, 0.24), 0.2), ((0, 0.42, 0.22), 0.16)], 0.012, 4, kit.pick(500, 200, 40)), fur, tint=0.8)
