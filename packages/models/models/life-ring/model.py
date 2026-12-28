"""A cream lifebelt with red bands and a grab line, lying flat."""

from harbour import life_ring
from mathutils import Matrix


def build(kit):
    life_ring(kit, Matrix.Translation((0, 0, 0.15)), 0.405, 0.15, 60)
