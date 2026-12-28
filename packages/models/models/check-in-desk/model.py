"""A check-in desk in oak and sky blue, with a screen, a belt that weighs cases, and a case on it."""

from airport import case, plane_sign, resized, screen
from kit import metal, paint, plain, wood
from school import bar
from shop import put, spot


def build(kit):
    oak, blue, cream, dark, chrome = wood("oak"), paint("sky", 0.32, edges=0.45), paint("cream", 0.35, edges=0.45), plain("charcoal", 0.6), metal("steel", 0.28)
    # The desk, on the left, with a counter on top.
    put(kit, spot((-0.5, 0.12, 0.56)), kit.box((1.82, 1.2, 1.12), 0.09, 4), blue, tint=0.5)
    put(kit, spot((-0.5, 0.1, 0.06)), kit.box((1.86, 1.26, 0.12), 0.03, 2), dark, tint=0.5)
    put(kit, spot((-0.5, -0.02, 1.18)), kit.box((1.9, 1.6, 0.13), 0.05, 4), oak, tint=0.6)
    put(kit, spot((-0.5, -0.52, 0.64)), kit.box((1.5, 0.08, 0.72), 0.03, 3), cream, tint=0.6)
    put(kit, spot((-0.9, -0.57, 0.64)), kit.rod(0.27, 0.04, 44, 0.01), paint("sunshine", 0.35), turn=(90, 0, 0), tint=0.6)
    plane_sign(kit, spot((-0.9, -0.6, 0.64)), 0.4, paint("barn red", 0.35), 0.024, 45)
    for i, long in enumerate((0.62, 0.46, 0.54)):
        put(kit, spot((-0.42 + long / 2, -0.565, 0.8 - 0.16 * i)), kit.box((long, 0.02, 0.06), 0.008, 1), blue, tint=0.6)
    # A keyboard, a screen that faces its worker, and labels.
    put(kit, spot((-0.75, 0.28, 1.27), (0, 0, 180)), kit.box((0.56, 0.22, 0.04), 0.014, 2), dark, tint=0.5)
    for i in range(3 if kit.detail != "low" else 0):
        put(kit, spot((-0.75, 0.21 + 0.065 * i, 1.29)), kit.box((0.48, 0.04, 0.02), 0.006, 1), cream, tint=0.6, density=0.6)
    put(kit, spot((-0.75, -0.12, 1.29)), kit.rod(0.15, 0.05, 28, 0.015), dark, tint=0.5)
    put(kit, spot((-0.75, -0.12, 1.42)), kit.rod(0.035, 0.24, 14, 0.004), chrome, tint=0.5)
    screen(kit, spot((-0.75, -0.12, 1.77), (0, 0, 180)), 0.86, 0.56, 4)
    put(kit, spot((-0.75, -0.18, 1.77)), kit.rod(0.13, 0.03, 32, 0.008), paint("sunshine", 0.35), turn=(90, 0, 0), tint=0.6)
    for i, colour in enumerate(("cream", "pumpkin", "cream")):
        put(kit, spot((-0.02 + 0.03 * i, -0.3 + 0.05 * i, 1.26 + 0.016 * i), (0, 0, 12 * i)), kit.box((0.2, 0.42, 0.016), 0.005, 1), paint(colour, 0.5), tint=0.7)
    # The lamp that calls the next in the queue.
    put(kit, spot((0.25, 0.4, 1.62)), kit.rod(0.035, 0.8, 16, 0.004), chrome, tint=0.5)
    put(kit, spot((0.25, 0.4, 2.0)), kit.box((0.3, 0.14, 0.2), 0.05, 4), paint("leaf", 0.2, edges=0), tint=0.7)
    # The belt, beside the desk.
    put(kit, spot((0.93, 0.05, 0.17)), kit.box((0.96, 1.58, 0.34), 0.05, 3), cream, tint=0.55)
    put(kit, spot((0.93, 0.05, 0.35)), kit.box((0.76, 1.5, 0.05), 0.02, 2), dark, tint=0.5)
    for i in range(7 if kit.detail != "low" else 0):
        put(kit, spot((0.93, -0.6 + 0.215 * i, 0.378)), kit.box((0.74, 0.02, 0.012), 0.004, 1), plain("#6d6a78", 0.7), tint=0.5, density=0.5)
    for x in (-1, 1):
        put(kit, spot((0.93 + x * 0.43, 0.05, 0.42)), kit.box((0.08, 1.58, 0.16), 0.03, 3), chrome, tint=0.55)
    case(kit, spot((0.93, 0.08, 0.385), (0, 0, 90)), "barn red", (1.05, 0.7, 0.42), "cream", straps=None)
    resized(kit, 0.93)
