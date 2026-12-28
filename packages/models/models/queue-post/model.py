"""A steel post with a red tape, which keeps queues tidy."""

from airport import resized
from kit import metal, paint, plain
from shop import HERE, put


def build(kit):
    chrome, dark, red = metal("steel", 0.24, 0.85), plain("charcoal", 0.6), plain("barn red", 0.5, 50.0)
    put(kit, HERE, kit.lathe([(0.0, 0.11), (0.08, 0.11), (0.14, 0.085), (0.31, 0.06), (0.335, 0.04), (0.335, 0.0), (0.0, 0.0)], 56, sharp=50), chrome, tint=0.5)
    put(kit, HERE, kit.ring(0.33, 0.017, 56, 8), dark, (0, 0, 0.017), tint=0.5)
    put(kit, HERE, kit.rod(0.055, 1.1, 32, 0.01), chrome, (0, 0, 0.62), tint=0.6)
    put(kit, HERE, kit.rod(0.09, 0.05, 32, 0.014), dark, (0, 0, 0.13), tint=0.5)
    put(kit, HERE, kit.rod(0.105, 0.26, 36, 0.02), dark, (0, 0, 1.18), tint=0.5)
    put(kit, HERE, kit.rod(0.108, 0.13, 36, 0.01), red, (0, 0, 1.18), tint=0.5)
    put(kit, HERE, kit.lathe([(0.0, 0.05), (0.06, 0.04), (0.1, 0.01), (0.1, -0.01)], 32), chrome, (0, 0, 1.305), tint=0.6)
    # The tape hangs from both sides, unclipped, and ends in a clip.
    for side in (-1, 1):
        put(kit, HERE, kit.box((0.05, 0.11, 0.17), 0.014, 2), dark, (side * 0.115, 0, 1.18), tint=0.55)
        points = [(side * x, z) for x, z in ((0.12, 1.23), (0.2, 1.2), (0.27, 1.06), (0.295, 0.86), (0.265, 0.86), (0.24, 1.04), (0.185, 1.13), (0.12, 1.14))]
        put(kit, HERE, kit.plate(points if side > 0 else points[::-1], 0.09, 0.01, 1), red, tint=0.55)
        put(kit, HERE, kit.box((0.05, 0.11, 0.07), 0.014, 2), dark, (side * 0.28, 0, 0.84), tint=0.5)
    resized(kit, 0.926)
