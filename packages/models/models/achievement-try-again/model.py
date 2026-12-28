"""An award: a golden stopwatch with wings."""

import math

from awards import Group, TOP, everything, glaze, gold, place, plinth
from kit import material, paint


@material
def plume(n):
    """A feather: cream, and blue towards its tip."""
    at = n.attribute("local", vector=True)
    barbs = n.noise(n.stretch(at, (3.0, 26.0, 26.0)), 2.0, 2.0)
    shade = n.mix(n.smooth(barbs, 0.35, 0.65, 0.0, 0.3), "#fffaf0", "#cfe6ea")
    shade = n.mix(n.smooth(n.attribute("mask"), 0.45, 1.0, 0.0, 0.75), shade, "#6fb2dd")
    return n.finish(shade, 0.55, height=barbs, bump=0.003, creases=0.4)


def feather(kit, long, wide):
    """A broad feather along +x with a round end."""
    along, across = kit.pick(15, 8, 3), kit.pick(4, 2, 1)
    vertices, faces = [], []
    for i in range(along + 1):
        # With few segments, most of them go to the round end.
        s = (i / along) ** kit.pick(1, 1, 0.6)
        half = wide / 2 * (0.55 + 0.45 * min(1, s * 2.2)) * math.sqrt(max(0.0, 1 - max(0.0, (s - 0.78) / 0.22) ** 2)) + 0.0015
        for j in range(-across, across + 1):
            side = j / across
            vertices.append((long * s, -0.02 * (1 - side * side) - 0.03 * math.sin(math.pi * s), half * side - long * 0.16 * s * s))
    row = 2 * across + 1
    for i in range(along):
        for j in range(row - 1):
            faces.append((i * row + j, (i + 1) * row + j, (i + 1) * row + j + 1, i * row + j + 1))
    data = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.016, "offset": 0.0}))
    data.shade_smooth()
    return data, [max(0.0, min(1.0, v.co.x / long)) for v in data.vertices]


def build(kit):
    plinth(kit, "barn red")
    group, shine = everything(kit), gold()
    foot = [(0.0, 0.0), (0.17, 0.0), (0.17, 0.018), (0.1, 0.04), (0.05, 0.08), (0.045, 0.14), (0.08, 0.18), (0.0, 0.2)]
    group.add(kit.lathe(foot, 56, sharp=50), shine, at=(0, 0, TOP - 0.004), tint=0.6)
    watch = Group(kit, place((0, 0, TOP + 0.46), x=-6))
    radius = 0.31
    case = [(0.0, 0.075), (0.16, 0.074), (0.25, 0.06), (0.295, 0.035), (radius, 0.0), (0.3, -0.035), (0.29, -0.058), (0.275, -0.068), (0.262, -0.062), (0.256, -0.045), (0.0, -0.045)]
    # Turned on its side, so the lathe's lower end is the front.
    watch.add(kit.lathe(case, 104, sharp=50), shine, turn=(-90, 0, 0), tint=0.55)
    front = -0.045
    watch.add(kit.lathe([(0.0, 0.004), (0.254, 0.004), (0.254, -0.004), (0.0, -0.004)], 88, sharp=60), glaze("#fff7e4", 0.2), at=(0, front - 0.002, 0), turn=(90, 0, 0), tint=0.7)
    # The time that is still left.
    steps = kit.pick(26, 14, 7)
    arc = [(0.165 * math.sin(math.radians(a)), 0.165 * math.cos(math.radians(a))) for a in [270 * i / steps for i in range(steps + 1)]]
    inner = [(x * 0.62, z * 0.62) for x, z in reversed(arc)]
    watch.add(kit.plate([*arc, *inner], 0.012, 0.003, 2), paint("leaf", 0.25, edges=0.0), at=(0, front - 0.006, 0), tint=0.6)
    dark, red = paint("charcoal", 0.3, edges=0.0), paint("barn red", 0.2, edges=0.0)
    for i in range(kit.pick(60, 12, 12)):
        major = kit.detail != "high" or i % 5 == 0
        a = math.radians(i * (6 if kit.detail == "high" else 30))
        size = (0.017, 0.01, 0.04) if major else (0.006, 0.008, 0.02)
        r = 0.217 if major else 0.228
        watch.add(kit.box(size, 0.003, 1), dark, matrix=place((r * math.sin(a), front - 0.008, r * math.cos(a)), y=math.degrees(a)), tint=0.4, density=0.7)
    hand = place((0, front - 0.022, 0), y=52)
    watch.add(kit.plate([(-0.013, -0.06), (0.013, -0.06), (0.009, 0.15), (0.0, 0.195), (-0.009, 0.15)], 0.012, 0.004, 2), red, matrix=hand, tint=0.6)
    watch.add(kit.rod(0.027, 0.03, 28, 0.008), shine, at=(0, front - 0.022, 0), turn=(90, 0, 0), tint=0.7)
    # The crown and two buttons.
    watch.add(kit.rod(0.034, 0.08, 28), shine, at=(0, 0, radius + 0.03), tint=0.6)
    watch.add(kit.lathe([(0.0, 0.085), (0.06, 0.082), (0.075, 0.068), (0.078, 0.045), (0.075, 0.02), (0.06, 0.006), (0.0, 0.004)], 48, sharp=50), shine, at=(0, 0, radius + 0.058), tint=0.6)
    if kit.detail != "low":
        ribs = 22
        watch.copies(kit.box((0.01, 0.01, 0.048), 0.003, 1), shine, [place((0.0775 * math.cos(a), 0.0775 * math.sin(a), radius + 0.103), z=math.degrees(a)) for a in [2 * math.pi * i / ribs for i in range(ribs)]], tint=0.8)
    for side in (-1, 1):
        spot = place(y=side * 38)
        watch.add(kit.rod(0.021, 0.07, 22), shine, matrix=spot @ place((0, 0, radius + 0.02)), tint=0.6)
        watch.add(kit.rod(0.036, 0.042, 26, 0.012), red, matrix=spot @ place((0, 0, radius + 0.068)), tint=0.6)

    # Wings in three rows, the longest feathers behind.
    for side in (-1, 1):
        wing = Group(kit, watch.matrix @ place((side * 0.235, 0.05, 0.02)) @ (place() if side > 0 else place(z=180)))
        depth = 1 if side > 0 else -1
        for row, (count, long, wide, back) in enumerate(((6, 0.4, 0.105, 0.03), (5, 0.29, 0.1, 0.0), (4, 0.19, 0.095, -0.03))):
            for i in range(count):
                up = 62 - (84 / count) * i - row * 2
                data, mask = feather(kit, long * (1 - 0.075 * i), wide)
                wing.add(data, plume(), matrix=place((0.0, depth * (back + 0.005 * i), 0.055 - 0.028 * i), y=-up) @ (place() if side > 0 else place()), mask=mask, tint=0.4 + 0.06 * i, grain=0)
        wing.add(kit.ball((0.13, 0.13, 0.17), 30), shine, at=(0.0, depth * -0.035, 0.0), tint=0.6)
