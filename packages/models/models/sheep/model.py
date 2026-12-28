"""A woolly sheep with a dark face, standing still."""

import math
import random

from mathutils import Vector

from kit import material, paint, plain

FACE = "#5a4a50"


@material
def wool(n):
    """The curls are real bumps in the shape. This adds the fibres and the warm shade between them."""
    at = n.attribute("local", vector=True)
    warp = n.add("ShaderNodeTexNoise", output="Color", inputs={"Vector": at, "Scale": 9.0, "Detail": 1.0})
    moved = n.add("ShaderNodeVectorMath", operation="MULTIPLY_ADD", inputs={0: warp, 1: (0.09, 0.09, 0.09), 2: at})
    fibres = n.noise(moved, 38.0, 3.0, 1.2)
    shade = n.mix(n.smooth(n.noise(at, 3.0, 2.0), 0.3, 0.7), "#e9d8b8", "#f6ebd6")
    shade = n.mix(n.smooth(fibres, 0.6, 0.35, 0.0, 0.2), shade, "#d8bd92")
    return n.finish(shade, 0.95, height=fibres, bump=0.005, creases=0.85)


def leg(kit, x, y):
    skin = plain(FACE, 0.62)
    kit.add(kit.tube([(x * 0.8, y, 0.64), (x * 0.95, y, 0.36), (x, y - 0.01, 0.09)], [0.075, 0.072, 0.06], segments=18, along=6), skin, tint=0.5, grain=2)
    hoof = [(0.0, 0.0), (0.078, 0.0), (0.085, 0.012), (0.08, 0.05), (0.068, 0.095), (0.05, 0.105), (0.0, 0.105)]
    kit.add(kit.lathe(hoof, 20, sharp=60), plain("charcoal", 0.42), at=(x, y - 0.012, 0), scale=(1, 1.12, 1), tint=0.4)


def build(kit):
    shuffle = random.Random(7)
    middle, reach = Vector((0, 0.08, 0.72)), Vector((0.355, 0.5, 0.31))
    balls = [(middle, (0.66, 0.96, 0.58))]
    for way in kit.on_surface(125, seed=2):
        balls.append((middle + Vector(way[i] * (reach[i] - 0.03) for i in range(3)), shuffle.uniform(0.175, 0.215)))
    balls += [((0, 0.63, 0.82), 0.17), ((0.05, 0.66, 0.76), 0.13), ((-0.05, 0.66, 0.75), 0.13), ((0, 0.68, 0.7), 0.12)]
    kit.add(kit.blob(balls, 0.0115, smooth=3, triangles=kit.pick(13000, 4200, 1300)), wool(), tint=0.5, grain=1)

    for x in (-0.175, 0.175):
        for y in (-0.22, 0.36):
            leg(kit, x, y)

    # The head looks forwards and slightly down.
    skin = plain(FACE, 0.55)
    head = [((0, -0.5, 0.9), (0.31, 0.32, 0.34)), ((0, -0.6, 0.845), (0.255, 0.26, 0.245)), ((0, -0.665, 0.81), (0.215, 0.15, 0.185)), ((0, -0.4, 0.84), (0.24, 0.3, 0.26))]
    face = kit.blob(head, 0.011, smooth=14, triangles=kit.pick(2600, 800, 260))
    smile = kit.drape(face, [(-0.07, 0.8), (-0.045, 0.783), (0, 0.776), (0.045, 0.783), (0.07, 0.8)], 0.001)
    nostrils = kit.drape(face, [(-0.04, 0.85), (0.04, 0.85)], -0.003)
    kit.add(face, skin, tint=0.6, density=2.2)

    tuft = [((0, -0.44, 1.07), (0.25, 0.23, 0.17))]
    for way in kit.on_surface(38, seed=3):
        if way.z > -0.5:
            tuft.append(((way.x * 0.115, -0.445 + way.y * 0.105, 1.075 + way.z * 0.075), shuffle.uniform(0.075, 0.105)))
    kit.add(kit.blob(tuft, 0.008, smooth=3, triangles=kit.pick(3000, 1000, 300)), wool(), tint=0.55, density=1.3)

    for side in (-1, 1):
        ear = kit.ball((0.215, 0.05, 0.11), 20)
        for vertex in ear.vertices:
            share = vertex.co.x / 0.215 + 0.5
            vertex.co.z *= 0.6 + 0.75 * math.sin(math.pi * min(1, share * 0.9 + 0.1))
            vertex.co.z -= 0.09 * share**2
        kit.add(ear, skin, at=(side * 0.215, -0.47, 0.965), turn=(12, 0, 0 if side > 0 else 180), tint=0.6, density=1.5)
        inner = kit.ball((0.14, 0.02, 0.06), 14)
        for vertex in inner.vertices:
            vertex.co.z -= 0.09 * (vertex.co.x / 0.215 + 0.5) ** 2
        kit.add(inner, plain("blossom", 0.6), at=(side * 0.215, -0.492, 0.957), turn=(12, 0, 0) if side > 0 else (-12, 0, 180), tint=0.4)

        eye = Vector((side * 0.098, -0.625, 0.945))
        out = Vector((side * 0.42, -1, 0.16)).normalized()
        turn = (0, 0, math.degrees(math.atan2(out.x, -out.y)))
        kit.add(kit.ball((0.088, 0.062, 0.102), 22), paint("#fffaf0", roughness=0.12, edges=0), at=eye, turn=turn, density=3, shelter=0.4, tint=0.5)
        kit.add(kit.ball((0.06, 0.03, 0.074), 20), paint("#2a1c1e", roughness=0.08, edges=0), at=eye + out * 0.0185, turn=turn, density=3, shelter=0.2, tint=0.5)
        kit.add(kit.ball((0.019, 0.007, 0.022), 12), paint("#ffffff", roughness=0.1, edges=0), at=eye + out * 0.0305 + Vector((-0.012 * math.cos(math.radians(turn[2])), -0.012 * math.sin(math.radians(turn[2])), 0.016)), turn=turn, shelter=0, tint=0.5)
    for spot, side in zip(nostrils, (-1, 1)):
        kit.add(kit.ball((0.032, 0.012, 0.02), 12), plain("#2f2328", 0.5), at=spot, turn=(0, side * 24, side * 14), tint=0.5)
    kit.add(kit.tube(smile, [0.004, 0.0055, 0.0055, 0.004], segments=8, along=16), plain("#2f2328", 0.5), tint=0.5)
