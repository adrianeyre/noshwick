"""A globe with green lands on a blue sea, held by a brass arc on a turned wooden foot."""

import math

from mathutils import Matrix, Vector

from kit import material, metal, wood

# Continents as overlapping circles: longitude, latitude and radius in degrees. Simplified, but in the right places.
LANDS = [
    (-105, 58, 24), (-90, 45, 20), (-100, 32, 13), (-150, 64, 11), (-70, 52, 10), (-92, 18, 7),
    (-60, -5, 17), (-64, -22, 13), (-68, -40, 7), (-48, -10, 10), (-42, 72, 13),
    (5, 22, 18), (20, 8, 17), (25, -14, 14), (22, -27, 9), (38, 6, 9), (46, -19, 4),
    (10, 49, 10), (25, 56, 12), (-3, 41, 6), (16, 64, 8), (-3, 54, 4),
    (60, 58, 17), (90, 60, 20), (120, 60, 19), (150, 65, 12), (70, 38, 16), (100, 36, 17), (112, 28, 10), (45, 28, 10), (78, 18, 8), (103, 15, 7), (138, 37, 5),
    (113, -2, 6), (140, -5, 6), (134, -25, 13), (122, -27, 8), (146, -30, 7), (172, -41, 4),
]


@material
def earth(n):
    at = n.attribute("local", vector=True)
    land = n.attribute("mask")
    wander = n.math("ADD", land, n.math("MULTIPLY", n.math("SUBTRACT", n.noise(at, 9.0, 4.0), 0.5), 0.22))
    ground = n.mix(n.smooth(n.noise(at, 5.0, 3.0), 0.38, 0.62), "leaf", "straw")
    sea = n.mix(n.smooth(wander, 0.2, 0.47), "#3f8cc9", "#86c3e6")
    shade = n.mix(n.smooth(wander, 0.49, 0.51), sea, ground)
    return n.finish(shade, 0.3, height=n.smooth(wander, 0.47, 0.53), bump=0.006, creases=0.15)


def build(kit):
    brass, oak = metal("sunshine", 0.28), wood("dark oak", roughness=0.45)
    centre, radius = Vector((0, 0, 0.735)), 0.375
    tilt = Matrix.Translation(centre) @ Matrix.Rotation(math.radians(-23), 4, "Y")
    ball = kit.ball((radius * 2,) * 3, kit.pick(84, 84, 72))
    marks = []
    for vertex in ball.vertices:
        way = vertex.co.normalized()
        value = 0.0
        for longitude, latitude, size in LANDS:
            # Turned so that Africa and Europe face the front.
            a, b = math.radians(longitude - 90 - 15), math.radians(latitude)
            spot = Vector((math.cos(b) * math.cos(a), math.cos(b) * math.sin(a), math.sin(b)))
            away = math.degrees(math.acos(max(-1, min(1, way.dot(spot)))))
            value = max(value, 0.5 + (size - away) / 20)
        marks.append(max(0.0, min(1.0, value)))
    kit.add(ball, earth(), matrix=tilt, tint=0.55, mask=marks)
    # The arc runs round one side, from pole to pole.
    arc = [(0.425 * math.sin(math.radians(a)), 0, 0.425 * math.cos(math.radians(a))) for a in range(0, 181, 15)]
    kit.add(kit.tube(arc, [0.022, 0.022], segments=12, along=kit.pick(36, 36, 28)), brass, matrix=tilt, tint=0.6)
    for side in (-1, 1):
        kit.add(kit.rod(0.022, 0.08, 14, 0.006), brass, matrix=tilt @ Matrix.Translation((0, 0, side * 0.4)), tint=0.6)
        kit.add(kit.ball((0.075,) * 3, 18), brass, matrix=tilt @ Matrix.Translation((0, 0, side * 0.445)), tint=0.6)
    foot = [(0.0, 0.33), (0.045, 0.33), (0.05, 0.3), (0.035, 0.27), (0.04, 0.22), (0.075, 0.18), (0.08, 0.15), (0.06, 0.13), (0.1, 0.11), (0.25, 0.09), (0.37, 0.07), (0.41, 0.045), (0.41, 0.012), (0.39, 0.0), (0.0, 0.0)]
    kit.add(kit.lathe(foot, 48, sharp=50), oak, tint=0.5)
    # A brass collar joins the arc to the foot.
    low = tilt @ Vector((0.425 * math.sin(math.radians(152)), 0, 0.425 * math.cos(math.radians(152))))
    kit.add(kit.tube([(0, 0, 0.31), (low.x * 0.35, 0, 0.325), (low.x, 0, low.z)], [0.04, 0.03], segments=14, along=8), brass, tint=0.55)
