"""A yellow taxi with a chequered band along its doors and a lit sign on its roof."""

from city import car
from kit import metal, paint, plain


def build(kit):
    car(kit, "sunshine", hub="charcoal")
    for side in (-1, 1):
        for row in range(2):
            for i in range(8):
                look = plain("charcoal", 0.4) if (i + row) % 2 else plain("cream", 0.4)
                kit.add(kit.box((0.016, 0.086, 0.075), 0.003, 1), look, at=(side * 0.868, -0.45 + i * 0.086, 0.6 + row * 0.075), tint=0.5, density=0.6)
    kit.add(kit.box((0.62, 0.24, 0.05), 0.018, 2), plain("charcoal", 0.5), at=(0, 0.12, 1.555), tint=0.5)
    kit.add(kit.box((0.56, 0.19, 0.2), 0.06, 4), paint("cream", 0.2, edges=0), at=(0, 0.12, 1.665), tint=0.8)
    for y in (0.02, 0.22):
        for i in range(6):
            kit.add(kit.box((0.066, 0.012, 0.066), 0.003, 1), plain("charcoal", 0.4), at=(-0.165 + i * 0.066, y, 1.635 + 0.066 * (i % 2)), density=0.6)
    kit.add(kit.tube([(0.4, 0.62, 1.48), (0.42, 0.72, 1.8)], [0.012, 0.007], segments=8, along=2), metal())
