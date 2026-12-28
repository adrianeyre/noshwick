"""Shells, joints, screens, cogs and bolts that the Robot factory's models share."""

import math

import bpy
from mathutils import Matrix, Vector

from harbour import rounded
from kit import metal, paint, plain, rubber
from shop import HERE, put, spot
from snow import nub

RED, BLUE, YELLOW, TEAL, WHITE, DARK = "barn red", "#3f7fb8", "sunshine", "#3f9f98", "#f3ede0", "#4a4552"


def shell(colour, roughness=0.26):
    return paint(colour, roughness, edges=0.45)


def steel(roughness=0.34):
    return metal("steel", roughness, 0.8)


def glow(colour="#8fe0d8", roughness=0.12):
    """A lamp or a lit eye: pale, smooth paint, because the palette has no neon."""
    return paint(colour, roughness, edges=0)


def block(kit, size, radius, steps=4):
    """A box whose edges are round enough to change its outline, so that they stay cut off at low detail too."""
    data = kit.box(size, radius, steps)
    if kit.detail != "low":
        return data
    data.attributes.remove(data.attributes["sharp_edge"])
    return kit.modified(data, ("BEVEL", {"width": min(radius, min(size) * 0.45), "segments": 1, "limit_method": "ANGLE", "angle_limit": math.radians(30), "harden_normals": True}))


def smile(kit, base, r, y, z, look, thick=0.016, drop=0.7):
    """A smile that faces -y. Its middle hangs `drop` of its half-width below its ends."""
    points = [(r * math.sin(math.radians(a)), y, z - r * drop * math.cos(math.radians(a))) for a in range(-70, 71, kit.pick(20, 20, 35))]
    put(kit, base, kit.tube(points, [thick, thick], 8, 12), look, shelter=0.2, tint=0.6)


def cog(kit, base, radius, thick, look, teeth=12, hub=None, hole=0.2, deep=0.16):
    """A cog that lies on z = 0 with its axle along z."""
    points = []
    per = 2 * math.pi / teeth
    for i in range(teeth):
        a = per * i
        for share, r in ((-0.32, 1 - deep), (-0.2, 1.0), (0.2, 1.0), (0.32, 1 - deep)):
            points.append((radius * r * math.cos(a + share * per), radius * r * math.sin(a + share * per)))
    shape = kit.plate(points, thick, thick * 0.12, kit.pick(2, 1, 1))
    put(kit, base @ spot((0, 0, thick / 2), (90, 0, 0)), shape, look, tint=0.5)
    put(kit, base, kit.lathe([(radius * hole, -0.01), (radius * 0.42, -0.01), (radius * 0.42, thick * 1.24), (radius * 0.36, thick * 1.36), (radius * hole, thick * 1.36), (radius * hole, thick * 1.1)], 30, sharp=50), hub or steel(), tint=0.6)
    put(kit, base, kit.lathe([(0.0, thick * 1.12), (radius * hole * 1.02, thick * 1.12)], 20), paint(DARK, 0.5), tint=0.3)
    if kit.detail != "low" and radius > 0.3:
        for i in range(5):
            a = 2 * math.pi * i / 5
            put(kit, base @ spot((radius * 0.62 * math.cos(a), radius * 0.62 * math.sin(a), thick)), kit.lathe([(0.0, 0.012), (radius * 0.1, 0.012), (radius * 0.12, 0.0), (0.0, 0.0)], 16, sharp=50), paint(DARK, 0.5), tint=0.4, density=0.7)


def bolts(kit, base, places, radius=0.04, look=None):
    """Bolt heads that stand out of -y."""
    if kit.detail == "low":
        return
    for x, z in places:
        put(kit, base @ spot((x, 0, z), (90, 0, 0)), kit.lathe([(0.0, radius * 0.7), (radius * 0.7, radius * 0.6), (radius, 0.0), (0.0, 0.0)], 8, sharp=30), look or steel(), tint=0.6, density=0.6)


def screen(kit, base, wide, high, look=None, frame=DARK, rim=0.05, radius=0.08, thick=0.06, tint=0.6):
    """A screen with a rim that faces -y."""
    corner = lambda w, h, r: rounded([(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)], min(r, w / 2.1, h / 2.1), kit.pick(4, 2, 1))
    put(kit, base, kit.plate(corner(wide + rim * 2, high + rim * 2, radius + rim * 0.7), thick, thick * 0.24, 2), paint(frame, 0.35), tint=0.5)
    put(kit, base, kit.plate(corner(wide, high, radius), thick * 0.6, 0.006, 1), look or paint("#2f4a5a", 0.1, edges=0), (0, -thick * 0.32, 0), tint=tint)


def face(kit, base, wide, high, eyes=0.13, smiling=True, colour="#8fe0d8", frame=DARK):
    """A friendly face on a screen: two lit eyes and a smile."""
    screen(kit, base, wide, high, frame=frame)
    lit = glow(colour)
    for side in (-1, 1):
        put(kit, base, nub(kit, (eyes, 0.05, eyes * 1.25), 18), lit, (side * wide * 0.23, -0.045, high * 0.12), density=1.6, shelter=0.2, tint=0.6)
    if smiling:
        smile(kit, base, wide * 0.13, -0.055, -high * 0.12, lit)


def joint(kit, at, radius, wide, look, axis="X"):
    """A round joint with a cap on both sides."""
    turn = (0, 90, 0) if axis == "X" else (90, 0, 0) if axis == "Y" else (0, 0, 0)
    b = spot(at, turn)
    put(kit, b, kit.lathe([(0.0, -wide / 2), (radius * 0.84, -wide / 2), (radius, -wide / 2 + radius * 0.14), (radius, wide / 2 - radius * 0.14), (radius * 0.84, wide / 2), (0.0, wide / 2)], 32, sharp=40), look, tint=0.5)
    for way in (-1, 1) if kit.detail != "low" else ():
        put(kit, b @ spot((0, 0, way * wide / 2), (0 if way > 0 else 180, 0, 0)), kit.lathe([(0.0, 0.03), (radius * 0.4, 0.028), (radius * 0.52, 0.0), (0.0, 0.0)], 22, sharp=50), steel(), tint=0.6, density=0.8)


def bellows(kit, points, radius, look=None, folds=8):
    """A ribbed rubber sleeve, or a hose."""
    path = kit.curve([Vector(p) for p in points], folds * 2)
    look = look or rubber("#4a4552")
    if kit.detail == "low":
        put(kit, HERE, kit.tube([tuple(p) for p in path], [radius, radius], 10, max(2, folds // 2)), look, tint=0.4)
        return
    put(kit, HERE, kit.tube([tuple(p) for p in path], [radius * 0.82, radius * 0.82], 14, folds * 2), look, tint=0.3)
    for i in range(1, len(path) - 1, 1):
        way = (path[i + 1] - path[i - 1]).normalized()
        put(kit, Matrix.Translation(path[i]) @ way.to_track_quat("Z", "Y").to_matrix().to_4x4(), kit.ring(radius * 0.86, radius * 0.3, 20, 8), look, tint=0.5, density=0.7)


def hazard(kit, base, wide, high, thick=0.03):
    """A yellow and dark striped plate that faces -y."""

    put(kit, base, kit.box((wide, thick, high), 0.008, 1), paint(YELLOW, 0.45), tint=0.5)
    count = max(2, round(wide / (high * 1.5)))
    step = wide / count
    for i in range(count):
        x = -wide / 2 + step * (i + 0.5)
        lean = min(step * 0.3, high * 0.5)
        outline = [(x - step * 0.25 - lean / 2, -high / 2), (x + step * 0.22 - lean / 2, -high / 2), (x + step * 0.22 + lean / 2, high / 2), (x - step * 0.25 + lean / 2, high / 2)]
        if kit.detail == "low":
            # Only their fronts, because from far away their edges can't be seen.
            data = bpy.data.meshes.new("part")
            data.from_pydata([(px, -thick * 0.62, pz) for px, pz in outline], [], [(0, 1, 2, 3)])
        else:
            data = kit.plate(outline, thick * 1.15, 0.004, 1)
        put(kit, base, data, paint(DARK, 0.5), tint=0.4, density=0.7)


def vents(kit, base, wide, high, count=4, look=None):
    for i in range(count) if kit.detail != "low" else ():
        put(kit, base, kit.box((wide, 0.03, high / count * 0.45), 0.01, 1), look or paint(DARK, 0.6), (0, 0, high * ((i + 0.5) / count - 0.5)), tint=0.3, density=0.7)


def antenna(kit, at, high, colour=RED, radius=0.02):
    x, y, z = at
    put(kit, HERE, kit.tube([(x, y, z), (x, y, z + high)], [radius * 1.3, radius], 8, 1), steel(), tint=0.5)
    put(kit, spot((x, y, z + high)), nub(kit, (radius * 5, radius * 5, radius * 5), 14), shell(colour), tint=0.6)


def gripper(kit, base, size, look, metal_look=None):
    """A hand with three fingers that reaches down from z = 0."""
    fingers = metal_look or steel()
    put(kit, base, kit.lathe([(0.0, 0.0), (size * 0.3, 0.0), (size * 0.36, -size * 0.08), (size * 0.36, -size * 0.3), (size * 0.24, -size * 0.38), (0.0, -size * 0.38)], 26, sharp=45), look, tint=0.5)
    for i in range(3):
        b = base @ spot((0, 0, -size * 0.28), (0, 0, 120 * i + 90))
        put(kit, b, kit.tube([(size * 0.24, 0, 0), (size * 0.5, 0, -size * 0.24), (size * 0.42, 0, -size * 0.56), (size * 0.2, 0, -size * 0.72)], [size * 0.1, size * 0.09, size * 0.06], 12, 10), fingers, tint=0.5)
