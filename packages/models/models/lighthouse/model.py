"""A red and cream lighthouse on a mound of rocks, with a gallery round its lamp."""

import math
import random

from city import dome, glass, window
from city_buildings import door
from harbour import railing
from kit import material, metal, paint, plain
from mathutils import Matrix, Vector


@material
def rock(n):
    """Grey rock that is darker and greener where the sea reaches it."""
    at = n.attribute("local", vector=True)
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    clouds = n.noise(at, 1.6, 4.0, 0.4)
    shade = n.mix(n.smooth(clouds, 0.3, 0.7), "#a89f95", "#c9bfb0")
    wet = n.smooth(n.math("ADD", split.outputs[2], n.math("MULTIPLY", clouds, 0.35)), 0.5, 0.36)
    shade = n.mix(wet, shade, "#7f8a72")
    return n.finish(shade, 0.85, height=clouds, bump=0.05, edges=0.35, creases=0.6)


def build(kit):
    shuffle = random.Random(11)
    # Rocks round the foot, melted into one mound.
    lumps = [((0, 0, 0.3), (3.5, 3.5, 1.1))]
    for i in range(15):
        a = 2 * math.pi * i / 15 + shuffle.uniform(-0.1, 0.1)
        size = shuffle.uniform(0.85, 1.15)
        r = 2.1 - size * 0.5
        lumps.append(((r * math.cos(a), r * math.sin(a), size * 0.26), (size, size, size * shuffle.uniform(0.9, 1.25))))
    mound = kit.blob(lumps, 0.07, 2, kit.pick(5000, 1700, 300))
    for v in mound.vertices:
        v.co.z = max(0.0, v.co.z)
    kit.add(mound, rock(), tint=0.5)
    cream, red = paint("#fdf4e2", 0.5), paint("barn red", 0.42, edges=0.3)
    kit.add(kit.lathe([(0.0, 0.5), (1.5, 0.5), (1.53, 0.55), (1.53, 0.92), (1.48, 0.98), (0.0, 0.98)], 56, sharp=50), plain("#dccfb8", 0.8), tint=0.5)
    # The tower narrows as it rises. Its bands are parts of one line.
    base, high = 0.96, 5.0
    wide = lambda s: 0.82 + 0.46 * (1 - s) ** 1.5
    bands = 5
    for band in range(bands):
        steps = kit.pick(5, 3, 1)
        line = [(wide((band + k / steps) / bands), base + high * (band + k / steps) / bands) for k in range(steps + 1)]
        kit.add(kit.lathe(line, 60, sharp=80), red if band % 2 else cream, tint=0.55, grain=2)
        if band:
            r, z = line[0]
            kit.add(kit.lathe([(r - 0.02, z - 0.03), (r + 0.022, z - 0.022), (r + 0.022, z + 0.022), (r - 0.02, z + 0.03)], 60, sharp=60), cream, tint=0.6)
    top = base + high
    # The gallery stands on a flared collar.
    kit.add(kit.lathe([(0.8, top - 0.32), (0.86, top - 0.2), (1.02, top - 0.06), (1.24, top), (1.28, top + 0.03), (1.28, top + 0.11), (1.24, top + 0.14), (0.0, top + 0.14)], 56, sharp=50), plain("#4a4f63", 0.5), tint=0.5)
    rail = [(1.19 * math.cos(2 * math.pi * i / 16), 1.19 * math.sin(2 * math.pi * i / 16), top + 0.12) for i in range(0, 17, kit.pick(1, 1, 2))]
    railing(kit, rail, paint("#fdf4e2", 0.4), 0.5, kit.pick(3, 2, 1), 0.024, posts=rail[:-1])
    # The lamp room.
    room = top + 0.12
    kit.add(kit.lathe([(0.0, room), (0.76, room), (0.78, room + 0.03), (0.78, room + 0.3), (0.74, room + 0.34), (0.0, room + 0.34)], 48, sharp=50), red, tint=0.5)
    kit.add(kit.lathe([(0.0, room + 0.33), (0.66, room + 0.33), (0.66, room + 1.12), (0.0, room + 1.12)], 40, sharp=60), glass("#7fbdd0", "#e6f6f2"), tint=0.7)
    kit.add(kit.lathe([(0.0, room + 0.5), (0.672, room + 0.5), (0.678, room + 0.6), (0.678, room + 0.84), (0.672, room + 0.94)], 40, sharp=60), paint("#ffd977", 0.12, edges=0), tint=0.9)
    for i in range(8):
        a = 2 * math.pi * (i + 0.5) / 8
        p = Vector((0.68 * math.cos(a), 0.68 * math.sin(a), room))
        kit.add(kit.tube([p + Vector((0, 0, 0.3)), p + Vector((0, 0, 1.15))], [0.032, 0.032], 8, 1), plain("#4a4f63", 0.5), tint=0.5)
    roof = [(0.0, room + 1.1), (0.86, room + 1.1), (0.89, room + 1.13), (0.87, room + 1.18), *dome(0.79, room + 1.19, 0.08, room + 1.72, kit.pick(9, 6, 3)), (0.075, room + 1.8), (0.0, room + 1.8)]
    kit.add(kit.lathe(roof, 48, sharp=50), red, tint=0.5)
    kit.add(kit.ball((0.26, 0.26, 0.24), 20), metal("sunshine", 0.3, 0.6), at=(0, 0, room + 1.89), tint=0.6)
    kit.add(kit.tube([(0, 0, room + 1.95), (0, 0, 8.55)], [0.024, 0.014], 8, 1), metal("steel", 0.4, 0.6), tint=0.6)
    # The door and its steps, and windows that wind up the tower.
    door(kit, (0, -1.2, 0.98), wide=0.68, high=1.15, colour="#2f6fb0", frame="#4a4f63")
    for i in range(4):
        kit.add(kit.box((0.92 + 0.06 * i, 0.26, 0.2), 0.03, 2), plain("#dccfb8", 0.8), at=(0, -1.46 - 0.17 * i, 0.86 - 0.22 * i), tint=0.6)
    for turn, z in ((0, 3.05), (90, 3.9), (180, 2.6), (270, 3.5), (0, 4.75), (180, 4.6)):
        r = wide((z - base) / high)
        parts = window(kit, 0.36, 0.5, frame="#4a4f63", bars=(1, 2), sill=kit.detail != "low", depth=0.12)
        for part in parts:
            part.matrix_world = Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Translation((0, -r + 0.035, z)) @ part.matrix_world
