"""Leaves and straw that several models share."""

import math

from mathutils import Vector

from kit import material


@material
def greenery(n, dark="deep leaf", light="leaf", vein="#c3da88"):
    """A leaf's skin. The mask is 1 along its veins."""
    at = n.attribute("local", vector=True)
    shade = n.mix(n.smooth(n.noise(at, 6.0, 3.0), 0.3, 0.7), dark, light)
    lines = n.attribute("mask")
    shade = n.mix(n.smooth(lines, 0.6, 1.0, 0.0, 0.6), shade, vein)
    return n.finish(shade, 0.52, height=lines, bump=0.004, creases=0.35)


@material
def straw(n, colour="straw", along=(0.5, 11.0, 11.0), fine_share=0.35, detail=2.0, bump=0.028):
    """Packed straw: broad bundles of stalks that run along the part's longest side, with finer ones on top.
    Less fine_share, detail and bump make smaller files, for models that are mostly straw."""
    at = n.attribute("local", vector=True)
    warp = n.add("ShaderNodeTexNoise", output="Color", inputs={"Vector": at, "Scale": 2.6, "Detail": 2.0})
    moved = n.add("ShaderNodeVectorMath", operation="MULTIPLY_ADD", inputs={0: warp, 1: (0.35, 0.35, 0.35), 2: at})
    stalks = n.noise(n.stretch(moved, along), 3.2, detail, 0.5)
    fine = n.noise(n.stretch(moved, along), 7.5, 2.0, 0.3)
    height = n.math("ADD", n.math("MULTIPLY", stalks, 1 - fine_share), n.math("MULTIPLY", fine, fine_share)) if fine_share else stalks
    shade = n.mix(n.smooth(height, 0.36, 0.62), n.darker(colour, 0.66), colour)
    shade = n.mix(n.smooth(height, 0.56, 0.72, 0.0, 0.65), shade, "#f6dc94")
    return n.finish(shade, 0.86, height=height, bump=bump, creases=0.55, edges=0.25)


def blade(kit, length, width, rise=0.3, droop=0.5, rows=9, fold=0.25, ruffle=0.0):
    """A long leaf that starts at the origin, points along +x, arches up and hangs down. Returns it with its mask."""
    rows = kit.steps(rows, 3)
    across = kit.pick((-1, -0.5, 0, 0.5, 1), (-1, 0, 1), (-1, 0, 1))
    vertices, faces, mask = [], [], []
    for i in range(rows + 1):
        share = i / rows
        half = width / 2 * max(0.02, math.sin(math.pi * min(1, 0.12 + share**0.75 * 0.88)))
        height = length * (rise * math.sin(math.pi * 0.75 * share) - droop * share**2.4)
        for place in across:
            wave = ruffle * width * place * place * math.sin(share * 21 + place)
            vertices.append((length * share * (1 - 0.18 * share * droop), place * half, height + abs(place) * half * fold * 2 + wave))
            mask.append(1.0 if place == 0 else 0.0)
    n = len(across)
    for i in range(rows):
        for k in range(n - 1):
            a = i * n + k
            faces.append((a, a + n, a + n + 1, a + 1))
    data = kit.mesh(vertices, faces)
    if data.vertices[n].normal.z < 0:
        data.flip_normals()
    values = [mask[min(range(len(vertices)), key=lambda k: (Vector(vertices[k]) - v.co).length_squared)] for v in data.vertices]
    return data, values


def wisps(kit, shuffle, spots, length=0.12, radius=0.006):
    """Loose stalks. spots are (place, the way out of the surface)."""
    for place, out in spots:
        place, out = Vector(place), Vector(out).normalized()
        lean = Vector([shuffle.uniform(-1, 1) for _ in range(3)])
        way = (out + lean * 0.9).normalized()
        if way.dot(out) < 0.15:
            way = (way + out * 0.5).normalized()
        reach = length * shuffle.uniform(0.6, 1.2)
        end = place + way * reach + Vector((0, 0, -0.25 * reach))
        bar = kit.tube([place - out * 0.03, place + way * reach * 0.55, end], [radius, radius * 0.7], segments=5, along=3)
        kit.add(bar, straw(), density=0.5, shelter=0.3)
