"""A tin robot with a key in its back."""

import math

from bedroom import sparing, star
from kit import metal, paint, plain


def build(kit):
    sparing(kit, 0.8)
    tin, red, gold, dark = paint("duck egg", 0.26), paint("barn red", 0.28), paint("sunshine", 0.28), paint("charcoal", 0.35)
    steel = metal("steel", 0.28, 0.8)
    kit.add(kit.box((0.5, 0.36, 0.42), 0.05, 4), tin, at=(0, 0, 0.49), tint=0.5)
    kit.add(kit.box((0.36, 0.03, 0.27), 0.013, 2), paint("cream", 0.35), at=(0, -0.185, 0.5), tint=0.6)
    kit.add(kit.plate(star(0.075), 0.025, 0.008, 2), gold, at=(-0.08, -0.202, 0.545), tint=0.6)
    for i, colour in enumerate(("barn red", "sunshine", "leaf")):
        kit.add(kit.rod(0.028, 0.03, 18, 0.01), paint(colour, 0.25), at=(-0.1 + 0.1 * i, -0.205, 0.42), turn=(90, 0, 0), tint=0.6)
    kit.add(kit.rod(0.06, 0.024, 28, 0.008), dark, at=(0.09, -0.203, 0.545), turn=(90, 0, 0), tint=0.5)
    kit.add(kit.box((0.012, 0.01, 0.05), 0.003, 1), red, at=(0.102, -0.218, 0.56), turn=(0, 34, 0), tint=0.6)
    # The neck and head, with round eyes and a grille for a mouth.
    for i in range(3):
        kit.add(kit.ring(0.085, 0.02, 28, 8), steel, at=(0, 0, 0.71 + 0.03 * i), tint=0.5)
    kit.add(kit.box((0.42, 0.32, 0.27), 0.05, 4), tin, at=(0, 0, 0.91), tint=0.6)
    for side in (-1, 1):
        kit.add(kit.ring(0.062, 0.018, kit.pick(28, 28, 44), 8), gold, at=(side * 0.095, -0.162, 0.945), turn=(90, 0, 0), tint=0.6)
        kit.add(kit.rod(0.056, 0.02, kit.pick(24, 24, 44), 0.006), paint("#fff6e2", 0.2, edges=0), at=(side * 0.095, -0.16, 0.945), turn=(90, 0, 0), tint=0.7)
        kit.add(kit.ball((0.05, 0.025, 0.055), 14), dark, at=(side * 0.09, -0.172, 0.94), tint=0.4)
        kit.add(kit.rod(0.055, 0.05, 24, 0.014), red, at=(side * 0.225, 0, 0.92), turn=(0, 90, 0), tint=0.55)
        # Arms of steel rings that end in claws.
        kit.add(kit.rod(0.075, 0.06, 26, 0.018), red, at=(side * 0.275, 0, 0.62), turn=(0, 90, 0), tint=0.5)
        arm = [(side * 0.32, 0, 0.62), (side * 0.355, -0.02, 0.5), (side * 0.35, -0.09, 0.4)]
        ribs = (lambda _, share: 1 + 0.16 * math.cos(share * 2 * math.pi * 7)) if kit.detail == "high" else None
        kit.add(kit.tube(arm, [0.043, 0.043, 0.043], segments=16, along=56 if ribs else 6, ridges=ribs), steel, tint=0.5)
        kit.add(kit.ball((0.115, 0.115, 0.1), 20), red, at=(side * 0.35, -0.105, 0.375), tint=0.55)
        for way in (-1, 1):
            kit.add(kit.box((0.05, 0.07, 0.075), 0.018, 2), red, at=(side * 0.35 + way * 0.042, -0.15, 0.322), turn=(28, 0, 0), tint=0.6)
        # Legs on big feet.
        kit.add(kit.rod(0.07, 0.2, 22, 0.01), steel, at=(side * 0.13, 0, 0.21), tint=0.5)
        kit.add(kit.box((0.22, 0.42, 0.15), 0.045, 4), red, at=(side * 0.13, -0.04, 0.076), tint=0.5)
        kit.add(kit.box((0.225, 0.425, 0.03), 0.012, 2), dark, at=(side * 0.13, -0.04, 0.02), tint=0.5)
    kit.add(kit.box((0.2, 0.02, 0.055), 0.008, 2), dark, at=(0, -0.16, 0.838), tint=0.4)
    if kit.detail != "low":
        for i in range(5):
            kit.add(kit.box((0.014, 0.02, 0.045), 0.004, 1), steel, at=(-0.072 + 0.036 * i, -0.167, 0.838), tint=0.7)
    # An aerial, and the key that winds it up.
    kit.add(kit.rod(0.012, 0.08, 10, 0.003), steel, at=(0, 0, 1.075), tint=0.5)
    kit.add(kit.ball((0.07, 0.07, 0.07), 18), red, at=(0, 0, 1.12), tint=0.6)
    kit.add(kit.rod(0.02, 0.1, 12, 0.004), gold, at=(0, 0.21, 0.52), turn=(90, 0, 0), tint=0.5)
    for side in (-1, 1):
        kit.add(kit.ring(0.05, 0.018, 24, 8), gold, at=(side * 0.056, 0.265, 0.52), turn=(90, 0, 0), tint=0.6)
