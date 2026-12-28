"""The City's Landmark: a cream Art Deco skyscraper that rises in steps to a crown of golden arches and a spire."""

import math

from mathutils import Matrix

from city_buildings import facing, panel_box, resize
from city import dome, glass, spread, stone, tiles
from kit import material, metal, paint, plain

FLOOR = 0.52


@material
def panel(n, colour="#c9694a"):
    """The clay panels between one floor's windows and the next."""
    at = n.attribute("local", vector=True)
    shade = n.mix(n.smooth(n.noise(at, 3.0, 2.0), 0.35, 0.7, 0.0, 0.3), colour, n.darker(colour, 0.75))
    return n.finish(shade, 0.7, height=n.noise(at, 26.0, 2.0), bump=0.003, edges=0.4)


def tier(kit, half, low, high, bays, cap=0.2):
    """One step of the tower: strips of windows between tall ribs on each side."""
    pale, light = stone("#efe2c8", 0.72), stone("#f6ecd8", 0.7)
    core = half - 0.13
    kit.add(kit.box((core * 2, core * 2, high - low), 0.01, 1), stone("#d9c8a8"), at=(0, 0, (low + high) / 2), density=0.25, tint=0.4)
    corner = 0.5
    each = (half * 2 - corner * 2) / bays
    tall = high - low
    floors = max(1, int((tall - 0.3) / FLOOR))
    start = low + 0.16

    strip = kit.add(kit.box((each - 0.12, 0.05, tall - 0.24), 0.004, 1), glass("#3f6f8c", "#a5d6e6"), tint=0.55)
    slim = kit.add(kit.box((0.045, 0.05, tall - 0.24), 0.01, 1), metal("steel", 0.3), tint=0.6, density=0.6)
    middles = [-half + corner + each * (i + 0.5) for i in range(bays)]
    # The strips share the texture of the first, so no lit window may shade that one. It is at the back.
    spread(kit, [strip], [facing(90 * side, x, (low + high) / 2, core + 0.015) for side in (2, 3, 0, 1) for x in middles])
    spread(kit, [slim], [facing(90 * side, x, (low + high) / 2, core + 0.045) for side in range(4) for x in middles])
    clay = kit.add(panel_box(kit, (each - 0.1, 0.07, 0.17), 0.018), panel(), tint=0.55)
    spread(kit, [clay], [facing(90 * side, x, start + FLOOR * (i + 1) - 0.06, core + 0.035) for side in range(4) for x in middles for i in range(floors)])
    lit = kit.add(panel_box(kit, ((each - 0.17) / 2, 0.03, FLOOR - 0.2), 0.006), paint("#ffdf8a", 0.2, edges=0), tint=0.8)
    spots = []
    for side in range(4):
        for k, x in enumerate(middles):
            for i in range(floors):
                if (side, k) != (2, 0) and (side * 7 + k * 5 + i * 11 + i * k * 3) % 8 < 2:
                    way = 1 if (i + k + side) % 2 else -1
                    spots.append(facing(90 * side, x + way * (each - 0.1) / 4, start + FLOOR * i + 0.27, core + 0.034))
    spread(kit, [lit], spots)

    # Ribs that run past the roof and end in a small step.
    ribs = [-half + corner + each * i for i in range(1, bays)]
    if ribs:
        rib = kit.add(kit.box((0.15, 0.2, tall + cap), 0.03, 2), pale, tint=0.6)
        spread(kit, [rib], [facing(90 * side, x, (low + high + cap) / 2, half - 0.08) for side in range(4) for x in ribs])
        tip = kit.add(kit.box((0.1, 0.14, 0.18), 0.025, 2), light, tint=0.7)
        spread(kit, [tip], [facing(90 * side, x, high + cap + 0.06, half - 0.08) for side in range(4) for x in ribs])
    # Stout corners with a groove down each face.
    for x in (-1, 1):
        for y in (-1, 1):
            at = half - corner / 2
            kit.add(kit.box((corner, corner, tall + cap), 0.045, 3), pale, at=(x * at, y * at, (low + high + cap) / 2), tint=0.5)
            kit.add(kit.box((corner - 0.14, corner - 0.14, 0.2), 0.035, 3), light, at=(x * at, y * at, high + cap + 0.08), tint=0.65)
    groove = kit.add(kit.box((0.07, 0.03, tall - 0.3), 0.01, 1), panel(), tint=0.4)
    spread(kit, [groove], [facing(90 * side, way * (half - corner / 2), (low + high) / 2, half + 0.004) for side in range(4) for way in (-1, 1)])
    # The parapet and the roof behind it.
    kit.add(kit.box((half * 2 - 0.1, half * 2 - 0.1, 0.16), 0.03, 2), pale, at=(0, 0, high + 0.0), tint=0.55)
    kit.add(kit.box((half * 2 - 0.5, half * 2 - 0.5, 0.04), 0.004, 1), plain("#a39a92", 0.95, 30.0, 0.006), at=(0, 0, high + 0.09), tint=0.5)


def crown(kit, half, low, rise, windows):
    """Two crossed vaults, so that each side shows a round arch with rays of lit windows."""
    gold, edge = metal("#f4b93a", 0.3), metal("#fbd46a", 0.24)
    steps = kit.pick(28, 14, 7)
    outline = [(-half, low), (half, low), *[(half * math.cos(math.pi * i / steps), low + rise + half * math.sin(math.pi * i / steps)) for i in range(steps + 1)]]
    for turn in (0, 90):
        kit.add(kit.plate(outline, half * 2, 0.02, 2), gold, turn=(0, 0, turn), tint=0.5)
    # A raised rim round each arch.
    ring = []
    for r in (half + 0.05, half - 0.05):
        ring.append([(r * math.cos(math.pi * i / steps), low + rise + r * math.sin(math.pi * i / steps)) for i in range(steps + 1)])
    vertices, faces = [], []
    for i in range(steps + 1):
        for x, z in (ring[0][i], ring[1][i]):
            vertices += [(x, -0.05, z), (x, 0.05, z)]
    for i in range(steps):
        a, b = i * 4, i * 4 + 4
        faces += [(a, b, b + 1, a + 1), (a + 2, a + 3, b + 3, b + 2), (a, a + 2, b + 2, b), (a + 1, b + 1, b + 3, a + 3)]
    faces += [(0, 1, 3, 2), (steps * 4, steps * 4 + 2, steps * 4 + 3, steps * 4 + 1)]
    rim = kit.add(kit.soften(kit.mesh(vertices, faces, smooth=False), 0.018, 2, 50), edge, tint=0.7)
    spread(kit, [rim], [facing(90 * side, 0, 0, half) for side in range(4)])
    # Rays of windows.
    lit = paint("#fff0b0", 0.16, edges=0)
    size = half * 0.34
    ray = kit.add(kit.plate([(-size * 0.42, 0.0), (size * 0.42, 0.0), (0.0, size)], 0.05, 0.012, 1), lit, tint=0.85)
    places = []
    for side in range(4):
        for i in range(windows):
            a = math.pi * (i + 0.5) / windows
            r = half * 0.56
            places.append(facing(90 * side, r * math.cos(a), low + rise + r * math.sin(a), half + 0.01) @ Matrix.Rotation(math.pi / 2 - a, 4, "Y"))
    spread(kit, [ray], places)


def build(kit):
    pale, light = stone("#efe2c8", 0.72), stone("#f6ecd8", 0.7)
    gold, dark = metal("#f4b93a", 0.3), plain("charcoal", 0.5)
    kit.add(kit.box((5.96, 5.96, 0.14), 0.04, 3), stone("#cfc3ae"), at=(0, 0, 0.07), tint=0.5)
    kit.add(kit.box((5.76, 5.76, 0.12), 0.03, 3), stone("#dccfb8"), at=(0, 0, 0.19), tint=0.5)

    # The hall at the foot, with tall shop windows between pillars.
    half = 2.72
    kit.add(kit.box((half * 2 - 0.2, half * 2 - 0.2, 2.2), 0.02, 1), stone("#d9c8a8"), at=(0, 0, 1.3), density=0.4, tint=0.4)
    shop = [kit.add(kit.box((0.98, 0.06, 1.3), 0.02, 2), glass("#3f6f8c", "#a5d6e6"), at=(0, 0, 0), tint=0.6)]
    shop.append(kit.add(kit.box((1.06, 0.09, 0.09), 0.02, 2), gold, at=(0, -0.02, 0.66), tint=0.6))
    shop.append(kit.add(kit.box((1.06, 0.09, 0.09), 0.02, 2), gold, at=(0, -0.02, 0.24), tint=0.6))
    shop.append(kit.add(kit.box((1.1, 0.12, 0.22), 0.025, 2), panel(), at=(0, -0.02, -0.72), tint=0.5))
    for x in (-0.18, 0.18):
        shop.append(kit.add(kit.box((0.045, 0.08, 1.3), 0.012, 1), gold, at=(x, -0.02, 0), tint=0.6, density=0.7))
    bays = [(side, x) for side in range(4) for x in (-1.86, -0.62, 0.62, 1.86) if side or abs(x) > 1]
    spread(kit, shop, [facing(90 * side, x, 1.16, half - 0.08) for side, x in bays])
    pillar = kit.add(kit.box((0.22, 0.24, 2.1), 0.04, 3), pale, tint=0.6)
    spread(kit, [pillar], [facing(90 * side, x, 1.3, half - 0.04) for side in range(4) for x in (-2.6, -1.24, 0.0, 1.24, 2.6) if side or x])
    # Fans of gold above each window.
    steps = kit.pick(14, 7, 4)
    fan = [kit.add(kit.plate([(0.4 * math.cos(math.pi * i / steps), 0.4 * math.sin(math.pi * i / steps)) for i in range(steps + 1)], 0.06, 0.012, 1), panel(), tint=0.6)]
    for i in range(5):
        a = math.pi * (i + 0.5) / 5
        fan.append(kit.add(kit.plate([(-0.03, 0.08), (0.03, 0.08), (0.075, 0.36), (-0.075, 0.36)], 0.07, 0.01, 1), gold, at=(0, -0.015, 0), turn=(0, 90 - math.degrees(a), 0), tint=0.6))
    spread(kit, fan, [facing(90 * side, x, 1.9, half - 0.09) for side, x in bays])
    for size, z, high, look in ((half * 2 + 0.16, 2.4, 0.16, light), (half * 2 + 0.26, 2.52, 0.12, gold), (half * 2 + 0.06, 2.64, 0.18, light)):
        kit.add(kit.box((size, size, high), 0.035, 3), look, at=(0, 0, z), tint=0.6)

    # A grand entrance on the front: steps in, gold doors, a sunburst and a clock.
    face = -half
    kit.add(kit.box((2.1, 0.5, 2.9), 0.06, 3), light, at=(0, face - 0.02, 1.65), tint=0.6)
    kit.add(kit.box((1.62, 0.5, 2.9), 0.06, 3), pale, at=(0, face - 0.08, 1.9), tint=0.5)
    arch_steps = kit.pick(24, 12, 6)
    opening = [(-0.6, 0.0), (0.6, 0.0), *[(0.6 * math.cos(math.pi * i / arch_steps), 1.3 + 0.6 * math.sin(math.pi * i / arch_steps)) for i in range(arch_steps + 1)]]
    front = face - 0.33
    kit.add(kit.plate([(x * 1.14, z * 1.05) for x, z in opening], 0.08, 0.025, 2), gold, at=(0, front - 0.01, 0.25), tint=0.5)
    kit.add(kit.plate(opening, 0.08, 0.02, 2), dark, at=(0, front - 0.035, 0.25), tint=0.5)
    for x in (-0.29, 0.29):
        kit.add(kit.box((0.5, 0.06, 1.16), 0.02, 2), gold, at=(x, front - 0.075, 0.84), tint=0.6)
        kit.add(kit.box((0.36, 0.06, 0.94), 0.02, 2), glass(), at=(x, front - 0.09, 0.88), tint=0.6)
        kit.add(kit.box((0.04, 0.06, 0.3), 0.014, 2), light, at=(x * 0.34, front - 0.13, 0.84), tint=0.7)
    for i in range(7):
        a = math.pi * (i + 0.5) / 7
        kit.add(kit.plate([(-0.025, 0.12), (0.025, 0.12), (0.085, 0.5), (-0.085, 0.5)], 0.05, 0.01, 1), paint("#fff0b0", 0.16, edges=0), at=(0, front - 0.075, 1.55), turn=(0, 90 - math.degrees(a), 0), tint=0.8)
    kit.add(kit.box((1.9, 0.62, 0.12), 0.03, 2), stone("#cfc3ae"), at=(0, front - 0.02, 0.24), tint=0.6)
    kit.add(kit.rod(0.44, 0.16, 48, 0.035), gold, at=(0, front + 0.0, 2.84), turn=(90, 0, 0), tint=0.6)
    kit.add(kit.rod(0.36, 0.18, 48, 0.012), paint("cream", 0.35), at=(0, front - 0.005, 2.84), turn=(90, 0, 0), tint=0.8)
    for i in range(12):
        a = math.pi / 6 * i
        kit.add(kit.box((0.026, 0.02, 0.07 if i % 3 else 0.1), 0.006, 1), dark, at=(0.29 * math.sin(a), front - 0.1, 2.84 + 0.29 * math.cos(a)), turn=(0, math.degrees(a), 0), density=0.7)
    for angle, long, wide in ((-52, 0.19, 0.04), (58, 0.27, 0.03)):
        a = math.radians(angle)
        kit.add(kit.box((wide, 0.02, long), 0.008, 1), dark, at=(math.sin(a) * long / 2, front - 0.11, 2.84 + math.cos(a) * long / 2), turn=(0, angle, 0), density=0.8)

    # The tower.
    tier(kit, 2.42, 2.7, 9.65, 5)
    tier(kit, 1.96, 9.7, 12.85, 4)
    tier(kit, 1.52, 12.9, 14.55, 3)

    # Gardens on the first two steps, and golden urns on the corners.
    greens = [("#3b7a35", "#4f9139"), ("#4a8b38", "#62a33b"), ("#5d9f3b", "leaf")]
    seed = 1
    for x in (-1, 1):
        for y in (-1, 1):
            at = (x * 2.55, y * 2.55, 2.74)
            kit.add(kit.lathe([(0.0, 0.0), (0.09, 0.0), (0.06, 0.05), (0.13, 0.14), (0.14, 0.24), (0.0, 0.24)], 24, sharp=50), gold, at=at, tint=0.6)
            kit.add(kit.ball((0.36, 0.36, 0.34), 18), plain("deep leaf", 0.9), at=(at[0], at[1], 3.12), density=0.3, tint=0.4)
            tiles(kit, (at[0], at[1], 3.12), (0.19, 0.19, 0.18), greens, kit.pick(90, 40, 10), kit.pick(0.1, 0.14, 0.24), seed=seed)
            seed += 1
            kit.add(kit.lathe([(0.0, 0.0), (0.12, 0.0), (0.07, 0.07), (0.12, 0.16), (0.1, 0.28), (0.03, 0.42), (0.0, 0.5)], 20, sharp=50), gold, at=(x * 2.16, y * 2.16, 10.0), tint=0.6)
            kit.add(kit.lathe([(0.0, 0.0), (0.1, 0.0), (0.06, 0.06), (0.1, 0.13), (0.08, 0.23), (0.025, 0.35), (0.0, 0.42)], 20, sharp=50), gold, at=(x * 1.7, y * 1.7, 13.2), tint=0.6)

    # The crown: three arches, each smaller than the one below, and the spire.
    kit.add(kit.box((2.86, 2.86, 0.3), 0.04, 3), light, at=(0, 0, 14.72), tint=0.6)
    crown(kit, 1.3, 14.8, 0.12, 7)
    crown(kit, 0.98, 15.45, 0.25, 5)
    crown(kit, 0.66, 16.2, 0.3, 5)
    kit.add(kit.lathe([(0.4, 14.9), (0.4, 15.06), (0.3, 15.12), (0.24, 15.3), (0.26, 15.34), (0.26, 15.4), (0.15, 15.46), (0.055, 16.5), *dome(0.075, 16.54, 0.0, 16.62, 4)], 36, sharp=45), gold, at=(0, 0, 2.1), tint=0.6)
    resize(kit, 0.867)
