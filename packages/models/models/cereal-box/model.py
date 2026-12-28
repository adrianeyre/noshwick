"""A box of breakfast cereal, with a full bowl on its front and back."""

from shop import HERE, packet, put
from kit import plain


def build(kit):
    packet(kit, HERE, (0.6, 0.29, 0.84), "sunshine", "barn red", "bowl", 0.02)
    # The flaps of the lid, one tucked under the other.
    put(kit, HERE, kit.box((0.58, 0.16, 0.014), 0.005, 1), plain("sunshine", 0.5), (0, 0.05, 0.843), tint=0.4)
    put(kit, HERE, kit.box((0.2, 0.05, 0.012), 0.004, 1), plain("barn red", 0.45), (0, -0.045, 0.844), tint=0.6)
    for side in (-1, 1):
        for i, wide in enumerate((0.17, 0.12, 0.15, 0.1, 0.16)):
            put(kit, HERE, kit.box((0.008, wide, 0.024), 0.002, 1), plain("cream", 0.5), (side * 0.301, 0, 0.62 - i * 0.07), tint=0.7)
