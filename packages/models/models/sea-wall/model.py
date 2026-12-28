"""A length of harbour wall: big stones, a ladder, iron rings, hanging tyres and lamps on top."""

import math

from city import dome
from harbour import railing, rope, steelwork, torus, tyre
from kit import material, metal, paint
from mathutils import Matrix


@material
def blocks(n):
    """Large squared stones, damp and green near the ground."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    at = n.add("ShaderNodeNewGeometry", output="Position")
    n.set(split.inputs[0], at)
    x, y, z = split.outputs
    bricks = n.tree.nodes.new("ShaderNodeTexBrick")
    n.set(bricks.inputs["Vector"], n.add("ShaderNodeCombineXYZ", inputs={0: n.math("ADD", x, y), 1: z, 2: 0.0}))
    for name, value in {"Scale": 1.0, "Mortar Size": 0.02, "Mortar Smooth": 0.4, "Brick Width": 0.92, "Row Height": 0.42}.items():
        n.set(bricks.inputs[name], value)
    n.set(bricks.inputs["Color1"], "#cfc2ab")
    n.set(bricks.inputs["Color2"], "#b5a994")
    n.set(bricks.inputs["Mortar"], "#8b8174")
    clouds = n.noise(at, 1.8, 4.0)
    shade = n.mix(n.smooth(clouds, 0.42, 0.72, 0.0, 0.3), bricks.outputs["Color"], "#9c9182")
    wet = n.smooth(n.math("ADD", z, n.math("MULTIPLY", clouds, 0.5)), 0.72, 0.44)
    shade = n.mix(n.math("MULTIPLY", wet, 0.75), shade, "#6f7f62")
    height = n.math("ADD", n.math("MULTIPLY", n.math("SUBTRACT", 1.0, bricks.outputs["Fac"]), 0.8), n.math("MULTIPLY", clouds, 0.3))
    return n.finish(shade, 0.85, height=height, bump=0.03, edges=0.3)


def lamp(kit, x, foot):
    iron = paint("#3f4a63", 0.45, edges=0.4)
    kit.add(kit.lathe([(0.0, foot), (0.14, foot), (0.13, foot + 0.05), (0.06, foot + 0.1), (0.045, foot + 0.16), (0.04, foot + 0.72), (0.0, foot + 0.72)], 24, sharp=50), iron, at=(x, 0.3, 0), tint=0.5)
    kit.add(kit.lathe([(0.0, foot + 0.7), (0.11, foot + 0.72), (0.15, foot + 0.86), (0.13, foot + 1.0), (0.0, foot + 1.02)], 24, sharp=70), paint("#ffdf94", 0.12, edges=0), at=(x, 0.3, 0), tint=0.8)
    kit.add(kit.lathe([(0.0, foot + 1.0), (0.19, foot + 1.0), (0.2, foot + 1.02), *dome(0.17, foot + 1.03, 0.0, foot + 1.13, kit.pick(5, 3, 2))], 28, sharp=50), iron, at=(x, 0.3, 0), tint=0.6)


def build(kit):
    w, d, h = 7.9, 1.1, 1.42
    kit.add(kit.box((w, d, h), 0.05, 3), blocks(), at=(0, 0.05, h / 2), tint=0.5)
    # Buttresses at intervals.
    for x in (-3.72, -1.24, 1.24, 3.72):
        kit.add(kit.box((0.42, 1.24, h - 0.02), 0.05, 3), blocks(), at=(x, 0.0, h / 2), tint=0.6)
    count = 8
    for i in range(count):
        wide = w / count
        kit.add(kit.box((wide - 0.015, d + 0.2, 0.2), 0.045, 3), paint("#e6dac3", 0.7), at=(-w / 2 + wide * (i + 0.5), 0.02, h + 0.08), tint=0.35 + 0.12 * (i % 4))
    top = h + 0.18
    steel, iron = metal("steel", 0.4, 0.65), steelwork("#3f4a63", 0.45)
    # A ladder in the middle, whose rails curve over the top.
    for x in (-0.22, 0.22):
        rail = [(x, -0.68, 0.06), (x, -0.68, 1.2), (x, -0.68, 1.75), (x, -0.56, 1.98), (x, -0.34, 1.96), (x, -0.27, top)]
        kit.add(kit.tube(rail, [0.03, 0.03], 10, 20), paint("sunshine", 0.4), tint=0.5)
    for i in range(6):
        kit.add(kit.tube([(-0.22, -0.68, 0.16 + 0.25 * i), (0.22, -0.68, 0.16 + 0.25 * i)], [0.024, 0.024], 8, 1), paint("sunshine", 0.4), tint=0.6)
    # Tyres on ropes, and rings.
    for x in (-3.1, -1.86, 1.86, 3.1):
        tyre(kit, Matrix.Translation((x, -0.6, 0.72)) @ Matrix.Rotation(math.pi / 2, 4, "X"), 0.33, 0.19)
        rope(kit, [(x, -0.6, 0.9), (x, -0.6, 1.2), (x, -0.57, 1.55), (x, -0.4, top + 0.02), (x, -0.2, top + 0.03)], 0.03, along=18, around=8)
        torus(kit, Matrix.Translation((x, -0.2, top + 0.02)), 0.08, 0.026, steel, 22, 9, tint=0.6)
    for x in (-2.48, 2.48):
        torus(kit, Matrix.Translation((x, -0.55, 1.0)) @ Matrix.Rotation(math.radians(80), 4, "X"), 0.13, 0.03, iron, 28, 10, tint=0.6)
        kit.add(kit.box((0.12, 0.08, 0.12), 0.02, 2), iron, at=(x, -0.51, 1.13), tint=0.5)
    # A rail along the back of the top, and lamps.
    for low, high in ((-3.85, -2.62), (-2.3, 2.3), (2.62, 3.85)):
        posts = [(low + (high - low) * k / n, 0.3, top) for n in (max(1, round((high - low) / 1.15)),) for k in range(n + 1)]
        railing(kit, posts, iron, 0.55, kit.pick(2, 2, 1), 0.028)
    for x in (-2.46, 2.46):
        lamp(kit, x, top - 0.02)
