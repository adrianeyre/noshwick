"""A friendly snail with a striped, spiral shell."""

import math

import bpy
from mathutils import Vector

from garden import small_eyes
from kit import material, plain


@material
def shell_skin(n, colour="#e79a4b", band="#b85c33", light="#ffe0a3"):
    """The mask is the way round the tube: bands follow the spiral."""
    way = n.attribute("mask")
    shade = n.mix(n.smooth(n.math("ABSOLUTE", n.math("SUBTRACT", way, 0.5)), 0.05, 0.075), band, colour)
    shade = n.mix(n.smooth(n.math("ABSOLUTE", n.math("SUBTRACT", way, 0.5)), 0.2, 0.3), shade, light)
    return n.finish(shade, 0.3, creases=0.6)


def build(kit):
    skin = plain("#e8c490", 0.45, 12.0, 0.006)
    foot = [((0, 0.45 - 0.09 * i, 0.055 + 0.006 * i), (0.14 + 0.035 * min(i, 5), 0.24, 0.09 + 0.014 * i)) for i in range(9)]
    neck = [((0, -0.36, 0.17), (0.27, 0.26, 0.26)), ((0, -0.42, 0.29), (0.26, 0.24, 0.26)), ((0, -0.45, 0.4), (0.29, 0.27, 0.27))]
    kit.add(kit.blob([*foot, ((0, -0.36, 0.07), (0.33, 0.3, 0.13)), *neck, ((0, -0.02, 0.17), (0.34, 0.4, 0.24))], 0.018, 7, kit.pick(2300, 740, 200)), skin, tint=0.6)
    for x in (-1, 1):
        kit.add(kit.tube([(x * 0.075, -0.45, 0.48), (x * 0.1, -0.47, 0.6), (x * 0.125, -0.48, 0.7)], [0.036, 0.027, 0.032], 14, kit.pick(7, 6, 8)), skin, tint=0.6)
        kit.add(kit.ball((0.14, 0.13, 0.14), 20), skin, at=(x * 0.127, -0.475, 0.735), tint=0.6)
        if kit.detail != "low":
            kit.add(kit.ball((0.06, 0.03, 0.045), 12), plain("#ee9c80", 0.6), at=(x * 0.105, -0.558, 0.4), turn=(0, 0, x * 26), tint=0.6)
    small_eyes(kit, [((x * 0.13, -0.52, 0.742), (x * 0.12, -1, 0)) for x in (-1, 1)], 0.9)
    if kit.detail != "low":
        kit.add(kit.tube([(-0.05, -0.572, 0.385), (0, -0.585, 0.355), (0.05, -0.572, 0.385)], [0.006, 0.01, 0.006], 8, 8), plain("#a45a44", 0.6))

    # The shell: a tube that winds inwards and out to both sides a little, so that it looks the same from left and right.
    turns, along, around = 2.6, kit.pick(96, 44, 22), kit.pick(24, 12, 8)
    centre = Vector((0, 0.14, 0.47))
    vertices, faces, mask = [], [], []
    for i in range(along + 1):
        share = i / along
        angle = 2 * math.pi * turns * share - 1.95
        shrink = 0.5 ** (turns * share * 1.05)
        path, thick = 0.225 * shrink, 0.158 * shrink
        wide = 0.24 * (0.62 + 0.5 * share) if share < 0.8 else 0.24 * 1.02
        middle = centre + Vector((0, math.cos(angle), math.sin(angle))) * path
        out = Vector((0, math.cos(angle), math.sin(angle)))
        for j in range(around + 1):
            a = 2 * math.pi * j / around
            vertices.append(middle + out * (thick * -math.cos(a)) + Vector((1, 0, 0)) * (wide * math.sin(a)))
            mask.append(j / around)
    n = around + 1
    faces = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(along) for j in range(around)]
    data = bpy.data.meshes.new("shell")
    data.from_pydata([tuple(v) for v in vertices], [], faces)
    data.update()
    data.shade_smooth()
    # Outwards: a face at the rim must look away from the middle.
    face = data.polygons[around // 2]
    if face.normal.dot(face.center - centre) < 0:
        data.flip_normals()
    kit.add(data, shell_skin(), mask=mask, tint=0.6, density=0.9)
    for x in (-1, 1):
        kit.add(kit.ball((0.09, 0.12, 0.12), 16), plain("#b85c33", 0.35), at=(x * 0.225, 0.14, 0.47), tint=0.6)
