"""A cast-iron street bollard with a rounded cap and a painted band."""

from city import bowl, dome
from kit import paint


def build(kit):
    iron = paint("charcoal", roughness=0.42, edges=0.7)
    profile = [(0.0, 0.0), (0.205, 0.0), (0.215, 0.015), (0.215, 0.07), (0.2, 0.09), (0.185, 0.095), (0.178, 0.16), (0.19, 0.18), (0.19, 0.21), (0.172, 0.23), (0.15, 0.26), (0.122, 0.76), (0.128, 0.78), (0.0, 0.78)]
    kit.add(kit.lathe(profile, 56, sharp=45), iron, tint=0.5, grain=2)
    kit.add(kit.lathe([(0.126, 0.775), (0.142, 0.785), (0.142, 0.9), (0.126, 0.91)], 56, sharp=45), paint("cream", 0.4), tint=0.7)
    kit.add(kit.lathe([(0.125, 0.905), (0.165, 0.92), (0.178, 0.94), (0.165, 0.96), (0.13, 0.972), *bowl(0.115, 0.985, 0.168, 1.085, kit.pick(8, 5, 2)), *dome(0.168, 1.086, 0.0, 1.2, kit.pick(12, 7, 3))], 56, sharp=45), iron, tint=0.6, grain=2)
    # Shallow flutes round the shaft.
    if kit.detail != "low":
        import math

        from mathutils import Matrix

        flute = kit.add(kit.box((0.02, 0.022, 0.47), 0.008, 2), iron, at=(0, -0.136, 0.515), turn=(-3.2, 0, 0), tint=0.7)
        kit.repeat(flute, [Matrix.Rotation(2 * math.pi * i / 10, 4, "Z") for i in range(1, 10)])
