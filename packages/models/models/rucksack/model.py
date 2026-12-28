"""A tall green travelling rucksack with pockets, straps and a rolled mat on top."""

from airport import resized, tag
from kit import metal, plain
from school import canvas
from shop import HERE, put, spot


def build(kit):
    skin, deep, band, dark = canvas("leaf"), canvas("deep leaf"), plain("cream", 0.7, 50.0), plain("charcoal", 0.6)
    put(kit, HERE, kit.box((0.68, 0.46, 1.0), 0.17, 6), skin, (0, 0.03, 0.51), tint=0.5)
    # The lid, folded down over the front.
    put(kit, HERE, kit.box((0.72, 0.54, 0.26), 0.12, 5), deep, (0, 0.0, 0.95), tint=0.55)
    put(kit, HERE, kit.box((0.5, 0.17, 0.42), 0.08, 5), deep, (0, -0.24, 0.35), tint=0.5)
    put(kit, HERE, kit.box((0.52, 0.19, 0.12), 0.05, 4), skin, (0, -0.24, 0.53), tint=0.65)
    for x in (-1, 1):
        put(kit, HERE, kit.box((0.17, 0.32, 0.46), 0.075, 5), deep, (x * 0.375, 0.02, 0.34), tint=0.45)
        put(kit, HERE, kit.box((0.07, 0.05, 0.42), 0.015, 2), band, (x * 0.17, -0.275, 0.76), tint=0.6)
        put(kit, HERE, kit.box((0.1, 0.05, 0.075), 0.016, 2), metal("steel", 0.3), (x * 0.17, -0.295, 0.64), tint=0.6)
        # The straps for its owner's shoulders.
        put(kit, HERE, kit.tube([(x * 0.16, 0.24, 1.0), (x * 0.2, 0.35, 0.86), (x * 0.22, 0.36, 0.55), (x * 0.23, 0.27, 0.2)], [0.05, 0.055, 0.045, 0.03], segments=14, along=16), dark, tint=0.5)
    # The mat.
    put(kit, HERE, kit.rod(0.14, 0.88, 36, 0.03), canvas("sky"), (0, -0.01, 1.2), (0, 90, 0), tint=0.55)
    for x in (-1, 1):
        for r in (0.1, 0.06):
            put(kit, HERE, kit.ring(r, 0.012, 28, 6), canvas("cream"), (x * 0.44, -0.01, 1.2), (0, 90, 0), tint=0.5)
        put(kit, HERE, kit.ring(0.143, 0.02, 32, 8), band, (x * 0.26, -0.01, 1.2), (0, 90, 0), tint=0.6)
    put(kit, HERE, kit.box((0.28, 0.02, 0.03), 0.008, 1), dark, (0, -0.33, 0.43), tint=0.4)
    tag(kit, spot((0.26, -0.35, 0.5), (0, -6, 0)), "sunshine")
    resized(kit, 0.926)
