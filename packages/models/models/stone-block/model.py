"""A cut block of limestone with masons' marks, resting on two rollers, with a copper chisel and a mallet."""

from egypt import RED, sandstone
from harbour import rope
from kit import metal, paint, wood
from shop import HERE, put, spot


def build(kit):
    stone, oak = sandstone("#ead4a6", "#d2b27a"), wood("oak")
    for y in (-0.32, 0.32):
        put(kit, spot((0, y, 0.12), (0, 90, 0)), kit.rod(0.12, 1.62, 22, 0.025), wood("dark oak"), tint=0.5)
    put(kit, HERE, kit.box((1.42, 1.08, 0.72), 0.05, 4), stone, (0, 0.02, 0.6), tint=0.5)
    # Red guide lines.
    red = paint(RED, 0.8, edges=0)
    if kit.detail != "low":
        for z in (0.36, 0.84):
            put(kit, HERE, kit.box((1.3, 0.012, 0.022), 0.004, 1), red, (0, -0.522, z), density=0.6)
        put(kit, spot((0.36, -0.522, 0.6), (0, 45, 0)), kit.box((0.2, 0.012, 0.022), 0.004, 1), red, density=0.6)
        put(kit, spot((0.36, -0.522, 0.6), (0, -45, 0)), kit.box((0.2, 0.012, 0.022), 0.004, 1), red, density=0.6)
    rope(kit, [(-0.4, -0.53, 0.26), (-0.4, -0.545, 0.6), (-0.4, -0.5, 0.965), (-0.4, 0.0, 0.985), (-0.4, 0.53, 0.965), (-0.4, 0.575, 0.6), (-0.4, 0.56, 0.26)], 0.036, along=40)
    # The mallet and chisel are left on the top.
    top = spot((0.26, 0.0, 0.96), (0, 0, 24))
    put(kit, top @ spot((0, 0.02, 0.1), (0, 90, 0)), kit.lathe([(0.0, -0.16), (0.09, -0.15), (0.1, -0.02), (0.085, 0.14), (0.0, 0.15)], 22, sharp=60), wood("dark oak"), tint=0.6)
    put(kit, top, kit.tube([(0.0, -0.02, 0.1), (0.02, -0.38, 0.05)], [0.03, 0.026], 12, 1), oak, tint=0.6)
    put(kit, top, kit.tube([(0.28, 0.2, 0.03), (0.3, -0.24, 0.03)], [0.026, 0.02], 10, 1), metal("#d2844a", 0.35, 0.8), tint=0.6)
