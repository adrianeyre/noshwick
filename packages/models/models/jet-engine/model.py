"""A jet engine off its wing, resting on a yellow trolley, with its fan showing."""

from airport import hazard, nacelle
from kit import metal, paint, plain, rubber
from school import bar
from shop import put, spot


def build(kit):
    cream, yellow, dark, chrome = paint("cream", 0.26, edges=0.35), paint("sunshine", 0.35, edges=0.5), plain("charcoal", 0.6), metal("steel", 0.28)
    nacelle(kit, spot((0, 0, 1.52)), 1.06, 3.36, cream)
    put(kit, spot((0, -0.42, 1.52)), kit.ring(1.058, 0.03, 72, 8), paint("barn red", 0.3), turn=(90, 0, 0), tint=0.6)
    put(kit, spot((0, 0.5, 1.52)), kit.lathe([(1.02, 0.12), (1.068, 0.1), (1.075, -0.1), (1.02, -0.12)], 72, 60), paint("sky", 0.3), turn=(90, 0, 0), tint=0.55)
    # Seams and catches where the cover opens.
    for x in (-1, 1):
        for y in (-0.85, 0.05, 0.95):
            put(kit, spot((x * 1.035, y, 1.42)), kit.box((0.05, 0.2, 0.08), 0.018, 2), chrome, tint=0.6)
    put(kit, spot((0, -0.1, 2.56)), kit.box((0.22, 1.1, 0.1), 0.04, 3), chrome, tint=0.5)
    # The trolley.
    for x in (-1, 1):
        put(kit, spot((x * 0.86, 0, 0.36)), kit.box((0.2, 3.1, 0.2), 0.05, 3), yellow, tint=0.5)
        for y in (-1.25, 1.25):
            put(kit, spot((x * 0.98, y, 0.2)), kit.rod(0.2, 0.18, 28, 0.04), rubber(), turn=(0, 90, 0), tint=0.5)
            put(kit, spot((x * 1.02, y, 0.2)), kit.rod(0.1, 0.13, 20, 0.02), chrome, turn=(0, 90, 0), tint=0.6)
        for y in (-0.75, 0.75):
            bar(kit, [(x * 0.86, y, 0.4), (x * 0.72, y, 0.8)], 0.075, yellow)
            put(kit, spot((x * 0.7, y, 0.78), (0, x * 42, 0)), kit.box((0.34, 0.42, 0.12), 0.05, 3), dark, tint=0.5)
    for y in (-1.45, 0, 1.45):
        put(kit, spot((0, y, 0.36)), kit.box((1.7, 0.18, 0.16), 0.04, 3), yellow, tint=0.45)
    hazard(kit, spot((0, -1.55, 0.36)), 1.5, 0.13, thick=0.02)
    hazard(kit, spot((0, 1.55, 0.36), (0, 0, 180)), 1.5, 0.13, thick=0.02)
