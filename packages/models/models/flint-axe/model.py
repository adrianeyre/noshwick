"""A polished stone axe: its head is set through a wooden handle and bound with cord."""

from mathutils import Vector

from harbour import rope, shift
from shop import HERE, put, spot
from snow import chunk
from stoneage import lashing, rock
from kit import plain


def build(kit):
    # It leans on a small stone, so that it can stand.
    put(kit, HERE, chunk(kit, (0.52, 0.5, 0.22), 3, 14, 0.25, 0.025), rock("#a9a39d"), tint=0.4)
    b = spot((0, 0, 0.17), (0, 10, 0))
    wood = plain("#a9743f", 0.7, 30.0, 0.004)
    put(kit, b, kit.tube([(0.03, 0, 0), (-0.02, 0, 0.3), (0.03, 0, 0.62), (0.0, 0, kit.pick(0.98, 0.98, 0.95))], [0.045, 0.04, 0.048, 0.062], 16, 14), wood, tint=0.5)
    put(kit, b, kit.ball((0.13, 0.12, 0.1), 16), wood, (0.03, 0, 0.0), tint=0.5)
    head = kit.ball((0.74, 0.17, 0.25), kit.pick(34, 22, 12))
    for v in head.vertices:
        t = (v.co.x + 0.37) / 0.74
        v.co.z *= 0.62 + 0.75 * t
        v.co.y *= 1.1 - 0.72 * t * t
    put(kit, b, head, rock("#7f8d8f", "#5f6e74", mossy=0.0), (0.05, 0, 0.8), tint=0.6)
    for z in (0.62, 0.95):
        lashing(kit, tuple(b @ Vector((0.01, 0, z))), 0.075, (0, 10, 0))
    if kit.detail != "low":
        for s in (-1, 1):
            rope(kit, [tuple(b @ Vector(p)) for p in ((-0.06, s * 0.07, 0.64), (0.02, s * 0.092, 0.8), (0.08, s * 0.07, 0.94))], 0.016, "#d9b983", 8, around=6)
    shift(kit, x=-0.155)
