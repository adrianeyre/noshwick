"""The Aeroplane, the Landmark of the Airport World: a plump toy airliner in cream and barn red, with a sunny stripe."""

import math

from mathutils import Matrix, Vector

from airport import livery, moved, nacelle, panel, plane_sign, resized, side_skin
from city import glass, lamp, on_skin, shell, wheels
from kit import metal, paint, plain
from school import bar
from shop import put, spot

# The body, from its nose to its tail: how far along, the height of its middle, half its width and height, and its squareness.
BODY = [
    (-3.0, 1.72, 0.12, 0.12, 1.0),
    (-2.9, 1.74, 0.42, 0.42, 1.0),
    (-2.62, 1.8, 0.78, 0.8, 0.96),
    (-2.1, 1.9, 1.06, 1.1, 0.94),
    (-1.3, 1.95, 1.16, 1.2, 0.94),
    (0.0, 1.95, 1.17, 1.21, 0.94),
    (1.0, 2.0, 1.1, 1.15, 0.94),
    (1.9, 2.18, 0.82, 0.9, 0.96),
    (2.55, 2.4, 0.48, 0.55, 1.0),
    (2.95, 2.56, 0.2, 0.24, 1.0),
    (3.02, 2.6, 0.05, 0.06, 1.0),
]


def wing(kit, root, tip, look, tint=0.5, rows=9):
    """A smooth wing between two ends. Each end is (x, y of its front edge, z, how long from front to back, how thick)."""
    around = kit.steps(28, 8)
    rows = kit.pick(rows, 6, 4)
    vertices, faces = [], []
    for row in range(rows + 1):
        share = row / rows
        # The last part closes in a round tip.
        shrink = 1.0 if share < 0.82 else math.sqrt(max(0.0, 1 - ((share - 0.82) / 0.18) ** 2)) * 0.75 + 0.25
        x, y, z, long, thick = [a + (b - a) * share for a, b in zip(root, tip)]
        y += long * (1 - shrink) * 0.55
        long, thick = long * shrink, thick * shrink
        for i in range(around):
            angle = 2 * math.pi * i / around
            along = (1 - math.cos(angle)) / 2
            up = math.sin(angle) * (0.62 + 0.38 * math.cos(angle))
            vertices.append((x, y + along * long, z + up * thick / 2))
    for row in range(rows):
        for i in range(around):
            j = (i + 1) % around
            faces.append((row * around + i, row * around + j, (row + 1) * around + j, (row + 1) * around + i))
    faces += [tuple(range(around)), tuple(range(len(vertices) - 1, len(vertices) - around - 1, -1))]
    data = kit.triangulated(kit.mesh(vertices, faces))
    data.set_sharp_from_angle(angle=math.radians(55))
    return kit.add(data, look, tint=tint, grain=0)


def build(kit):
    skin, red, cream, sun = livery(), paint("barn red", 0.24, edges=0.3), paint("cream", 0.26, edges=0.3), paint("sunshine", 0.28, edges=0.3)
    dark, chrome, pale = plain("charcoal", 0.55), metal("steel", 0.22), paint("#cfd8df", 0.34, 0.25)
    hull = shell(kit, BODY, skin, around=72)

    # The windscreen: two panes in front and one on each side, in a dark frame that follows the nose.
    screen = kit.plate([(-1.3, 2.12), (-1.3, 2.42), (-0.62, 2.66), (0.62, 2.66), (1.3, 2.42), (1.3, 2.12), (0.6, 2.06), (-0.6, 2.06)], 1.1, 0.05, 3)
    panel(kit, BODY, moved(screen, (0, -2.45, 0)), dark, 0.014, 72)
    for shape in ([(0.05, 2.13), (0.05, 2.6), (0.56, 2.6), (0.7, 2.13)], [(0.79, 2.14), (0.67, 2.56), (0.95, 2.47), (1.25, 2.36), (1.25, 2.16)]):
        for side in (-1, 1):
            points = [(x * side, z) for x, z in shape]
            pane = kit.plate(points if side > 0 else points[::-1], 0.98, 0.03, 2)
            panel(kit, BODY, moved(pane, (0, -2.42, 0)), glass("#3f6f8c"), 0.03, 72, tint=0.6)
    # A smile, and a soft blush on each cheek.
    smile = [on_skin(hull, x, 1.56 - 0.1 * math.cos(x / 0.42 * math.pi / 2), lift=0.004).translation for x in [-0.42 + 0.84 * i / 8 for i in range(9)]]
    kit.add(kit.tube(smile, [0.012, 0.028, 0.032, 0.028, 0.012], segments=10, along=28), dark, tint=0.3)
    for side in (-1, 1):
        kit.add(kit.rod(0.13, 0.03, 32, 0.012), paint("blossom", 0.4, edges=0), matrix=on_skin(hull, side * 0.62, 1.66, lift=0.004), tint=0.6)

    for side in (-1, 1):
        # Doors, then a row of round windows with cream rims.
        for y in (-1.62, 1.5):
            high = 1.94 if y < 0 else 2.16
            door = moved(kit.box((0.9, 0.5, 0.98), 0.12, 5), (side * 1.12, y, high))
            panel(kit, BODY, door, plain("#c9b99a", 0.5), 0.01, 72, density=0.6)
            inner = moved(kit.box((0.9, 0.455, 0.935), 0.1, 5), (side * 1.12, y, high))
            panel(kit, BODY, inner, skin, 0.018, 72, tint=0.62)
            grip = side_skin(hull, y - 0.12, high - 0.05, side, 0.024)
            put(kit, grip, kit.box((0.12, 0.03, 0.035), 0.012, 2), chrome, tint=0.6)
            put(kit, side_skin(hull, y, high + 0.28, side, 0.018), kit.rod(0.085, 0.02, 24, 0.006), glass("#3f6f8c"), turn=(90, 0, 0), tint=0.5)
        for i in range(8):
            y = -1.12 + 0.3 * i
            place = side_skin(hull, y, 2.2 + 0.012 * max(0, i - 4), side, 0.004)
            put(kit, place, kit.rod(0.108, 0.03, 32, 0.01), paint("#e6d8bb", 0.35), turn=(90, 0, 0), tint=0.6)
            put(kit, place, kit.rod(0.08, 0.045, 28, 0.01), glass("#3f6f8c"), turn=(90, 0, 0), tint=0.5)

        # Wings, with flaps, an upturned red tip and a lamp.
        root, tip = (side * 0.55, -0.98, 1.42, 1.95, 0.36), (side * 2.86, 0.38, 1.74, 0.92, 0.17)
        wing(kit, root, tip, cream if side else cream, 0.55, 12)
        for share, long in ((0.34, 0.62), (0.68, 0.6)):
            x, y, z, deep, thick = [a + (b - a) * share for a, b in zip(root, tip)]
            slope = math.atan2(tip[2] - root[2], abs(tip[0] - root[0])) * side
            sweep = math.atan2(tip[1] + tip[3] - root[1] - root[3], abs(tip[0] - root[0])) * side
            flap = Matrix.Translation((x, y + deep * 0.88, z + 0.012)) @ Matrix.Rotation(sweep, 4, "Z") @ Matrix.Rotation(-slope, 4, "Y")
            put(kit, flap, kit.box((long, deep * 0.2, 0.05), 0.02, 2), pale, tint=0.55)
        fin = [(-0.34, 0.0), (0.42, 0.0), (0.5, 0.52), (0.18, 0.52)]
        base = Matrix.Translation((side * 2.82, 0.8, 1.7)) @ Matrix.Rotation(math.radians(side * 9), 4, "Y") @ Matrix.Rotation(math.pi / 2, 4, "Z")
        put(kit, base, kit.plate(fin, 0.09, 0.04, 4), red, tint=0.6)
        kit.add(kit.ball((0.12, 0.16, 0.1), 18), paint("#e2402f" if side < 0 else "leaf", 0.12, edges=0), at=(side * 2.83, 0.44, 1.72), tint=0.7)

        # An engine hangs from a pylon under each wing.
        nacelle(kit, spot((side * 1.78, -0.62, 0.98)), 0.5, 1.5, red)
        put(kit, spot((side * 1.78, -0.62, 0.98)), kit.ring(0.503, 0.026, 56, 8), sun, (0, 0.1, 0), (90, 0, 0), tint=0.6)
        pylon = [(-0.52, 1.36), (0.55, 1.3), (0.7, 1.58), (0.1, 1.68), (-0.2, 1.6)]
        put(kit, spot((side * 1.78, -0.35, 0), (0, 0, 90)), kit.plate(pylon, 0.13, 0.05, 3), pale, tint=0.5)

        # The tailplane.
        wing(kit, (side * 0.15, 1.88, 2.55, 0.98, 0.2), (side * 1.56, 2.46, 2.72, 0.54, 0.1), red, 0.55, 9)

    # The tail fin, with a sun on it that a small aeroplane flies across.
    fin = [(1.15, 2.95), (1.65, 3.4), (2.08, 5.2), (2.24, 5.42), (2.42, 5.48), (2.86, 5.48), (3.0, 5.4), (3.03, 5.22), (2.82, 2.5), (1.8, 2.5)]
    put(kit, spot((0, 0, 0), (0, 0, 90)), kit.plate(fin, 0.24, 0.09, 6), red, tint=0.55)
    rudder = [(2.62, 2.95), (2.83, 5.2), (2.8, 5.2), (2.585, 2.95)]
    for side in (-1, 1):
        put(kit, spot((side * 0.121, 0, 0), (0, 0, 90)), kit.plate(rudder, 0.012, 0.004, 1), dark, tint=0.4, density=0.6)
        face = spot((side * 0.122, 2.3, 4.42), (0, 0, 90 * side))
        put(kit, face, kit.rod(0.44, 0.03, 56, 0.01), sun, turn=(90, 0, 0), tint=0.6)
        plane_sign(kit, face @ spot((0, -0.02, 0)), 0.66, cream, 0.024, 45)

    # Undercarriage.
    wheels(kit, 0.31, 0.24, [(0.19, -1.95), (-0.19, -1.95)], hub="steel", cap="cream")
    wheels(kit, 0.37, 0.27, [(0.62, 0.62), (0.98, 0.62), (-0.62, 0.62), (-0.98, 0.62)], hub="steel", cap="cream")
    bar(kit, [(0, -1.95, 0.31), (0, -1.9, 1.1)], 0.07, chrome)
    bar(kit, [(-0.22, -1.95, 0.31), (0.22, -1.95, 0.31)], 0.05, chrome)
    for side in (-1, 1):
        bar(kit, [(side * 0.8, 0.62, 0.37), (side * 0.72, 0.55, 1.4)], 0.085, chrome)
        bar(kit, [(side * 0.56, 0.62, 0.37), (side * 1.04, 0.62, 0.37)], 0.055, chrome)
        bar(kit, [(side * 0.78, 0.6, 0.6), (side * 0.6, 0.05, 1.3)], 0.04, chrome)
        put(kit, spot((side * 0.3, -1.95, 0.92), (0, 0, 90)), kit.box((0.62, 0.03, 0.42), 0.02, 2), red, tint=0.55)
        put(kit, spot((side * 1.07, 0.6, 1.08), (0, 0, 90)), kit.box((0.6, 0.035, 0.5), 0.02, 2), cream, tint=0.55)
    lamp(kit, (0, -2.03, 0.86), 0.09, turn=(90, 0, 0))
    # Aerials and a flashing light on the back.
    put(kit, spot((0, 0, 0), (0, 0, 90)), kit.plate([(-0.72, 3.1), (-0.42, 3.1), (-0.42, 3.4), (-0.52, 3.4)], 0.035, 0.012, 2), dark, tint=0.5)
    kit.add(kit.lathe([(0.0, 0.13), (0.05, 0.11), (0.075, 0.05), (0.08, -0.05)], 24), paint("#e2402f", 0.1, edges=0), at=(0, 0.35, 3.16), tint=0.8)
    resized(kit, 0.95)
