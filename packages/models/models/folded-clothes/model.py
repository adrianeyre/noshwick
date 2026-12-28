"""A neat pile of folded clothes, with a striped T-shirt on top."""

from bedroom import bands, checks, folded
from kit import metal, plain
from school import canvas
from shop import put, spot


def build(kit):
    z = 0.0
    pile = [
        (canvas("#4a78a8"), 0.19, (0.88, 0.74), 2), (plain("sunshine", 0.88, 24.0, 0.0012), 0.14, (0.84, 0.7), -3),
        (checks("barn red", "cream", 0.13), 0.14, (0.87, 0.72), 3), (plain("deep leaf", 0.88, 24.0, 0.0012), 0.12, (0.82, 0.7), -2),
    ]
    for look, high, (wide, deep), turn in pile:
        folded(kit, spot((0, 0, z), (0, 0, turn)), (wide, deep, high), look)
        z += high * 0.985
    # The T-shirt: a round neck and short sleeves folded behind.
    shirt = spot((0, 0, z), (0, 0, 2))
    folded(kit, shirt, (0.8, 0.7, 0.1), bands("cream", "sky", 0.13, 0.5, 1))
    neck = kit.ring(0.12, 0.02, 32, 8)
    put(kit, shirt, neck, plain("sky", 0.88), (0, 0.2, 0.103), tint=0.5)
    put(kit, shirt, kit.ball((0.23, 0.23, 0.02), 24), plain("#2f6fa8", 0.9), (0, 0.2, 0.1), tint=0.4)
    # The button of the jeans.
    kit.add(kit.rod(0.026, 0.02, 16, 0.006), metal("sunshine", 0.3), at=(0.24, -0.375, 0.1), turn=(90, 0, 0), tint=0.6)
