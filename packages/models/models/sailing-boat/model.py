"""A little sailing boat with a cream mainsail and a striped jib."""

import math

from harbour import Hull, decking, pane, planks, rope
from kit import material, metal, paint, plain, wood
from mathutils import Matrix


@material
def sailcloth(n, colour, band=None):
    """Cloth in wide panels, with a coloured band if there is one. Its mask runs up the sail."""
    at = n.attribute("local", vector=True)
    up = n.attribute("mask")
    seam = n.smooth(n.math("PINGPONG", n.math("MULTIPLY", up, 9.0), 0.5), 0.02, 0.05, 1.0, 0.0)
    shade = n.mix(n.smooth(n.noise(at, 1.6, 2.0), 0.35, 0.7, 0.0, 0.2), colour, n.darker(colour, 0.85))
    if band:
        shade = n.mix(n.math("MULTIPLY", n.smooth(up, 0.325, 0.33), n.smooth(up, 0.56, 0.555)), shade, band)
    shade = n.mix(n.math("MULTIPLY", seam, 0.3), shade, n.darker(colour, 0.5))
    return n.finish(shade, 0.8, height=n.math("SUBTRACT", n.math("MULTIPLY", n.noise(at, 50.0, 2.0), 0.15), seam), bump=0.003, creases=0.3)


def sail(kit, corners, belly, look):
    """A triangle between a foot's two ends and a head, blown out to one side."""
    a, b, head = corners
    rows, across = kit.pick(16, 9, 4), kit.pick(12, 7, 4)
    vertices, faces, mask = [], [], []
    for side in (-1, 1):
        for i in range(rows + 1):
            up = i / rows * 0.985
            for j in range(across + 1):
                t = j / across
                y = (a[0] + (b[0] - a[0]) * t) * (1 - up) + head[0] * up
                z = (a[1] + (b[1] - a[1]) * t) * (1 - up) + head[1] * up
                # The free edge curves a little.
                y += 0.16 * math.sin(math.pi * up) * t
                x = belly * math.sin(math.pi * (0.12 + 0.76 * t)) * (0.25 + 0.75 * math.sin(math.pi * min(1, up * 0.85 + 0.12)))
                vertices.append((x + side * 0.014, y, z))
                mask.append(up)
    half, row = len(vertices) // 2, across + 1
    for i in range(rows):
        for j in range(across):
            p = i * row + j
            faces += [(p, p + 1, p + row + 1, p + row), (half + p, half + p + row, half + p + row + 1, half + p + 1)]
    rim = [j for j in range(row)] + [i * row + across for i in range(1, rows + 1)] + [rows * row + j for j in range(across - 1, -1, -1)] + [i * row for i in range(rows - 1, 0, -1)]
    faces += [(p, half + p, half + q, q) for p, q in zip(rim, rim[1:] + rim[:1])]
    data = kit.mesh(vertices, faces)
    data.set_sharp_from_angle(angle=math.radians(60))
    kit.add(data, look, tint=0.6, grain=2, mask=mask)


def build(kit):
    hull = Hull(kit, 4.1, 1.74, 1.02, nose=0.62, blunt=0.66, taper=0.3, belly=0.45, rake=0.16, lift=0.22, stern=0.02, back=0.07)
    strakes = hull.strakes(7)
    hull.skin([(0.28, planks("barn red", True)), (0.86, planks("#2b8a93", True)), (1.0, planks("cream", True))], 14, strakes)
    teak = decking("#d9a868", 0.12, 0)
    hull.well(0.72, planks("cream", True), teak, 0.07, mask=strakes)
    hull.cap(wood("oak"), 0.09, 0.045, 1.0, 0.025)
    chrome = metal("steel", 0.3, 0.7)
    # A low cabin with portholes, and a cockpit behind it.
    kit.add(kit.box((0.92, 1.3, 0.46), 0.09, 4), paint("#fdf6e8", 0.35), at=(0, -0.32, 0.9), tint=0.6)
    kit.add(kit.box((1.0, 1.4, 0.06), 0.026, 3), wood("oak"), at=(0, -0.32, 1.14), tint=0.5)
    kit.add(kit.box((0.48, 0.5, 0.05), 0.02, 2), paint("#2b8a93", 0.4), at=(0, 0.06, 1.18), tint=0.6)
    for side in (-1, 1):
        for y in (-0.62, -0.02):
            pane(kit, Matrix.Translation((side * 0.462, y, 0.98)) @ Matrix.Rotation(math.radians(90 * side), 4, "Z"), 0.34, 0.14, "#b88a4a", 0.03, 0.07, rim=0.03)
        kit.add(kit.box((0.3, 1.1, 0.24), 0.03, 2), wood("oak"), at=(side * 0.56, 1.1, 0.83), tint=0.5)
    # The tiller and rudder.
    kit.add(kit.tube([(0, 1.96, 1.1), (0, 1.6, 1.17), (0, 1.2, 1.15)], [0.032, 0.026], 12, 8), wood("dark oak"), tint=0.6)
    kit.add(kit.box((0.06, 0.2, 0.98), 0.024, 2), wood("dark oak"), at=(0, 2.03, 0.62), tint=0.5)
    # The mast and boom.
    mast = -0.5
    kit.add(kit.tube([(0, mast, 0.7), (0, mast, 5.12)], [0.062, 0.038], 16, 2), wood("#c98f52"), tint=0.6)
    kit.add(kit.ball((0.12, 0.12, 0.09), 16), paint("barn red", 0.4), at=(0, mast, 5.14), tint=0.6)
    kit.add(kit.tube([(0, mast, 1.62), (0, 1.62, 1.6)], [0.042, 0.036], 14, 2), wood("#c98f52"), tint=0.5)
    cream = sailcloth("#fdf3dc")
    sail(kit, ((mast + 0.07, 1.7), (1.56, 1.68), (mast + 0.07, 5.0)), 0.24, cream)
    sail(kit, ((-1.88, 1.38), (mast - 0.1, 1.62), (mast - 0.06, 4.66)), 0.2, sailcloth("#fdf3dc", "barn red"))
    # Wires hold up the mast.
    wire = metal("steel", 0.4, 0.6)
    bow = hull.point(1, 0.0, 1.0)
    for a, b in (((0, bow.y + 0.08, bow.z + 0.03), (0, mast, 4.72)), ((-0.8, mast + 0.12, 1.06), (0, mast, 4.4)), ((0.8, mast + 0.12, 1.06), (0, mast, 4.4))):
        kit.add(kit.tube([a, b], [0.011, 0.011], 6, 1), wire, density=0.5)
    # A pennant.
    kit.add(kit.plate([(0.0, 0.09), (0.42, 0.0), (0.0, -0.09)], 0.02, 0.005, 1), plain("sunshine", 0.7), at=(0, mast + 0.03, 5.0), turn=(0, 0, 78), tint=0.6)
    rope(kit, [(0.0, 1.45, 1.57), (0.08, 1.5, 1.3), (0.05, 1.42, 0.98)], 0.02, along=10, around=8)
    kit.add(kit.box((0.2, 0.05, 0.035), 0.012, 2), chrome, at=(0, -1.5, 0.8), tint=0.6)
