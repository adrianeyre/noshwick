"""A cardboard parcel, taped shut and tied with a red ribbon, with a label on top."""

import math

from kit import material, paint, plain


@material
def card(n):
    """Corrugated card: faint ridges and a few soft marks."""
    at = n.attribute("local", vector=True)
    clouds = n.noise(at, 2.6, 3.0)
    fibres = n.noise(n.stretch(at, (2.0, 30.0, 30.0)), 2.0, 3.0)
    shade = n.mix(n.smooth(clouds, 0.35, 0.7, 0.0, 0.4), "#d6a066", "#bf8549")
    shade = n.mix(n.smooth(fibres, 0.55, 0.75, 0.0, 0.25), shade, "#e7bd86")
    return n.finish(shade, 0.85, height=fibres, bump=0.0015, edges=0.6)


def build(kit):
    kit.add(kit.box((0.86, 0.76, 0.62), 0.022, 3, bend=0.006), card(), at=(0, 0, 0.31), tint=0.5, grain=0)
    # The four flaps meet under the tape, and stand very slightly proud.
    for y in (-0.19, 0.19):
        kit.add(kit.box((0.85, 0.372, 0.014), 0.005, 2), card(), at=(0, y, 0.624), turn=(0.7 if y > 0 else -0.7, 0, 0), tint=0.7, grain=0)
    ribbon = plain("barn red", 0.45, 60.0, 0.0006)
    for size, at in (((0.09, 0.79, 0.012), (-0.2, 0, 0.637)), ((0.09, 0.012, 0.63), (-0.2, -0.388, 0.32)), ((0.09, 0.012, 0.63), (-0.2, 0.388, 0.32)), ((0.89, 0.09, 0.012), (0, 0.12, 0.64)), ((0.012, 0.09, 0.63), (-0.438, 0.12, 0.32)), ((0.012, 0.09, 0.63), (0.438, 0.12, 0.32))):
        kit.add(kit.box(size, 0.004, 1), ribbon, at=at, tint=0.5)

    # The bow: two loops, two tails and a knot.
    for side in (-1, 1):
        points = [(0, 0, 0.0), (0.07 * side, 0.0, 0.055), (0.155 * side, 0.0, 0.07), (0.185 * side, 0, 0.03), (0.12 * side, 0, 0.004), (0, 0, 0.0)]
        path = kit.curve(points, kit.steps(22, 7))
        vertices = [(p.x, w * (0.5 + 1.8 * abs(p.x)), p.z) for p in path for w in (-0.05, 0.05)]
        faces = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(path) - 1)]
        loop = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.009, "offset": 0.0}))
        loop.shade_smooth()
        kit.add(loop, ribbon, at=(-0.2, 0.12, 0.645), turn=(0, 0, 28), tint=0.6)
        tail = [(0, -0.035), (0.17, -0.05), (0.135, 0.0), (0.17, 0.05), (0, 0.035)]
        kit.add(kit.plate(tail, 0.009, 0.003, 1), ribbon, at=(-0.2, 0.12, 0.65), turn=(-90, 0, -70 + side * 38), tint=0.45)
    kit.add(kit.ball((0.08, 0.085, 0.05), 18), ribbon, at=(-0.2, 0.12, 0.662), tint=0.6)

    # The label.
    kit.add(kit.box((0.32, 0.22, 0.006), 0.002, 1), plain("cream", 0.6), at=(0.2, -0.18, 0.64), turn=(0, 0, 4), tint=0.8)
    for i, long in enumerate((0.2, 0.16, 0.18)):
        kit.add(kit.box((long, 0.016, 0.004), 0.001, 1), plain("charcoal", 0.6), at=(0.13 + long / 2 - 0.05, -0.15 - i * 0.04, 0.6455), turn=(0, 0, 4), density=0.7)
    kit.add(kit.rod(0.028, 0.005, 20, 0.001), paint("sky"), at=(0.31, -0.118, 0.645))
