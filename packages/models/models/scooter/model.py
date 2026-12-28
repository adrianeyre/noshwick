"""A duck-egg motor scooter with a round lamp, a tan seat and a parcel box behind."""

import math

from mathutils import Matrix

from city import lamp, shell, wheels
from kit import metal, paint, plain, rubber


def build(kit):
    blue, cream, chrome = paint("duck egg", 0.26, edges=0.45), paint("cream", 0.3), metal("steel", 0.2)
    dark = plain("charcoal", 0.6)
    wheels(kit, 0.25, 0.17, [(0.0001, -0.66), (0.0002, 0.6)], hub="cream", cap="steel")
    for x, y in ((-0.066, -0.66), (-0.066, 0.6)):
        kit.add(kit.lathe([(0.0, 0.02), (0.05, 0.02), (0.15, 0.0), (0.16, 0.012), (0.16, -0.01)], 28), cream, at=(x, y, 0.25), turn=(0, -90, 0), tint=0.6)

    # The body over the back wheel, and the bulges on each side of it.
    shell(kit, [(0.02, 0.5, 0.1, 0.12, 0.8), (0.1, 0.53, 0.18, 0.19, 0.8), (0.35, 0.56, 0.225, 0.21, 0.8), (0.65, 0.55, 0.2, 0.18, 0.8), (0.86, 0.5, 0.1, 0.09, 0.9), (0.91, 0.48, 0.02, 0.02, 1)], blue)
    for side in (-1, 1):
        kit.add(kit.ball((0.2, 0.62, 0.36), 36), blue, at=(side * 0.2, 0.44, 0.46), tint=0.6)
        kit.add(kit.box((0.02, 0.3, 0.026), 0.009, 2), chrome, at=(side * 0.3, 0.43, 0.5), tint=0.6)
        for i in range(3):
            kit.add(kit.box((0.014, 0.1, 0.016), 0.006, 1), dark, at=(side * 0.293, 0.5, 0.44 - 0.04 * i), density=0.5)

    # The floor, and the shield in front of the rider's legs.
    kit.add(kit.box((0.44, 0.56, 0.07), 0.03, 3), blue, at=(0, -0.13, 0.27), tint=0.5)
    kit.add(kit.box((0.36, 0.46, 0.02), 0.008, 1), rubber(), at=(0, -0.13, 0.312), tint=0.5)
    outline = []
    steps = kit.steps(20, 8)
    for i in range(steps + 1):
        angle = math.pi * i / steps
        outline.append((0.3 * math.copysign(abs(math.cos(angle)) ** 0.7, math.cos(angle)), 0.84 + 0.13 * math.sin(angle)))
    outline += [(-0.27, 0.55), (-0.2, 0.3), (0.2, 0.3), (0.27, 0.55)]
    tilt = Matrix.Translation((0, -0.4, 0.27)) @ Matrix.Rotation(math.radians(6), 4, "X") @ Matrix.Translation((0, 0, -0.27))
    kit.add(kit.plate(outline, 0.06, 0.028, 3), blue, matrix=tilt, tint=0.5)
    kit.add(kit.plate([(x * 0.86, 0.32 + (z - 0.3) * 0.93) for x, z in outline], 0.02, 0.008, 1), cream, matrix=tilt @ Matrix.Translation((0, 0.034, 0)), tint=0.6)
    kit.add(kit.box((0.13, 0.05, 0.42), 0.022, 3), cream, matrix=tilt @ Matrix.Translation((0, -0.045, 0.72)), tint=0.6)

    # The mudguard and the fork.
    count = kit.steps(20, 7)
    vertices, faces = [], []
    across = kit.pick(7, 5, 3)
    for i in range(count + 1):
        angle = math.radians(12 + 165 * i / count)
        for k in range(across):
            bend = math.pi * k / (across - 1)
            r = 0.27 + 0.05 * math.sin(bend)
            vertices.append((0.115 * math.cos(bend), -0.66 - r * math.cos(angle), 0.25 + r * math.sin(angle)))
    for i in range(count):
        for k in range(across - 1):
            a = i * across + k
            faces.append((a, a + 1, a + across + 1, a + across))
    guard = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.018, "offset": -1.0}))
    guard.set_sharp_from_angle(angle=math.radians(60))
    kit.add(guard, blue, tint=0.55)
    for x in (-0.105, 0.105):
        kit.add(kit.tube([(x, -0.66, 0.25), (x, -0.6, 0.4), (x * 0.7, -0.45, 0.66)], [0.024, 0.026, 0.03], segments=12, along=6), chrome)

    # Handlebars, with the lamp in the middle.
    kit.add(kit.tube([(0, -0.46, 0.78), (0, -0.52, 1.12)], [0.062, 0.05], segments=18, along=3), blue, tint=0.55)
    kit.add(kit.blob([((0, 0, 0), (0.24, 0.26, 0.2)), ((-0.1, 0.02, 0.01), (0.2, 0.14, 0.12)), ((0.1, 0.02, 0.01), (0.2, 0.14, 0.12))], 0.014, 5, kit.pick(1800, 600, 200)), blue, at=(0, -0.53, 1.13), tint=0.5)
    lamp(kit, (0, -0.655, 1.13), 0.085)
    kit.add(kit.rod(0.06, 0.012, 24, 0.004), dark, at=(0, -0.5, 1.232), turn=(-14, 0, 0))
    kit.add(kit.rod(0.05, 0.014, 24, 0.004), cream, at=(0, -0.501, 1.234), turn=(-14, 0, 0), tint=0.7)
    for side in (-1, 1):
        kit.add(kit.tube([(side * 0.1, -0.51, 1.14), (side * 0.25, -0.49, 1.15), (side * 0.43, -0.43, 1.13)], [0.022, 0.021], segments=12, along=8), chrome)
        kit.add(kit.tube([(side * 0.3, -0.477, 1.15), (side * 0.44, -0.426, 1.128)], [0.035, 0.035], segments=14, along=3), rubber(), tint=0.4)
        kit.add(kit.tube([(side * 0.26, -0.53, 1.13), (side * 0.36, -0.53, 1.125), (side * 0.44, -0.49, 1.11)], [0.01, 0.012], segments=8, along=6), chrome)
        kit.add(kit.tube([(side * 0.22, -0.49, 1.16), (side * 0.29, -0.49, 1.26), (side * 0.33, -0.48, 1.31)], [0.009, 0.009], segments=8, along=6), chrome)
        kit.add(kit.lathe([(0.0, 0.02), (0.05, 0.016), (0.062, 0.0), (0.045, -0.02), (0.0, -0.03)], 24), chrome, at=(side * 0.335, -0.475, 1.32), turn=(-90, 0, 0), tint=0.6)

    # The seat.
    tan = plain("#a86a3c", 0.5, 45.0, 0.0012)
    kit.add(kit.blob([((0, 0.12, 0), (0.3, 0.34, 0.13)), ((0, 0.34, 0.012), (0.34, 0.4, 0.14)), ((0, 0.5, 0.02), (0.28, 0.26, 0.13))], 0.014, 8, kit.pick(1500, 500, 160)), tan, at=(0, 0, 0.775), tint=0.6)
    kit.add(kit.box((0.24, 0.5, 0.05), 0.02, 2), dark, at=(0, 0.3, 0.725), density=0.5)

    # The box on its rack.
    for x in (-0.12, 0.12):
        kit.add(kit.tube([(x, 0.5, 0.7), (x, 0.7, 0.735), (x, 0.92, 0.735)], [0.014, 0.014], segments=8, along=6), chrome)
    kit.add(kit.box((0.46, 0.4, 0.36), 0.05, 4), paint("barn red", 0.35), at=(0, 0.74, 0.92), tint=0.5)
    kit.add(kit.box((0.49, 0.43, 0.08), 0.035, 3), cream, at=(0, 0.74, 1.11), tint=0.6)
    kit.add(kit.box((0.08, 0.02, 0.07), 0.008, 1), chrome, at=(0, 0.955, 1.06), tint=0.6)
    kit.add(kit.box((0.12, 0.05, 0.05), 0.018, 2), paint("#e2402f", 0.15, edges=0), at=(0, 0.905, 0.55), tint=0.7)
    kit.add(kit.box((0.18, 0.014, 0.12), 0.005, 1), cream, at=(0, 0.9, 0.42), turn=(12, 0, 0), tint=0.8)
    kit.add(kit.tube([(0.16, 0.2, 0.2), (0.19, 0.5, 0.17), (0.19, 0.84, 0.2)], [0.026, 0.045, 0.04], segments=14, along=10), chrome, tint=0.5)
