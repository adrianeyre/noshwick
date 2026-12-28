"""A hearing aid that sits behind the ear, with a clear tube to a mould in it."""

from face import behind_ear, tubing
from head import coil

SETTINGS = {"face": "still"}
TEXTURES = {"high": 256, "medium": 128, "low": 64}


def build(kit):
    for side in (1, -1):
        part, shell, at = behind_ear(kit, side)
        tubing(kit, part, [at(0.002, 1.262, 0.011), at(-0.02, 1.262, 0.012), at(-0.046, 1.25, 0.013), at(-0.052, 1.228, 0.013), at(-0.04, 1.212, 0.012)], kit.pick(0.0028, 0.0032, 0.004))
        if kit.detail != "low":
            # The mould, which narrows into the ear.
            kit.add(coil(kit, [at(-0.036, 1.211, 0.014), at(-0.036, 1.211, 0.009), at(-0.036, 1.211, 0.001)], [0.001, 0.011, 0.007], kit.pick(8, 5, 3), kit.pick(5, 2, 1)), shell, part=part, zone="hearing", bones="head", tint=0.5, shelter=0.4)
