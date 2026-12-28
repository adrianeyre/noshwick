"""A green delivery van with a cream box, a picture of a parcel on its sides and doors at the back."""

import math

from mathutils import Matrix

from city import arch, body, glass, lamp, wells, wheels
from kit import metal, paint, plain


def parcel_sign(kit, x, side):
    """A parcel with a ribbon, drawn in flat plates on a side wall."""
    out = lambda depth: x + side * depth
    kit.add(kit.rod(0.62, 0.03, 48, 0.008), paint("sunshine", 0.35), at=(x, 0.62, 1.48), turn=(0, 90, 0), tint=0.6)
    kit.add(kit.box((0.03, 0.74, 0.56), 0.012, 2), paint("oak", 0.5), at=(out(0.012), 0.62, 1.42), tint=0.6)
    kit.add(kit.box((0.03, 0.12, 0.56), 0.008, 1), paint("barn red", 0.35), at=(out(0.02), 0.62, 1.42), tint=0.6)
    kit.add(kit.box((0.03, 0.74, 0.1), 0.008, 1), paint("barn red", 0.35), at=(out(0.02), 0.62, 1.47), tint=0.6)
    for way in (-1, 1):
        kit.add(kit.ring(0.1, 0.034, 24, 10), paint("barn red", 0.35), at=(out(0.016), 0.62 + way * 0.12, 1.78), turn=(0, 90, 0), tint=0.7)


def build(kit):
    green, cream, dark, chrome = paint("deep leaf", 0.26, edges=0.4), paint("cream", 0.36, edges=0.4), plain("charcoal", 0.55), metal("steel", 0.22)
    spots = [(0.86, -1.24), (-0.86, -1.24), (0.86, 1.16), (-0.86, 1.16)]
    # The cab, with a short sloping bonnet, and the box behind it.
    side = [(-1.94, 0.36), (-1.97, 0.9), (-1.86, 1.12), (-1.42, 1.26), (-1.02, 1.98), (-0.7, 2.06), (-0.5, 2.06), (-0.5, 0.36)]
    body(kit, side, 0.95, green, radius=0.09, taper=0.88, waist=1.24, cutters=wells(kit, 0.43, spots[:2]))
    body(kit, [(-0.62, 0.42), (-0.62, 2.38), (1.96, 2.38), (1.96, 0.42)], 0.99, cream, tint=0.6, radius=0.09, cutters=wells(kit, 0.43, spots[2:]))
    kit.add(kit.box((1.5, 3.6, 0.22), 0.05, 2), dark, at=(0, 0, 0.4), density=0.3)
    wheels(kit, 0.37, 0.27, spots, hub="cream", cap="sunshine")
    for x, y in spots:
        arch(kit, math.copysign(0.97, x), y, 0.42, 0.05, 0.08)

    # Windscreen and side windows.
    lean = math.degrees(math.atan2(0.4, 0.72))
    kit.add(kit.box((1.5, 0.04, 0.66), 0.018, 3), glass(), at=(0, -1.232, 1.625), turn=(-lean, 0, 0), tint=0.6)
    for x, z in ((-0.4, 1.38), (0.25, 1.38)):
        kit.add(kit.tube([(x, -1.42, z - 0.06), (x + 0.3, -1.28, z + 0.21)], [0.014, 0.01], segments=6, along=2), dark, density=0.6)
    for way in (-1, 1):
        pane = [(-1.3, 1.3), (-0.72, 1.3), (-0.72, 1.86), (-0.98, 1.86)]
        kit.add(kit.plate(pane, 0.03, 0.01, 2), glass(), matrix=Matrix.Translation((way * 0.906, 0, 1.58)) @ Matrix.Rotation(-way * math.atan2(0.114, 0.82), 4, "Y") @ Matrix.Translation((0, 0, -1.58)) @ Matrix.Rotation(math.pi / 2, 4, "Z"), tint=0.6)
        for y in (-1.36, -0.66):
            kit.add(kit.box((0.012, 0.018, 0.68), 0.004, 1), dark, at=(way * 0.952, y, 0.88), density=0.5)
        kit.add(kit.box((0.04, 0.16, 0.035), 0.012, 2), chrome, at=(way * 0.965, -0.82, 1.1), tint=0.7)
        kit.add(kit.tube([(way * 0.9, -1.34, 1.34), (way * 1.01, -1.4, 1.36)], [0.022, 0.02], segments=8, along=2), dark)
        kit.add(kit.box((0.08, 0.1, 0.26), 0.03, 3), dark, at=(way * 1.03, -1.4, 1.42), tint=0.6)
        kit.add(kit.box((0.03, 2.4, 0.12), 0.01, 2), green, at=(way * 0.99, 0.66, 2.16), tint=0.6)
        parcel_sign(kit, way * 0.992, way)
        lamp(kit, (way * 0.68, -1.965, 0.86), 0.14, turn=(88, 0, 0))
        kit.add(kit.box((0.16, 0.04, 0.06), 0.016, 2), paint("pumpkin", 0.15, edges=0), at=(way * 0.68, -1.965, 0.65), tint=0.7)
        kit.add(kit.box((0.12, 0.05, 0.34), 0.02, 2), paint("#e2402f", 0.14, edges=0), at=(way * 0.86, 1.965, 0.86), tint=0.7)
        # The doors at the back.
        kit.add(kit.box((0.8, 0.04, 1.5), 0.03, 3), cream, at=(way * 0.42, 1.965, 1.44), tint=0.7)
        kit.add(kit.box((0.46, 0.03, 0.42), 0.03, 3), glass(), at=(way * 0.42, 1.98, 1.82), tint=0.6)
        kit.add(kit.box((0.035, 0.05, 0.3), 0.012, 2), chrome, at=(way * 0.1, 1.99, 1.3), tint=0.6)
        for z in (1.12, 1.95):
            kit.add(kit.rod(0.028, 0.14, 10, 0.006), chrome, at=(way * 0.83, 1.985, z), density=0.7)
    # Grille, bumpers and plates.
    kit.add(kit.box((0.86, 0.05, 0.3), 0.05, 3), dark, at=(0, -1.95, 0.86), tint=0.4)
    for i in range(4):
        kit.add(kit.box((0.78, 0.03, 0.022), 0.008, 1), chrome, at=(0, -1.975, 0.77 + i * 0.06), tint=0.6)
    for y in (-1.95, 1.95):
        kit.add(kit.box((1.9, 0.14, 0.16), 0.055, 3), chrome if y < 0 else dark, at=(0, y, 0.46), tint=0.5)
        kit.add(kit.box((0.46, 0.02, 0.12), 0.01, 2), paint("cream" if y < 0 else "sunshine", 0.4), at=(0, y + math.copysign(0.072, y), 0.46), tint=0.7)
        for i, x in enumerate((-0.14, -0.05, 0.04, 0.13)):
            kit.add(kit.box((0.05, 0.012, 0.06), 0.003, 1), dark, at=(x, y + math.copysign(0.08, y), 0.46), density=0.6)
