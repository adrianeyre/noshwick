"""A brass candlestick with three candles and curled arms."""

from haunted import brass, candle
from shop import HERE, put, spot
from snow import nub


def build(kit):
    look = brass()
    put(kit, HERE, kit.lathe([(0.0, 0.0), (0.26, 0.0), (0.27, 0.04), (0.2, 0.08), (0.09, 0.14), (0.05, 0.2), (0.08, 0.26), (0.05, 0.32), (0.04, 0.5), (0.08, 0.56), (0.05, 0.62), (0.05, 0.74), (0.12, 0.78), (0.12, 0.81), (0.0, 0.81)], kit.pick(36, 40, 56), sharp=60), look, tint=0.55)
    for s in (-1, 1):
        put(kit, HERE, kit.tube([(0, 0, 0.44), (s * 0.13, 0, 0.35), (s * 0.27, 0, 0.42), (s * 0.31, 0, 0.6)], [0.032, 0.026], kit.pick(12, 12, 20), kit.pick(16, 16, 24)), look, tint=0.5)
        put(kit, spot((s * 0.31, 0, 0.6)), kit.lathe([(0.0, 0.0), (0.05, 0.0), (0.11, 0.05), (0.12, 0.08), (0.0, 0.08)], kit.pick(24, 28, 40), sharp=60), look, tint=0.6)
        put(kit, HERE, nub(kit, (0.08, 0.08, 0.08), 14), look, (s * 0.15, 0, 0.35), tint=0.7)
        candle(kit, spot((s * 0.31, 0, 0.67)), 0.26 if s < 0 else 0.32, 0.055)
    candle(kit, spot((0, 0, 0.8)), 0.36, 0.06)
