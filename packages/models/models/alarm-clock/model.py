"""A round alarm clock with two brass bells, which can hardly wait to ring."""

import math

from bedroom import sparing
from kit import metal, paint, plain


def build(kit):
    sparing(kit, 0.85)
    case, brass, face, dark = paint("sky", 0.28), metal("sunshine", 0.24, 0.85), plain("#fff6e2", 0.5), paint("charcoal", 0.4)
    middle = 0.5
    profile = [(0.0, -0.17), (0.3, -0.17), (0.36, -0.14), (0.385, -0.08), (0.385, 0.08), (0.37, 0.14), (0.335, 0.165), (0.0, 0.165)]
    kit.add(kit.lathe(profile, 72, sharp=30, radius=0.012), case, at=(0, 0, middle), turn=(90, 0, 0), tint=0.55)
    kit.add(kit.ring(0.345, 0.03, 72, 14), brass, at=(0, -0.165, middle), turn=(90, 0, 0), tint=0.55)
    kit.add(kit.rod(0.33, 0.02, 64, 0.004), face, at=(0, -0.17, middle), turn=(90, 0, 0), tint=0.6, shelter=0.5)
    for hour in range(12):
        angle = math.radians(30 * hour)
        main = hour % 3 == 0
        if kit.detail == "low" and not main:
            continue
        kit.add(kit.box((0.034 if main else 0.02, 0.014, 0.075 if main else 0.045), 0.006, 1), paint("barn red", 0.4) if main else dark, at=(0.272 * math.sin(angle), -0.182, middle + 0.272 * math.cos(angle)), turn=(0, math.degrees(angle), 0), tint=0.5)
    for angle, long, wide, y, look in ((-52, 0.17, 0.034, -0.188, dark), (48, 0.235, 0.026, -0.198, dark), (180, 0.15, 0.012, -0.207, paint("barn red", 0.4))):
        a = math.radians(angle)
        kit.add(kit.box((wide, 0.01, long), 0.0045, 1), look, at=(math.sin(a) * long * 0.42, y, middle + math.cos(a) * long * 0.42), turn=(0, angle, 0), tint=0.5)
    kit.add(kit.rod(0.026, 0.05, 20, 0.008), brass, at=(0, -0.195, middle), turn=(90, 0, 0), tint=0.6)
    for side in (-1, 1):
        # A bell on a stalk, a foot, and the handle's end.
        lean = side * 34
        a = math.radians(lean)
        kit.add(kit.rod(0.022, 0.16, 16, 0.004), brass, at=(math.sin(a) * 0.42, 0, middle + math.cos(a) * 0.42), turn=(0, lean, 0), tint=0.5)
        dome = [(0.0, 0.135), (0.07, 0.127), (0.125, 0.098), (0.158, 0.05), (0.168, 0.0), (0.176, -0.012), (0.168, -0.02), (0.15, -0.005), (0.1, 0.06), (0.0, 0.09)]
        kit.add(kit.lathe(dome, 44, sharp=40), brass, at=(math.sin(a) * 0.455, 0, middle + math.cos(a) * 0.455), turn=(0, lean, 0), tint=0.6)
        kit.add(kit.ball((0.045, 0.045, 0.04), 16), case, at=(math.sin(a) * 0.6, 0, middle + math.cos(a) * 0.6), turn=(0, lean, 0), tint=0.6)
        b = math.radians(side * 152)
        kit.add(kit.tube([(math.sin(b) * 0.36, 0, middle + math.cos(b) * 0.36), (math.sin(b) * 0.535, 0, 0.035)], [0.045, 0.03], segments=18, along=3), brass, tint=0.5)
        kit.add(kit.ball((0.09, 0.09, 0.07), 20), case, at=(math.sin(b) * 0.535, 0, 0.035), tint=0.55)
    # The hammer between the bells, below a carrying handle.
    kit.add(kit.rod(0.014, 0.17, 12, 0.004), dark, at=(0, 0, middle + 0.45), tint=0.5)
    kit.add(kit.rod(0.042, 0.1, 20, 0.014), paint("barn red", 0.35), at=(0, 0, middle + 0.505), turn=(0, 90, 0), tint=0.55)
    kit.add(kit.tube([(-0.2, 0.0, middle + 0.4), (-0.19, 0, middle + 0.535), (0, 0, middle + 0.585), (0.19, 0, middle + 0.535), (0.2, 0.0, middle + 0.4)], [0.015, 0.02, 0.022, 0.02, 0.015], segments=12, along=26), brass, tint=0.55)
    # The keys that wind it, on the back.
    kit.add(kit.rod(0.2, 0.02, 40, 0.007), case, at=(0, 0.17, middle), turn=(90, 0, 0), tint=0.65)
    for x, z in ((-0.1, 0.05), (0.1, 0.05), (0, -0.1))[: kit.pick(3, 3, 1)]:
        kit.add(kit.rod(0.016, 0.06, 12, 0.004), brass, at=(x, 0.2, middle + z), turn=(90, 0, 0), tint=0.5)
        kit.add(kit.ball((0.085, 0.018, 0.045), 16), brass, at=(x, 0.224, middle + z), tint=0.6)
