"""A big soft armchair with round arms, a dotted cushion and oak feet."""

from bedroom import cushion, dots, foot
from kit import plain, wood


def build(kit):
    cloth, dark, oak = plain("#4f8f8c", 0.85, 26.0, 0.0012), plain("#3d7573", 0.85, 26.0, 0.0012), wood("oak", roughness=0.5)
    for x in (-0.9, 0.9):
        for y in (-0.72, 0.78):
            foot(kit, (x, y, 0), 0.12, 0.2, oak)
    kit.add(kit.box((2.1, 1.74, 0.42), 0.09, 5), cloth, at=(0, 0.03, 0.4), tint=0.5)
    # The back, padded and a little rounded at its top.
    kit.add(kit.box((1.86, 0.5, 1.5), 0.2, 7), cloth, at=(0, 0.74, 1.4), turn=(-6, 0, 0), tint=0.55)
    kit.add(kit.box((1.42, 0.36, 1.05), 0.16, 7), cloth, at=(0, 0.47, 1.47), turn=(-8, 0, 0), tint=0.62)
    for x in (-1, 1):
        # Arms like big rolls, with a round front.
        kit.add(kit.box((0.4, 1.62, 0.76), 0.1, 5), cloth, at=(x * 0.95, -0.05, 0.8), tint=0.5)
        kit.add(kit.rod(0.245, 1.74, 44, 0.05), cloth, at=(x * 0.95, -0.06, 1.17), turn=(90, 0, 0), tint=0.58)
        kit.add(kit.ring(0.205, 0.022, 40, 10), dark, at=(x * 0.95, -0.925, 1.17), turn=(90, 0, 0), tint=0.5)
        kit.add(kit.rod(0.06, 0.03, 22, 0.012), oak, at=(x * 0.95, -0.935, 1.17), turn=(90, 0, 0), tint=0.6)
    kit.add(kit.box((1.46, 1.36, 0.36), 0.13, 6), cloth, at=(0, -0.2, 0.75), tint=0.65)
    kit.add(kit.tube([(-0.66, -0.885, 0.76), (0.66, -0.885, 0.76)], [0.02, 0.02], segments=10, along=2), dark, tint=0.5)
    # Buttons in the back.
    for x in (-0.4, 0.0, 0.4):
        for z in (1.32, 1.68):
            kit.add(kit.ball((0.085, 0.05, 0.085), 18), dark, at=(x, 0.282 + (z - 1.32) * 0.13, z), tint=0.5)
    kit.add(cushion(kit, (0.86, 0.84, 0.36), 30), dots("sunshine", "cream", 0.2, 0.22), at=(0.18, 0.17, 1.26), turn=(68, 0, 9), tint=0.6)
