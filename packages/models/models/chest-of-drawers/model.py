"""A painted chest of drawers with one drawer open and a jumper hanging out."""

from bedroom import bands, foot, knob, panel
from kit import paint, plain, wood
from shop import spot


def build(kit):
    body, front, oak = wood("cream", painted=True), wood("blossom", painted=True), wood("oak", roughness=0.5)
    kit.add(kit.box((2.9, 1.28, 0.12), 0.045, 4), oak, at=(0, 0.0, 2.1), tint=0.6, grain=0)
    kit.add(kit.box((2.74, 0.1, 0.16), 0.03, 3), oak, at=(0, 0.52, 2.21), tint=0.55, grain=0)
    for x in (-1.32, 1.32):
        kit.add(kit.box((0.13, 1.12, 1.88), 0.035, 3), body, at=(x, 0.04, 1.12), tint=0.5, grain=2)
        for z, high in ((0.62, 0.72), (1.54, 0.8)):
            # Sunk panels on the sides.
            kit.add(kit.box((0.03, 0.78, high), 0.012, 2), front, at=(x * 1.052, 0.04, z), tint=0.55, grain=2)
    kit.add(kit.box((2.6, 0.08, 1.86), 0.02, 2), body, at=(0, 0.55, 1.12), tint=0.4, grain=0)
    kit.add(kit.box((2.6, 0.9, 1.8), 0.02, 1), body, at=(0, 0.08, 1.1), tint=0.35, grain=0)
    kit.add(kit.box((2.82, 1.2, 0.14), 0.04, 3), body, at=(0, 0.02, 0.23), tint=0.55, grain=0)
    for x in (-1.2, 1.2):
        for y in (-0.42, 0.48):
            foot(kit, (x, y, 0), 0.12, 0.18, oak)
    pearl = paint("sky", 0.28)
    rows = [(0.6, [(0, 2.44)]), (1.16, [(0, 2.44)]), (1.72, [(-0.62, 1.2), (0.62, 1.2)])]
    for z, drawers in rows:
        for x, wide in drawers:
            out = 0.1 if x > 0 else 0.0
            panel(kit, spot((x, -0.4 - out, z)), wide, 0.5, front, front, 0.09, 0.08)
            for side in (-1, 1) if wide > 2 else (0,):
                knob(kit, spot((x + side * 0.68, -0.435 - out, z)), 0.075, pearl)
            if out:
                # The open drawer's box, with clothes in it.
                kit.add(kit.box((wide - 0.12, 0.34, 0.36), 0.02, 2), oak, at=(x, -0.27, z - 0.03), tint=0.5, grain=0)
                kit.add(kit.box((wide - 0.2, 0.2, 0.1), 0.045, 3), plain("sunshine", 0.88, 24.0, 0.002), at=(x, -0.46, z + 0.18), tint=0.5)
    # A striped sleeve hangs over the drawer's front.
    look = bands("sky", "cream", 0.15, 0.45, 2)
    kit.add(kit.ball((0.62, 0.26, 0.2), 28), look, at=(0.46, -0.48, 1.96), tint=0.55)
    sleeve = kit.tube([(0.46, -0.46, 1.98), (0.45, -0.59, 1.96), (0.43, -0.65, 1.72), (0.42, -0.64, 1.4)], [0.14, 0.14, 0.13, 0.12], segments=22, along=26)
    for vertex in sleeve.vertices:
        if vertex.co.z < 1.86:
            vertex.co.y = -0.64 + (vertex.co.y + 0.64) * 0.4
    kit.add(sleeve, look, tint=0.55)
    kit.add(kit.box((0.27, 0.12, 0.1), 0.045, 4), plain("barn red", 0.88), at=(0.42, -0.64, 1.38), tint=0.6)
