"""A thick red passport with an aeroplane on its cover, and two boarding passes tucked inside."""

from airport import plane_sign
from kit import paint, plain
from school import pages
from shop import HERE, put, spot


def build(kit):
    cover, gold = plain("barn red", 0.5, 60.0, 0.0008), paint("sunshine", 0.3, 0.35)
    for z in (0.02, 0.26):
        put(kit, HERE, kit.box((0.82, 1.06, 0.04), 0.018, 3), cover, (0, 0, z), tint=0.5)
    put(kit, HERE, kit.box((0.77, 1.0, 0.21), 0.012, 1), pages(), (0.005, 0, 0.14), tint=0.6)
    put(kit, HERE, kit.box((0.05, 1.06, 0.27), 0.022, 3), cover, (-0.392, 0, 0.14), tint=0.55)
    for turn, colour, z, y in ((7, "sky", 0.2, 0.14), (-5, "cream", 0.215, 0.1)):
        base = spot((0.05, y, z), (0, 0, turn))
        put(kit, base, kit.box((0.4, 0.9, 0.014), 0.005, 1), paint("cream", 0.5), tint=0.7)
        put(kit, base, kit.box((0.4, 0.1, 0.018), 0.005, 1), paint(colour if colour != "cream" else "pumpkin", 0.45), (0, 0.4, 0), tint=0.5)
    put(kit, spot((0.02, 0.06, 0.281)), kit.ring(0.24, 0.012, 48, 8), gold, tint=0.6)
    plane_sign(kit, spot((0.02, 0.06, 0.282), (-90, 0, 0)), 0.36, gold, 0.018)
    for y, long in ((0.4, 0.46), (-0.33, 0.36), (-0.41, 0.24)):
        put(kit, HERE, kit.box((long, 0.035, 0.014), 0.005, 1), gold, (0.02, y, 0.281), tint=0.6)
