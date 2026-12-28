"""A cut block of clear ice with snow on its top."""

from shop import HERE, put, spot
from snow import chunk, drift, ice


def build(kit):
    put(kit, HERE, kit.box((1.04, 1.04, 0.92), 0.07, 4), ice(), (0, 0, 0.46), tint=0.5)
    # Snow lies on the top and hangs over two edges.
    lumps = [((x * 0.26, y * 0.26, 0.93), (0.46, 0.46, 0.2)) for x in (-1, 0, 1) for y in (-1, 0, 1)]
    lumps += [((-0.5, -0.1, 0.84), (0.13, 0.5, 0.3)), ((0.14, -0.5, 0.86), (0.6, 0.13, 0.24)), ((0.44, 0.44, 0.88), (0.24, 0.24, 0.2))]
    drift(kit, HERE, lumps, (2600, 900, 160), 0.022)
    for x, y, size, seed in [(-0.44, -0.47, 0.17, 3), (0.42, -0.5, 0.13, 5)]:
        put(kit, spot((x, y, 0)), chunk(kit, (size, size, size * 0.8), seed, 14, 0.3, 0.012), ice(), tint=0.7)
