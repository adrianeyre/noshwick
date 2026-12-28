"""A bunch of flowers in paper: tulips, daisies and a sunflower, tied with ribbon."""

import math

from held import TEXTURES, Holder  # noqa: F401
from kit import paint, plain
from mathutils import Matrix, Vector

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    paper, count = plain("#f3e3c2", 0.8, 60.0, 0.0015), kit.pick(36, 22, 12)
    ruffle = lambda r, z, deep: [(math.cos(a) * r * (1 + deep * math.cos(a * 6)), math.sin(a) * r * (1 + deep * math.cos(a * 6)), z + deep * 0.09 * math.sin(a * 6 + 1)) for a in [2 * math.pi * j / count for j in range(count)]]
    rows = [ruffle(0.027, -0.085, 0.1), ruffle(0.0145, -0.02, 0.0), ruffle(0.0145, 0.025, 0.0), ruffle(0.045, 0.09, 0.05), ruffle(0.074, 0.15, 0.1)]
    hold.cap(rows, paper, density=1.0, tint=0.6)
    hold.cap([ruffle(0.07, 0.149, 0.1), ruffle(0.04, 0.09, 0.05), ruffle(0.003, 0.06, 0.0)], paper, faces="in", density=0.5, tint=0.35)
    hold.ball((0.12, 0.12, 0.07), plain("#4f8a42", 0.8, 40.0, 0.004), at=(0, 0, 0.14), segments=18, density=0.8)
    hold.rod(0.034, 0.05, 0.0245, plain("#c23f68", 0.6), segments=18)
    if kit.detail != "low":
        for x in (-1, 1):
            hold.ball((0.04, 0.012, 0.024), plain("#c23f68", 0.6), at=(x * 0.022, -0.028, 0.042), turn=(0, -x * 20, 0), segments=12)
    def aim(x, y, z):
        out = Vector((x, y - 0.02, 0.1)).normalized()
        return Matrix.Translation((x, y, z)) @ Vector((0, 0, 1)).rotation_difference(out).to_matrix().to_4x4()
    def daisy(place, size, petals, colour, heart):
        if kit.detail != "high":
            # From further away the petals are one flower-shaped disc.
            count = petals * kit.pick(0, 2, 1)
            rows = [[Vector((math.cos(a) * r, math.sin(a) * r, z)) for a, r in [(2 * math.pi * j / count, size * share * (1.0 if j % 2 or kit.detail == "low" else 0.8)) for j in range(count)]] for share, z in ((1.02, 0.004), (0.3, 0.001))]
            hold.add(kit.sheet(rows), plain(colour, 0.6), matrix=place, faces=Vector((0, 0, 1)), density=1.0)
            petals = 0
        for k in range(petals):
            a = 2 * math.pi * k / petals
            petal = place @ Matrix.Rotation(a, 4, "Z") @ Matrix.Translation((size * 0.62, 0, 0.003)) @ Matrix.Rotation(-0.25, 4, "Y")
            hold.add(kit.ball((size * 0.85, size * 2.6 / petals, 0.008), 8), plain(colour, 0.6), matrix=petal, density=1.0)
        hold.ball((size * 0.75, size * 0.75, 0.018), plain(heart, 0.8, 120.0, 0.003), segments=14, matrix=place @ Matrix.Translation((0, 0, 0.006)), density=1.4)
    def tulip(place, colour):
        cup = [(0.0, -0.006), (0.014, -0.002), (0.0215, 0.014), (0.0195, 0.032), (0.013, 0.043), (0.01, 0.036), (0.0, 0.026)]
        hold.add(kit.lathe(cup, kit.pick(18, 18, 20), sharp=70), paint(colour, 0.4, edges=0), matrix=place, density=1.2)
    daisy(aim(0.0, -0.032, 0.188), 0.036, 9, "#f7b92f", "#6b3f22")
    daisy(aim(-0.054, 0.0, 0.176), 0.026, 8, "#fbf8f0", "#f2b92f")
    daisy(aim(0.052, 0.016, 0.178), 0.026, 8, "#fbf8f0", "#f2b92f")
    tulip(aim(0.042, -0.044, 0.172), "#d8405f")
    if kit.detail != "low":
        tulip(aim(-0.036, -0.046, 0.172), "#8a5ab8")
    if kit.detail != "low":
        tulip(aim(-0.018, 0.034, 0.2), "#ee7a3c")
        tulip(aim(0.02, 0.05, 0.186), "#d8405f")
