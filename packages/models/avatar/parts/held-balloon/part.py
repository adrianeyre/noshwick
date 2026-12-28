"""A round red balloon on a string."""

from held import TEXTURES, Holder  # noqa: F401
from kit import paint, plain

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.rod(-0.05, 0.05, 0.0075, plain("#f3efe6", 0.7), segments=10)
    hold.tube([(0, 0, -0.03), (0.012, 0.004, -0.1), (-0.01, -0.004, -0.16), (0.006, 0, -0.2)], [0.0028, 0.0028, 0.0028, 0.0022], plain("#f3efe6", 0.7), segments=6, along=12, density=0.5)
    hold.tube([(0, 0, 0.03), (-0.008, 0, 0.12), (-0.004, 0, 0.21), (-0.012, 0, 0.292)], [0.0028] * 4, plain("#f3efe6", 0.7), segments=6, along=12, density=0.5)
    profile = [(0.0, 0.0), (0.011, -0.002), (0.0135, 0.004), (0.0055, 0.014), (0.012, 0.026), (0.05, 0.062), (0.088, 0.112), (0.105, 0.168), (0.098, 0.222), (0.068, 0.266), (0.03, 0.285), (0.0, 0.289)]
    hold.add(kit.lathe(profile if kit.detail != "low" else [profile[i] for i in (0, 2, 3, 5, 7, 9, 11)], kit.pick(40, 44, 48), sharp=70), paint("#d8362f", 0.12, edges=0), at=(-0.012, 0, 0.285), turn=(0, -5, 0), density=1.0, tint=0.6)
