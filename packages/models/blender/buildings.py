"""Parts that farm buildings share."""

import math

from mathutils import Matrix

from kit import material, plain, wood


@material
def fieldstone(n, light="#c9bdab", dark="#a0968a"):
    """Rounded stones set in pale mortar."""
    at = n.attribute("local", vector=True)
    cells = n.stretch(at, (2.3, 2.3, 3.3))
    edge = n.add("ShaderNodeTexVoronoi", output="Distance", feature="DISTANCE_TO_EDGE", inputs={"Vector": cells, "Scale": 1.35, "Randomness": 0.8})
    tone = n.add("ShaderNodeTexVoronoi", output="Color", inputs={"Vector": cells, "Scale": 1.35, "Randomness": 0.8})
    stone = n.mix(n.add("ShaderNodeSeparateColor", output=0, inputs={"Color": tone}), dark, light)
    stone = n.mix(n.smooth(n.noise(at, 5.0, 3.0), 0.4, 0.7, 0.0, 0.3), stone, "#8d8276")
    shade = n.mix(n.smooth(edge, 0.03, 0.08), "#ddd3c2", stone)
    height = n.math("ADD", n.math("MULTIPLY", n.smooth(edge, 0.0, 0.2), 0.8), n.math("MULTIPLY", n.noise(at, 6.0, 1.0), 0.2))
    return n.finish(shade, 0.9, height=height, bump=0.05, edges=0.3, creases=0.5, edge_width=0.03)


def shingles(kit, shuffle, slope, wide, long, rows, columns, material, offset, kinds=6, thick=0.05):
    """Rows of overlapping shingles on a slope: `slope` puts x down the roof, y along it and z out of it.
    Every other row is moved by half a shingle. offset keeps the hidden templates of each roof apart."""
    size = (wide / columns, long / rows * 1.42, thick)
    masters = []
    for i in range(kinds):
        away = Matrix.Translation((offset + 5 * i, 0, -60))
        masters.append((kit.add(kit.box((size[0] - 0.02, size[1], size[2]), thick * 0.3, 1, bend=0.006), material, matrix=away, tint=i / (kinds - 1), grain=1, template=True), away.inverted()))
    for row in range(rows):
        for column in range(columns + row % 2):
            y = -wide / 2 + (column + (0.5 if row % 2 == 0 else 0.0)) * size[0]
            half = row % 2 == 1 and column in (0, columns)
            if half:
                y += size[0] / 4 * (1 if column == 0 else -1)
            x = (row + 0.6) * long / rows
            lift = thick * 0.75 + shuffle.uniform(0, 0.006) + (0.005 if column % 2 else 0)
            lean = Matrix.Rotation(math.radians(4.2 + shuffle.uniform(-0.5, 0.5)), 4, "Y") @ Matrix.Rotation(math.radians(90 + shuffle.uniform(-1.2, 1.2)), 4, "Z")
            master, back = shuffle.choice(masters)
            kit.repeat(master, [slope @ Matrix.Translation((x, y, lift)) @ lean @ Matrix.Diagonal((0.5 if half else 1, 1, 1, 1)) @ back])


def window(kit, matrix, wide, tall, frame=0.09, bars=True):
    """A window that faces -y: a cream frame around dark glass."""
    cream = wood("cream", painted=True)
    kit.add(kit.box((wide, 0.05, tall), 0.006, 1), plain("#33404d", 0.18, creases=0.2), matrix=matrix, density=0.5)
    for side in (-1, 1):
        kit.add(kit.box((frame, 0.11, tall + 2 * frame), 0.02), cream, matrix=matrix @ Matrix.Translation((side * (wide + frame) / 2, -0.02, 0)))
        kit.add(kit.box((wide + 0.02, 0.1, frame), 0.02), cream, matrix=matrix @ Matrix.Translation((0, -0.02, side * (tall + frame) / 2)))
    kit.add(kit.box((wide + 3.2 * frame, 0.17, frame * 0.7), 0.02), cream, matrix=matrix @ Matrix.Translation((0, -0.05, -tall / 2 - frame * 1.2)))
    if bars:
        kit.add(kit.box((frame * 0.5, 0.075, tall), 0.012, 1), cream, matrix=matrix @ Matrix.Translation((0, -0.01, 0)))
        kit.add(kit.box((wide, 0.07, frame * 0.5), 0.012, 1), cream, matrix=matrix @ Matrix.Translation((0, -0.01, 0)))
