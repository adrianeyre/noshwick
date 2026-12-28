"""A chunky yellow torch, pointing ahead, with a switch and a bright lens."""

from held import TEXTURES, Holder  # noqa: F401
from kit import paint, rubber
from mathutils import Vector

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    yellow, dark = paint("#f2b92f", 0.34), rubber("#33363f")
    # It is gripped by a handle above its body, as a big work torch is.
    hold.rod(-0.056, 0.056, 0.0135, dark, segments=16, turn=(0, 0, 0))
    hold.tube([(0, 0, 0.05), (0, -0.025, 0.064), (0, -0.075, 0.05), (0, -0.085, 0.0)], [0.0135, 0.0135, 0.0135, 0.014], yellow, segments=12, along=10)
    hold.tube([(0, 0, -0.05), (0, -0.025, -0.064), (0, -0.075, -0.05), (0, -0.085, 0.0)], [0.0135, 0.0135, 0.0135, 0.014], yellow, segments=12, along=10)
    head = [(0.0, -0.03), (0.036, -0.03), (0.042, -0.022), (0.042, 0.03), (0.06, 0.056), (0.064, 0.062), (0.064, 0.09), (0.058, 0.096), (0.05, 0.096), (0.046, 0.084), (0.0, 0.084)]
    hold.turned(head, yellow, segments=30, at=(0, -0.1, 0), turn=(90, 0, 0), density=1.2)
    hold.turned([(0.0635, 0.066), (0.0665, 0.068), (0.0665, 0.084), (0.0635, 0.086)], dark, segments=30, at=(0, -0.1, 0), turn=(90, 0, 0))
    hold.turned([(0.0, 0.094), (0.026, 0.092), (0.047, 0.0855)], paint("#fff7cf", 0.08, edges=0), segments=28, at=(0, -0.1, 0), turn=(90, 0, 0), shelter=0.0, tint=1.0, density=1.3, faces=Vector((0, 0, 1)))
    hold.add(kit.box((0.018, 0.03, 0.012), 0.004, 1), paint("#c2402f", 0.4), at=(0, -0.105, 0.045))
