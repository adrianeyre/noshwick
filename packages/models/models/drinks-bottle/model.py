"""A bottle of fizzy orange."""

from shop import HERE, bottle


def build(kit):
    bottle(kit, HERE, fine=kit.pick(60, 44, 40))
