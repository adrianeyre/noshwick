"""A large polar bear walking, with a long neck and broad paws."""

from kit import plain
from snow import ear, face, muzzle, paw_leg, pelt, smile


def build(kit):
    fur = pelt("#f6ecd6", "#e9d8b8", 0.7, 0.35)
    body = [((0, 0.72, 1.25), (1.5, 1.6, 1.4)), ((0, 0.05, 1.3), (1.5, 1.6, 1.36)), ((0, -0.55, 1.36), (1.26, 1.1, 1.2)), ((0, -0.98, 1.5), (0.94, 0.9, 0.92)), ((0, 1.25, 1.2), (1.1, 0.8, 1.0))]
    # The shoulders and haunches are part of the body, so that the legs grow out of it.
    body += [((side * 0.4, y, 0.98), size) for side in (-1, 1) for y, size in [(-0.52, (0.76, 0.9, 1.1)), (1.02, (0.86, 1.05, 1.15))]]
    kit.add(kit.blob(body, 0.04, 26, kit.pick(5200, 1900, 420)), fur, tint=0.5, grain=1)
    head = [((0, -1.32, 1.72), (0.86, 0.8, 0.74)), ((0, -1.62, 1.6), (0.46, 0.5, 0.42)), ((0, -1.8, 1.585), (0.36, 0.3, 0.32)), ((-0.24, -1.24, 1.58), (0.4, 0.5, 0.46)), ((0.24, -1.24, 1.58), (0.4, 0.5, 0.46))]
    skull = kit.blob(head, 0.021, 9, kit.pick(3000, 1100, 260))
    smile(kit, skull, [(-0.15, 1.5), (-0.07, 1.47), (0, 1.5), (0.07, 1.47), (0.15, 1.5)], 0.011)
    kit.add(skull, fur, tint=0.65, density=1.5)
    muzzle(kit, (0, -1.93, 1.68), 0.115)
    face(kit, (0.205, -1.61, 1.87), 1.05)
    for side in (-1, 1):
        ear(kit, (side * 0.33, -1.16, 2.08), (0.25, 0.13, 0.24), fur, "#8d7a72", (0, side * 14, side * 16))
    # It is in the middle of a step.
    for x, points in [(-0.46, [(-0.42, -0.5, 1.0), (-0.45, -0.74, 0.55), (-0.45, -0.92, 0.14)]), (0.46, [(0.42, -0.5, 1.0), (0.45, -0.46, 0.55), (0.45, -0.38, 0.14)])]:
        paw_leg(kit, points, [0.33, 0.24, 0.22], fur, (0.48, 0.62, 0.24), 4, "#4a4048", True)
    for points in ([(-0.42, 1.0, 1.0), (-0.46, 1.18, 0.58), (-0.46, 1.02, 0.14)], [(0.42, 1.0, 1.0), (0.46, 1.46, 0.6), (0.46, 1.5, 0.14)]):
        paw_leg(kit, points, [0.4, 0.26, 0.22], fur, (0.48, 0.6, 0.24), 4, "#4a4048", True)
    kit.add(kit.ball((0.24, 0.3, 0.22), 18), fur, at=(0, 1.66, 1.28), turn=(-30, 0, 0), tint=0.7)
