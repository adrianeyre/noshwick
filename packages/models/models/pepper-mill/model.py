"""A turned wooden pepper mill with steel bands and a round top."""

from kit import wood
from kitchen import chrome


def build(kit):
    dark, pale, steel = wood("dark oak", roughness=0.42), wood("oak", roughness=0.45), chrome()
    lower = [(0.0, 0.0), (0.24, 0.0), (0.262, 0.03), (0.265, 0.1), (0.235, 0.15), (0.2, 0.19), (0.235, 0.24), (0.245, 0.3), (0.2, 0.42), (0.155, 0.56), (0.15, 0.66), (0.18, 0.76), (0.205, 0.8), (0.0, 0.8)]
    upper = [(0.0, 0.83), (0.2, 0.83), (0.19, 0.87), (0.155, 0.91), (0.18, 0.95), (0.235, 1.01), (0.255, 1.08), (0.235, 1.15), (0.165, 1.21), (0.08, 1.23), (0.0, 1.235)]
    if kit.detail == "low":
        lower, upper = [lower[0], lower[1], lower[3], lower[5], lower[7], lower[10], lower[12], lower[13]], [upper[0], upper[1], upper[3], upper[5], upper[7], upper[9], upper[10]]
    kit.add(kit.lathe(lower, 48, sharp=55), dark, tint=0.5, grain=2)
    kit.add(kit.lathe(upper, 48, sharp=55), dark, tint=0.65, grain=2)
    kit.add(kit.rod(0.212, 0.045, 44, 0.012), steel, at=(0, 0, 0.815), tint=0.6)
    kit.add(kit.lathe([(0.255, 0.05), (0.272, 0.056), (0.272, 0.086), (0.255, 0.092)], 44, sharp=60), steel, tint=0.6, density=0.8)
    kit.add(kit.lathe([(0.22, 0.24), (0.249, 0.262), (0.251, 0.29), (0.22, 0.31)], 44, sharp=60), pale, tint=0.6, density=0.8)
    kit.add(kit.lathe([(0.05, 1.225), (0.052, 1.25), (0.03, 1.27), (0.052, 1.295), (0.045, 1.325), (0.0, 1.335)], 24, sharp=60), steel, tint=0.7)
