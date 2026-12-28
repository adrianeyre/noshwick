"""The head's own measurements, which hair and headwear share. The skull is the same for every face and body shape."""

import functools
import math

import numpy as np
from kit import material
from mathutils import Vector, noise

import person
from avatar import NEUTRAL


@functools.cache
def measures():
    points = person.average()
    skull = points[person.BODY][person.headness()[person.BODY] > 0.9]
    top = skull[:, 2].max()
    eye = points[np.unique(person.DATA["faces/helper-l-eye"])].mean(0)
    crown = skull[skull[:, 2] > eye[2] + 0.06]
    centre = Vector((0, (crown[:, 1].min() + crown[:, 1].max()) / 2, eye[2] + 0.075))
    return {"top": top, "eye": Vector(eye), "centre": centre}


def way(turn, tilt):
    """A direction from the middle of the skull. Turn 0 faces the front, and 90 the Avatar's left. Tilt 90 is straight up."""
    t, u = math.radians(turn), math.radians(tilt)
    return Vector((math.sin(t) * math.cos(u), -math.cos(t) * math.cos(u), math.sin(u)))


def scalp(kit, turn, tilt, lift=0.0):
    """A point on the head in a direction from the middle of the skull. It follows the head when a body shape moves it."""
    def find():
        centre = measures()["centre"]
        spot, _, _, _ = kit.first.tree("body").ray_cast(centre, way(turn, tilt), 0.6)
        return (spot - centre).length
    # Kept from the average body, because the skull is the same shape in all of them.
    reach = kit.keep(("scalp", round(turn, 3), round(tilt, 3)), find)
    return moved(kit) + measures()["centre"] + way(turn, tilt) * (reach + lift)


def moved(kit):
    """How far a body shape moves the whole head."""
    return Vector(kit.joints["head"] - kit.first.joints["head"])


# Headwear sits on this line: its height above the middle of the skull at the front, side and back.
HAT_LINE = (0.012, -0.004, -0.03)


def hat_line(turn):
    """The tilt of the hat line in a direction."""
    front, side, back = HAT_LINE
    share = (1 - math.cos(math.radians(turn))) / 2
    rise = front * (1 - share) ** 2 + 2 * side * share * (1 - share) + back * share**2
    return math.degrees(math.atan2(rise, 0.2))


def hairline(turn):
    """How far down hair grows in a direction, as a tilt: over the forehead, above the ears and down to the nape."""
    turn = abs((turn + 180) % 360 - 180)
    return float(np.interp(turn, [0, 25, 48, 62, 80, 100, 118, 140, 180], [27, 24, 6, -22, -14, -10, -38, -48, -50]))


@material
def strands(n, fine=46.0, depth=0.0035):
    """Hair in broad strands that run along each lock."""
    at = n.attribute("local", vector=True)
    broad = n.noise(n.stretch(at, (1.2, fine * 0.4, fine * 0.4)), 3.0, 2.0)
    thin = n.noise(n.stretch(at, (1.6, fine, fine)), 3.0, 2.0)
    height = n.math("ADD", n.math("MULTIPLY", broad, 0.65), n.math("MULTIPLY", thin, 0.35))
    shade = n.mix(n.smooth(height, 0.3, 0.65), "#bdb6b4", "#f2f0ee")
    return n.finish(shade, n.smooth(thin, 0.3, 0.7, 0.42, 0.6), height=height, bump=depth, creases=0.75)


def lock_sides(kit, segments=8):
    return kit.pick(segments, 5, 3)


def lock(kit, path, widths, thick=0.5, segments=8, along=12, *, out):
    """A tapered, flattened lock of hair along a curve. out is the way that its flat side faces at each point."""
    along, around = kit.pick(along, max(4, along // 2), 3), lock_sides(kit, segments)
    line = kit.curve(path, along)
    facing = kit.curve(out, along)
    rows = []
    for i, spot in enumerate(line):
        share = i / along
        place = share * (len(widths) - 1)
        k = min(int(place), len(widths) - 2)
        width = widths[k] + (widths[k + 1] - widths[k]) * (place - k)
        heading = (line[min(i + 1, along)] - line[max(i - 1, 0)]).normalized()
        up = (facing[i] - heading * facing[i].dot(heading)).normalized()
        side = heading.cross(up)
        rows.append([spot + side * math.cos(a) * width + up * math.sin(a) * width * thick for a in [2 * math.pi * j / around for j in range(around)]])
    return kit.sheet(rows)


def tuck(kit, points):
    """Where hair goes under headwear: flat against the head above the hat line, and untouched below it."""
    centre = measures()["centre"] + moved(kit)
    result = points.copy()
    for i, p in enumerate(points):
        out = Vector(p) - centre
        turn = math.degrees(math.atan2(out.x, -out.y))
        tilt = math.degrees(math.asin(max(-1, min(1, out.normalized().z))))
        share = max(0.0, min(1.0, (tilt - hat_line(turn) + 9) / 12))
        if share > 0:
            near = (scalp(kit, round(turn / 6) * 6, max(-60, min(88, round(tilt / 6) * 6))) - centre).length + 0.002
            result[i] = Vector(p).lerp(centre + out.normalized() * min(near, out.length), share)
    return result


def add_hair(kit, data, surface, around=0, **options):
    """Adds a piece of hair, which lies flat when it is built for wearing under headwear. around is how many points
    each ring of a lock has."""
    if kit.fits("covered"):
        points = np.empty(len(data.vertices) * 3)
        data.vertices.foreach_get("co", points)
        data.vertices.foreach_set("co", tuck(kit, points.reshape(-1, 3)).ravel())
    obj = kit.add(data, surface, part="hair", zone="hair", bones="head", **options)
    if around and kit.average:
        # Strands run along the lock however it bends, so the material is told how far along and around it each point is.
        spots = [Vector(p) for p in kit.pieces[-1]["points"][: len(data.vertices) // around * around]]
        shift = Vector([kit.random.uniform(-9, 9) for _ in range(3)])
        local, length = data.attributes["local"].data, 0.0
        for row in range(len(spots) // around):
            ring = spots[row * around : (row + 1) * around]
            middle = sum(ring, Vector()) / around
            if row:
                length += (middle - before).length
            before = middle
            size = max((p - middle).length for p in ring)
            for j in range(around):
                turn = 2 * math.pi * j / around
                local[row * around + j].vector = shift + Vector((length, math.cos(turn) * size, math.sin(turn) * size))
    return obj


def scalp_cap(kit, lift, surface, lower=0.0):
    """A close layer over the whole scalp, so that no skin shows between locks."""
    turns, rings = kit.steps(48, 14), kit.pick(12, 7, 4)
    rows = []
    for i in range(rings + 1):
        row = []
        for j in range(turns):
            turn = 360 * j / turns
            edge = hairline(turn) - lower
            tilt = edge + (89.5 - edge) * (i / rings) ** 0.9
            row.append(scalp(kit, turn, tilt, lift * min(1, 0.05 + i / rings * 3)))
        rows.append(row)
    return add_hair(kit, kit.sheet(rows), surface, tint=0.4, density=0.5)


def coil(kit, path, sizes, around, along):
    """A tube that narrows to nothing at both ends."""
    line = kit.curve(path, along)
    rows, up = [], None
    for i, spot in enumerate(line):
        heading = (line[min(i + 1, along)] - line[max(i - 1, 0)]).normalized()
        up = heading.orthogonal() if up is None else up
        up = (up - heading * up.dot(heading)).normalized()
        place = i / along * (len(sizes) - 1)
        k = min(int(place), len(sizes) - 2)
        size = sizes[k] + (sizes[k + 1] - sizes[k]) * (place - k)
        rows.append([spot + (up * math.cos(a) + heading.cross(up) * math.sin(a)) * size for a in [2 * math.pi * j / around for j in range(around)]])
    return kit.sheet(rows)


def close_cap(kit, lift, surface, lower=2.0, segments=(84, 48, 26), rings=(20, 11, 6), **options):
    """A smooth layer that is hair by itself, such as very short hair. Its edge goes just under the skin, so that the
    hairline is clean, and it is fine enough for no skin to show through it."""
    turns, count = kit.pick(*segments), kit.pick(*rings)
    rows = []
    for i in range(count + 1):
        row = []
        for j in range(turns):
            turn = 360 * j / turns
            edge = hairline(turn) - lower
            t = i / count
            tilt = edge + (89.5 - edge) * t
            row.append(scalp(kit, turn, tilt, -0.004 + (lift + 0.004) * min(1, t * count / 1.6) ** 0.6))
        rows.append(row)
    return add_hair(kit, kit.sheet(rows), surface, **{"tint": 0.5, "density": 1.0} | options)


def clump(spot, size=0.03, seed=0.0):
    """How far coily hair stands out at a place, from 0 to 1: rounded clumps of about this size, side by side."""
    near = noise.voronoi(Vector(spot) / size + Vector((seed, seed * 1.7, 0)))[0]
    return max(0.0, 1 - near[0] ** 2 * 1.1) * min(1, 0.55 + (near[1] - near[0]) * 1.3)


def spin(ring, count):
    """Where a layer of locks starts turning, so that each lies over the gap between two of the layer beneath."""
    return 360 * 0.5 * (ring % 2) / count


def falling(kit, turn, end, spread, lift, wave=0.0, phase=0.0, start=80, steps=9, inwards=0.0, parting=None):
    """The path of a lock that lies over the head and then hangs straight down to a height of `end` above the ground.
    spread is how far from the skull it hangs. parting is a direction that it starts from, instead of the crown.
    Returns the path and which way its flat side faces, for lock()."""
    path, out = [], []
    ear = 4.0
    for k in range(steps):
        t = k / (steps - 1)
        over = min(1.0, t / 0.5)
        tilt = start + (ear - start) * over
        at = turn if parting is None else parting + ((turn - parting + 180) % 360 - 180) * min(1.0, 0.25 + over * 0.85)
        sway = wave * math.sin(phase + t * 11) * min(1, t * 2)
        spot = scalp(kit, at, tilt, lift + (spread - lift) * over)
        if t > 0.5:
            down = (t - 0.5) / 0.5
            bottom = end + moved(kit).z
            spot.z += (bottom - spot.z) * down
            spot -= way(at, 0) * inwards * down**2
        side = Vector((math.cos(math.radians(at)), math.sin(math.radians(at)), 0))
        path.append(spot + side * sway)
        out.append(way(at, max(0, tilt)))
    return path, out
