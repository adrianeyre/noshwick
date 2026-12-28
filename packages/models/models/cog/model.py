"""Two brass and steel cogs, one lying on the other."""

from kit import metal
from robots import RED, cog, shell, steel
from shop import spot


def build(kit):
    cog(kit, spot((0, 0, 0)), 0.55, 0.2, metal("#e0a63e", 0.3, 0.75), 12)
    cog(kit, spot((0.1, 0.1, 0.25), (0, 7, 10)), 0.33, 0.16, shell(RED), 9)
