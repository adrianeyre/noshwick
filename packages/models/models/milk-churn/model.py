"""A steel milk churn with two handles and a lid."""

from mathutils import Matrix

from kit import metal, paint


def build(kit):
    steel = metal(roughness=0.34, metallic=0.4)
    body = [(0.0, 0.02), (0.31, 0.02), (0.325, 0.0), (0.345, 0.0), (0.352, 0.02), (0.352, 0.07), (0.335, 0.085), (0.335, 0.6), (0.347, 0.61), (0.35, 0.63), (0.347, 0.65), (0.335, 0.66), (0.33, 0.72), (0.3, 0.8), (0.24, 0.875), (0.205, 0.92), (0.198, 0.96), (0.2, 1.04), (0.23, 1.06), (0.0, 1.06)]
    kit.add(kit.lathe(body, 56, sharp=50), steel, tint=0.6)
    lid = [(0.23, 1.045), (0.262, 1.05), (0.268, 1.07), (0.262, 1.095), (0.235, 1.105), (0.12, 1.125), (0.105, 1.13), (0.1, 1.15), (0.0, 1.155)]
    kit.add(kit.lathe(lid, 48, sharp=50), metal(roughness=0.3, metallic=0.4), tint=0.75)
    kit.add(kit.tube([(-0.075, 0, 1.13), (-0.07, 0, 1.195), (0.07, 0, 1.195), (0.075, 0, 1.13)], [0.017, 0.017], segments=12, along=16), steel, tint=0.4)
    # A painted band, as dairies used to tell their churns apart.
    kit.add(kit.lathe([(0.336, 0.3), (0.341, 0.305), (0.341, 0.435), (0.336, 0.44)], 56, sharp=60), paint("sky", 0.4), tint=0.5)
    grip = kit.tube([(0.2, 0, 0.98), (0.3, 0, 0.99), (0.335, 0, 0.93), (0.325, 0, 0.8), (0.295, 0, 0.77)], [0.02, 0.022, 0.02], segments=12, along=18)
    first = kit.add(grip, steel, tint=0.4)
    kit.repeat(first, [Matrix.Rotation(3.14159265, 4, "Z")])
