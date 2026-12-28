"""A classic red tractor with an open cab under a cream roof."""

import math

from mathutils import Matrix

from kit import metal, paint, plain, rubber


def place(at=(0, 0, 0), turn=0, axis="Z"):
    return Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, axis)


def wheel(kit, radius, width, lugs, positions):
    """Builds one wheel facing +x at the origin, then copies it. Every wheel shares one place in the texture."""
    parts = []
    half, rim = width / 2, radius * 0.6
    lie = (0, 90, 0)
    tread = radius * 0.94
    tyre = [(rim, -half * 0.78), (rim * 1.06, -half * 0.94), (rim * 1.2, -half), (tread * 0.9, -half * 0.97), (tread * 0.97, -half * 0.86), (tread, -half * 0.62), (tread * 1.004, 0)]
    if kit.detail == "low":
        tyre = [tyre[0], tyre[2], tyre[5], tyre[6]]
        lugs //= 2
    tyre += [(r, -z) for r, z in reversed(tyre[:-1])]
    parts.append(kit.add(kit.lathe(tyre, kit.pick(60, 60, 48), sharp=80), rubber(), turn=lie, tint=0.5, density=0.8))

    # Slanted bars that meet in the middle, as on real farm tyres.
    lug = kit.box((half * 1.16, radius * 0.085, radius * 0.1), radius * 0.014, steps=1)
    slant = Matrix.Translation((half * 0.47, 0, radius * 0.955)) @ Matrix.Rotation(math.radians(24), 4, "Z")
    first = kit.add(lug, rubber(), matrix=slant, tint=0.62, density=0.8)
    spins = [Matrix.Rotation(2 * math.pi * i / lugs, 4, "X") for i in range(lugs)]
    other = [Matrix.Rotation(2 * math.pi * (i + 0.5) / lugs, 4, "X") @ Matrix.Rotation(math.pi, 4, "Z") for i in range(lugs)]
    parts += [first, *kit.repeat(first, spins[1:] + other)]

    dish = [(0.0, half * 0.42), (rim * 0.3, half * 0.42), (rim * 0.36, half * 0.3), (rim * 0.72, half * 0.12), (rim * 0.86, half * 0.2), (rim * 0.93, half * 0.7), (rim * 0.98, half * 0.86), (rim * 1.05, half * 0.86), (rim * 1.05, half * 0.7)]
    if kit.detail == "low":
        dish = dish[::2]
    parts.append(kit.add(kit.lathe(dish, 48, sharp=60, radius=0.006), paint("sunshine"), turn=lie, tint=0.5))
    back = [(0.0, -half * 0.3), (rim * 0.85, -half * 0.3), (rim * 0.98, -half * 0.8), (rim * 1.05, -half * 0.8)]
    parts.append(kit.add(kit.lathe(back, 32), paint("sunshine"), turn=lie, tint=0.45, density=0.4))
    parts.append(kit.add(kit.rod(rim * 0.17, half * 0.3, 20), metal(), at=(half * 0.5, 0, 0), turn=lie, tint=0.5))
    if kit.detail != "low":
        bolt = kit.add(kit.rod(rim * 0.055, half * 0.16, 8), metal(), at=(half * 0.36, 0, rim * 0.5), turn=lie, tint=0.5)
        parts += [bolt, *kit.repeat(bolt, [Matrix.Rotation(2 * math.pi * i / 6, 4, "X") for i in range(1, 6)])]

    originals = [(part, part.matrix_world.copy()) for part in parts]
    for index, matrix in enumerate(positions):
        for part, own in originals:
            if index == 0:
                part.matrix_world = matrix @ own
            else:
                kit.repeat(part, [matrix @ own])


def fender(kit, x):
    """A curved guard over a rear wheel."""
    centre_y, centre_z, inner, thick, half = 0.78, 0.8, 0.86, 0.035, 0.27
    count = kit.steps(26, 7)
    vertices, faces = [], []
    for i in range(count + 1):
        angle = math.radians(-8 + 158 * i / count)
        for r in (inner, inner + thick):
            for side in (-half, half):
                vertices.append((x + side, centre_y - r * math.cos(angle), centre_z + r * math.sin(angle)))
    for i in range(count):
        a, b = i * 4, i * 4 + 4
        faces += [(a, a + 1, b + 1, b), (a + 2, b + 2, b + 3, a + 3), (a, b, b + 2, a + 2), (a + 1, a + 3, b + 3, b + 1)]
    faces += [(0, 2, 3, 1), (count * 4, count * 4 + 1, count * 4 + 3, count * 4 + 2)]
    kit.add(kit.soften(kit.mesh(vertices, faces, smooth=False), 0.014, 2, 40), paint("barn red"), tint=0.5)


def body(kit):
    red, cream, dark = paint("barn red"), paint("cream"), paint("charcoal", roughness=0.5)

    # The bonnet: an arch swept from the front to the dashboard.
    outline = []
    for i in range(kit.steps(16, 6) + 1):
        angle = math.pi * i / kit.steps(16, 6)
        outline.append((0.36 * math.copysign(abs(math.cos(angle)) ** 0.55, math.cos(angle)), 1.0 + 0.4 * math.sin(angle) ** 0.7))
    outline += [(-0.36, 0.86), (0.36, 0.86)]
    kit.add(kit.plate(outline, 1.42, 0.05, 3), red, at=(0, -0.83, 0), tint=0.5)
    kit.add(kit.plate([(x * 1.045, 1.0 + (z - 1.0) * 1.04) for x, z in outline], 0.1, 0.03, 2), cream, at=(0, -1.52, 0), tint=0.5)

    # The grille and its lamps.
    kit.add(kit.box((0.5, 0.05, 0.4), 0.02), dark, at=(0, -1.56, 1.09), tint=0.4)
    bar = kit.add(kit.box((0.026, 0.03, 0.36), 0.01, 1), metal(), at=(-0.18, -1.588, 1.09), tint=0.6)
    kit.repeat(bar, [place((0.06 * i, 0, 0)) for i in range(1, 7)])
    lamp = [(0.0, 0.012), (0.05, 0.008), (0.078, 0.0)]
    shell = [(0.078, 0.0), (0.095, 0.004), (0.1, -0.012), (0.098, -0.05), (0.07, -0.11), (0.0, -0.13)]
    glass = kit.add(kit.lathe(lamp, 24), paint("#fff3c4", roughness=0.1, edges=0), at=(0.44, -1.5, 1.12), turn=(90, 0, 0), tint=0.9, density=2)
    case = kit.add(kit.lathe(shell, 28, sharp=50), metal(roughness=0.22), at=(0.44, -1.5, 1.12), turn=(90, 0, 0), tint=0.7)
    for part in (glass, case):
        kit.repeat(part, [place((-0.88, 0, 0))])
    kit.add(kit.rod(0.022, 0.9, 12), dark, at=(0, -1.43, 1.12), turn=(0, 90, 0))

    # Louvres and a stripe on each side.
    vent = kit.add(kit.box((0.022, 0.028, 0.2), 0.009, 1), dark, at=(0.366, -1.18, 1.0), turn=(-18, 0, 0), tint=0.4)
    kit.repeat(vent, [place((0, 0.075 * i, 0)) for i in range(1, 7)])
    mirror = place((0, -1.91, 0), 0) @ Matrix.Rotation(math.pi, 4, "Z")
    kit.repeat(vent, [mirror @ place((0, 0.075 * i, 0)) for i in range(7)])
    for x in (-0.363, 0.363):
        kit.add(kit.box((0.016, 1.28, 0.05), 0.007, 1), cream, at=(x, -0.83, 1.165), tint=0.5)

    # Engine, gearbox and axles.
    kit.add(kit.box((0.46, 1.5, 0.34), 0.05), dark, at=(0, -0.75, 0.72), tint=0.5)
    kit.add(kit.box((0.56, 1.0, 0.44), 0.08), dark, at=(0, 0.55, 0.76), tint=0.5)
    kit.add(kit.box((0.86, 0.13, 0.13), 0.03), dark, at=(0, -1.12, 0.5), tint=0.5)
    kit.add(kit.box((0.2, 0.2, 0.2), 0.04), dark, at=(0, -1.12, 0.6), tint=0.5)
    kit.add(kit.rod(0.11, 1.1, 20), dark, at=(0, 0.78, 0.8), turn=(0, 90, 0), tint=0.5)
    for i, y in enumerate((-1.0, -0.8, -0.6, -0.4)):
        for x in (-0.24, 0.24):
            kit.add(kit.rod(0.055, 0.1, 12), metal(), at=(x, y, 0.78), turn=(0, 90, 0), tint=0.3 + i * 0.1)

    # The exhaust pipe.
    kit.add(kit.rod(0.034, 0.62, 16), metal("steel"), at=(0.19, -0.98, 1.62), tint=0.4)
    kit.add(kit.rod(0.062, 0.3, 20, 0.03), dark, at=(0.19, -0.98, 1.56), tint=0.5)
    kit.add(kit.tube([(0.19, -0.98, 1.9), (0.19, -0.98, 1.97), (0.19, -0.95, 2.02), (0.19, -0.89, 2.05)], [0.036, 0.037, 0.042], segments=16, along=8), metal("steel"), tint=0.5)


def cab(kit):
    red, cream, dark = paint("barn red"), paint("cream"), paint("charcoal", roughness=0.5)
    kit.add(kit.box((0.92, 1.12, 0.07), 0.02), dark, at=(0, 0.32, 0.98), tint=0.6)
    kit.add(kit.box((0.76, 0.16, 0.56), 0.05), red, at=(0, -0.1, 1.24), tint=0.5)
    kit.add(kit.box((0.5, 0.02, 0.2), 0.008, 1), cream, at=(0, -0.013, 1.38), turn=(0, 0, 0), tint=0.5)
    dial = kit.add(kit.rod(0.055, 0.025, 20), dark, at=(-0.13, 0.002, 1.38), turn=(90, 0, 0), tint=0.4)
    kit.repeat(dial, [place((0.13, 0, 0)), place((0.26, 0, 0))])

    # Steering wheel.
    tilt = (-32, 0, 0)
    kit.add(kit.rod(0.026, 0.42, 12), dark, at=(0, 0.1, 1.45), turn=tilt)
    kit.add(kit.ring(0.19, 0.02, 40, 10), rubber(), at=(0, 0.212, 1.635), turn=tilt, tint=0.4)
    kit.add(kit.rod(0.05, 0.035, 18), dark, at=(0, 0.205, 1.622), turn=tilt)
    tilted = Matrix.Translation((0, 0.21, 1.63)) @ Matrix.Rotation(math.radians(tilt[0]), 4, "X")
    for i in range(3):
        kit.add(kit.box((0.185, 0.026, 0.014), 0.006, 1), metal(), matrix=tilted @ Matrix.Rotation(2 * math.pi * i / 3 + math.pi / 2, 4, "Z") @ Matrix.Translation((0.095, 0, 0)))

    # The seat.
    leather = plain("dark oak", 0.5, 45.0, 0.0012)
    kit.add(kit.box((0.52, 0.46, 0.13), 0.055, 4), leather, at=(0, 0.66, 1.28), turn=(4, 0, 0), tint=0.6)
    kit.add(kit.box((0.52, 0.12, 0.44), 0.055, 4), leather, at=(0, 0.9, 1.5), turn=(-10, 0, 0), tint=0.6)
    kit.add(kit.rod(0.09, 0.24, 16), dark, at=(0, 0.68, 1.12))

    # Posts and roof.
    for x in (-0.44, 0.44):
        kit.add(kit.tube([(x, -0.1, 1.2), (x, -0.08, 1.8), (x, -0.02, 2.29)], [0.028, 0.028], segments=12, along=4), dark, tint=0.5)
        kit.add(kit.tube([(x, 1.06, 1.0), (x, 1.05, 1.7), (x, 1.0, 2.29)], [0.028, 0.028], segments=12, along=4), dark, tint=0.5)
    kit.add(kit.rod(0.024, 0.9, 12), dark, at=(0, 1.05, 1.55), turn=(0, 90, 0))
    roof = kit.box((1.2, 1.5, 0.11), 0.05, 4)
    kit.add(roof, cream, at=(0, 0.48, 2.325), tint=0.6)
    for x in (-0.36, -0.12, 0.12, 0.36):
        kit.add(kit.box((0.1, 1.3, 0.03), 0.014, 2), cream, at=(x, 0.48, 2.382), tint=0.55)

    # Steps, a tow bar and rear lamps.
    for x in (-0.55, 0.55):
        kit.add(kit.box((0.26, 0.3, 0.04), 0.014), metal(), at=(x, -0.2, 0.66), tint=0.5)
        kit.add(kit.box((0.04, 0.06, 0.34), 0.012, 1), dark, at=(x * 0.86, -0.2, 0.82), tint=0.5)
        kit.add(kit.rod(0.05, 0.04, 18), paint("#e2402f", roughness=0.15, edges=0), at=(x * 1.32, 1.5, 1.34), turn=(65, 0, 0), tint=0.7)
    kit.add(kit.box((0.12, 0.5, 0.07), 0.02), metal(), at=(0, 1.3, 0.62), tint=0.4)
    kit.add(kit.ring(0.06, 0.02, 20, 8), metal(), at=(0, 1.58, 0.62), tint=0.4)


def build(kit):
    body(kit)
    cab(kit)
    for x in (-0.72, 0.72):
        fender(kit, x)
    wheel(kit, 0.8, 0.46, 18, [place((0.74, 0.78, 0.8)), place((-0.74, 0.78, 0.8), 180)])
    wheel(kit, 0.48, 0.3, 14, [place((0.58, -1.12, 0.48)), place((-0.58, -1.12, 0.48), 180)])
