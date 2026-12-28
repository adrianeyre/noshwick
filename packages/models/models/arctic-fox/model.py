"""An Arctic fox in its thick white winter coat, with a short muzzle, small round ears and a great brush of a tail."""

from kit import plain
from snow import ear, face, muzzle, paw_leg, pelt, smile


def build(kit):
    fur = pelt("#dcdade", "#fbf8f2", 0.62, 0.2)
    body = [((0, 0.02, 0.62), (0.54, 0.72, 0.52)), ((0, 0.36, 0.63), (0.52, 0.56, 0.52)), ((0, -0.28, 0.66), (0.52, 0.52, 0.56)), ((0, -0.42, 0.78), (0.44, 0.4, 0.5))]
    # The shoulders and haunches are part of the body, so that the legs grow out of it.
    body += [((side * 0.155, y, 0.5), size) for side in (-1, 1) for y, size in [(-0.32, (0.26, 0.32, 0.42)), (0.42, (0.29, 0.4, 0.46))]]
    kit.add(kit.blob(body, 0.018, 18, kit.pick(3200, 1100, 260)), fur, tint=0.5, grain=1)
    head = [((0, -0.6, 0.98), (0.46, 0.44, 0.4)), ((0, -0.8, 0.915), (0.27, 0.28, 0.22)), ((0, -0.89, 0.905), (0.18, 0.18, 0.15)), ((-0.17, -0.58, 0.9), (0.22, 0.26, 0.26)), ((0.17, -0.58, 0.9), (0.22, 0.26, 0.26))]
    skull = kit.blob(head, 0.013, 6, kit.pick(2400, 850, 220))
    smile(kit, skull, [(-0.07, 0.87), (-0.03, 0.852), (0, 0.862), (0.03, 0.852), (0.07, 0.87)], 0.006)
    kit.add(skull, pelt("#dcdade", "#fbf8f2", 0.95, 0.14), tint=0.62, density=1.5)
    muzzle(kit, (0, -0.98, 0.94), 0.062)
    face(kit, (0.125, -0.765, 1.03), 0.78)
    for side in (-1, 1):
        ear(kit, (side * 0.16, -0.55, 1.165), (0.2, 0.1, 0.27), fur, "#cfc3c6", (-8, side * 16, side * 10), True)
        paw_leg(kit, [(side * 0.16, -0.32, 0.5), (side * 0.165, -0.34, 0.26), (side * 0.165, -0.34, 0.06)], [0.105, 0.085, 0.078], fur, (0.17, 0.23, 0.1), 4)
        paw_leg(kit, [(side * 0.17, 0.42, 0.52), (side * 0.18, 0.5, 0.28), (side * 0.18, 0.45, 0.06)], [0.13, 0.084, 0.078], fur, (0.17, 0.23, 0.1), 4)
    # The tail sweeps round to one side.
    path = [(0, 0.56, 0.68), (0.03, 0.76, 0.7), (0.05, 0.95, 0.56), (0.03, 1.04, 0.36)]
    points = kit.curve(path, 9)
    sizes = [0.18, 0.26, 0.32, 0.36, 0.38, 0.37, 0.33, 0.26, 0.16]
    tail = kit.blob([(p, s) for p, s in zip(points, sizes)], 0.017, 14, kit.pick(1500, 520, 130))
    kit.add(tail, pelt("#dfdde1", "#fbf8f2", 0.5, 0.2), tint=0.7, grain=2)
