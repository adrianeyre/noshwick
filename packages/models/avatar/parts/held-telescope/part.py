"""A brass spyglass of three drawn tubes, bound in leather."""

from held import TEXTURES, Holder, gold  # noqa: F401
from kit import paint
from mathutils import Vector
from tailor import leather

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.rod(-0.075, 0.075, 0.0215, leather("#6b3f2a", 0.5), segments=24, density=1.1)
    for z, r in ((-0.078, 0.0245), (0.078, 0.0245), (0.172, 0.0275), (0.262, 0.0315)):
        hold.rod(z - 0.008, z + 0.008, r, gold(), segments=26)
    hold.rod(0.07, 0.172, 0.0235, paint("#b8863a", 0.32, 0.5, 0.45), segments=26)
    hold.rod(0.165, 0.255, 0.0265, leather("#7d4a2f", 0.5), segments=26)
    hold.turned([(0.0, -0.13), (0.013, -0.13), (0.0175, -0.122), (0.0175, -0.112), (0.0135, -0.106), (0.0165, -0.08), (0.0, -0.08)], gold(), segments=22)
    hold.turned([(0.0, 0.2745), (0.012, 0.274), (0.026, 0.2705)], paint("#8fd0e6", 0.05, edges=0), segments=22, faces=Vector((0, 0, 1)), density=1.4)
