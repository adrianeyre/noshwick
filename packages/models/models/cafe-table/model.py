"""A round cafe table with two chairs, two cups and a slice of cake under a green parasol."""

import math

from mathutils import Matrix

from city import spread
from kit import metal, paint, plain, wood


def parasol(kit, reach, low, high, first, second, ribs=8):
    rings, each = kit.pick(9, 5, 3), kit.pick(6, 4, 2)
    for rib in range(ribs):
        vertices, faces = [], []
        for ring in range(rings + 2):
            share = min(1.0, ring / rings)
            hem = ring > rings
            for k in range(each + 1):
                angle = 2 * math.pi * (rib + k / each) / ribs
                bulge = math.sin(math.pi * k / each)
                r = reach * share * (1 - 0.045 * bulge * share) + (0.016 if hem else 0.012)
                z = low + (high - low) * (1 - share**1.6) - 0.025 * bulge * share
                if hem:
                    z -= 0.09 + 0.07 * bulge
                vertices.append((r * math.cos(angle), r * math.sin(angle), z))
        for ring in range(rings + 1):
            for k in range(each):
                a = ring * (each + 1) + k
                faces.append((a, a + 1, a + each + 2, a + each + 1))
        data = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.016, "offset": 0.0}))
        data.set_sharp_from_angle(angle=math.radians(50))
        kit.add(data, plain(first if rib % 2 == 0 else second, 0.7, 45.0, 0.0008), tint=0.5, grain=0)


def chair(kit, positions):
    """A bistro chair that faces -y, towards the table."""
    frame = paint("deep leaf", 0.35, edges=0.6)
    parts = [kit.add(kit.rod(0.2, 0.05, 36, 0.02), wood("oak"), at=(0, 0, 0.5), tint=0.5)]
    parts.append(kit.add(kit.ring(0.19, 0.016, 36, 8), frame, at=(0, 0, 0.47), tint=0.6))
    for angle in (45, 135, 225, 315):
        a = math.radians(angle)
        parts.append(kit.add(kit.tube([(0.16 * math.cos(a), 0.16 * math.sin(a), 0.48), (0.18 * math.cos(a), 0.18 * math.sin(a), 0.25), (0.22 * math.cos(a), 0.22 * math.sin(a), 0.0)], [0.018, 0.015], segments=10, along=6), frame))
    back = [(-0.17, 0.12, 0.48), (-0.19, 0.18, 0.75), (-0.13, 0.21, 0.96), (0, 0.22, 1.02), (0.13, 0.21, 0.96), (0.19, 0.18, 0.75), (0.17, 0.12, 0.48)]
    parts.append(kit.add(kit.tube(back, [0.018, 0.018], segments=10, along=30), frame))
    inner = [(-0.1, 0.16, 0.5), (-0.1, 0.195, 0.72), (0, 0.21, 0.86), (0.1, 0.195, 0.72), (0.1, 0.16, 0.5)]
    parts.append(kit.add(kit.tube(inner, [0.012, 0.012], segments=8, along=22), frame))
    spread(kit, parts, positions)


def build(kit):
    steel, green = metal("steel", 0.28), paint("deep leaf", 0.35, edges=0.6)
    kit.add(kit.lathe([(0.0, 0.0), (0.3, 0.0), (0.31, 0.015), (0.3, 0.045), (0.1, 0.09), (0.05, 0.13)], 48, sharp=40), green, tint=0.5)
    kit.add(kit.rod(0.035, 2.2, 20), steel, at=(0, 0, 1.15), tint=0.5)
    kit.add(kit.rod(0.055, 0.6, 20), green, at=(0, 0, 0.42), tint=0.5)
    kit.add(kit.lathe([(0.0, 0.73), (0.43, 0.73), (0.45, 0.745), (0.45, 0.77), (0.43, 0.785), (0.0, 0.785)], 64, sharp=40), plain("cream", 0.4), tint=0.7)
    kit.add(kit.lathe([(0.442, 0.735), (0.462, 0.74), (0.462, 0.78), (0.442, 0.787)], 64, sharp=50), steel, tint=0.6)
    chair(kit, [Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Translation((0, 0.66, 0)) for turn in (62, 242)])

    # Two cups on saucers, and a piece of cake.
    parts = [kit.add(kit.lathe([(0.0, 0.0), (0.05, 0.0), (0.085, 0.014), (0.088, 0.02), (0.05, 0.012), (0.0, 0.01)], 32), paint("cream", 0.2), tint=0.8)]
    parts.append(kit.add(kit.lathe([(0.0, 0.012), (0.03, 0.012), (0.05, 0.04), (0.056, 0.085), (0.052, 0.088), (0.048, 0.078), (0.0, 0.078)], 28, sharp=60), paint("sky", 0.2), tint=0.6))
    parts.append(kit.add(kit.rod(0.047, 0.006, 24, 0.001), plain("dark oak", 0.3), at=(0, 0, 0.08), tint=0.4))
    parts.append(kit.add(kit.tube([(0.052, 0, 0.07), (0.085, 0, 0.066), (0.082, 0, 0.036), (0.045, 0, 0.034)], [0.008, 0.008], segments=8, along=10), paint("sky", 0.2)))
    spread(kit, parts, [Matrix.Translation((0.2, 0.12, 0.785)), Matrix.Translation((-0.24, -0.1, 0.785)) @ Matrix.Rotation(2.4, 4, "Z")])
    kit.add(kit.lathe([(0.0, 0.0), (0.06, 0.0), (0.105, 0.012), (0.105, 0.018), (0.0, 0.01)], 32), paint("cream", 0.2), at=(0.07, -0.24, 0.785), tint=0.8)
    wedge = [(-0.07, 0.0), (0.075, 0.045), (0.075, -0.045)]
    for z, high, look in ((0.8, 0.035, plain("#e6b87a", 0.8, 20.0, 0.004)), (0.831, 0.02, plain("cream", 0.5)), (0.857, 0.035, plain("#e6b87a", 0.8, 20.0, 0.004)), (0.885, 0.022, plain("blossom", 0.4))):
        kit.add(kit.plate(wedge, high, 0.005, 1), look, at=(0.07, -0.24, z + 0.012), turn=(90, 0, 0), density=0.8)
    kit.add(kit.ball((0.035, 0.035, 0.035), 14), paint("barn red", 0.2), at=(0.11, -0.24, 0.922), tint=0.6)

    parasol(kit, 1.12, 1.98, 2.34, "deep leaf", "cream")
    kit.add(kit.ball((0.09, 0.09, 0.09), 18), paint("sunshine"), at=(0, 0, 2.37), tint=0.6)
    if kit.detail != "low":
        for i in range(8):
            a = 2 * math.pi * i / 8
            kit.add(kit.tube([(0.03 * math.cos(a), 0.03 * math.sin(a), 1.8), (0.6 * math.cos(a), 0.6 * math.sin(a), 2.165)], [0.009, 0.009], segments=6, along=2), steel, density=0.5)
