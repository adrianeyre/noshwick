"""A plump city pigeon, looking for crumbs."""

import math

from mathutils import Matrix

from kit import material, paint, plain


@material
def feathers(n):
    """Grey that turns green and pink round the neck."""
    place = n.add("ShaderNodeNewGeometry", output="Position")
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], place)
    _, y, z = split.outputs
    at = n.attribute("local", vector=True)
    soft = n.noise(at, 14.0, 2.0)
    shade = n.mix(n.smooth(n.noise(at, 5.0, 2.0), 0.35, 0.7), "#9aa5b5", "#8390a3")
    front = n.math("SUBTRACT", n.math("MULTIPLY", z, 1.0), n.math("MULTIPLY", y, 0.75))
    ragged = n.math("ADD", front, n.math("MULTIPLY", soft, 0.05))
    neck = n.math("MULTIPLY", n.smooth(ragged, 0.6, 0.68), n.smooth(z, 0.585, 0.545))
    shade = n.mix(neck, shade, n.mix(n.smooth(z, 0.42, 0.5), "#a0708c", "#5f9a88"))
    return n.finish(shade, 0.62, height=soft, bump=0.004, creases=0.5)


def wing(kit, side):
    grey, dark = plain("#a9b3c0", 0.65), plain("#5b6170", 0.65)
    rows = [((0.0, 0.0, 0.42), 0.3, grey), ((0.0, 0.1, 0.4), 0.3, dark), ((0.0, 0.17, 0.4), 0.27, grey), ((0.0, 0.25, 0.385), 0.24, dark)]
    if kit.detail == "low":
        kit.add(kit.ball((0.06, 0.3, 0.17), 8), dark, at=(side * 0.2, 0.16, 0.4), turn=(-16, 0, side * -9), tint=0.5)
    kit.add(kit.ball((0.08, 0.4, 0.24), 28), grey, at=(side * 0.2, 0.02, 0.405), turn=(-14, 0, side * -7), tint=0.6)
    for index, ((x, y, z), long, look) in enumerate(rows):
        for i in range(3) if kit.detail != "low" else ():
            kit.add(kit.ball((0.035, long * 0.8, 0.075), 14), look, at=(side * (0.222 - 0.025 * index), y, z + 0.055 - i * 0.055), turn=(-16 - i * 3, 0, side * -9), tint=0.4 + 0.1 * i, density=0.7)


def build(kit):
    skin = feathers()
    balls = [((0, 0.03, 0.36), (0.4, 0.56, 0.37)), ((0, -0.13, 0.4), (0.35, 0.34, 0.36)), ((0, -0.22, 0.51), (0.23, 0.22, 0.27)), ((0, -0.27, 0.62), (0.215, 0.23, 0.21)), ((0, 0.24, 0.36), (0.25, 0.34, 0.18))]
    kit.add(kit.blob(balls, 0.018, 10, kit.pick(3400, 1140, 290)), skin, tint=0.5, grain=1)
    for side in (-1, 1):
        wing(kit, side)

    # The tail.
    for i in range(5) if kit.detail != "low" else (0, 2, 4):
        turn = (i - 2) * 9
        kit.add(kit.box((0.075, 0.3, 0.018), 0.008, 2), plain("#5b6170" if i % 2 else "#8390a3", 0.65), matrix=Matrix.Translation((0, 0.22, 0.345 + 0.004 * abs(i - 2))) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Rotation(math.radians(-8), 4, "X") @ Matrix.Translation((0, 0.13, 0)), tint=0.5)

    # Beak and eyes.
    beak = plain("#e8b98a", 0.5)
    kit.add(kit.lathe([(0.0, 0.1), (0.016, 0.08), (0.034, 0.0), (0.0, -0.02)], 20), beak, at=(0, -0.365, 0.605), turn=(98, 0, 0), tint=0.6)
    if kit.detail != "low":
        kit.add(kit.ball((0.055, 0.045, 0.034), 16), plain("cream", 0.6), at=(0, -0.375, 0.632), tint=0.8)
    for side in (-1, 1):
        kit.add(kit.ball((0.034, 0.062, 0.062), 20), paint("pumpkin" if kit.detail != "low" else "#1d1822", 0.2, edges=0), at=(side * 0.092, -0.31, 0.645), turn=(0, 0, side * 18), tint=0.6, density=1.6, shelter=0.3)
        if kit.detail == "low":
            continue
        kit.add(kit.ball((0.022, 0.036, 0.036), 16), paint("#1d1822", 0.08, edges=0), at=(side * 0.104, -0.316, 0.645), turn=(0, 0, side * 18), density=1.6, shelter=0)
        kit.add(kit.ball((0.01, 0.012, 0.012), 8), paint("#ffffff", 0.1, edges=0), at=(side * 0.113, -0.326, 0.654), shelter=0)

    # Pink legs with three toes in front and one behind.
    pink = plain("#e07f73", 0.55, 60.0, 0.001)
    for side in (-1, 1):
        x = side * 0.085
        kit.add(kit.tube([(x, 0.0, 0.24), (x, -0.01, 0.12), (x, -0.02, 0.025)], [0.028, 0.017, 0.02], segments=10, along=5), pink)
        for turn in (-32, 0, 32, 180) if kit.detail != "low" else (-25, 25):
            long = 0.1 if turn != 180 else 0.06
            angle = math.radians(turn)
            tip = (x + math.sin(angle) * long, -0.02 - math.cos(angle) * long)
            kit.add(kit.tube([(x, -0.02, 0.022), ((x + tip[0]) / 2, (-0.02 + tip[1]) / 2, 0.024), (*tip, 0.01)], [0.017, 0.014, 0.008], segments=8, along=kit.pick(4, 4, 2)), pink, density=0.7)
