"""A round hedgehog that looks up, with a coat of short, soft spines."""

import random

from mathutils import Matrix, Vector

from garden import bead, small_eyes
from kit import material, paint, plain
from shop import spot, stock


@material
def spine(n, dark="#6b4630", light="#f0d3a2"):
    """The mask runs from the root of a spine to its tip."""
    return n.finish(n.mix(n.smooth(n.attribute("mask"), 0.35, 0.95), dark, light), 0.65, creases=0)


def build(kit):
    shuffle = random.Random(5)
    fur, skin = plain("#e9c08d", 0.8, 18.0, 0.004), plain("#d99a72", 0.7)
    face = [((0, -0.27, 0.27), (0.42, 0.34, 0.38)), ((0, -0.4, 0.23), (0.27, 0.26, 0.24)), ((0, -0.49, 0.225), (0.15, 0.17, 0.14)), ((0, 0.05, 0.22), (0.58, 0.8, 0.36))]
    kit.add(kit.blob(face, 0.018, 7, kit.pick(2200, 700, 170)), fur, tint=0.6)
    kit.add(kit.ball((0.1, 0.085, 0.08), 18), paint("#3a2624", 0.16, edges=0), at=(0, -0.575, 0.255), tint=0.5)
    small_eyes(kit, [((x * 0.112, -0.408, 0.315), (x * 0.45, -1, 0)) for x in (-1, 1)], 0.82)
    for x in (-1, 1):
        kit.add(kit.ball((0.11, 0.05, 0.115), kit.pick(16, 16, 8)), skin, at=(x * 0.19, -0.3, 0.44), turn=(-20, x * 20, x * 14), tint=0.6)
        for y in (-0.24, 0.27):
            kit.add(kit.blob([((x * 0.17, y, 0.09), (0.14, 0.16, 0.14)), ((x * 0.18, y - 0.05, 0.035), (0.14, 0.18, 0.07))], 0.012, 4, kit.pick(420, 160, 40)), skin, tint=0.5)
    if kit.detail != "low":
        kit.add(kit.tube([(-0.05, -0.545, 0.185), (0, -0.55, 0.168), (0.05, -0.545, 0.185)], [0.006, 0.008, 0.006], 6, 8), plain("#8a4f3a", 0.7))
    # The coat: a dome of overlapping spines that starts behind the ears.
    centre, radii = Vector((0, 0.08, 0.27)), Vector((0.345, 0.42, 0.36))
    core = kit.ball(tuple(r * 2 for r in radii), 32)
    for v in core.vertices:
        v.co.z = max(v.co.z, 0.07 - centre.z)
    kit.add(core, plain("#6b4630", 0.9), at=centre, density=0.4, tint=0.4, shelter=0)
    long = kit.pick(0.15, 0.18, 0.22)

    def make(base):
        r = kit.pick(0.022, 0.034, 0.05)
        data = bead(kit, (r * 2, r * 2, long), (5, 4, 3), (2, 2, 1))
        kit.add(data, spine("#6b4630" if kit.detail != "low" else "#8f6a48"), mask=[v.co.z / long for v in data.vertices], matrix=base, tint=0.5, density=0.8)

    places = []
    for way in kit.on_surface(kit.pick(560, 270, 120), seed=8):
        point = centre + Vector([way[i] * radii[i] for i in range(3)])
        if point.z < 0.17 or (point.y < -0.16 - 0.1 * (point.z - 0.3) and point.z < 0.62 and point.y < -0.2):
            continue
        out = Vector([way[i] / radii[i] for i in range(3)]).normalized()
        lean = (out * 0.75 + Vector((0, 0.75, -0.12)) + Vector([shuffle.uniform(-0.12, 0.12) for _ in range(3)])).normalized()
        places.append(Matrix.Translation(point - out * 0.02) @ lean.to_track_quat("Z", "Y").to_matrix().to_4x4() @ Matrix.Scale(shuffle.uniform(0.75, 1.0), 4))
    stock(kit, make, places)
