"""A red propeller with sunny tips, on a wooden stand, waiting to be fitted."""

from airport import prop
from kit import metal, paint, plain, wood
from school import bar
from shop import put, spot


def build(kit):
    oak, dark = wood("oak"), plain("charcoal", 0.6)
    for x in (-1, 1):
        put(kit, spot((x * 0.62, 0.05, 0.07)), kit.box((0.2, 0.7, 0.14), 0.03, 3), oak, tint=0.5)
        put(kit, spot((x * 0.35, 0.1, 0.56), (0, -x * 32, 0)), kit.box((0.15, 0.15, 1.18), 0.03, 3), oak, tint=0.6)
    put(kit, spot((0, 0.1, 0.16)), kit.box((1.3, 0.15, 0.13), 0.03, 3), oak, tint=0.4)
    put(kit, spot((0, 0.1, 1.04)), kit.box((0.34, 0.22, 0.34), 0.05, 3), oak, tint=0.65)
    put(kit, spot((0, 0.04, 1.08)), kit.rod(0.08, 0.36, 24, 0.02), metal("steel", 0.3), turn=(90, 0, 0), tint=0.6)
    put(kit, spot((0, 0.22, 1.08)), kit.rod(0.13, 0.07, 28, 0.02), dark, turn=(90, 0, 0), tint=0.5)
    prop(kit, spot((0, -0.16, 1.08), (0, 60, 0)), 1.09, paint("barn red", 0.26, edges=0.6), 4, "sunshine")
