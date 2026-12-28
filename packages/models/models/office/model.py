"""A modern office block: seven bands of blue glass between pale floors, with a garden and machines on its roof."""

import math

from mathutils import Matrix

from city_buildings import cooler, facing, panel_box, resize, vent
from city import glass, spread, stone, tiles
from kit import metal, paint, plain

HALF = 2.55
FLOORS = 7


def slab(kit, half, high, corner=0.42, radius=0.05):
    """A square floor with rounded corners, lying flat with its middle at the origin."""
    steps = kit.pick(8, 4, 2)
    outline = []
    for x, y, start in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(steps + 1):
            a = math.radians(start + 90 * i / steps)
            outline.append((x * (half - corner) + corner * math.cos(a), y * (half - corner) + corner * math.sin(a)))
    data = kit.plate(outline, high, radius, 2)
    data.transform(Matrix.Rotation(math.pi / 2, 4, "X"))
    return data


def build(kit):
    pale, steel, dark = stone("#efe6d4", 0.7), metal("steel", 0.3), plain("charcoal", 0.5)
    kit.add(slab(kit, 2.76, 0.16, 0.45), stone("#cfc3ae"), at=(0, 0, 0.08), tint=0.5)
    # The ground floor is set back behind columns.
    kit.add(slab(kit, 2.1, 1.2, 0.3, 0.02), glass("#3f6d86", "#8fc4d6"), at=(0, 0, 0.72), tint=0.5)
    column = kit.add(kit.lathe([(0.17, 0.0), (0.17, 0.06), (0.125, 0.1), (0.125, 1.08), (0.17, 1.14), (0.17, 1.2)] if kit.detail != "low" else [(0.14, 0.0), (0.14, 1.2)], 28, sharp=50), pale, tint=0.6)
    spread(kit, [column], [Matrix.Rotation(math.pi / 2 * k, 4, "Z") @ Matrix.Translation((x, -2.3, 0.14)) for k in range(4) for x in (-2.3, -0.95, 0.95)])

    # The floors: a white band, then a band of glass with slim posts.
    first, each = 1.32, 0.98
    band = kit.add(slab(kit, HALF, 0.34, 0.45, 0.06), pale, tint=0.6)
    # The bands share the texture of the first, so that is a plain floor's and not the one that the canopy shades.
    spread(kit, [band], [Matrix.Translation((0, 0, first + 0.17 + each * i)) for i in (4, *range(4), *range(5, FLOORS + 1))])
    for i in range(FLOORS):
        kit.add(slab(kit, HALF - 0.13, 0.7, 0.36, 0.004), glass(), at=(0, 0, first + 0.66 + each * i), tint=0.45 + 0.05 * (i % 3), density=0.8)
    post = kit.add(panel_box(kit, (0.055, 0.1, 0.66), 0.014), steel, tint=0.6)
    spots = [facing(90 * side, -1.84 + 0.613 * k, first + 0.66 + each * i, HALF - 0.13) for side in range(4) for k in range(7) for i in range(FLOORS)]
    spread(kit, [post], spots)
    # Blinds, half down in some of the windows.
    blind = kit.add(panel_box(kit, (0.54, 0.03, 0.3), 0.006), plain("cream", 0.8), tint=0.7)
    longer = kit.add(panel_box(kit, (0.54, 0.03, 0.5), 0.006), plain("cream", 0.8), tint=0.6)
    down, further = [], []
    for side in range(4):
        for k in range(6):
            for i in range(FLOORS):
                pick = (side * 5 + k * 7 + i * 3 + k * i) % 9
                if pick < 2:
                    down.append(facing(90 * side, -1.533 + 0.613 * k, first + 0.86 + each * i, HALF - 0.126))
                elif pick == 2:
                    further.append(facing(90 * side, -1.533 + 0.613 * k, first + 0.76 + each * i, HALF - 0.126))
    spread(kit, [blind], down)
    spread(kit, [longer], further)

    # The entrance: a revolving door below an orange canopy.
    kit.add(kit.rod(0.5, 1.12, 40, 0.01), glass("#6aa3b5", "#d3eef2"), at=(0, -2.1, 0.7), tint=0.7)
    for i in range(6):
        a = math.pi / 3 * i
        kit.add(kit.box((0.05, 0.05, 1.12), 0.012, 1), steel, at=(0.5 * math.cos(a), -2.1 + 0.5 * math.sin(a), 0.7), turn=(0, 0, 60 * i), tint=0.6, density=0.7)
    kit.add(kit.box((1.7, 0.95, 0.16), 0.05, 3), paint("pumpkin", 0.34), at=(0, -2.33, 1.28), tint=0.6)
    for x in (-0.95, 0.95):
        kit.add(kit.box((0.42, 0.36, 0.24), 0.04, 3), stone("#dccfb8"), at=(x * 1.5, -2.52, 0.27), tint=0.5)
        kit.add(kit.blob([((-0.08, 0, 0.0), 0.3), ((0.09, 0.02, 0.02), 0.28), ((0, 0, 0.13), 0.26)], 0.03, 3, kit.pick(500, 180, 60)), plain("leaf", 0.85, 16.0, 0.03), at=(x * 1.5, -2.52, 0.48), tint=0.5)

    # The roof.
    top = first + 0.34 + each * FLOORS
    kit.add(slab(kit, HALF - 0.16, 0.06, 0.32, 0.01), plain("#8f8a8c", 0.95, 30.0, 0.006), at=(0, 0, top + 0.01), tint=0.5)
    for side in range(4):
        rail = Matrix.Rotation(math.pi / 2 * side, 4, "Z")
        for z in (0.16, 0.3):
            kit.add(kit.tube([(-2.05, -2.36, top + z), (2.05, -2.36, top + z)], [0.022, 0.022], segments=8, along=2), steel, matrix=rail, tint=0.6)
        for x in (-2.05, -1.02, 0, 1.02, 2.05):
            kit.add(kit.rod(0.022, 0.3, 8, 0.004), steel, matrix=rail @ Matrix.Translation((x, -2.36, top + 0.15)), tint=0.5)
    kit.add(kit.box((1.7, 1.3, 0.62), 0.05, 3), pale, at=(0.75, 1.05, top + 0.32), tint=0.6)
    kit.add(kit.box((1.8, 1.4, 0.1), 0.03, 2), paint("pumpkin", 0.34), at=(0.75, 1.05, top + 0.66), tint=0.6)
    kit.add(kit.box((0.5, 0.05, 0.5), 0.016, 2), paint("sky", 0.35), at=(0.4, 0.39, top + 0.28), tint=0.5)
    cooler(kit, (-1.35, 1.35, top + 0.02), 0.9, 0)
    cooler(kit, (-1.35, 0.35, top + 0.02), 0.9, 0)
    vent(kit, (1.3, 1.2, top + 0.7), 0.22)
    # A lawn, with bushes and a bench, for lunch.
    kit.add(kit.box((3.1, 1.3, 0.14), 0.04, 2), stone("#dccfb8"), at=(0.3, -1.3, top + 0.08), tint=0.5)
    kit.add(kit.box((2.9, 1.1, 0.1), 0.03, 2), plain("leaf", 0.95, 18.0, 0.03), at=(0.3, -1.3, top + 0.13), tint=0.55)
    greens = [("#3b7a35", "#4f9139"), ("#4a8b38", "#62a33b"), ("#5d9f3b", "leaf")]
    for index, (x, y, r) in enumerate(((-0.85, -1.15, 0.33), (1.4, -1.15, 0.36), (0.95, -1.6, 0.24))):
        kit.add(kit.ball((r * 1.9, r * 1.9, r * 1.8), 20), plain("deep leaf", 0.9), at=(x, y, top + 0.18 + r * 0.7), density=0.2, tint=0.4)
        tiles(kit, (x, y, top + 0.18 + r * 0.7), (r, r, r * 0.95), greens, kit.pick(150, 60, 16), kit.pick(0.15, 0.22, 0.34), seed=index + 1, low=-0.5)
    kit.add(kit.box((0.8, 0.24, 0.06), 0.02, 2), plain("oak", 0.7), at=(0.25, -1.15, top + 0.4), tint=0.6)
    for x in (-0.05, 0.55):
        kit.add(kit.box((0.06, 0.2, 0.22), 0.014, 1), dark, at=(x, -1.15, top + 0.28))
    resize(kit, 0.93)
