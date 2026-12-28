"""Scenery: a stretch of bedroom wall with flowered paper, framed pictures, a shelf of toys and a string of flags."""

from bedroom import fur, heart, star, wallpaper
from kit import paint, plain, wood
from shop import put, spot


def frame(kit, at, wide, high, look, sky):
    base = spot(at)
    put(kit, base, kit.box((wide, 0.05, high), 0.01, 1), plain(sky, 0.7), tint=0.6)
    for side in (-1, 1):
        put(kit, base, kit.box((wide + 0.2, 0.12, 0.12), 0.03, 3), look, (0, -0.02, side * (high + 0.08) / 2), tint=0.55, grain=0)
        put(kit, base, kit.box((0.12, 0.118, high + 0.1), 0.03, 3), look, (side * (wide + 0.08) / 2, -0.02, 0), tint=0.6, grain=2)
    return base


def build(kit):
    trim, oak = wood("cream", painted=True), wood("oak", roughness=0.5)
    kit.add(kit.box((7.98, 0.3, 4.2), 0.02, 2), wallpaper("#a9d3cf", "#dcebdd", 0.5), at=(0, 0.25, 2.1), tint=0.55)
    kit.add(kit.box((8.0, 0.44, 0.16), 0.05, 4), trim, at=(0, 0.2, 4.3), tint=0.6, grain=0)
    kit.add(kit.box((8.0, 0.1, 0.5), 0.035, 3), trim, at=(0, 0.07, 0.25), tint=0.55, grain=0)
    kit.add(kit.box((8.0, 0.16, 0.1), 0.04, 3), trim, at=(0, 0.05, 0.52), tint=0.6, grain=0)
    # Two pictures: a boat on the sea and a smiling sun.
    boat = frame(kit, (-2.6, 0.07, 2.3), 1.5, 1.2, oak, "#bfe3f2")
    put(kit, boat, kit.box((1.5, 0.02, 0.42), 0.006, 1), plain("sky", 0.7), (0, -0.03, -0.39), tint=0.5)
    put(kit, boat, kit.plate([(-0.42, -0.12), (0.42, -0.12), (0.28, -0.34), (-0.28, -0.34)], 0.03, 0.008, 1), plain("barn red", 0.7), (0, -0.04, 0), tint=0.6)
    put(kit, boat, kit.plate([(0.03, -0.08), (0.36, -0.08), (0.03, 0.44)], 0.03, 0.008, 1), plain("cream", 0.7), (0, -0.04, 0), tint=0.7)
    put(kit, boat, kit.plate([(-0.03, -0.08), (-0.28, -0.08), (-0.03, 0.32)], 0.03, 0.008, 1), plain("sunshine", 0.7), (0, -0.04, 0), tint=0.6)
    sun = frame(kit, (-0.75, 0.07, 2.5), 0.95, 0.95, wood("barn red", painted=True), "#f7d9c8")
    put(kit, sun, kit.plate(star(0.4, 0.72), 0.02, 0.006, 1), plain("pumpkin", 0.7), (0, -0.032, 0), tint=0.6)
    put(kit, sun, kit.rod(0.27, 0.03, 36, 0.008), plain("sunshine", 0.7), (0, -0.042, 0), (90, 0, 0), tint=0.6)
    for side in (-1, 1):
        put(kit, sun, kit.ball((0.05, 0.02, 0.07), 12), plain("charcoal", 0.5), (side * 0.09, -0.06, 0.05), tint=0.4)
    put(kit, sun, kit.tube([(-0.1, -0.062, -0.06), (0, -0.062, -0.115), (0.1, -0.062, -0.06)], [0.012, 0.012], segments=8, along=10), plain("charcoal", 0.5), tint=0.4)
    # A shelf with a bear, books and a ball.
    kit.add(kit.box((2.7, 0.44, 0.1), 0.03, 3), oak, at=(2.2, -0.1, 1.95), tint=0.55, grain=0)
    for x in (1.25, 3.15):
        kit.add(kit.box((0.1, 0.34, 0.28), 0.03, 3), trim, at=(x, -0.06, 1.78), tint=0.5)
    x = 1.0
    for wide, high, colour in ((0.15, 0.62, "barn red"), (0.12, 0.54, "sunshine"), (0.17, 0.66, "sky"), (0.13, 0.57, "deep leaf"), (0.14, 0.6, "blossom")):
        kit.add(kit.box((wide, 0.32, high), 0.02, 2), plain(colour, 0.5), at=(x + wide / 2, -0.12, 2.0 + high / 2), tint=0.55)
        kit.add(kit.box((wide * 1.02, 0.02, 0.05), 0.005, 1), plain("cream", 0.5), at=(x + wide / 2, -0.276, 2.0 + high * 0.78), tint=0.6)
        x += wide + 0.01
    coat, pale = fur(), fur("#e3bf8d", "#f3dcb4")
    kit.add(kit.ball((0.42, 0.34, 0.46), 24), coat, at=(2.35, -0.12, 2.21), tint=0.5)
    kit.add(kit.ball((0.4, 0.34, 0.36), 24), coat, at=(2.35, -0.13, 2.55), tint=0.55)
    kit.add(kit.ball((0.17, 0.1, 0.13), 16), pale, at=(2.35, -0.29, 2.51), tint=0.6)
    kit.add(kit.ball((0.06, 0.04, 0.045), 12), plain("#4a2c25", 0.4), at=(2.35, -0.342, 2.54), tint=0.4)
    for side in (-1, 1):
        kit.add(kit.ball((0.15, 0.09, 0.15), 16), coat, at=(2.35 + side * 0.16, -0.1, 2.72), tint=0.55)
        kit.add(kit.ball((0.045, 0.03, 0.05), 12), paint("#2f2328", 0.15, edges=0), at=(2.35 + side * 0.08, -0.283, 2.61), tint=0.4)
        kit.add(kit.ball((0.16, 0.24, 0.16), 16), coat, at=(2.35 + side * 0.15, -0.25, 2.08), tint=0.5)
    kit.add(kit.ball((0.42, 0.42, 0.42), 28), paint("barn red", 0.3), at=(3.08, -0.1, 2.21), tint=0.55)
    kit.add(kit.ring(0.208, 0.016, 32, 8), paint("cream", 0.3), at=(3.08, -0.1, 2.21), turn=(65, 20, 0), tint=0.6)
    # Flags along the top.
    colours = ("barn red", "sunshine", "sky", "blossom", "leaf")
    line = kit.curve([(-3.9, 0.04, 3.95), (-1.95, 0.0, 3.55), (0, 0.04, 3.95), (1.95, 0.0, 3.55), (3.9, 0.04, 3.95)], 40)
    kit.add(kit.tube(line[::4], [0.018, 0.018], segments=8, along=40), plain("cream", 0.8), tint=0.6)
    for i in range(1, 20):
        p = line[2 * i]
        kit.add(kit.plate([(-0.15, 0), (0.15, 0), (0, -0.36)], 0.03, 0.01, 1), plain(colours[i % 5], 0.8), at=(p.x, p.y - 0.02, p.z), tint=0.6)
    kit.add(kit.plate(heart(0.4), 0.06, 0.02, 2), paint("blossom", 0.5), at=(0.35, 0.08, 2.3), tint=0.6)
