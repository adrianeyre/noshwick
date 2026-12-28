"""Papyrus: one sheet half unrolled with a painted garden on it, and two tied rolls."""

import math

from egypt import RED, sign
from kit import material, plain
from shop import HERE, put, spot


@material
def papyrus(n, colour="#ead3a0", dark="#cfae72"):
    """Strips of reed, laid across each other and pressed."""
    at = n.attribute("local", vector=True)
    along = n.noise(n.stretch(at, (1.0, 30.0, 1.0)), 2.0, 2.0)
    across = n.noise(n.stretch(at, (30.0, 1.0, 1.0)), 2.0, 2.0)
    shade = n.mix(n.smooth(along, 0.4, 0.66, 0.0, 0.5), colour, dark)
    shade = n.mix(n.smooth(across, 0.5, 0.7, 0.0, 0.35), shade, "#f7e8c2")
    return n.finish(shade, 0.85, height=n.math("ADD", along, across), bump=0.002, edges=0.3, creases=0.4)


def build(kit):
    sheet = papyrus()
    # An open sheet whose two ends curl up into rolls.
    turns = kit.pick(26, 16, 7)
    line = [(-0.4 + (0.06 + 0.055 * t) * math.cos(b), 0.12 + (0.06 + 0.055 * t) * math.sin(b)) for t, b in [(k / turns, 0.4 * math.pi - 3.9 * math.pi * (1 - k / turns) + 1.1 * math.pi) for k in range(turns + 1)]]
    flat_ = [(-0.4 + 0.8 * k / 6, 0.012 + 0.012 * math.sin(k * 1.3)) for k in range(1, 6)]
    path = line + flat_ + [(-x, z) for x, z in reversed(line)]
    thick = 0.012
    vertices, faces = [], []
    n = len(path)
    for j, y in enumerate((-0.33, 0.33)):
        vertices += [(x, y, z) for x, z in path]
    faces = [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)]
    data = kit.modified(kit.clean(kit.mesh(vertices, faces)), ("SOLIDIFY", {"thickness": thick, "offset": 0}))
    put(kit, spot((0, -0.02, 0.0)), data, sheet, tint=0.5)
    if kit.detail != "low":
        for x, kind in ((-0.17, "lotus"), (0.0, "bird"), (0.17, "papyrus")):
            put_ = spot((x, -0.02, 0.034), (-90, 0, 0))
            sign(kit, put_, kind, 0.2)
        for y in (-0.2, 0.17):
            put(kit, HERE, kit.box((0.5, 0.02, 0.012), 0.003, 1), plain(RED, 0.7), (0, y, 0.032), density=0.7)
    for i, (x, y, z, turn, long) in enumerate([(0.02, 0.15, 0.2, 4, 0.86), (-0.03, 0.21, 0.345, -6, 0.74)]):
        base = spot((x, y, z), (0, 90, turn))
        put(kit, base, kit.lathe([(0.0, -long / 2 + 0.01), (0.05, -long / 2 + 0.01), (0.05, -long / 2), (0.095, -long / 2), (0.1, 0.0), (0.095, long / 2), (0.05, long / 2), (0.05, long / 2 - 0.01), (0.0, long / 2 - 0.01)], 26, sharp=40), sheet, tint=0.45 + 0.15 * i, grain=2)
        put(kit, base, kit.lathe([(0.09, -0.03), (0.108, -0.03), (0.108, 0.03), (0.09, 0.03)], 26, sharp=50), plain(RED, 0.7), tint=0.5)
