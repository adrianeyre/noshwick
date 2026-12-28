"""A wooden dog sled with curved runners, a basket, and a load that is tied down."""

import math

from bedroom import checks
from harbour import rope
from kit import metal, paint, plain, wood
from shop import HERE, put, spot


def build(kit):
    oak, dark = wood("oak"), wood("dark oak")
    for x in (-1, 1):
        run = [(x * 0.4, -1.36, 0.52), (x * 0.42, -1.3, 0.2), (x * 0.43, -1.0, 0.055), (x * 0.43, 0.2, 0.04), (x * 0.43, 1.36, 0.045)]
        kit.add(kit.tube(run, [0.036, 0.036], 12, 26), dark, tint=0.5)
        kit.add(kit.tube([(px, y, z - 0.03) for px, y, z in run[1:]], [0.022, 0.022], 8, 22), metal("steel", 0.4), density=0.6)
        for y in (-0.7, -0.1, 0.5, 1.0):
            kit.add(kit.tube([(x * 0.43, y, 0.05), (x * 0.38, y + 0.02, 0.36)], [0.032, 0.028], 10, 2), oak, tint=0.5)
        # The rail sweeps up from the bow to the handle.
        kit.add(kit.tube([(x * 0.4, -1.3, 0.42), (x * 0.43, -0.6, 0.55), (x * 0.43, 0.4, 0.68), (x * 0.4, 0.95, 1.02), (x * 0.36, 1.2, 1.18)], [0.03, 0.03], 12, 24), oak, tint=0.6)
        kit.add(kit.tube([(x * 0.38, 1.0, 0.34), (x * 0.38, 1.12, 1.12)], [0.03, 0.028], 10, 4), oak, tint=0.5)
        for y in (-0.5, 0.0, 0.5) if kit.detail != "low" else ():
            kit.add(kit.tube([(x * 0.39, y, 0.36), (x * 0.43, y + 0.02, 0.56 + 0.12 * (y + 0.5))], [0.02, 0.02], 8, 1), oak, tint=0.4)
    kit.add(kit.tube([(-0.38, 1.2, 1.18), (0, 1.27, 1.2), (0.38, 1.2, 1.18)], [0.034, 0.034], 12, 10), dark, tint=0.6)
    kit.add(kit.tube([(-0.42, -1.33, 0.5), (0, -1.47, 0.52), (0.42, -1.33, 0.5)], [0.034, 0.034], 12, 12), oak, tint=0.6)
    for i in range(kit.pick(6, 6, 3)):
        kit.add(kit.box((0.105 if kit.detail != "low" else 0.2, 2.2, 0.03), 0.01, 1), oak, at=(-0.31 + (0.124 if kit.detail != "low" else 0.31) * i, 0.0, 0.375), tint=0.35 + 0.07 * i)
    # The load: a crate, a blanket roll and a sack.
    put(kit, HERE, kit.box((0.62, 0.62, 0.42), 0.02, 2), wood("straw"), (0, -0.6, 0.61), tint=0.5)
    for z in (0.47, 0.61, 0.75) if kit.detail != "low" else ():
        put(kit, HERE, kit.box((0.64, 0.64, 0.02), 0.006, 1), dark, (0, -0.6, z), tint=0.3, density=0.5)
    put(kit, spot((0, 0.04, 0.62), (0, 90, 0)), kit.rod(0.22, 0.72, 30, 0.05), checks("barn red", "cream", 0.2), tint=0.5)
    sack = kit.blob([((0, 0.56, 0.58), (0.62, 0.5, 0.4)), ((0.06, 0.56, 0.76), (0.4, 0.34, 0.26)), ((0.12, 0.56, 0.9), (0.14, 0.14, 0.18))], 0.016, 8, kit.pick(1500, 550, 130))
    kit.add(sack, plain("#c7a876", 0.9, 44.0, 0.003), tint=0.5)
    for y, high in ((-0.6, 0.835), (0.04, 0.855)):
        rope(kit, [(-0.42, y, 0.5), (-0.33, y, high - 0.05), (0, y, high), (0.33, y, high - 0.05), (0.42, y, 0.5)], 0.02, along=24, around=8)
    # The gangline lies coiled on the bow.
    rope(kit, [(0, -1.44, 0.52), (0.1, -1.2, 0.41), (-0.12, -1.05, 0.41), (0.08, -0.98, 0.42)], 0.022, colour="#c93a2b", along=26, around=8)
