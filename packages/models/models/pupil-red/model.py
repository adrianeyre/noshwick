"""A pupil with brown skin and two puffs of dark curly hair, in a red jumper and a grey skirt."""

from kit import paint, plain
from pupils import hair_cap, pupil


def hair(kit):
    dark = plain("#2f1f1c", 0.95, 26.0, 0.012)
    hair_cap(kit, dark, low=1.0, front=1.17, puff=0.86, fringe=False)
    for side in (-1, 1):
        curls = [((side * (0.165 + 0.055 * x), 0.03 + 0.055 * y, 1.2 + 0.055 * z), 0.085) for x in (-0.6, 0.6) for y in (-0.8, 0.8) for z in (-0.8, 0.8)]
        curls += [((side * 0.175, 0.03, 1.2), 0.17), ((side * 0.235, 0.03, 1.2), 0.08), ((side * 0.175, 0.03, 1.265), 0.09)]
        kit.add(kit.blob(curls, 0.013, 3, kit.pick(420, 170, 44)), dark, tint=0.6)
        kit.add(kit.ring(0.045, 0.015, 18, 8), paint("sunshine", 0.4), at=(side * 0.128, 0.022, 1.175), turn=(0, side * 52, 0), tint=0.7)


def build(kit):
    pupil(kit, "#a56a43", "barn red", wears="skirt", stripe="sunshine", bag="sky", hair=hair)
