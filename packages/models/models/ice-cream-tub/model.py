"""A tub of strawberry ice cream, with three scoops on its label."""

from shop import HERE, tub


def build(kit):
    tub(kit, HERE, fine=kit.pick(68, 52, 52))
