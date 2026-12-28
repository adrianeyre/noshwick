"""What is worn on the face: places on the skin that follow every face and expression, and the shapes of facial hair,
glasses and hearing aids."""

import math

import numpy as np
from head import coil, lock, lock_sides, strands, way
from kit import paint, plain
from mathutils import Vector
from mathutils.interpolate import poly_3d_calc

import person
from avatar import NEUTRAL

# Inside the head, level with the top lip. Facial hair is laid out by direction from here.
MIDDLE = Vector((0, -0.07, 1.15))

# What a part that moves with the face's expressions says about itself.
MOVING = {"face": "moving", "extras": {"expressions": list(person.EXPRESSIONS)}}


def pin(kit, start, direction, most=1.0):
    """The place where a line meets the average face, as the skin's points and how much each counts. It moves with the
    skin, so what is put there fits every face, body shape and expression."""
    start, direction = Vector(start), Vector(direction).normalized()

    def find():
        spot, _, index, _ = kit.first.tree("body").ray_cast(start, direction, most)
        corners = list(dict.fromkeys(person.DATA["faces/body"][index].tolist()))
        return corners, poly_3d_calc([Vector(person.average()[i]) for i in corners], spot)

    corners, shares = kit.keep(("pin", *(round(v, 5) for v in (*start, *direction))), find)
    points = [Vector(kit.body[i]) for i in corners]
    out = sum((Vector(kit.normals()[i]) * share for i, share in zip(corners, shares)), Vector()).normalized()
    return sum((p * share for p, share in zip(points, shares)), Vector()), out


def in_front(kit, x, z):
    return pin(kit, (x, -1, z), (0, 1, 0))


def beside(kit, side, y, z):
    """A place on the side of the head. It starts close, so that a hand is never in the way."""
    return pin(kit, (side * 0.24, y, z), (-side, 0, 0))


def patch(kit, turns, top, bottom, thick, *, across, down, hang=0.0, combed=0):
    """Hair over the jaw. top and bottom are its edges as tilts, and thick how far it stands out, each a table of
    turns and values. Its edges go just under the skin. combed divides it into that many broad locks."""
    across, down = kit.pick(*across), kit.pick(*down)
    rows, local = [], []
    for i in range(down + 1):
        v = i / down
        row = []
        for j in range(across + 1):
            u = j / across * 2 - 1
            turn = u * turns
            place = abs(turn)
            high, low = np.interp(place, *top), np.interp(place, *bottom)
            tilt = high + (low - high) * v
            aim = way(turn, tilt)
            spot, out = pin(kit, MIDDLE + aim * 0.2, -aim)
            edge = min(1.0, 2.6 * v, 3.4 * (1 - v)) * min(1.0, (1 - abs(u)) * 7)
            lift = np.interp(place, *thick) * edge ** 0.6
            if combed and kit.detail != "low":
                lift *= 0.72 + 0.28 * abs(math.sin(math.pi * combed * (u + 0.12 * v) / 2))
            spot = spot + (out * 0.6 + aim * 0.4).normalized() * (lift - 0.003)
            # A long beard hangs below the chin.
            spot.z -= hang * lift * max(0.0, math.cos(math.radians(turn))) * v
            row.append(spot)
            local.append((v * 0.12, u * 0.2, 0))
        rows.append(row)
    data = kit.sheet(rows, closed=False)
    obj = kit.add(data, strands(75.0, 0.0022), part="beard", zone="hair", bones="head", faces=Vector((0, -1, -0.4)), tint=0.45, density=1.0)
    if kit.average:
        for place, point in zip(obj.data.attributes["local"].data, local):
            place.vector = point


def moustache(kit, spots, widths, thick=0.6, lift=0.004):
    """A lock of hair from under the nose to each side."""
    for side in (-1, 1):
        path, out = [], []
        for x, z in spots:
            spot, up = in_front(kit, side * x, z)
            path.append(spot + up * lift)
            out.append(up)
        data = lock(kit, path, widths, thick, segments=10, along=kit.pick(11, 12, 14), out=out)
        kit.add(data, strands(75.0, 0.0022), part="beard", zone="hair", bones="head", tint=0.45, density=1.4)


# Glasses.

def eye(kit, side):
    ball = kit.body[np.unique(person.DATA[f"faces/helper-{'l' if side > 0 else 'r'}-eye"])]
    return Vector((ball.max(0) + ball.min(0)) / 2)


def spectacles(kit, outline, thick=0.0045, bridge=0.006):
    """Glasses with lenses of a shape. outline gives a point of the left lens, from the middle of the eye, for an angle:
    0 is towards the ear, and 90 up."""
    frame = paint(NEUTRAL, 0.28, edges=0)
    count = kit.pick(26, 14, 8)
    nose, _ = in_front(kit, 0, 1.245)

    def front(x):
        """How far forward the front is. It curves round the face."""
        return nose.y - 0.011 + 1.9 * x * x

    hinges = {}
    for side in (-1, 1):
        middle = eye(kit, side) + Vector((side * 0.003, 0, 0))
        loop = []
        for i in range(count):
            x, z = outline(2 * math.pi * i / count)
            at = middle.x + side * x
            loop.append(Vector((at, front(at), middle.z + z)))
        centre = sum(loop, Vector()) / count
        # In the simplest version the rim is flat and has no lens, which would be a few pixels wide.
        around = kit.pick(5, 4, 2)
        rows = []
        for i, spot in enumerate([*loop, loop[0]]):
            along = (loop[(i + 1) % count] - loop[(i - 1) % count]).normalized()
            out = spot - centre
            out = (out - along * out.dot(along)).normalized()
            up = along.cross(out)
            size = thick * kit.pick(1, 1.1, 1.3)
            rows.append([spot + (out * math.cos(a) + up * math.sin(a)) * size for a in (2 * math.pi * k / around for k in range(around))])
        flat = kit.detail == "low"
        kit.add(kit.sheet(rows, closed=not flat), frame, part="glasses", zone="frames", bones="head", density=1.2, faces=Vector((0, -1, 0)) if flat else "out", tint=0.5, shelter=0.4)
        if not flat:
            # The lens bulges a little, so that it catches the light.
            rings = kit.pick(2, 1, 1)
            rows = [[centre.lerp(spot, share) + Vector((0, -0.003 * (1 - share * share), 0)) for spot in loop] for share in [1 - r / rings * 0.98 for r in range(rings)]]
            kit.add(kit.fan(rows, centre + Vector((0, -0.003, 0))), paint("#dff1f7", 0.05, edges=0), part="glass", bones="head", density=0.3, faces=Vector((0, -1, 0)), tint=0.5, shelter=0)
        hinges[side] = max(loop, key=lambda spot: side * spot.x + spot.z * 0.55)

    sides = kit.pick(5, 4, 3)
    inner = [eye(kit, side) + Vector((-side * (outline(math.pi)[0] * -1 - 0.003), 0, 0.012)) for side in (-1, 1)]
    ends = [Vector((spot.x, front(spot.x), spot.z)) for spot in inner]
    arch = (ends[0] + ends[1]) / 2 + Vector((0, -0.002, 0.007))
    kit.add(coil(kit, [ends[0], arch, ends[1]], [bridge * 0.8, bridge, bridge * 0.8], sides, kit.pick(6, 2, 1)), frame, part="glasses", zone="frames", bones="head", tint=0.5, shelter=0.4)
    for side in (-1, 1):
        # Each arm goes back over the ear, and turns down behind it.
        hinge = hinges[side]
        path = [hinge + Vector((-side * 0.002, 0, 0))]
        for y, z, lift in ((-0.165, 1.259, 0.013), (-0.11, 1.257, 0.009), (-0.045, 1.256, 0.0075), (-0.012, 1.25, 0.007), (0.012, 1.222, 0.004)):
            spot, _ = beside(kit, side, y, z)
            path.append(spot + Vector((side * lift, 0, 0)))
        kit.add(coil(kit, path, [0.0062, 0.0058, 0.005, 0.0045, 0.0045, 0.001], sides, kit.pick(10, 5, 2)), frame, part="glasses", zone="frames", bones="head", tint=0.5, shelter=0.4)


# Hearing aids.

def behind_ear(kit, side, size=1.0):
    """The part that sits behind the ear, and the hook that goes over it. Returns where the hook ends, by the ear canal."""
    part, shell = "left" if side > 0 else "right", paint(NEUTRAL, 0.3, edges=0)
    at = lambda y, z, lift: beside(kit, side, y, z)[0] + Vector((side * lift, 0, 0))
    body = [at(0.0, 1.262, 0.010), at(0.014, 1.245, 0.013), at(0.02, 1.222, 0.013), at(0.016, 1.196, 0.012), at(0.008, 1.178, 0.01)]
    kit.add(coil(kit, body, [v * size for v in (0.002, 0.0115, 0.0135, 0.013, 0.002)], kit.pick(9, 4, 3), kit.pick(9, 4, 2)), shell, part=part, zone="hearing", bones="head", density=1.6, tint=0.5, shelter=0.4)
    return part, shell, at


def tubing(kit, part, path, size, colour="#e9eef0"):
    kit.add(coil(kit, path, [size] * len(path), kit.pick(5, 3, 3), kit.pick(10, 4, 1)), plain(colour, 0.3), part=part, bones="head", tint=0.5, shelter=0.3)
