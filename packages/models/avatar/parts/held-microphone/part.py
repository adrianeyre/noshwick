"""A stage microphone with a silver mesh head."""

from held import TEXTURES, Holder, gold, silver  # noqa: F401
from kit import material, paint

SETTINGS = {}


@material
def grille(n):
    """Woven wire."""
    at = n.attribute("local", vector=True)
    cells = n.add("ShaderNodeTexVoronoi", output="Distance", feature="F1", inputs={"Vector": at, "Scale": 150.0, "Randomness": 0.0})
    return n.finish(n.mix(n.smooth(cells, 0.2, 0.5), "#5f6872", "#e2e7ec"), 0.38, 0.5, cells, 0.001, creases=0.2)


def build(kit):
    hold = Holder(kit)
    black = paint("#2b2e36", 0.42)
    hold.turned([(0.0, -0.105), (0.012, -0.105), (0.0145, -0.098), (0.015, 0.0), (0.0185, 0.075), (0.0225, 0.1), (0.0, 0.1)], black, segments=22)
    hold.rod(0.094, 0.112, 0.0275, gold(), segments=26)
    hold.ball((0.082, 0.082, 0.088), grille(), at=(0, 0, 0.146), segments=30, density=1.6)
    hold.add(kit.ring(0.0405, 0.0042, 34, 8), silver(), at=(0, 0, 0.146), density=1.0)
    if kit.detail != "low":
        hold.add(kit.box((0.012, 0.01, 0.026), 0.003, 1), paint("#c2402f", 0.4), at=(0, -0.0185, 0.066))
