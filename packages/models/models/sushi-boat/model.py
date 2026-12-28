"""The Sushi boat: a wooden ship on a stand, whose cargo is a feast for a giant."""

import math

from bedroom import sheet
from garden import blade_leaf
from harbour import Hull, decking, planks, rope
from kit import material, paint, plain, wood
from mathutils import Matrix, Vector
from shop import HERE, put, spot, stock
from sushi import bamboo, lacquer, lantern, nigiri, roll, shoji, tiled_roof


@material
def sailcloth(n):
    """Cream cloth sewn from strips."""
    at = n.add("ShaderNodeNewGeometry", output="Position")
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], at)
    seam = n.smooth(n.math("PINGPONG", n.math("MULTIPLY", split.outputs[0], 1.55), 0.5), 0.02, 0.045, 1.0, 0.0)
    broad = n.noise(at, 1.2, 2.0)
    shade = n.mix(n.smooth(broad, 0.35, 0.7, 0.0, 0.25), "#fbeecf", "#ecd6a8")
    return n.finish(n.mix(n.math("MULTIPLY", seam, 0.5), shade, "#b9975f"), 0.85, height=n.math("SUBTRACT", 0.0, seam), bump=0.012, creases=0.3)


def sail(kit, wide, high, y, low):
    """A square sail, blown towards the bow, with a red wave on it."""
    belly = lambda u, v: y - 0.42 * math.sin(math.pi * (0.1 + 0.8 * u)) * math.sin(math.pi * (0.06 + 0.8 * v)) ** 0.8
    put(kit, HERE, sheet(kit, lambda u, v: ((u - 0.5) * wide * (0.94 + 0.06 * v), belly(u, v), low + high * (1 - v)), 0.03, 34, 26, 7), sailcloth(), tint=0.5)
    red = plain("#c9382c", 0.8, 50.0, 0.001)
    middle = 0.56
    for r, thick in ((0.86, 0.07), (0.56, 0.065), (0.27, 0.06)):
        points = []
        for i in range(kit.pick(33, 21, 13)):
            a = math.pi * i / (kit.pick(33, 21, 13) - 1)
            u, v = 0.5 + r * math.cos(a) / wide, 1 - (middle * high + r * math.sin(a) - 0.3) / high
            points.append(((u - 0.5) * wide * (0.94 + 0.06 * v), belly(u, v) - 0.03, low + high * (1 - v)))
        put(kit, HERE, kit.tube(points, [thick, thick], 8, len(points) - 1), red, tint=0.5)


def build(kit):
    kit.double_sided = True
    oak, dark = wood("oak"), wood("dark oak")
    foot = 0.42
    # The stand: two cradles on long runners.
    for x in (-1, 1):
        put(kit, HERE, kit.box((0.26, 5.6, 0.24), 0.05, 3), dark, (x * 1.15, 0.1, 0.12), tint=0.5)
    for y in (-1.8, 0.2, 2.1):
        put(kit, HERE, kit.box((3.1, 0.34, 0.26), 0.06, 3), dark, (0, y, 0.34), tint=0.6)
        for x in (-1, 1):
            put(kit, HERE, kit.box((0.32, 0.3, 0.7), 0.06, 3), dark, (x * 1.42, y, 0.66), (0, x * 24, 0), tint=0.55)
    before = len(kit.masters), len(kit.copies)
    hull = Hull(kit, 7.0, 4.15, 2.0, nose=0.52, blunt=0.58, taper=0.22, belly=0.52, rake=0.14, lift=0.62, stern=0.4, back=0.06)
    strakes = hull.strakes(8)
    hull.skin([(0.2, planks("dark oak")), (0.8, planks("oak")), (1.0, planks("barn red", True))], 18, strakes)
    deck = 0.86
    hull.well(deck, planks("oak"), decking("#d9a868", 0.24, 0), 0.12, rows=3, mask=strakes)
    hull.cap(dark, 0.2, 0.1, 1.0, 0.05)
    hull.rim(lacquer(), 0.055, 0.8)
    # The bow ends in a curl, like a breaking wave.
    bow = hull.point(1, 0.0, 1.0)
    stem = [hull.point(1, 0.0, level) for level in (0.12, 0.45, 0.8)]
    curl = [*[(0, p.y + 0.02, p.z) for p in stem], (0, bow.y + 0.03, bow.z + 0.12), (0, bow.y + 0.16, bow.z + 0.5), (0, bow.y + 0.52, bow.z + 0.62), (0, bow.y + 0.74, bow.z + 0.36), (0, bow.y + 0.58, bow.z + 0.16), (0, bow.y + 0.42, bow.z + 0.3)]
    put(kit, HERE, kit.tube(curl, [0.1, 0.15, 0.17, 0.19, 0.18, 0.16, 0.13, 0.1, 0.07], 18, 44), lacquer("#c9382c"), tint=0.5)
    for side in (-1, 1):
        # Rope runs along the side, and a wave is carved near the bow.
        line = [hull.point(side, share, 0.8, -0.07) for share in (0.3, 0.42, 0.55, 0.68, 0.8, 0.92)]
        line = [p + Vector((0, 0, -0.16 if i % 2 else 0.04)) for i, p in enumerate(line)]
        rope(kit, line, 0.05, along=56, tint=0.5)
        for size in (0.34, 0.22, 0.1):
            base = hull.on(side, 0.17, 0.55, 0.01)
            count = kit.pick(16, 10, 6)
            points = [base @ Vector((size * math.cos(a), size * math.sin(a) - 0.1, 0.02)) for a in [math.pi * i / count for i in range(count + 1)]]
            put(kit, HERE, kit.tube(points, [0.035, 0.035], 8, count), paint("cream", 0.4), tint=0.6, density=0.8)

    # The cargo stands on a bed of bamboo leaves.
    def leafbed(b):
        blade_leaf(kit, b, 1.5, 0.42, ("#2f6b34", "#5fa040"), 0.12)

    stock(kit, leafbed, [spot((x, y, deck + 0.05 + 0.012 * i), (76, 0, turn), 1.0) for i, (x, y, turn) in enumerate([(-1.0, -0.4, 100), (1.0, -0.4, -100), (-0.9, 0.5, 80), (0.9, 0.6, -80), (0.35, -1.5, 160), (-0.4, -1.6, 190), (-1.0, 1.1, 70), (1.0, 1.2, -70)])])
    # Salmon and tuna at the front, in a fan.
    fine = 1.4
    for x, y, turn, kind, size in ((-0.98, -0.72, 68, "salmon", 1.75), (-0.33, -0.98, 84, "tuna", 1.75), (0.33, -0.98, 96, "salmon", 1.75), (0.98, -0.72, 112, "bream", 1.75)):
        nigiri(kit, spot((x, y, deck + 0.06), (0, 0, turn)), kind, size, fine)
    # Two prawns and an omelette on the second row, raised on a board.
    put(kit, HERE, kit.box((3.0, 1.1, 0.16), 0.04, 3), wood("#e2b67c"), (0, 0.5, deck + 0.36), tint=0.5)
    for x in (-1.2, 1.2):
        put(kit, HERE, kit.box((0.16, 0.9, 0.3), 0.03, 2), wood("#e2b67c"), (x, 0.5, deck + 0.15), tint=0.4)
    for x, kind in ((-1.08, "prawn"), (-0.36, "egg"), (0.36, "prawn"), (1.08, "salmon")):
        nigiri(kit, spot((x, 0.5, deck + 0.44), (0, 0, 90)), kind, 1.45, fine)
    # Rolls are stacked in the bow.
    for i, (x, y, z, filling) in enumerate(((-0.42, -1.95, 0, "salmon"), (0.42, -1.95, 0, "cucumber"), (0.0, -2.42, 0, "tuna"), (0.0, -1.98, 0.5, "egg"))):
        roll(kit, spot((x, y, deck + 0.04 + z), (0, 0, 50 * i)), 0.37, 0.5, filling, 48)
    # Wasabi and pink ginger fill the gaps.
    put(kit, HERE, kit.blob([((-0.98, -1.62, deck + 0.14), 0.42), ((-0.96, -1.62, deck + 0.36), 0.28), ((-0.97, -1.63, deck + 0.52), 0.14)], 0.03, 4, kit.pick(900, 340, 80)), plain("#9ac653", 0.6, 12.0, 0.006), tint=0.6)
    petals = kit.pick(9, 7, 4)
    for i in range(petals):
        a = 2.4 * i
        r = 0.05 + 0.024 * i
        put(kit, HERE, kit.ball((0.34, 0.26, 0.06), 16), plain("#f7b9ad", 0.4, 14.0, 0.003), (0.98 + r * math.cos(a), -1.62 + r * math.sin(a), deck + 0.36 - 0.025 * i), (34, 0, math.degrees(a) + 90), tint=0.4 + 0.05 * (i % 4))
    # The cabin at the stern has a tiled roof.
    y, w, d, high = 2.25, 2.1, 1.3, 1.0
    put(kit, HERE, kit.box((w + 0.3, d + 0.3, 0.14), 0.03, 2), dark, (0, y, deck + 0.4), tint=0.5)
    put(kit, HERE, kit.box((w + 0.1, d + 0.1, 0.36), 0.02, 2), oak, (0, y, deck + 0.18), tint=0.4)
    base = deck + 0.46
    put(kit, HERE, kit.box((w - 0.1, d - 0.1, high), 0.02, 2), oak, (0, y, base + high / 2), tint=0.5)
    for x in (-1, 1):
        shoji(kit, spot((x * w * 0.25, y - d / 2 + 0.02, base + high / 2)), w * 0.47, high - 0.1, 3, 3)
        shoji(kit, spot((x * (w / 2 - 0.02), y, base + high / 2), (0, 0, 90 * x)), d - 0.14, high - 0.1, 4, 3)
        for v in (-1, 1):
            put(kit, HERE, kit.box((0.12, 0.12, high + 0.06), 0.02, 2), dark, (x * w / 2, y + v * d / 2, base + high / 2), tint=0.5)
    slate = paint("#5f6b78", 0.42, edges=0.3)
    reach, rise = d / 2 + 0.34, 0.56
    for turn in (0, 180):
        side = Matrix.Translation((0, y, 0)) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ spot((0, -reach, base + high + 0.02), (math.degrees(math.atan2(rise, reach)), 0, 0))
        tiled_roof(kit, side, w + 0.6, math.hypot(reach, rise), 4, slate)
    put(kit, HERE, kit.box((w + 0.74, 0.22, 0.2), 0.05, 3), slate, (0, y, base + high + rise + 0.08), tint=0.6)
    for x in (-1, 1):
        put(kit, spot((x * (w / 2 - 0.02), y, base + high), (0, 0, 90)), kit.plate([(-reach + 0.28, 0.0), (0.0, rise - 0.1), (reach - 0.28, 0.0)], 0.06, 0.012, 1), oak, tint=0.55)
        lantern(kit, spot((x * 1.18, y - d / 2 - 0.32, base + 0.34)), 0.19, 0.44, ribs=6, segments=32)
        put(kit, HERE, kit.tube([(x * 1.18, y - d / 2 - 0.32, base + 0.76), (x * 1.18, y - d / 2 - 0.32, base + high + 0.1)], [0.014, 0.014], 6, 1), dark, density=0.5)
    # The mast stands behind the cargo.
    my = 1.32
    put(kit, HERE, kit.tube([(0, my, deck - 0.1), (0, my, 5.02)], [0.12, 0.08], 20, 2), wood("#c98f52"), tint=0.5)
    put(kit, HERE, kit.ball((0.2, 0.2, 0.2), 20), paint("#f2b632", 0.25, 0.35), (0, my, 5.05), tint=0.6)
    sail(kit, 3.3, 2.2, my - 0.1, 2.5)
    for z, long in ((4.72, 3.5), (2.5, 3.6)):
        put(kit, HERE, kit.tube([(-long / 2, my - 0.12, z), (long / 2, my - 0.12, z)], [0.06, 0.06], 14, 2), bamboo(), tint=0.55)
    for x in (-1, 1):
        put(kit, HERE, kit.tube([(0, my, 4.9), (x * 1.72, my + 0.5, 1.85)], [0.018, 0.018], 6, 1), plain("#a8855a", 0.9), density=0.5)
    put(kit, HERE, kit.tube([(0, my, 4.9), (0, bow.y + 0.3, bow.z + 0.72)], [0.018, 0.018], 6, 1), plain("#a8855a", 0.9), density=0.5)
    # Everything but the stand is lifted on to it.
    for part in [*kit.masters[before[0]:], *kit.copies[before[1]:]]:
        if not part.get("template"):
            part.matrix_world = Matrix.Translation((0, 0.05, foot)) @ part.matrix_world
