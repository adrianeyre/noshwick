"""A pupil with dark skin and short, neat hair, in a green jumper and long grey trousers."""

from kit import plain
from pupils import hair_cap, pupil


def hair(kit):
    hair_cap(kit, plain("#211a1c", 0.95, 60.0, 0.006), low=1.03, front=1.17, puff=0.62, fringe=False, count=200)


def build(kit):
    pupil(kit, "#6f452e", "#4c9a45", wears="trousers", stripe="sunshine", bag="barn red", hair=hair)
