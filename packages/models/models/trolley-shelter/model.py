"""A shelter from a car park, with two rows of trolleys pushed together under a curved roof."""

import math

from mathutils import Matrix

from kit import metal, material, paint, plain, rubber
from city import stone
from shop import HERE, put, spot, stick, stock, wrap


@material
def roofing(n):
    """Pale sheets with ribs along the slope."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    ribs = n.math("PINGPONG", n.math("ADD", n.math("MULTIPLY", split.outputs[0], 5.0), 50.0), 0.5)
    shade = n.mix(n.smooth(ribs, 0.08, 0.2), "#7fb2d6", "#a9d3df")
    return n.finish(shade, 0.18, height=n.smooth(ribs, 0.05, 0.22), bump=0.01, creases=0.3)


def cart(kit, base):
    """An empty trolley, simple enough to repeat ten times. It faces +x."""
    steel, red = metal("steel", 0.3, 0.8), paint("barn red", 0.3)
    bar = lambda a, b, r=0.014: put(kit, base, stick(kit, a, b, r), steel, tint=0.6, density=0.7)
    low, high = 0.62, 1.14
    corners = lambda z: [(-0.42, -0.42), (0.46, -0.32), (0.46, 0.32), (-0.42, 0.42)] if z > 0.9 else [(-0.36, -0.36), (0.4, -0.27), (0.4, 0.27), (-0.36, 0.36)]
    for z in kit.pick((low, 0.79, 0.96, high), (low, 0.8, 0.97, high), (low, high)):
        t = (z - low) / (high - low)
        ring = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z) for a, b in zip(corners(low), corners(high))]
        for a, b in zip(ring, ring[1:] + ring[:1]):
            bar(a, b, 0.02 if z in (low, high) else 0.009)
    for i in range(kit.pick(7, 5, 3)):
        t = i / (kit.pick(7, 5, 3) - 1)
        for side in (-1, 1):
            bar((-0.36 + 0.76 * t, side * (0.36 - 0.09 * t), low), (-0.42 + 0.88 * t, side * (0.42 - 0.1 * t), high), 0.009)
    for i in range(kit.pick(4, 3, 0)):
        t = (i + 1) / (kit.pick(4, 3, 1) + 1) * 2 - 1
        bar((0.4, 0.27 * t, low), (0.46, 0.32 * t, high), 0.009)
        bar((-0.36, 0.36 * t, low), (0.4, 0.27 * t, low), 0.009)
    for side in (-1, 1):
        bar((-0.55, side * 0.42, 1.28), (-0.42, side * 0.4, 0.9), 0.026)
        bar((-0.42, side * 0.4, 0.9), (-0.46, side * 0.4, 0.26), 0.026)
        bar((-0.46, side * 0.4, 0.26), (0.42, side * 0.28, 0.28), 0.024)
        for x, y in ((-0.42, 0.4), (0.4, 0.28)):
            if kit.detail == "low":
                put(kit, base, stick(kit, (0, 0, -0.03), (0, 0, 0.03), 0.11), rubber(), (x, side * y, 0.1), (90, 0, 0), tint=0.5)
                continue
            put(kit, base, wrap(kit, [(0.0, 0.03), (0.09, 0.03), (0.1, 0.0), (0.09, -0.03), (0.0, -0.03)] if kit.detail == "high" else [(0.0, 0.03), (0.1, 0.03), (0.1, -0.03), (0.0, -0.03)], kit.pick(16, 9, 5)), rubber(), (x, side * y, 0.1), (90, 0, 0), tint=0.5)
            bar((x, side * y, 0.12), (x, side * y, 0.27), 0.022)
    put(kit, base, kit.rod(0.036, 0.86, 14) if kit.detail == "high" else stick(kit, (0, 0, -0.43), (0, 0, 0.43), 0.04), red, (-0.56, 0, 1.3), (90, 0, 0), tint=0.55)


def build(kit):
    blue, steel, cream = paint("sky", 0.32, edges=0.5), metal("steel", 0.3, 0.8), paint("cream", 0.36)
    kit.add(kit.box((4.96, 2.74, 0.1), 0.03, 3), stone("#cfc3ae"), at=(0, 0, 0.05), tint=0.5)
    # Posts at the corners and the middle, with rails between them.
    for y in (-1.25, 1.25):
        for x in (-2.3, 0, 2.3):
            kit.add(kit.box((0.12, 0.12, 2.42), 0.026, 3), blue, at=(x, y, 1.3), tint=0.5)
            kit.add(kit.box((0.24, 0.24, 0.05), 0.014, 2), steel, at=(x, y, 0.12), tint=0.5)
        for z in (0.45, 0.85, 1.25):
            kit.add(kit.rod(0.032, 4.6, 14), steel, at=(0, y, z), turn=(0, 90, 0), tint=0.6)
        kit.add(kit.box((4.8, 0.12, 0.13), 0.026, 3), blue, at=(0, y, 2.46), tint=0.55)
    kit.add(kit.box((4.5, 0.05, 0.05), 0.014, 1), steel, at=(0, 0, 0.6), tint=0.5)
    for x in (-2.2, 2.2):
        kit.add(kit.box((0.06, 0.06, 0.6), 0.014, 2), steel, at=(x, 0, 0.35), tint=0.5)
    # The curved roof on three hoops.
    count = kit.pick(22, 12, 6)
    arc = [(1.38 * math.cos(math.pi * (1 - i / count)), 2.5 + 0.44 * math.sin(math.pi * i / count) ** 0.8) for i in range(count + 1)]
    lie = Matrix.Rotation(math.pi / 2, 4, "Z")
    kit.add(kit.plate(arc + [(y * 0.98, z - 0.035) for y, z in reversed(arc)], 4.94, 0.01, 1), roofing(), matrix=lie, tint=0.5)
    for x in (-2.42, 0, 2.42):
        kit.add(kit.plate([(y * 1.005, z + 0.02) for y, z in arc] + [(y * 0.94, z - 0.1) for y, z in reversed(arc)], 0.1, 0.016, 2), blue, matrix=Matrix.Translation((x, 0, 0)) @ lie, tint=0.5)
    # A round sign with a trolley on it at each end of both sides.
    for side in (0, 180):
        for x in (-1.15, 1.15):
            face = spot((0, 0, 0), (0, 0, side)) @ Matrix.Translation((x, -1.33, 2.02))
            put(kit, face, kit.rod(0.3, 0.05, 44, 0.014), blue, turn=(90, 0, 0), tint=0.5)
            put(kit, face, kit.rod(0.255, 0.02, 40, 0.006), cream, (0, -0.022, 0), (90, 0, 0), tint=0.7)
            put(kit, face, kit.plate([(-0.13, 0.06), (0.13, 0.085), (0.1, -0.06), (-0.1, -0.06)], 0.02, 0.006, 1), blue, (0.01, -0.034, 0.02), tint=0.55)
            put(kit, face, kit.box((0.09, 0.02, 0.024), 0.006, 1), blue, (-0.155, -0.034, 0.1), (0, 20, 0), tint=0.55)
            for w in kit.pick((-0.06, 0.08), (-0.06, 0.08), ()):
                put(kit, face, kit.rod(0.028, 0.02, 16, 0.005), blue, (w, -0.034, -0.095), (90, 0, 0), tint=0.55)
    stock(kit, lambda b: cart(kit, b), [spot((-1.5 + 0.42 * i, y, 0.1), (0, 0, 0 if y < 0 else 180)) if y < 0 else spot((1.5 - 0.42 * i, y, 0.1), (0, 0, 180)) for y, n in ((-0.62, 7), (0.62, 5)) for i in range(n)])
