"""An arch that everybody walks through before they fly, with green lamps and a tray of belongings."""

from airport import resized
from kit import metal, paint, plain
from shop import put, spot


def build(kit):
    skin, cream, dark, chrome = paint("sky", 0.32, edges=0.45), paint("cream", 0.35, edges=0.45), plain("charcoal", 0.6), metal("steel", 0.3)
    for x in (-1, 1):
        put(kit, spot((x * 0.92, 0, 1.36)), kit.box((0.4, 0.86, 2.62), 0.1, 5), skin, tint=0.5)
        put(kit, spot((x * 0.92, 0, 0.09)), kit.box((0.44, 0.98, 0.18), 0.05, 3), dark, tint=0.5)
        put(kit, spot((x * 0.71, 0, 1.4)), kit.box((0.05, 0.66, 2.1), 0.02, 2), cream, tint=0.6)
        for turn in (0, 180):
            face = spot((0, 0, 0), (0, 0, turn)) @ spot((x * 0.92, -0.43, 0))
            put(kit, face @ spot((0, 0, 1.36)), kit.box((0.2, 0.05, 1.96), 0.022, 3), dark, tint=0.4)
            for i in range(7):
                put(kit, face @ spot((0, -0.026, 0.55 + 0.27 * i)), kit.box((0.13, 0.03, 0.17), 0.014, 2), paint("leaf" if i < 5 else "sunshine", 0.18, edges=0), tint=0.65)
    put(kit, spot((0, 0, 2.66)), kit.box((2.22, 0.9, 0.52), 0.13, 5), cream, tint=0.6)
    for turn in (0, 180):
        face = spot((0, 0, 2.68), (0, 0, turn)) @ spot((0, -0.45, 0))
        put(kit, face, kit.box((1.2, 0.05, 0.3), 0.03, 3), dark, tint=0.4)
        # Somebody walking through.
        walker = paint("leaf", 0.2, edges=0)
        put(kit, face @ spot((0.02, -0.03, 0.09)), kit.rod(0.038, 0.03, 20, 0.006), walker, turn=(90, 0, 0), tint=0.7)
        for points in ([(0.02, 0.05), (0.0, -0.03)], [(0.0, -0.03), (0.06, -0.12)], [(0.0, -0.03), (-0.07, -0.12)], [(0.02, 0.04), (0.08, -0.01)], [(0.02, 0.04), (-0.06, 0.0)]):
            put(kit, face, kit.tube([(x, -0.03, z) for x, z in points], [0.016, 0.016], segments=8, along=1), walker, tint=0.7)
        for x in (-0.36, 0.36):
            put(kit, face @ spot((x, -0.03, 0)), kit.plate([(-0.09, 0.08), (0.0, 0.08), (0.09, 0), (0.0, -0.08), (-0.09, -0.08), (0.0, 0)], 0.024, 0.005, 1), paint("sunshine", 0.25, edges=0), turn=(0, 0 if turn == 0 else 180, 0), tint=0.7)
    for x in (-0.75, 0.75):
        put(kit, spot((x, 0, 2.9)), kit.lathe([(0.0, 0.1), (0.05, 0.09), (0.09, 0.05), (0.1, 0.0)], 24), paint("leaf", 0.12, edges=0), tint=0.8)
    put(kit, spot((0, 0, 0.03)), kit.box((1.46, 0.9, 0.06), 0.02, 2), plain("charcoal", 0.85, 60.0, 0.002), tint=0.6)
    resized(kit, 0.93)
