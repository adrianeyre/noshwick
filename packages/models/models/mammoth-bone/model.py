"""A great bone, with a knuckle at each end."""

from shop import HERE, put
from stoneage import bone


def build(kit):
    parts = [((x * 0.05, 0, 0.2 + 0.01 * abs(x)), (0.2, 0.2, 0.2)) for x in range(-6, 7)]
    for s in (-1, 1):
        parts += [((s * 0.47, 0.1, 0.24), (0.3, 0.27, 0.3)), ((s * 0.47, -0.1, 0.24), (0.3, 0.27, 0.3)), ((s * 0.36, 0, 0.23), (0.2, 0.26, 0.24))]
    put(kit, HERE, kit.blob(parts, 0.016, 14, kit.pick(2600, 900, 260)), bone(), (0, 0, -0.09), tint=0.6)
