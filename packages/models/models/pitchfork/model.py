"""A hay fork lying on the ground, with its tines towards the front."""

from kit import metal, paint, wood


def build(kit):
    handle = kit.tube([(0, 1.03, 0.065), (0.006, 0.6, 0.075), (0, 0.1, 0.07), (0, -0.3, 0.065)], [0.043, 0.036, 0.036, 0.042], segments=18, along=14)
    kit.add(handle, wood("oak"), grain=1, tint=0.6)
    kit.add(kit.lathe([(0.0, 0.05), (0.03, 0.045), (0.046, 0.025), (0.046, -0.03), (0.04, -0.045)], 18, sharp=50), paint("barn red", 0.4), at=(0, 1.02, 0.065), turn=(-90, 0, 0), tint=0.5)
    steel = metal("steel", 0.32)
    kit.add(kit.lathe([(0.044, 0.14), (0.05, 0.13), (0.052, -0.05), (0.04, -0.08), (0.0, -0.12)], 20, sharp=50), steel, at=(0, -0.28, 0.065), turn=(-90, 0, 180), tint=0.4)
    kit.add(kit.tube([(-0.265, -0.44, 0.07), (-0.2, -0.405, 0.07), (0, -0.385, 0.07), (0.2, -0.405, 0.07), (0.265, -0.44, 0.07)], [0.03, 0.036, 0.03], segments=14, along=20), steel, tint=0.5)
    for x in (-0.265, -0.09, 0.09, 0.265):
        start = -0.43 if abs(x) > 0.2 else -0.395
        path = [(x, start, 0.07), (x * 1.03, -0.6, 0.115), (x * 1.03, -0.82, 0.08), (x, -1.02, 0.008)]
        kit.add(kit.tube(path, [0.029, 0.026, 0.022, 0.006], segments=12, along=18), steel, tint=0.6)
