"""Two afro puffs, with the hair between them drawn smooth and parted down the middle."""

import math
import pathlib
import random
import runpy

from head import add_hair, close_cap, clump, hairline, lock, lock_sides, scalp, strands, way
from kit import plain
from mathutils import Vector

SETTINGS = {"fits": ["covered"]}
TEXTURES = {"high": 1024, "medium": 512, "low": 192}
coils = runpy.run_path(str(pathlib.Path(__file__).parents[1] / "hair-afro/part.py"))["coils"]


def build(kit):
    shuffle = random.Random(8)
    around = lock_sides(kit)
    close_cap(kit, 0.011, strands(80.0, 0.0024), segments=(60, 40, 20), rings=(12, 7, 4))
    for side in (-1, 1):
        middle = side * 112
        tie = way(middle, 40)
        # Smooth hair from this half of the hairline, and from the parting, up to the puff.
        count = kit.pick(20, 15, 8)
        for i in range(count):
            s = (i + 0.5) / count
            if s < 0.72:
                turn = side * (4 + 172 * s / 0.72)
                start = way(turn, hairline(turn) + 1)
            else:
                start = way(side * 5, 0).lerp(way(side * 175, 0), 0.5 - 0.5 * math.cos(math.pi * (s - 0.72) / 0.28))
                start = Vector((side * 0.045, start.y, math.sqrt(max(0.05, 1 - start.y**2)))).normalized()
            angle = start.angle(tie)
            path, out = [], []
            for k in range(6):
                t = 0.02 + 0.9 * k / 5
                aim = (start * math.sin((1 - t) * angle) + tie * math.sin(t * angle)) / math.sin(angle)
                path.append(scalp(kit, math.degrees(math.atan2(aim.x, -aim.y)), math.degrees(math.asin(aim.z)), 0.004 + 0.011 * min(1, k / 1.4) + 0.005 * t))
                out.append(aim)
            wide = kit.pick(0.022, 0.028, 0.046)
            add_hair(kit, lock(kit, path, [wide * 0.55, wide, wide * 0.95, wide * 0.6, wide * 0.4], 0.34, along=9, out=out), strands(80.0, 0.0024), around, tint=0.3 + 0.4 * shuffle.random(), density=0.9)
        root = scalp(kit, middle, 40, 0.02)
        band = kit.ring(0.034, 0.011, 24, 8)
        turned = tie.to_track_quat("Z", "Y").to_matrix().to_4x4()
        turned.translation = root
        band.transform(turned)
        add_hair(kit, band, plain("#6f6a6a", 0.6, 90.0, 0.001), tint=0.4, density=1.2)
        size, heart = 0.08, root + tie * 0.074
        ball = kit.ball((2, 2, 2), kit.pick(46, 60, 56))
        for vertex in ball.vertices:
            out = vertex.co.normalized()
            vertex.co = heart + out * (size - 0.006 + 0.016 * clump(out * size, 0.03, 3.0 * side))
        add_hair(kit, ball, coils(), tint=0.5, density=1.0)
