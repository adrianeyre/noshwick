"""A machine for checking in: a sloping screen on a rounded stand, with a boarding pass coming out."""

from airport import plane_sign
from kit import metal, paint, plain
from shop import HERE, put, spot


def build(kit):
    skin, cream, dark, chrome = paint("sky", 0.3, edges=0.45), paint("cream", 0.35, edges=0.45), plain("charcoal", 0.55), metal("steel", 0.28)
    put(kit, HERE, kit.box((0.95, 0.86, 0.1), 0.04, 3), dark, (0, 0, 0.05), tint=0.5)
    put(kit, HERE, kit.box((0.7, 0.5, 1.15), 0.1, 5), skin, (0, 0.1, 0.62), tint=0.5)
    put(kit, HERE, kit.box((0.5, 0.06, 0.55), 0.03, 3), cream, (0, -0.15, 0.5), tint=0.6)
    plane_sign(kit, spot((0, -0.185, 0.52)), 0.4, paint("barn red", 0.35), 0.025, 45)
    # A shelf with a scanner, a slot and a pass.
    put(kit, HERE, kit.box((0.92, 0.62, 0.12), 0.045, 4), cream, (0, -0.05, 1.18), tint=0.6)
    put(kit, HERE, kit.box((0.3, 0.2, 0.03), 0.01, 2), dark, (0.22, -0.2, 1.245), tint=0.5)
    put(kit, HERE, kit.box((0.22, 0.12, 0.012), 0.004, 1), paint("#e2402f", 0.1, edges=0), (0.22, -0.2, 1.262), tint=0.8)
    put(kit, HERE, kit.box((0.3, 0.08, 0.04), 0.012, 2), dark, (-0.22, -0.1, 1.245), tint=0.5)
    put(kit, spot((-0.22, -0.17, 1.27), (14, 0, 0)), kit.box((0.22, 0.24, 0.014), 0.004, 1), paint("cream", 0.5), tint=0.8)
    put(kit, spot((-0.22, -0.17, 1.275), (14, 0, 0)), kit.box((0.22, 0.05, 0.014), 0.004, 1), paint("pumpkin", 0.45), (0, -0.06, 0), tint=0.6)
    # The screen leans back.
    head = spot((0, 0.08, 1.63), (-14, 0, 0))
    put(kit, head, kit.box((0.86, 0.2, 0.84), 0.07, 5), skin, tint=0.55)
    put(kit, head, kit.box((0.74, 0.04, 0.68), 0.03, 3), dark, (0, -0.095, 0), tint=0.4)
    put(kit, head, kit.box((0.68, 0.03, 0.62), 0.02, 2), paint("#2f5f7d", 0.12, edges=0), (0, -0.106, 0), tint=0.6)
    put(kit, head, kit.box((0.68, 0.01, 0.13), 0.004, 1), paint("sunshine", 0.25, edges=0), (0, -0.122, 0.24), tint=0.6)
    plane_sign(kit, head @ spot((0, -0.124, 0.03)), 0.27, paint("cream", 0.25, edges=0), 0.012, 60)
    for x in (-0.17, 0.17):
        put(kit, head, kit.box((0.28, 0.02, 0.12), 0.01, 2), paint("leaf" if x > 0 else "barn red", 0.25, edges=0), (x, -0.12, -0.21), tint=0.6)
    # The sign on top.
    put(kit, HERE, kit.rod(0.03, 0.16, 16, 0.004), chrome, (0, 0.18, 2.05), tint=0.6)
    put(kit, HERE, kit.box((0.6, 0.12, 0.17), 0.05, 4), paint("sunshine", 0.3), (0, 0.18, 2.115), tint=0.6)
    for i in range(3):
        x = -0.13 + 0.13 * i
        put(kit, HERE, kit.plate([(x - 0.04, 2.065), (x + 0.02, 2.115), (x - 0.04, 2.165), (x, 2.165), (x + 0.06, 2.115), (x, 2.065)], 0.14, 0.006, 1), dark, (0, 0.18, 0), tint=0.4)
