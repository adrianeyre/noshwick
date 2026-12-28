"""A plump pink pig with a curly tail."""

import math

from mathutils import Vector

from creatures import coat, eyes, leg
from kit import plain


def build(kit):
    skin = coat("#f2a59c")
    dark = plain("#d97f7c", 0.6)
    body = [((0, 0.2, 0.6), (0.86, 1.25, 0.8)), ((0, 0.55, 0.62), (0.82, 0.7, 0.78)), ((0, -0.22, 0.62), (0.78, 0.66, 0.74)), ((0, 0.2, 0.5), (0.74, 1.0, 0.66))]
    kit.add(kit.blob(body, 0.02, smooth=10, triangles=kit.pick(5200, 1700, 480)), skin, tint=0.5, grain=1)

    head = kit.blob([((0, -0.55, 0.78), (0.56, 0.5, 0.54)), ((0, -0.68, 0.7), (0.42, 0.34, 0.36)), ((0, -0.78, 0.68), (0.28, 0.24, 0.25)), ((-0.15, -0.6, 0.64), 0.26), ((0.15, -0.6, 0.64), 0.26)], 0.014, smooth=10, triangles=kit.pick(3600, 1200, 340))
    smile = kit.drape(head, [(-0.115, 0.585), (-0.07, 0.556), (0, 0.546), (0.07, 0.556), (0.115, 0.585)], 0.001)
    kit.add(head, skin, tint=0.55, density=1.6)
    kit.add(kit.lathe([(0.0, 0.028), (0.085, 0.028), (0.112, 0.018), (0.122, -0.005), (0.118, -0.06)], 32, sharp=180), coat("#ee8f8c"), at=(0, -0.885, 0.69), turn=(90, 0, 0), scale=(1.12, 0.9, 1), density=1.6, tint=0.5)
    for x in (-0.048, 0.048):
        kit.add(kit.ball((0.042, 0.016, 0.062), 14), plain("#a9504f", 0.7), at=(x, -0.912, 0.692), density=1.5, tint=0.4)
    kit.add(kit.tube(smile, [0.005, 0.008, 0.005], segments=8, along=16), plain("#a9504f", 0.6), tint=0.5)

    for side in (-1, 1):
        # Ears that flop forwards.
        ear = kit.ball((0.24, 0.055, 0.3), 22)
        for v in ear.vertices:
            up = max(0, v.co.z / 0.3 + 0.5)
            v.co.x *= 1.15 - 0.85 * up**1.6
            v.co.y -= 0.17 * max(0, up - 0.35) ** 1.5
        inner = kit.ball((0.15, 0.03, 0.2), 16)
        for v in inner.vertices:
            up = max(0, v.co.z / 0.3 + 0.5)
            v.co.x *= 1.15 - 0.85 * up**1.6
            v.co.y -= 0.17 * max(0, up - 0.35) ** 1.5
        kit.add(ear, skin, at=(side * 0.2, -0.5, 1.03), turn=(14, side * 20, side * 14), density=1.4, tint=0.55)
        kit.add(inner, dark, at=(side * 0.2, -0.519, 1.025), turn=(14, side * 20, side * 14), tint=0.5)
    eyes(kit, [((side * 0.15, -0.74, 0.845), (side * 0.42, -1, 0.18)) for side in (-1, 1)], 1.05)

    for x in (-0.25, 0.25):
        for y in (-0.24, 0.6):
            leg(kit, [(x * 0.95, y, 0.46), (x, y, 0.25), (x, y - 0.01, 0.07)], [0.14, 0.115, 0.085], skin, plain("#7a4a4b", 0.5), 0.095, split=True)

    curl = [Vector((0, 0.8, 0.74)), Vector((0, 0.85, 0.78))]
    for i in range(13):
        a = i / 12 * 3.1 * math.pi
        curl.append(Vector((0.05 * math.sin(a), 0.865 + 0.004 * i, 0.835 - 0.05 * math.cos(a))))
    kit.add(kit.tube(curl, [0.03, 0.024, 0.022, 0.013], segments=10, along=52), skin, tint=0.5)
