"""The Landmark: the supermarket's delivery lorry, with fruit and vegetables pictured along its sides."""

import math

from mathutils import Matrix

from city import arch, body, glass, lamp, wells, wheels
from kit import metal, paint, plain, rubber
from shop import HERE, fruit, globe, put, spot


def picture(kit, face):
    """A heap of shopping in a basket, in low relief on the lorry's side. `face` is the middle of the side, facing -y."""
    relief = lambda size, look, at, turn=(0, 0, 0), segments=32: put(kit, face, kit.ball(size, segments), look, at, turn, tint=0.55)
    put(kit, face, kit.rod(1.16, 0.05, 96, 0.016), paint("sunshine", 0.3), (0, -0.01, 0.1), (90, 0, 0), tint=0.55)
    put(kit, face, kit.rod(1.03, 0.03, 90, 0.01), paint("#fbd069", 0.3), (0, -0.028, 0.1), (90, 0, 0), tint=0.6)
    # Behind: a pineapple, leaves of celery, a bottle and a loaf.
    relief((0.42, 0.1, 0.72), fruit("#e0932b", "#f0b43c", 0.5), (-0.42, -0.05, 0.36), (0, -10, 0))
    if kit.detail != "low":
        for i in range(5):
            for j in range(4):
                put(kit, face, kit.ball((0.07, 0.05, 0.085), 10), fruit("#b9741f", "#c98427", 0.5), (-0.54 + 0.075 * j + 0.03 * (i % 2), -0.097 + 0.02 * abs(j - 1.4), 0.12 + 0.115 * i), tint=0.5)
    for i, angle in enumerate((-52, -30, -10, 12, 34)):
        a = math.radians(angle - 10)
        relief((0.1, 0.05, 0.42), fruit("deep leaf", "leaf", 0.5), (-0.49 + 0.2 * math.sin(a), -0.05 - 0.004 * i, 0.72 + 0.2 * math.cos(a)), (0, angle - 10, 0), 18)
    for i, x in enumerate((-0.12, 0.0, 0.1)):
        relief((0.14, 0.09, 0.8), fruit("#9cc65a", "#c3da88", 0.45), (x, -0.05, 0.42 + 0.03 * i), (0, 7 * (i - 1), 0), 22)
        for way in kit.pick((-1, 0, 1), (-1, 0, 1), (0,)):
            relief((0.2, 0.06, 0.17), fruit("deep leaf", "leaf", 0.5), (x * 1.3 + 0.09 * way, -0.065, 0.86 + 0.06 * (i % 2) - 0.05 * abs(way)), (0, 30 * way, 0), 16)
    relief((0.32, 0.12, 0.8), fruit("#c98a43", "#e0a45c", 0.7), (0.5, -0.05, 0.42), (0, 22, 0))
    for i in range(3):
        relief((0.2, 0.04, 0.04), plain("#f6dfae", 0.7), (0.42 + 0.085 * i, -0.108, 0.24 + 0.2 * i), (0, -14, 0), 14)
    # In front: an apple, a lemon, a tomato, grapes and an orange.
    for x, z, size, one, two in ((-0.55, -0.02, 0.36, "#cf2a20", "#ec7a3a"), (-0.18, 0.06, 0.34, "pumpkin", "#f59a35"), (0.2, 0.02, 0.36, "#8fb63a", "#d9d65e"), (0.56, 0.0, 0.33, "#e2402f", "#ee6a3c")):
        relief((size, 0.2, size * 0.95), fruit(one, two, 0.28), (x, -0.08, z))
        relief((0.13, 0.05, 0.06), plain("leaf", 0.5), (x + 0.05, -0.145, z + size * 0.46), (0, -26, 0), 14)
    # The basket, woven from three bands.
    for i, (wide, z) in enumerate(((0.86, -0.2), (0.78, -0.4), (0.7, -0.6))):
        outline = [(-wide, 0.1), (wide, 0.1), (wide - 0.07, -0.1), (-wide + 0.07, -0.1)]
        put(kit, face, kit.plate(outline, 0.1, 0.03, 3), paint("barn red", 0.3, edges=0.5), (0, -0.07, z), tint=0.4 + 0.15 * (i % 2))
        for k in range(kit.pick(7, 7, 0)):
            put(kit, face, kit.box((0.05, 0.03, 0.12), 0.012, 2), paint("#a52d22", 0.35), ((k - 3) * wide * 0.27, -0.118, z), tint=0.5)
    put(kit, face, kit.box((1.86, 0.14, 0.09), 0.04, 4), paint("barn red", 0.3, edges=0.5), (0, -0.075, -0.07), tint=0.6)


def build(kit):
    red, cream, green = paint("barn red", 0.22, edges=0.4), paint("cream", 0.3, edges=0.35), paint("deep leaf", 0.3, edges=0.4)
    dark, chrome, black = plain("charcoal", 0.5), metal("steel", 0.2), paint("#4a4650", 0.45, edges=0.4)
    radius = 0.55
    front, rear = -2.68, (1.72, 2.92)
    spots = [(x, y) for y in (front, *rear) for x in (1.26, -1.26)]

    # The chassis: two long rails, cross members and a tank on each side.
    for x in (-0.5, 0.5):
        kit.add(kit.box((0.16, 6.9, 0.26), 0.03, 2), black, at=(x, 0.1, 0.78), tint=0.4)
    for y in (-1.5, -0.3, 0.9, 2.3, 3.4):
        kit.add(kit.box((2.3, 0.16, 0.18), 0.03, 2), black, at=(0, y, 0.82), tint=0.4)
    for side in (-1, 1):
        kit.add(kit.rod(0.29, 1.1, 40, 0.06), chrome, at=(side * 1.14, -0.95, 0.66), turn=(90, 0, 0), tint=0.5)
        for y in (-1.3, -0.6):
            kit.add(kit.ring(0.295, 0.022, 40, 8), black, at=(side * 1.14, y, 0.66), turn=(90, 0, 0), tint=0.5)
        # A rail along each side, to keep people from the wheels.
        for z in (0.5, 0.74):
            kit.add(kit.box((0.05, 1.28, 0.12), 0.02, 2), chrome, at=(side * 1.46, 0.42, z), tint=0.6)
        for y in (0.0, 0.84):
            kit.add(kit.box((0.05, 0.07, 0.56), 0.014, 2), black, at=(side * 1.42, y, 0.7), tint=0.5)
    wheels(kit, radius, 0.4, spots, hub="steel", cap="barn red")
    for x, y in ((side, y) for side in (-1, 1) for y in rear):
        arch(kit, x * 1.42, y, 0.6, 0.05, 0.26)

    # The cab: tall and rounded, with a stepped front.
    side = [(-3.6, 0.6), (-3.64, 1.5), (-3.56, 1.72), (-3.28, 2.86), (-3.1, 3.02), (-1.78, 3.02), (-1.7, 2.9), (-1.7, 0.6)]
    body(kit, side, 1.42, red, radius=0.13, steps=5, taper=0.92, waist=1.62, cutters=wells(kit, 0.65, spots[:2], 0.34))
    kit.add(kit.box((2.3, 1.7, 0.3), 0.06, 2), dark, at=(0, -2.66, 0.74), density=0.3)
    for x in (-1, 1):
        arch(kit, x * 1.4, front, 0.63, 0.06, 0.12)
    lean = math.degrees(math.atan2(0.28, 1.14))
    screen = spot((0, -3.435, 2.29), (-lean, 0, 0))
    put(kit, screen, kit.box((2.42, 0.06, 1.0), 0.05, 4), dark, tint=0.4)
    put(kit, screen, kit.box((2.28, 0.06, 0.88), 0.05, 4), glass(), (0, -0.018, 0), tint=0.6)
    for x in (-0.72, 0.18):
        put(kit, screen, kit.tube([(x, -0.06, -0.46), (x + 0.28, -0.066, -0.28), (x + 0.6, -0.062, -0.1)], [0.018, 0.013], segments=8, along=6), dark, tint=0.5)
    # A visor, marker lamps and the shield that lifts the wind over the box.
    kit.add(kit.box((2.4, 0.34, 0.07), 0.03, 3), dark, at=(0, -3.4, 2.93), turn=(14, 0, 0), tint=0.5)
    shield = [(-3.02, 2.98), (-2.7, 3.36), (-2.2, 3.72), (-1.8, 3.84), (-1.72, 3.84), (-1.72, 2.98)]
    body(kit, shield, 1.12, red, tint=0.55, radius=0.09, steps=4, taper=0.94, waist=3.0)
    for x in (-0.8, -0.4, 0, 0.4, 0.8):
        kit.add(kit.ball((0.15, 0.1, 0.08), 20), paint("pumpkin", 0.14, edges=0), at=(x, -3.0, 3.1), tint=0.7)
    # The front: a grille between lamps, a leaf badge, a bumper with fog lamps, and steps.
    kit.add(kit.box((1.62, 0.08, 0.6), 0.06, 4), dark, at=(0, -3.61, 1.28), tint=0.4)
    for i in range(5):
        kit.add(kit.box((1.5, 0.05, 0.05), 0.02, 3), chrome, at=(0, -3.655, 1.08 + 0.1 * i), tint=0.6)
    kit.add(kit.rod(0.2, 0.05, 48, 0.016), cream, at=(0, -3.675, 1.3), turn=(90, 0, 0), tint=0.6)
    for way in (-1, 1):
        kit.add(kit.ball((0.12, 0.05, 0.24), 22), paint("leaf", 0.3), at=(way * 0.055, -3.705, 1.31), turn=(0, way * 32, 0), tint=0.6)
    kit.add(kit.box((2.86, 0.3, 0.36), 0.1, 5), cream, at=(0, -3.52, 0.62), tint=0.5)
    kit.add(kit.box((0.66, 0.03, 0.17), 0.014, 2), paint("sunshine", 0.4), at=(0, -3.68, 0.62), tint=0.6)
    for i, x in enumerate((-0.23, -0.12, 0.02, 0.13, 0.24)):
        kit.add(kit.box((0.07, 0.014, 0.09), 0.004, 1), dark, at=(x, -3.698, 0.62), density=0.7)
    for way in (-1, 1):
        lamp(kit, (way * 1.07, -3.63, 1.3), 0.19, turn=(90, 0, 0))
        lamp(kit, (way * 1.07, -3.63, 0.95), 0.1, turn=(90, 0, 0))
        lamp(kit, (way * 0.95, -3.68, 0.6), 0.1, turn=(90, 0, 0))
        kit.add(kit.box((0.08, 0.2, 0.13), 0.03, 3), paint("pumpkin", 0.14, edges=0), at=(way * 1.4, -3.5, 1.3), tint=0.7)
        # The door: its window, seams, handle and a cream stripe that carries on along the box.
        wall = Matrix.Translation((way * 1.43, 0, 0)) @ Matrix.Rotation(way * math.pi / 2, 4, "Z")
        slope = Matrix.Translation((0, 0, 1.62)) @ Matrix.Rotation(-math.atan2(1.42 * 0.08, 1.4), 4, "X") @ Matrix.Translation((0, 0, -1.62))
        across = lambda y, z: (way * y, z)
        pane = [across(-3.27, 1.82), across(-2.25, 1.82), across(-2.25, 2.68), across(-3.02, 2.68)]
        put(kit, wall @ slope, kit.plate(pane if way > 0 else pane[::-1], 0.05, 0.02, 3), glass(), tint=0.6)
        for y, low, high in ((-3.36, 1.42, 1.78), (-2.14, 0.72, 1.6)):
            put(kit, wall, kit.box((0.02, 0.02, high - low), 0.006, 1), dark, (way * y, 0.0, (low + high) / 2), density=0.6)
        put(kit, wall @ slope, kit.box((0.02, 0.02, 1.2), 0.006, 1), dark, (way * -2.14, 0.004, 2.2), density=0.6)
        put(kit, wall, kit.box((1.8, 0.03, 0.16), 0.012, 2), cream, (way * -2.62, 0, 1.56), tint=0.6)
        put(kit, wall, kit.box((0.24, 0.06, 0.06), 0.024, 3), chrome, (way * -2.34, -0.02, 1.4), tint=0.7)
        for z in (0.42, 0.72):
            kit.add(kit.box((0.18, 0.46, 0.05), 0.018, 2), chrome, at=(way * 1.4, -1.94, z), tint=0.6)
        kit.add(kit.box((0.16, 0.5, 0.5), 0.03, 2), black, at=(way * 1.33, -1.94, 0.56), tint=0.4)
        # A mirror on two arms.
        for z in (2.2, 2.62):
            kit.add(kit.tube([(way * 1.33, -3.18, z), (way * 1.5, -3.36, z)], [0.022, 0.022], segments=10, along=2), dark, tint=0.5)
        kit.add(kit.box((0.13, 0.12, 0.62), 0.05, 5), red, at=(way * 1.5, -3.38, 2.41), tint=0.55)
        kit.add(kit.box((0.1, 0.02, 0.52), 0.01, 2), metal("steel", 0.1), at=(way * 1.5, -3.315, 2.41), tint=0.7)

    # The box, its steel corners and a band of green along its foot.
    kit.add(kit.box((3.02, 5.12, 2.92), 0.07, 4), cream, at=(0, 1.08, 2.48), tint=0.6)
    for way in (-1, 1):
        for y in (-1.46, 3.62):
            kit.add(kit.box((0.09, 0.09, 2.96), 0.026, 3), chrome, at=(way * 1.49, y, 2.48), tint=0.55)
        for z in (1.03, 3.93):
            kit.add(kit.box((0.09, 5.16, 0.09), 0.026, 3), chrome, at=(way * 1.49, 1.08, z), tint=0.55)
        kit.add(kit.box((0.04, 4.96, 0.34), 0.014, 2), green, at=(way * 1.51, 1.08, 1.27), tint=0.5)
        kit.add(kit.box((0.04, 4.96, 0.07), 0.014, 2), paint("leaf", 0.3), at=(way * 1.513, 1.08, 1.5), tint=0.6)
        picture(kit, Matrix.Translation((way * 1.51, 1.08, 2.62)) @ Matrix.Rotation(way * math.pi / 2, 4, "Z"))
        # Leaves scattered around the picture.
        for i, (y, z, turn) in enumerate(((-0.95, 3.4, 40), (-0.7, 2.0, -30), (3.0, 3.45, -50), (3.2, 2.1, 25), (-1.05, 2.7, 75), (3.25, 2.8, -80))):
            kit.add(kit.ball((0.05, 0.16, 0.36), 20), paint("leaf" if i % 2 else "deep leaf", 0.3), at=(way * 1.51, y, z), turn=(turn, 0, 0), tint=0.6)
        for i in range(6):
            kit.add(globe(kit, (0.05, 0.09, 0.06), 14), paint("pumpkin", 0.14, edges=0), at=(way * 1.545, -1.2 + 0.92 * i, 1.06), tint=0.7)
    for y in (-1.46, 3.62):
        for z in (1.03, 3.93):
            kit.add(kit.box((3.0, 0.09, 0.09), 0.026, 3), chrome, at=(0, y, z), tint=0.55)
    # The roof: ribs and a hatch, which the camera sees most of.
    for i in range(7):
        kit.add(kit.box((2.7, 0.09, 0.03), 0.012, 2), cream, at=(0, -1.0 + 0.7 * i, 3.945), tint=0.4)
    kit.add(kit.rod(1.0, 0.035, 80, 0.012), green, at=(0, 1.1, 3.952), tint=0.5)
    kit.add(kit.rod(0.86, 0.035, 76, 0.012), paint("sunshine", 0.3), at=(0, 1.1, 3.962), tint=0.6)
    apple = [(0.0, 0.42), (0.14, 0.47), (0.32, 0.45), (0.47, 0.3), (0.51, 0.06), (0.45, -0.22), (0.28, -0.46), (0.1, -0.5), (0.0, -0.46)]
    path = kit.curve([(x, z, 0) for x, z in apple], kit.pick(28, 16, 8))
    shape = [(p.x, p.y) for p in path] + [(-p.x, p.y) for p in reversed(path[1:-1])]
    kit.add(kit.plate(shape, 0.05, 0.02, 3), red, at=(0, 1.04, 3.985), turn=(-90, 0, 0), tint=0.55)
    kit.add(kit.box((0.07, 0.22, 0.04), 0.018, 2), paint("dark oak", 0.5), at=(0.03, 1.6, 3.985), turn=(0, 0, -14), tint=0.5)
    kit.add(kit.ball((0.34, 0.16, 0.06), 24), paint("leaf", 0.3), at=(0.22, 1.66, 3.985), turn=(0, 0, 24), tint=0.6)
    # The machine that keeps the box cold, above the cab.
    kit.add(kit.box((1.9, 0.2, 0.72), 0.05, 3), cream, at=(0, -1.56, 3.42), tint=0.5)

    # The back: a roller door, its handle, lamps, a bumper and a folded lift.
    kit.add(kit.box((2.62, 0.05, 2.5), 0.02, 2), black, at=(0, 3.63, 2.42), tint=0.4)
    slats = kit.pick(11, 11, 6)
    for i in range(slats):
        kit.add(kit.box((2.5, 0.05, 2.36 / slats - 0.02), 0.02, 3), metal("steel", 0.36, 0.55), at=(0, 3.655, 1.24 + 2.36 * (i + 0.5) / slats), tint=0.45 + 0.1 * (i % 2))
    kit.add(kit.box((0.4, 0.06, 0.07), 0.024, 3), dark, at=(0, 3.69, 1.52), tint=0.5)
    kit.add(kit.box((2.7, 0.07, 0.2), 0.02, 2), green, at=(0, 3.64, 3.76), tint=0.5)
    kit.add(kit.box((2.9, 0.12, 0.26), 0.04, 3), black, at=(0, 3.58, 0.72), tint=0.5)
    for i in range(8):
        kit.add(kit.plate([(-0.12, -0.08), (0.04, -0.08), (0.12, 0.08), (-0.04, 0.08)], 0.02, 0.006, 1), paint("sunshine" if i % 2 else "barn red", 0.35), at=(-0.77 + 0.22 * i, 3.645, 0.72), tint=0.6)
    for way in (-1, 1):
        kit.add(kit.box((0.4, 0.06, 0.2), 0.03, 3), dark, at=(way * 1.18, 3.64, 0.72), tint=0.4)
        for k, look in enumerate(("#e2402f", "pumpkin")):
            lamp(kit, (way * (1.09 + 0.18 * k), 3.665, 0.72), 0.07, look, turn=(-90, 0, 0))
        # Mud flaps behind the last wheels.
        kit.add(kit.box((0.46, 0.03, 0.4), 0.01, 1), rubber(), at=(way * 1.2, 3.52, 0.42), tint=0.5)
