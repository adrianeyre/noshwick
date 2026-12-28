"""A robot's head waiting for its body, with lit eyes, a grille and an aerial."""

from robots import DARK, RED, TEAL, WHITE, antenna, block, face, joint, shell, steel, vents
from shop import HERE, put, spot


def build(kit):
    put(kit, HERE, kit.lathe([(0.0, 0.0), (0.24, 0.0), (0.26, 0.03), (0.2, 0.08), (0.17, 0.17), (0.0, 0.17)], 32, sharp=50), steel(), tint=0.5)
    put(kit, HERE, block(kit, (0.72, 0.62, 0.56), 0.12, 5), shell(TEAL), (0, 0, 0.43), tint=0.5)
    face(kit, spot((0, -0.305, 0.47)), 0.5, 0.3, 0.115)
    for x in (-1, 1):
        joint(kit, (x * 0.385, 0, 0.45), 0.13, 0.1, shell(RED))
    put(kit, HERE, kit.box((0.3, 0.3, 0.06), 0.025, 3), shell(WHITE), (0, 0, 0.72), tint=0.5)
    antenna(kit, (0, 0, 0.74), 0.22)
    vents(kit, spot((0, 0.312, 0.45)), 0.4, 0.26, 4)
