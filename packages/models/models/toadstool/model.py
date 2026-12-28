"""A big red toadstool with cream spots, and a small one that leans on it."""

import math

from mathutils import Matrix, Vector

from city import dome
from garden import bead, blade_leaf
from kit import material, paint, plain
from shop import spot, stock


@material
def gills(n):
    """Fine lines that run out from the stalk."""
    at = n.attribute("local", vector=True)
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeTexCoord", output="Object"))
    angle = n.math("ARCTAN2", split.outputs[1], split.outputs[0])
    lines = n.math("PINGPONG", n.math("MULTIPLY", angle, 9.0), 1.0)
    shade = n.mix(n.smooth(lines, 0.2, 0.8), "#e6cfa6", "#fdf1d8")
    return n.finish(n.mix(n.smooth(n.noise(at, 3.0), 0.4, 0.7, 0, 0.2), shade, "#e2bd92"), 0.8, height=lines, bump=0.004, creases=0.3)


def toadstool(kit, base, size, seed):
    stalk = [(0.0, 0.0), (0.17, 0.0), (0.185, 0.05), (0.15, 0.16), (0.12, 0.3), (0.115, 0.5), (0.0, 0.52)]
    kit.add(kit.lathe(stalk, 32, sharp=80), plain("#fbeed2", 0.75, 16.0, 0.003), matrix=base, tint=0.6)
    if kit.detail == "low":
        stalk = [stalk[k] for k in (1, 3, 5)]
    frill = [(0.11, 0.41), (0.17, 0.36), (0.2, 0.31), (0.19, 0.305), (0.112, 0.37)]
    if kit.detail != "low":
        kit.add(kit.lathe(frill, 32, sharp=80), plain("#fff6e2", 0.75), matrix=base, tint=0.8)
    kit.add(kit.lathe([(0.0, 0.53), (0.12, 0.5), (0.32, 0.455), (0.425, 0.46)], 40, sharp=80), gills(), matrix=base, tint=0.6)
    cap = [(0.42, 0.45), (0.45, 0.452), *dome(0.465, 0.485, 0.0, 0.88, kit.pick(12, 8, 4))]
    kit.add(kit.lathe(cap, 44, sharp=80), paint("barn red", 0.24, edges=0), matrix=base, tint=0.6)
    for i, way in enumerate(kit.on_surface(26, seed=seed)):
        if way.z < 0.12:
            continue
        point = Vector((way.x * 0.462, way.y * 0.462, 0.485 + way.z * 0.392))
        out = Vector((way.x / 0.462, way.y / 0.462, way.z / 0.392)).normalized()
        wide = (0.15, 0.1, 0.125)[i % 3] * (0.75 + 0.25 * way.z)
        kit.add(bead(kit, (wide, wide * 0.92, 0.02), (16, 10, 7), (3, 2, 1)), plain("#fff3dc", 0.8, 20.0, 0.002), matrix=base @ Matrix.Translation(point) @ out.to_track_quat("Z", "Y").to_matrix().to_4x4(), tint=0.7)


def build(kit):
    toadstool(kit, spot((0.03, 0.04, 0.0), (2, -3, 0), 1.03), 1.0, 4)
    toadstool(kit, spot((-0.26, -0.3, 0.0), (9, -9, 60), 0.43), 0.4, 7)
    matrices = []
    for i in range(kit.pick(34, 22, 9)):
        angle = i * 2.4
        out = 0.18 + 0.17 * ((i * 0.37) % 1)
        matrices.append(Matrix.Translation((out * math.cos(angle), out * math.sin(angle), -0.005)) @ Matrix.Rotation(angle, 4, "Z") @ Matrix.Scale(0.7 + 0.5 * ((i * 0.61) % 1), 4))
    stock(kit, lambda base: blade_leaf(kit, base, 0.24, 0.036 if kit.detail == "high" else 0.05, ("#4a8b38", "#77b341"), 0.55, 5), matrices)
