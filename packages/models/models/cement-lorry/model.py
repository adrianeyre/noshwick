"""A cement lorry: a cream cab, a drum with red spiral stripes, a hopper and a chute at the back."""

import math

import bmesh
from mathutils import Matrix

from building_site import beacon, beam, iron, pole
from city import arch, body, glass, lamp, wells, wheels
from kit import metal, paint, plain
from shop import put, spot


def drum(kit, lie, colours):
    """Two bands of colour that wind round the drum. The mesh is twisted with them, so their edges are clean."""
    profile = [(-1.72, 0.5), (-1.6, 0.72), (-1.2, 1.0), (-0.7, 1.16), (-0.2, 1.18), (0.4, 1.06), (1.0, 0.84), (1.5, 0.64), (1.62, 0.6)]
    along, around, twist = kit.pick(40, 24, 12), kit.pick(66, 40, 20), 1.15
    ring = kit.curve([(z, r, 0) for z, r in profile], along)
    groups = [([], []), ([], [])]
    for vertices, _ in groups:
        for i, p in enumerate(ring):
            for k in range(around):
                a = 2 * math.pi * (k / around + twist * i / along)
                vertices.append((p.y * math.cos(a), p.y * math.sin(a), p.x))
    for i in range(along):
        for k in range(around):
            band = int(k / around * 6) % 2
            a, b = i * around + k, i * around + (k + 1) % around
            groups[band][1].append((a, b, b + around, a + around))
    for (vertices, faces), look in zip(groups, colours):
        data = kit.mesh(vertices, faces)
        # Shaded as one smooth skin, although it is in two parts.
        bm = bmesh.new()
        bm.from_mesh(data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
        bm.to_mesh(data)
        bm.free()
        normals = []
        for v in data.vertices:
            near = min(range(along + 1), key=lambda i: abs(ring[i].x - v.co.z))
            one, two = ring[max(0, near - 1)], ring[min(along, near + 1)]
            slope = (two.y - one.y) / (two.x - one.x)
            flat = math.hypot(v.co.x, v.co.y)
            long = math.hypot(1, slope)
            normals.append((v.co.x / flat / long, v.co.y / flat / long, -slope / long))
        inwards = sum(v.normal.x * n[0] + v.normal.y * n[1] for v, n in zip(data.vertices, normals)) < 0
        if inwards:
            data.flip_normals()
        data.shade_smooth()
        data.normals_split_custom_set_from_vertices(normals)
        kit.add(data, look, matrix=lie, tint=0.5)
    put(kit, lie, kit.lathe([(0.0, -1.7), (0.48, -1.71), (0.51, -1.72)], 40), iron(), tint=0.5)
    put(kit, lie, kit.lathe([(0.6, 1.6), (0.65, 1.62), (0.65, 1.7), (0.5, 1.7), (0.42, 1.2)], 48, sharp=50), iron(), tint=0.6)
    put(kit, lie, kit.lathe([(1.08, 0.18), (1.19, 0.2), (1.19, 0.34), (1.05, 0.38)], kit.pick(80, 72, 60), sharp=50), metal("steel", 0.35), tint=0.5)


def build(kit):
    cream, red, dark, steel = paint("cream", 0.28, edges=0.4), paint("barn red", 0.26, edges=0.35), plain("charcoal", 0.5), metal("steel", 0.25)
    spots = [(x, y) for y in (-1.76, 0.85, 1.78) for x in (1.0, -1.0)]
    for x in (-0.45, 0.45):
        kit.add(kit.box((0.16, 5.1, 0.26), 0.03, 2), iron(), at=(x, 0.18, 0.76), tint=0.4)
    kit.add(kit.box((1.7, 3.3, 0.12), 0.03, 2), iron(), at=(0, 0.98, 0.93), tint=0.45)
    wheels(kit, 0.46, 0.38, spots, hub="steel", cap="barn red")
    for x, y in spots[2:]:
        arch(kit, x * 1.02, y, 0.5, 0.05, 0.4)
    # The cab.
    side = [(-2.62, 0.52), (-2.68, 1.35), (-2.6, 1.55), (-2.36, 2.42), (-2.2, 2.56), (-1.3, 2.56), (-1.22, 2.46), (-1.22, 0.52)]
    body(kit, side, 1.18, cream, radius=0.12, steps=5, taper=0.93, waist=1.45, cutters=wells(kit, 0.55, spots[:2], 0.34))
    kit.add(kit.box((1.9, 1.3, 0.26), 0.05, 2), dark, at=(0, -1.9, 0.68), density=0.3)
    for x in (-1, 1):
        arch(kit, x * 1.16, -1.76, 0.54, 0.05, 0.12)
    lean = math.degrees(math.atan2(0.24, 0.87))
    screen = spot((0, -2.5, 2.0), (-lean, 0, 0))
    put(kit, screen, kit.box((2.0, 0.06, 0.8), 0.05, 4), dark, tint=0.4)
    put(kit, screen, kit.box((1.88, 0.06, 0.69), 0.05, 4), glass(), (0, -0.018, 0), tint=0.6)
    for x in (-0.6, 0.12):
        put(kit, screen, kit.tube([(x, -0.055, -0.36), (x + 0.24, -0.06, -0.22), (x + 0.5, -0.055, -0.08)], [0.016, 0.012], segments=8, along=6), dark, tint=0.5)
    kit.add(kit.box((2.36, 0.05, 0.3), 0.024, 3), red, at=(0, -2.665, 1.36), tint=0.55)
    kit.add(kit.box((1.3, 0.07, 0.34), 0.05, 4), dark, at=(0, -2.68, 1.02), tint=0.4)
    for i in range(4):
        kit.add(kit.box((1.2, 0.05, 0.04), 0.016, 2), steel, at=(0, -2.715, 0.91 + 0.075 * i), tint=0.6)
    kit.add(kit.box((2.42, 0.26, 0.3), 0.09, 5), red, at=(0, -2.62, 0.6), tint=0.5)
    kit.add(kit.box((0.56, 0.03, 0.14), 0.012, 2), paint("sunshine", 0.4), at=(0, -2.755, 0.6), tint=0.6)
    beacon(kit, (0, -1.8, 2.55), 0.08)
    for way in (-1, 1):
        lamp(kit, (way * 0.9, -2.7, 1.04), 0.15, turn=(90, 0, 0))
        lamp(kit, (way * 0.85, -2.755, 0.6), 0.075, turn=(90, 0, 0))
        wall = Matrix.Translation((way * 1.185, 0, 0)) @ Matrix.Rotation(way * math.pi / 2, 4, "Z")
        slope = Matrix.Translation((0, 0, 1.45)) @ Matrix.Rotation(-math.atan2(1.18 * 0.07, 1.11), 4, "X") @ Matrix.Translation((0, 0, -1.45))
        pane = [(way * -2.36, 1.6), (way * -1.52, 1.6), (way * -1.52, 2.3), (way * -2.18, 2.3)]
        put(kit, wall @ slope, kit.plate(pane if way > 0 else pane[::-1], 0.05, 0.02, 3), glass(), tint=0.6)
        put(kit, wall, kit.box((1.3, 0.03, 0.3), 0.014, 2), red, (way * -1.94, 0.0, 1.36), tint=0.55)
        put(kit, wall, kit.box((0.18, 0.05, 0.045), 0.014, 2), steel, (way * -1.52, -0.02, 1.14), tint=0.6)
        # Mirrors on arms.
        kit.add(kit.tube([(way * 1.12, -2.42, 2.1), (way * 1.24, -2.52, 2.16)], [0.02, 0.02], segments=8, along=2), dark)
        kit.add(kit.box((0.06, 0.13, 0.36), 0.026, 3), dark, at=(way * 1.26, -2.54, 2.02), tint=0.5)
        lamp(kit, (way * 0.85, 2.72, 0.86), 0.075, colour="#e2402f", turn=(-90, 0, 0))
        kit.add(kit.box((0.07, 0.74, 0.4), 0.03, 3), steel, at=(way * 0.98, -0.58, 0.72), tint=0.5)
    # The drum leans back and turns on a frame at each end.
    lie = spot((0, 0.68, 2.28), (-76, 0, 0))
    drum(kit, lie, (red, cream))
    for x in (-0.55, 0.55):
        beam(kit, (x, -1.0, 0.98), (x * 0.6, -1.02, 1.95), 0.12, 0.14, iron(), 0.025, 0.5)
        beam(kit, (x * 1.25, 1.85, 0.98), (x * 1.1, 2.12, 2.55), 0.12, 0.14, iron(), 0.025, 0.5)
        beam(kit, (x * 1.25, 1.1, 0.98), (x * 1.15, 1.98, 1.9), 0.09, 0.1, iron(), 0.02, 0.45)
    kit.add(kit.box((0.95, 0.24, 0.42), 0.06, 4), iron(), at=(0, -1.08, 1.84), tint=0.45)
    # The hopper on top, the chute below it, and a ladder.
    hopper = kit.lathe([(0.24, -0.3), (0.52, 0.22), (0.56, 0.24), (0.52, 0.27), (0.2, -0.28)], 40, sharp=45)
    kit.add(hopper, red, at=(0, 2.24, 3.28), turn=(-12, 0, 0), scale=(1, 0.75, 1), tint=0.5)
    count = kit.steps(12, 5)
    chute = lambda r: [(r * math.sin(math.pi * (i / count - 0.5)), -r * math.cos(math.pi * (i / count - 0.5))) for i in range(count + 1)]
    trough = chute(0.27) + list(reversed(chute(0.23)))
    kit.add(kit.plate(trough, 1.45, 0.008, 1), steel, matrix=spot((0, 2.45, 1.75), (52, 0, 0)), tint=0.5)
    kit.add(kit.box((0.5, 0.3, 0.3), 0.05, 3), iron(), at=(0, 2.14, 2.3), tint=0.5)
    for x in (0.62, 0.92):
        pole(kit, (x, 2.62, 0.95), (x, 2.36, 3.05), 0.026, steel, (10, 6, 4))
    for i in range(kit.pick(8, 7, 4)):
        s = (i + 0.7) / kit.pick(8, 7, 4)
        pole(kit, (0.62, 2.62 - 0.26 * s, 0.95 + 2.1 * s), (0.92, 2.62 - 0.26 * s, 0.95 + 2.1 * s), 0.02, steel, (8, 5, 3))
    kit.add(kit.box((2.0, 0.12, 0.26), 0.04, 3), iron(), at=(0, 2.66, 0.84), tint=0.5)
    # A water tank beside the drum.
    kit.add(kit.rod(0.26, 0.86, 32, 0.07), cream, at=(-0.86, -0.62, 1.28), turn=(90, 0, 0), tint=0.6)
