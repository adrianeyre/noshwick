"""A tall red channel buoy with a cage, a bell and a lamp."""

import math

from city import dome
from garden import brass
from harbour import steelwork, torus
from kit import metal, paint, rubber
from mathutils import Matrix, Vector


def build(kit):
    red, steel = steelwork("barn red", 0.4), steelwork("#dfe3e2", 0.35)
    hull = [(0.0, 0.0), (0.42, 0.0), (0.5, 0.03), (0.86, 0.34), (0.9, 0.42), (0.9, 0.72), (0.86, 0.79), (0.6, 0.86), (0.0, 0.86)]
    kit.add(kit.lathe(hull, 60, sharp=30, radius=0.03), red, tint=0.5)
    kit.add(kit.lathe([(0.89, 0.47), (0.935, 0.5), (0.95, 0.56), (0.935, 0.62), (0.89, 0.65)], 60, sharp=60), rubber("charcoal"), tint=0.5)
    # A leaning cage of four legs, with a ring at the middle and a deck at the top.
    corner = lambda a, z: Vector(((0.62 - 0.36 * (z - 0.84) / 1.36) * math.cos(a), (0.62 - 0.36 * (z - 0.84) / 1.36) * math.sin(a), z))
    turns = [math.pi / 4 + math.pi / 2 * i for i in range(4)]
    for a in turns:
        kit.add(kit.tube([corner(a, 0.82), corner(a, 2.2)], [0.042, 0.038], 14, 2), red, tint=0.55)
        for low, high in ((0.95, 1.5), (1.55, 2.1)):
            b = a + math.pi / 2
            kit.add(kit.tube([corner(a, low), corner(b, high)], [0.02, 0.02], 10, 1), steel, tint=0.5, density=0.7)
            kit.add(kit.tube([corner(b, low), corner(a, high)], [0.02, 0.02], 10, 1), steel, tint=0.5, density=0.7)
    for z in (0.93, 1.525, 2.14):
        for a in turns:
            kit.add(kit.tube([corner(a, z), corner(a + math.pi / 2, z)], [0.03, 0.03], 12, 1), red, tint=0.6)
    # The bell hangs in the middle.
    bell = [(0.0, 0.0), (0.2, 0.0), (0.22, 0.02), (0.205, 0.06), (0.155, 0.16), (0.14, 0.26), *dome(0.135, 0.27, 0.0, 0.35, kit.pick(6, 4, 2))]
    kit.add(kit.lathe(bell, 40, sharp=60), brass(), at=(0, 0, 1.2), tint=0.6)
    kit.add(kit.rod(0.02, 0.5, 12, 0.004), metal("steel", 0.4, 0.7), at=(0, 0, 1.76), tint=0.5)
    kit.add(kit.ball((0.09, 0.09, 0.09), 14), metal("#6d6670", 0.4, 0.6), at=(0, 0, 1.17), tint=0.5)
    # The deck, a lamp under a cap and a cross-shaped mark that shows its side.
    kit.add(kit.lathe([(0.0, 2.17), (0.36, 2.17), (0.385, 2.19), (0.385, 2.23), (0.36, 2.25), (0.0, 2.25)], 44, sharp=50), red, tint=0.5)
    kit.add(kit.lathe([(0.0, 2.24), (0.17, 2.24), (0.19, 2.27), (0.17, 2.34), (0.0, 2.34)], 36, sharp=50), steel, tint=0.6)
    kit.add(kit.lathe([(0.0, 2.33), (0.14, 2.33), (0.155, 2.42), (0.155, 2.52), (0.14, 2.6), (0.0, 2.6)], 36, sharp=70), paint("#ffcf6b", 0.1, edges=0), tint=0.8)
    for i in range(4):
        a = math.pi / 2 * i
        kit.add(kit.tube([(0.175 * math.cos(a), 0.175 * math.sin(a), 2.3), (0.175 * math.cos(a), 0.175 * math.sin(a), 2.63)], [0.014, 0.014], 8, 1), steel, tint=0.6, density=0.6)
    kit.add(kit.lathe([(0.0, 2.61), (0.21, 2.61), (0.225, 2.63), *dome(0.21, 2.65, 0.0, 2.76, kit.pick(6, 4, 2))], 36, sharp=60), red, tint=0.55)
    kit.add(kit.rod(0.026, 0.3, 12, 0.005), steel, at=(0, 0, 2.86), tint=0.5)
    kit.add(kit.lathe([(0.0, 2.84), (0.13, 2.84), (0.135, 2.86), (0.135, 3.08), (0.13, 3.1), (0.0, 3.1)], 32, sharp=40, radius=0.012), red, tint=0.6)
    # Lifting eyes on the deck of the hull.
    for i in range(4):
        a = math.pi / 2 * i
        torus(kit, Matrix.Translation((0.72 * math.cos(a), 0.72 * math.sin(a), 0.88)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Rotation(math.pi / 2, 4, "X"), 0.06, 0.02, steel, 22, 9, tint=0.6)
