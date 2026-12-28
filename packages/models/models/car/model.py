"""A small blue car with a cream stripe and a suitcase on its roof rack."""

from city import car, drape
from kit import metal, paint, plain


def build(kit):
    skin = car(kit, "sky")
    for x in (-0.13, 0.13):
        drape(kit, skin, (x - 0.065, x + 0.065), (-1.31, -0.78), paint("cream", 0.3))
    chrome = metal("steel", 0.2)
    for y in (-0.1, 0.42):
        kit.add(kit.tube([(-0.54, y, 1.5), (-0.5, y, 1.58), (0.5, y, 1.58), (0.54, y, 1.5)], [0.016, 0.016], segments=10, along=14), chrome)
    # The case.
    tan = plain("#b5713f", 0.5, 45.0, 0.0012)
    kit.add(kit.box((0.62, 0.42, 0.13), 0.04, 4), tan, at=(0.02, 0.16, 1.645), turn=(0, 0, 4), tint=0.5)
    for x in (-0.16, 0.2):
        kit.add(kit.box((0.05, 0.435, 0.142), 0.014, 2), plain("dark oak", 0.5), at=(x, 0.16, 1.645), turn=(0, 0, 4), tint=0.5)
