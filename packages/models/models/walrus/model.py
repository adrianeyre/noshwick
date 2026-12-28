"""A big brown walrus with long tusks and a thick moustache, resting on its flippers."""

import math

from kit import material, paint, plain
from mathutils import Vector
from snow import face, muzzle


@material
def hide(n, colour="#a4674c", light="#c98e6d"):
    """Thick, folded skin."""
    at = n.attribute("local", vector=True)
    folds = n.noise(n.stretch(at, (3.4, 1.0, 1.0)), 2.4, 3.0, 0.7)
    fine = n.noise(at, 26.0, 2.0)
    shade = n.mix(n.smooth(folds, 0.36, 0.66), colour, light)
    height = n.math("ADD", folds, n.math("MULTIPLY", fine, 0.12))
    return n.finish(shade, 0.62, height=height, bump=0.03, creases=0.6)


def build(kit):
    skin = hide()
    body = [((0, 0.05, 0.68), (1.5, 1.5, 1.28)), ((0, 0.6, 0.55), (1.32, 1.3, 1.04)), ((0, 1.1, 0.36), (0.86, 0.9, 0.64)), ((0, -0.4, 0.82), (1.3, 1.1, 1.26)), ((0, -0.62, 1.14), (0.96, 0.84, 0.96))]
    shape = kit.blob(body, 0.034, 22, kit.pick(5200, 1900, 420))
    for v in shape.vertices:
        v.co.z = max(0.0, v.co.z)
    kit.add(shape, skin, tint=0.5, grain=1)
    # Rolls of fat round the neck.
    for i, (y, z, r) in enumerate([(-0.5, 0.98, 0.56), (-0.32, 0.86, 0.66)][: kit.pick(2, 2, 0)]):
        ring = kit.ring(r, 0.11, 40, 12)
        kit.add(ring, skin, at=(0, y, z), turn=(58, 0, 0), scale=(1, 0.92, 1), tint=0.4 + 0.2 * i)
    head = [((0, -0.86, 1.32), (0.76, 0.72, 0.66)), ((-0.17, -1.2, 1.2), (0.42, 0.36, 0.36)), ((0.17, -1.2, 1.2), (0.42, 0.36, 0.36)), ((0, -1.12, 1.33), (0.38, 0.4, 0.3)), ((0, -1.06, 1.04), (0.36, 0.34, 0.2))]
    skull = kit.blob(head, 0.018, 6, kit.pick(3200, 1200, 280))
    kit.add(skull, skin, tint=0.65, density=1.5)
    muzzle(kit, (0, -1.31, 1.39), 0.09, plain("#5b3a34", 0.4))
    face(kit, (0.25, -1.08, 1.52), 0.95)
    ivory = plain("#fbf0d8", 0.32)
    for side in (-1, 1):
        kit.add(kit.tube([(side * 0.17, -1.2, 1.12), (side * 0.19, -1.29, 0.84), (side * 0.17, -1.27, 0.5)], [0.075, 0.062, 0.022], 16, 12), ivory, tint=0.55, density=1.4)
        # Bristles.
        if kit.detail != "low":
            for k in range(kit.pick(22, 12, 0)):
                a, r = k * 2.4, 0.045 + 0.135 * math.sqrt(k / 22)
                x, z = side * 0.18 + r * math.cos(a), 1.19 + r * 0.8 * math.sin(a)
                root = kit.drape(skull, [(x, z)], 0.0)[0]
                kit.add(kit.tube([root, root + Vector((side * 0.035 + 0.3 * (x - side * 0.18), -0.05, -0.075))], [0.011, 0.005], 6, 1), ivory, density=0.5)
        kit.add(kit.ball((0.42, 0.95, 0.17), 26), skin, at=(side * 0.72, -0.6, 0.1), turn=(0, side * 10, side * 32), tint=0.35)
        kit.add(kit.tube([(side * 0.55, -0.22, 0.6), (side * 0.68, -0.42, 0.3), (side * 0.7, -0.56, 0.12)], [0.24, 0.2, 0.15], 16, 6), skin, tint=0.45)
        kit.add(kit.ball((0.4, 0.62, 0.14), 24), skin, at=(side * 0.24, 1.4, 0.1), turn=(0, 0, side * -22), tint=0.4)
        for k in (-1, 0, 1) if kit.detail != "low" else ():
            kit.add(kit.ball((0.06, 0.09, 0.05), 10), plain("#5b3a34", 0.5), at=(side * (0.93 + 0.07 * k), -1.0 + 0.055 * (k + 1), 0.07), turn=(0, 0, side * 32), density=0.5)
