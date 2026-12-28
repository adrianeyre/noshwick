"""Clothes: surfaces made of rings around the body, a limb or the head, and the bones that let them swing."""

import math

import numpy as np
from avatar import NEUTRAL, around
from kit import material
from mathutils import Matrix, Vector


@material
def cloth(n, colour=NEUTRAL, weave=70.0, roughness=0.82, bump=0.0012, creases=0.6):
    """Thick woven cloth, with broad soft shading so that large plain areas are not flat."""
    at = n.attribute("local", vector=True)
    broad = n.noise(at, 7.0, 3.0, 0.4)
    threads = n.noise(n.stretch(at, (1.0, 1.0, 0.35)), weave, 2.0)
    shade = n.mix(n.smooth(broad, 0.3, 0.7, 0.0, 0.3), colour, n.darker(colour, 0.72))
    return n.finish(shade, roughness, height=threads, bump=bump, edges=0.2, creases=creases)


@material
def leather(n, colour="dark oak", roughness=0.5):
    at = n.attribute("local", vector=True)
    grain = n.add("ShaderNodeTexVoronoi", output="Distance", feature="SMOOTH_F1", inputs={"Vector": at, "Scale": 110.0})
    broad = n.noise(at, 9.0, 3.0)
    shade = n.mix(n.smooth(broad, 0.35, 0.7, 0.0, 0.4), colour, n.darker(colour, 0.65))
    return n.finish(shade, n.smooth(broad, 0.3, 0.7, roughness - 0.08, roughness + 0.12), height=grain, bump=0.0008, edges=0.55, creases=0.5)


def convex(reach):
    """Pulls cloth tight over hollows, as real cloth is: reach is the distance from the middle in evenly spread directions."""
    count = len(reach)
    result = list(reach)
    for i in range(count):
        for step in range(1, count // 2):
            a, b = reach[(i - step) % count], reach[(i + step) % count]
            for other in (a, b):
                angle = 2 * math.pi * step / count
                if angle < 1.2:
                    result[i] = max(result[i], other * math.cos(angle))
    # Rounds off where two of those meet.
    return [(result[i - 1] + 2 * result[i] + result[(i + 1) % count]) / 4 for i in range(count)]


def middle(kit, z):
    """How far forward the middle of the body is at a height. The back is curved, so it isn't the same all the way up."""
    points = kit.body[np.unique(kit.suit_corners())]
    near = points[(np.abs(points[:, 2] - z) < 0.02) & (np.abs(points[:, 0]) < 0.17)]
    return (near[:, 1].min() + near[:, 1].max()) / 2


def body_rings(kit, heights, count, clearance, centres=None):
    """The middle of the body at some heights, and how far cloth lies from it in evenly spread directions."""
    centres = centres or [middle(kit, z) for z in heights]
    rings = []
    for z, y in zip(heights, centres):
        reach = [kit.girth((0, y, z), (0, y, z + 0.1), 0, 360 * j / count, ("trunk",), 0.0) for j in range(count)]
        rings.append([r + clearance for r in convex(reach)])
    return centres, rings


def level(reach, y, z):
    """A ring of points around the body at one height."""
    count = len(reach)
    return [Vector((math.sin(2 * math.pi * j / count) * r, y - math.cos(2 * math.pi * j / count) * r, z)) for j, r in enumerate(reach)]


def ring_points(centre, axis, reach):
    return [Vector(centre) + around(Vector(axis), 360 * j / len(reach)) * r for j, r in enumerate(reach)]


def limb(kit, start, end, share, count, clearance, leg=False):
    """A ring around an arm or leg, part of the way from one joint to another."""
    measure = lambda at: [kit.girth(start, end, at, 360 * j / count, otherwise=0.04, most=0.14 if leg else 0.085) for j in range(count)]
    reach = measure(share)
    if share < 1 and not leg:
        # Near the shoulder a ring would catch the chest, so it is only a little wider than the middle of the limb.
        most = sorted(measure(0.6))[count // 2] * (1.08 + 0.4 * max(0, 0.6 - share))
        reach = [min(r, most) for r in reach]
    return ring_points(Vector(start).lerp(Vector(end), share), (Vector(end) - Vector(start)).normalized(), [r + clearance for r in convex(reach)])


def strip(kit, rows, lift, wrap=0.006):
    """A flat band with thickness along rows of points, for trimmings. It turns under at both edges."""
    middle = [sum((Vector(p) for p in row), Vector()) / len(row) for row in rows]
    out = [[(p - m).normalized() for p in row] for row, m in zip(rows, middle)]
    lifted = [[p + o * lift for p, o in zip(row, ways)] for row, ways in zip(rows, out)]
    if kit.detail == "low":
        return [lifted[0], lifted[-1]]
    under = lambda i: [p - o * wrap for p, o in zip(rows[i], out[i])]
    return [under(0), *lifted, under(-1)]


def lining(rows, depth):
    """The same rows, moved towards the inside of the cloth by an even depth, so that nothing shows through a fold."""
    count, across, result = len(rows), len(rows[0]), []
    for i, row in enumerate(rows):
        centre, moved = sum((Vector(p) for p in row), Vector()) / across, []
        for j, p in enumerate(row):
            along = rows[min(count - 1, i + 1)][j] - rows[max(0, i - 1)][j]
            out = along.cross(row[(j + 1) % across] - row[j - 1]).normalized()
            moved.append(p - out * math.copysign(depth, out.dot(p - centre)))
        result.append(moved)
    return result


def flat(rows):
    return np.array([tuple(p) for row in rows for p in row])


def swing(kit, chains, rows, bones, start, along=lambda i, j: i):
    """Weights for hanging cloth. rows and columns of points run down and around; each point is shared between the two
    chains on either side of it, and moves down their bones from row number `start`. Above that it follows `bones`."""
    count, across = len(rows), len(rows[0])
    table = []
    for i in range(count):
        for j in range(across):
            down = max(0.0, (along(i, j) - start) / max(1e-6, count - 1 - start))
            place = j / across * len(chains)
            left, share = int(place) % len(chains), place - int(place)
            row = kit.row({name: value * (1 - min(1.0, down * 4)) for name, value in bones.items()})
            held = min(1.0, down * 4)
            for chain, part in ((chains[left], 1 - share), (chains[(left + 1) % len(chains)], share)):
                spot = down * len(chain) - 0.5
                low = max(0, min(len(chain) - 1, math.floor(spot)))
                high = min(len(chain) - 1, low + 1)
                blend = max(0.0, min(1.0, spot - low))
                row += kit.row({chain[low]: held * part * (1 - blend)}) + kit.row({chain[high]: held * part * blend})
            table.append(row)
    return np.array(table)


def star(kit, size, thickness, points=5, inner=0.48):
    """A rounded star that faces the front."""
    outline = []
    for i in range(points * 2):
        r = size * (1 if i % 2 == 0 else inner)
        a = math.pi * i / points
        outline.append((r * math.sin(a), r * math.cos(a)))
    return kit.plate(outline, thickness, thickness * 0.4, 1)


def facing(spot, out, up=Vector((0, 0, 1))):
    """Turns something that faces the front, -y, to face another way and puts it at a spot."""
    back = -Vector(out).normalized()
    side = back.cross(up).normalized()
    top = side.cross(back)
    return Matrix.Translation(spot) @ Matrix((side, back, top)).transposed().to_4x4()


# Armour.


@material
def steel(n, colour=NEUTRAL, roughness=0.36, metallic=0.72):
    """Polished plate with faint scratches. Less metallic than real steel, or it would mirror the grass and look like glass."""
    at = n.attribute("local", vector=True)
    brushed = n.noise(n.stretch(at, (3.0, 34.0, 34.0)), 3.0, 2.0)
    patches = n.noise(at, 8.0, 3.0)
    shade = n.mix(n.smooth(patches, 0.35, 0.8, 0.0, 0.3), colour, n.darker(colour, 0.82))
    return n.finish(shade, n.smooth(brushed, 0.3, 0.7, roughness - 0.07, roughness + 0.12), metallic, brushed, 0.0003, 0.6, creases=0.25)


@material
def mail(n, colour="#c4c4c4", scale=92.0):
    """Rows of small linked rings, which bend like cloth."""
    at = n.attribute("local", vector=True)
    cells = n.add("ShaderNodeTexVoronoi", output="Distance", feature="F1", inputs={"Vector": n.stretch(at, (1.0, 1.0, 1.3)), "Scale": scale, "Randomness": 0.12})
    ring = n.math("SUBTRACT", 1.0, n.math("MULTIPLY", n.math("ABSOLUTE", n.math("SUBTRACT", cells, 0.36)), 4.0), clamp=True)
    shade = n.mix(n.smooth(ring, 0.1, 0.7), n.darker(colour, 0.5), colour)
    return n.finish(shade, 0.45, 0.6, ring, 0.0016, creases=0.6)


def bead(kit, points, radius):
    """A rolled edge along an open line of points."""
    return kit.tube(points, [radius, radius], segments=kit.pick(6, 9, 14), along=max(3, len(points) - 1) * kit.pick(1, 1, 2))


def loop(kit, ring, radius):
    """A rolled edge around a closed ring of points."""
    count, turns = len(ring), kit.pick(6, 4, 3)
    centre = sum(ring, Vector()) / count
    rows = []
    for i in range(count + 1):
        spot = ring[i % count]
        ahead = (ring[(i + 1) % count] - ring[(i - 1) % count]).normalized()
        out = spot - centre
        out = (out - ahead * out.dot(ahead)).normalized()
        up = ahead.cross(out)
        rows.append([spot + (out * math.cos(2 * math.pi * k / turns) + up * math.sin(2 * math.pi * k / turns)) * radius for k in range(turns)])
    return kit.sheet(rows)


def dome(centre, axis, radius, start, end, down, count, front=None, squash=1.0):
    """Rows of a ball around an axis, from one angle away from it to another. front turns where its columns begin."""
    axis = Vector(axis).normalized()
    front = Vector(front or (0, -1, 0))
    front = (front - axis * front.dot(axis)).normalized()
    side = axis.cross(front)
    rows = []
    for i in range(down + 1):
        a = math.radians(start + (end - start) * i / down)
        rows.append([Vector(centre) + axis * math.cos(a) * radius * squash + (front * math.cos(t) + side * math.sin(t)) * math.sin(a) * radius for t in [2 * math.pi * j / count for j in range(count)]])
    return rows
