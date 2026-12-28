"""A tin of tomato soup, with a ring to pull it open."""

from shop import HERE, tin


def build(kit):
    tin(kit, HERE, fine=kit.pick(64, 48, 56))
