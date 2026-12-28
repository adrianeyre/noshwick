"""A tennis racket with white strings, and a ball stuck to them."""

import math

from held import TEXTURES, Holder  # noqa: F401
from kit import paint, plain
from mathutils import Vector
from tailor import cloth, loop

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.rod(-0.095, 0.075, 0.0145, cloth("#33415c", 40.0), segments=18)
    hold.rod(-0.108, -0.092, 0.0185, paint("#33363f", 0.5), segments=18)
    frame = paint("#2f9c9a", 0.26)
    middle, count = Vector((0, 0, 0.295)), kit.pick(40, 26, 12)
    ring = [middle + Vector((math.sin(2 * math.pi * j / count) * 0.088, 0, math.cos(2 * math.pi * j / count) * 0.115)) for j in range(count)]
    hold.add(loop(kit, ring, 0.0088), frame, density=1.0)
    for x in (-1, 1):
        hold.tube([(x * 0.004, 0, 0.068), (x * 0.018, 0, 0.13), (x * 0.052, 0, 0.202)], [0.0095, 0.0085, 0.0085], frame, segments=10, along=6)
    white = plain("#f7f5ea", 0.5)
    for k in kit.pick(range(-5, 6), range(-3, 4), range(-1, 2)):
        x = 0.076 * k / kit.pick(5.2, 3.4, 2.0)
        tall = 0.112 * math.sqrt(1 - (x / 0.088) ** 2)
        hold.tube([(x, 0, middle.z - tall), (x, 0, middle.z + tall)], [0.0013 if kit.detail == "high" else 0.0022] * 2, white, segments=5, along=2, density=0.5)
        z = 0.1 * k / kit.pick(5.2, 3.4, 2.0)
        wide = 0.086 * math.sqrt(1 - (z / 0.115) ** 2)
        hold.tube([(-wide, 0, middle.z + z), (wide, 0, middle.z + z)], [0.0013 if kit.detail == "high" else 0.0022] * 2, white, segments=5, along=2, density=0.5)
    hold.ball(0.056, plain("#d3e14a", 0.9, 120.0, 0.002), at=(0.018, -0.028, 0.31), segments=22, density=1.4)
    if kit.detail != "low":
        turns = [2 * math.pi * j / 24 for j in range(24)]
        seam = [Vector((0.018, -0.028, 0.31)) + Vector((math.cos(a) * 0.8, math.sin(2 * a) * 0.5 - 0.2, math.sin(a) * 0.8)).normalized() * 0.0278 for a in turns]
        hold.add(loop(kit, seam, 0.0016), white, density=0.6)
