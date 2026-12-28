"""A bunk bed with a ladder, a guard rail and two bright quilts. Its ladder is on its right side."""

import math

from bedroom import bands, checks, cushion, dots, quilted, star
from kit import paint, plain, wood


def build(kit):
    red, oak = wood("barn red", painted=True, roughness=0.5), wood("oak", roughness=0.5)
    wide, long = 2.9, 4.9
    left = -0.1
    for x in (-1, 1):
        for y in (-1, 1):
            at = (left + x * (wide / 2 - 0.13), y * (long / 2 - 0.13), 0)
            kit.add(kit.box((0.24, 0.24, 4.3), 0.05, 4), red, at=(at[0], at[1], 2.15), tint=0.5, grain=2)
            kit.add(kit.ball((0.3, 0.3, 0.3), 28), paint("sunshine", 0.28), at=(at[0], at[1], 4.42), tint=0.55)
    # Ends: slats between rails.
    for y in (-1, 1):
        for z in (0.62, 1.62, 2.72, 3.95):
            kit.add(kit.box((wide - 0.3, 0.11, 0.22), 0.035, 3), red, at=(left, y * (long / 2 - 0.13), z), tint=0.55, grain=0)
        for low, high in ((0.7, 1.55), (2.8, 3.88)):
            for i in range(5):
                kit.add(kit.box((0.2, 0.06, high - low), 0.02, 2), oak, at=(left - 0.92 + 0.46 * i, y * (long / 2 - 0.13), (low + high) / 2), tint=0.5 + 0.04 * i, grain=2, density=0.7)
        kit.add(kit.plate(star(0.3), 0.04, 0.012, 2), paint("sunshine", 0.35), at=(left, y * (long / 2 - 0.03), 3.36), tint=0.65)
    for level, (z, sheet, look, trim) in enumerate(((0.62, "sky", quilted("#5aa3dc", 0.5), "cream"), (2.72, "sunshine", quilted("#f2ad3a", 0.5), "cream"))):
        for x in (-1, 1):
            kit.add(kit.box((0.12, long - 0.3, 0.3), 0.035, 3), red, at=(left + x * (wide / 2 - 0.13), 0, z), tint=0.5, grain=1)
        kit.add(kit.box((wide - 0.36, long - 0.36, 0.08), 0.02, 1), oak, at=(left, 0, z - 0.04), tint=0.4, grain=1)
        kit.add(kit.box((wide - 0.4, long - 0.42, 0.36), 0.12, 5), bands("cream", sheet, 0.36, 0.2, 0), at=(left, 0, z + 0.19), tint=0.55)
        kit.add(kit.box((wide - 0.34, 3.1, 0.34), 0.13, 6), look, at=(left, -0.68, z + 0.29), tint=0.6)
        kit.add(kit.box((wide - 0.31, 0.5, 0.36), 0.14, 6), plain(trim, 0.88, 24.0, 0.0015), at=(left, 0.76, z + 0.292), tint=0.62)
        kit.add(cushion(kit, (1.5, 0.86, 0.44), 32), checks("barn red", "cream", 0.24) if level == 0 else dots("leaf", "cream", 0.24, 0.2), at=(left, 1.76, z + 0.55), turn=(12, 0, 3 - 6 * level), tint=0.6)
    # Guard rails along the top bunk, with a gap for the ladder.
    for x, start, end in ((-1, -2.2, 2.2), (1, -2.2, 0.6)):
        for z in (3.22, 3.56):
            kit.add(kit.box((0.1, end - start, 0.18), 0.03, 3), red, at=(left + x * (wide / 2 - 0.13), (start + end) / 2, z), tint=0.55, grain=1)
        kit.add(kit.box((0.13, 0.16, 0.95), 0.035, 3), red, at=(left + x * (wide / 2 - 0.13), end if x > 0 else 0, 3.2), tint=0.5, grain=2)
    # The ladder leans against the side.
    lean = math.radians(4)
    for y in (0.86, 1.72):
        kit.add(kit.box((0.13, 0.14, 3.72), 0.035, 3), oak, at=(left + wide / 2 + 0.1, y, 1.86), turn=(0, -math.degrees(lean), 0), tint=0.55, grain=2)
    for i in range(6):
        z = 0.42 + 0.55 * i
        kit.add(kit.rod(0.055, 0.84, 18, 0.01), oak, at=(left + wide / 2 + 0.1 - (z - 1.86) * math.tan(lean), 1.29, z), turn=(90, 0, 0), tint=0.6)
