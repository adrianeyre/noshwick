"""A pupil with a straight black bob and a red hairband, in a yellow jumper, a grey skirt and dark tights."""

import math

from mathutils import Vector

from kit import paint, plain
from pupils import hair_cap, pupil


def hair(kit):
    black = plain("#26222d", 0.5, 40.0, 0.003)
    cap = hair_cap(kit, black, low=0.93, front=1.15, puff=0.95, count=160)
    # The bob hangs to the chin at the sides and back.
    curtain = []
    for i in range(29):
        a = math.radians(-22 + 224 * i / 28)
        for z in (1.12, 1.085, 1.05, 1.015, 0.98, 0.95):
            curtain.append(((0.168 * math.cos(a), 0.02 + 0.15 * math.sin(a), z), (0.085, 0.085, 0.1)))
    kit.add(kit.blob(curtain, 0.014, 4, kit.pick(900, 340, 90)), black, tint=0.55, density=1.2)
    # The band goes over the head from ear to ear, half sunk into the hair.
    middle, band = Vector((0, 0.02, 1.075)), []
    for degrees in range(24, 157, 11):
        way = Vector((math.cos(math.radians(degrees)), 0, math.sin(math.radians(degrees))))
        place, _, _, _ = cap.ray_cast(middle + way, -way)
        band.append(tuple(place + way * 0.004))
    kit.add(kit.tube(band, [0.016, 0.016], segments=8, along=20), paint("barn red", 0.35), tint=0.6)


def build(kit):
    pupil(kit, "#e0ac7c", "sunshine", wears="tights", stripe="sky", bag="leaf", sock="#4b4a5e", hair=hair)
