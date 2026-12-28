"""A cochlear implant's sound processor: behind the ear, with a cable to a round coil on the head."""

import math

from face import behind_ear, tubing
from head import scalp, way
from mathutils import Vector

SETTINGS = {"face": "still"}
TEXTURES = {"high": 256, "medium": 128, "low": 64}


def build(kit):
    for side in (1, -1):
        part, shell, at = behind_ear(kit, side, 1.15)
        # The coil lies flat on the head, clear of short hair.
        turn, tilt = side * 122, -8
        aim, spot = way(turn, tilt), scalp(kit, turn, tilt, 0.017)
        lean = Vector((0, 0, 1)).rotation_difference(aim).to_matrix().to_4x4()
        lean.translation = spot
        # Its sides go down to the head, where nothing shows them in the simplest version.
        profile = [(0.0215, -0.012), (0.0215, 0.001), (0.015, 0.0055)] if kit.detail == "high" else [(0.0215, -0.012), (0.0205, 0.004)]
        turns = kit.pick(16, 9, 6)
        rows = [[Vector((r * math.cos(a), r * math.sin(a), z)) for a in (2 * math.pi * i / turns for i in range(turns))] for r, z in profile]
        coil = kit.fan(rows if kit.detail != "low" else rows[1:], Vector((0, 0, 0.0065)))
        kit.add(coil, shell, matrix=lean, part=part, zone="hearing", bones="head", density=1.4, tint=0.5, shelter=0.4)
        if kit.detail != "low":
            tubing(kit, part, [at(0.014, 1.186, 0.013), at(0.032, 1.196, 0.022), at(0.05, 1.235, 0.024), spot + aim * 0.002], kit.pick(0.003, 0.0034, 0.004), "#4a4d55")
