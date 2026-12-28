"""A fish tank on a wooden cabinet. Its front is so clean that it can't be seen."""

import math
import random

from garden import blade_leaf, stones
from kit import material, paint, plain, wood
from shop import HERE, put, spot, stock


@material
def deep(n):
    """Water that is lighter towards the top."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    return n.finish(n.mix(n.smooth(split.outputs[2], 0.9, 2.1), "#2f7fae", "#8fd6e4"), 0.5, creases=0.15)


def swimmer(kit, base, colour, mark):
    """A small round fish that swims along -x."""
    body, fin = plain(colour, 0.3), plain(mark, 0.4)
    put(kit, base, kit.ball((0.34, 0.12, 0.22), 22), body, tint=0.6)
    for x in (-0.045, 0.065) if kit.detail != "low" else (-0.02,):
        round_ = math.sqrt(1 - (x / 0.17) ** 2) * 1.07
        put(kit, base, kit.ball((0.055, 0.12 * round_, 0.22 * round_), 18), fin, (x, 0, 0), tint=0.6)
    put(kit, base, kit.plate([(0.0, 0.0), (0.13, 0.11), (0.115, 0.0), (0.13, -0.11)], 0.022, 0.006, 1), fin, (0.145, 0, 0), tint=0.5)
    put(kit, base, kit.plate([(-0.08, 0.0), (0.0, 0.09), (0.09, 0.07), (0.07, 0.0)], 0.02, 0.006, 1), fin, (0, 0, 0.09), tint=0.55)
    for side in (-1, 1):
        put(kit, base, kit.ball((0.052, 0.02, 0.052), 12), paint("#fffaf0", 0.2, edges=0), (-0.105, side * 0.046, 0.03), tint=0.7)
        put(kit, base, kit.ball((0.03, 0.016, 0.03), 10), paint("#34303a", 0.15, edges=0), (-0.112, side * 0.054, 0.03), tint=0.5)


def build(kit):
    kit.double_sided = True
    oak, dark = wood("oak"), wood("dark oak")
    w, d = 2.5, 1.2
    put(kit, HERE, kit.box((w, d, 0.62), 0.03, 3), oak, (0, 0, 0.39), tint=0.5)
    put(kit, HERE, kit.box((w - 0.12, d - 0.1, 0.1), 0.015, 1), dark, (0, 0, 0.05), tint=0.4)
    put(kit, HERE, kit.box((w + 0.08, d + 0.08, 0.1), 0.03, 3), dark, (0, 0, 0.74), tint=0.5)
    for x in (-0.82, 0, 0.82):
        put(kit, HERE, kit.box((0.74, 0.04, 0.46), 0.016, 2), oak, (x, -d / 2 - 0.012, 0.4), tint=0.65)
        put(kit, HERE, kit.ball((0.07, 0.06, 0.07), 16), paint("#f2b632", 0.25, 0.4), (x + 0.24, -d / 2 - 0.05, 0.42), tint=0.6)
    # The water behind, below and at both sides, seen through the front and the top.
    low, top = 0.79, 2.12
    water = deep()
    put(kit, HERE, kit.box((w - 0.1, 0.05, top - low), 0.006, 1), water, (0, d / 2 - 0.05, (low + top) / 2), tint=0.5, density=0.6)
    sand = [((x * 0.29, y, low + 0.05), (0.5, 0.62, 0.16 + 0.07 * math.sin(x * 1.7 + y * 3))) for x in range(-4, 5) for y in (-0.28, 0.24)]
    sand = [((min(0.97, max(-0.97, x)), y, z), s) for (x, y, z), s in sand]
    put(kit, HERE, kit.blob(sand, 0.035, 4, kit.pick(1200, 420, 90)), plain("#eccf94", 0.9, 40.0, 0.004), tint=0.5)
    # The frame, whose posts and rails show where the glass is.
    frame = paint("#34303a", 0.35)
    for z in (low + 0.0, top):
        for y in (-1, 1):
            put(kit, HERE, kit.box((w, 0.07, 0.08), 0.02, 2), frame, (0, y * (d / 2 - 0.035), z), tint=0.5, density=0.7)
        for x in (-1, 1):
            put(kit, HERE, kit.box((0.07, d - 0.07, 0.078), 0.02, 2), frame, (x * (w / 2 - 0.035), 0, z), tint=0.5, density=0.7)
    for x in (-1, 1):
        for y in (-1, 1):
            put(kit, HERE, kit.box((0.065, 0.065, top - low), 0.018, 2), frame, (x * (w / 2 - 0.035), y * (d / 2 - 0.035), (low + top) / 2), tint=0.55, density=0.7)
    # A lamp lies across the top.
    put(kit, HERE, kit.box((w - 0.5, 0.34, 0.12), 0.04, 3), paint("#cf3a2e", 0.3), (0, 0.2, top + 0.1), tint=0.5)
    put(kit, HERE, kit.box((0.5, 0.05, 0.04), 0.015, 1), paint("#f2b632", 0.3), (0, 0.02, top + 0.11), tint=0.6)
    shuffle = random.Random(5)
    stones(kit, [((-0.75, 0.2, low + 0.24), (0.5, 0.42, 0.46), 20), ((-0.42, 0.28, low + 0.17), (0.36, 0.32, 0.28), 60), ((0.85, 0.3, low + 0.2), (0.4, 0.34, 0.36), 130), ((0.35, -0.3, low + 0.12), (0.2, 0.17, 0.15), 10)], 3)
    # Water weed, in two greens.
    clumps = ((-0.12, 0.16), (0.45, 0.18), (0.9, 0.05), (-0.92, 0.0))
    for colours, bend, start in ((("#2f7a48", "#5fae4e"), 0.3, 0), (("#5fae4e", "#a6d45c"), 0.5, 1)):
        places = [spot((x + shuffle.uniform(-0.11, 0.11), y + shuffle.uniform(-0.09, 0.07), low + 0.08), (0, 0, shuffle.uniform(0, 360)), shuffle.uniform(0.7, 1.05)) for x, y in clumps for _ in range(kit.pick(6, 5, 3))]
        stock(kit, lambda b, colours=colours, bend=bend: blade_leaf(kit, b, 0.85, 0.075, colours, bend * 0.8), places[start::2])
    # The fish, all of three kinds.
    for colour, mark, places in (("#f4822e", "#fff3df", [(-0.35, -0.22, 1.5, 6, 1.15), (0.62, -0.1, 1.78, 200, 1.0), (0.1, 0.12, 1.22, 160, 0.95)]), ("#f3c534", "#3f7fb8", [(0.75, -0.25, 1.28, -10, 1.0), (-0.72, -0.12, 1.86, 185, 0.9)]), ("#3f8fd0", "#f3c534", [(0.2, -0.28, 1.86, 12, 0.9), (-0.85, -0.3, 1.24, 170, 0.95)])):
        stock(kit, lambda b, colour=colour, mark=mark: swimmer(kit, b, colour, mark), [spot((x, y, z), (0, 0, turn), size) for x, y, z, turn, size in places])
    for i in range(kit.pick(9, 6, 0)):
        put(kit, HERE, kit.ball((0.05 + 0.02 * (i % 3),) * 3, 12), paint("#e2f6fa", 0.1, edges=0), (0.98 + 0.05 * math.sin(i * 2.1), -0.2, 1.05 + 0.115 * i), tint=0.8, density=0.7)
