"""A folding screen in four panels. A cherry branch grows across them all, over gold paper."""

import math
import random

from garden import flowers
from kit import material, wood
from mathutils import Matrix, Vector
from shop import HERE, put


@material
def gilded(n):
    """Paper covered in squares of gold leaf that never quite match."""
    at = n.attribute("local", vector=True)
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], at)
    cell = lambda axis: n.math("FLOOR", n.math("MULTIPLY", split.outputs[axis], 3.2))
    both = n.tree.nodes.new("ShaderNodeCombineXYZ")
    for i in range(2):
        n.set(both.inputs[i], cell(i))
    value = n.add("ShaderNodeTexWhiteNoise", output="Value", inputs={"Vector": both.outputs[0]})
    cloud = n.smooth(n.noise(at, 1.4, 2.0), 0.45, 0.62)
    shade = n.mix(value, "#edc666", "#f6dc95")
    return n.finish(n.mix(cloud, shade, "#fdf0cf"), 0.42, 0.12, height=value, bump=0.001, creases=0.25)


def build(kit):
    frame = wood("dark oak")
    wide, high, fold, count = 0.78, 2.4, 17, 4
    paths = []
    x = -count / 2 * wide * math.cos(math.radians(fold))
    for i in range(count):
        way = 1 if i % 2 == 0 else -1
        middle = Vector((x + (i + 0.5) * wide * math.cos(math.radians(fold)), 0, 0))
        paths.append(Matrix.Translation(middle) @ Matrix.Rotation(math.radians(fold * way), 4, "Z"))
    for i, base in enumerate(paths):
        put(kit, base, kit.box((wide - 0.1, 0.035, high - 0.2), 0.006, 1), gilded(), (0, 0, 0.04 + high / 2), tint=0.5, grain=0)
        for side in (-1, 1):
            put(kit, base, kit.box((0.065, 0.1, high), 0.02, 2), frame, (side * (wide / 2 - 0.036), 0, 0.03 + high / 2), tint=0.5)
        for z in (0.12, high - 0.01):
            put(kit, base, kit.box((wide - 0.13, 0.07, 0.075), 0.018, 2), frame, (0, 0, z), tint=0.55)
        if kit.detail != "low":
            for z in (0.35, high - 0.3):
                put(kit, base, kit.box((0.085, 0.09, 0.07), 0.012, 1), wood("sunshine", painted=True), (-wide / 2 + 0.036, 0, z), tint=0.45, density=0.7)
    # A branch is painted from the lower left to the upper right, on both sides.
    span = count * wide * math.cos(math.radians(fold))
    bough = [(-1.45, 0.55), (-0.95, 0.98), (-0.3, 1.18), (0.35, 1.55), (0.95, 1.72), (1.42, 2.05)]
    twigs = [[(-0.95, 0.98), (-1.05, 1.45), (-0.8, 1.9)], [(-0.3, 1.18), (0.1, 1.0), (0.4, 0.72)], [(0.35, 1.55), (0.2, 1.9), (0.42, 2.18)], [(0.95, 1.72), (1.25, 1.45), (1.3, 1.05)]]

    def on_panel(px, pz, side, lift):
        i = min(count - 1, max(0, int((px + span / 2) / span * count)))
        local = (px - (-span / 2 + (i + 0.5) * span / count)) / math.cos(math.radians(fold))
        return paths[i] @ Vector((local, side * (0.02 + lift), pz)), paths[i].to_3x3() @ Vector((0, side, 0))

    shuffle = random.Random(7)
    for side in (-1, 1) if kit.detail != "low" else (-1,):
        for line, thick in ((bough, 0.05), *((twig, 0.026) for twig in twigs)):
            path = kit.curve([(px, 0, pz) for px, pz in line], kit.pick(28, 16, 9) if thick > 0.03 else kit.pick(12, 8, 4))
            points = [on_panel(p.x, p.z, side, 0.004)[0] for p in path]
            put(kit, HERE, kit.tube(points, [thick, thick * 0.55], 8, len(points) - 1), wood("#6b4430"), tint=0.5)
        spots = []
        for line in (bough, *twigs):
            path = kit.curve([(px, 0, pz) for px, pz in line], 20)
            for _ in range(kit.pick(9, 6, 5)):
                p = path[shuffle.randrange(3, 21)]
                spots.append(on_panel(p.x + shuffle.uniform(-0.09, 0.09), p.z + shuffle.uniform(-0.08, 0.1), side, 0.035))
        half = len(spots) // 2
        flowers(kit, shuffle, spots[:half], ("#fff3ea", "blossom"), 5, 0.085)
        flowers(kit, shuffle, spots[half:], ("#f7c1bb", "#e87f86"), 5, 0.075)
