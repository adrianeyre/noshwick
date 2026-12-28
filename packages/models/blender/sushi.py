"""Parts that the Sushi bar's models share: rice, fish, seaweed, plates, bamboo, lacquer, paper and tiled roofs."""

import math

from bedroom import sheet
from kit import material, paint, plain, wood
from mathutils import Matrix
from shop import put, spot, stock


@material
def rice(n, colour="#fbf5e6"):
    """Cooked rice: plump grains that lie every way."""
    at = n.attribute("local", vector=True)
    swirl = n.add("ShaderNodeVectorMath", output="Vector", operation="SCALE", inputs={0: n.add("ShaderNodeTexNoise", output="Color", inputs={"Vector": at, "Scale": 9.0}), "Scale": 0.09})
    bent = n.add("ShaderNodeVectorMath", output="Vector", operation="ADD", inputs={0: n.stretch(at, (1.0, 1.9, 1.5)), 1: swirl})
    cells = n.add("ShaderNodeTexVoronoi", output="Distance", inputs={"Vector": bent, "Scale": 13.0})
    plump = n.smooth(cells, 0.68, 0.12)
    shade = n.mix(plump, n.darker(colour, 0.76), colour)
    return n.finish(shade, 0.42, height=plump, bump=0.014, creases=0.25)


@material
def flesh(n, colour="#f58a5e", line="#fbd3b4", apart=9.0, share=0.24):
    """Raw fish, with pale lines across it."""
    at = n.attribute("local", vector=True)
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], at)
    wave = n.math("MULTIPLY", n.noise(at, 2.2, 2.0), 0.35)
    along = n.math("ADD", n.math("ADD", split.outputs[0], n.math("MULTIPLY", split.outputs[1], 0.55)), wave)
    band = n.math("PINGPONG", n.math("ADD", n.math("MULTIPLY", along, apart), 200.0), 1.0)
    shade = n.mix(n.smooth(band, share + 0.12, share - 0.04), colour, line)
    return n.finish(shade, 0.24, height=n.smooth(band, share + 0.12, share - 0.04), bump=0.003, creases=0.3)


@material
def seaweed(n, colour="#24402f"):
    at = n.attribute("local", vector=True)
    rough = n.noise(at, 24.0, 3.0)
    shade = n.mix(n.smooth(rough, 0.4, 0.7, 0.0, 0.5), colour, "#3f6345")
    return n.finish(shade, 0.5, height=rough, bump=0.004, creases=0.3)


@material
def bamboo(n, colour="#d9b56a", dark="#b98a42"):
    """Split cane, with fine lines along it."""
    at = n.attribute("local", vector=True)
    lines = n.noise(n.stretch(at, (0.7, 22.0, 22.0)), 2.0, 2.0)
    shade = n.mix(n.smooth(lines, 0.3, 0.75, 0.0, 0.6), colour, dark)
    return n.finish(shade, 0.5, height=lines, bump=0.003, edges=0.4)


@material
def lit_paper(n, colour, glow="#ffd7a0", low=-1.0, high=1.0):
    """Paper that is paler in the middle of its height, as a lantern's is."""
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], n.add("ShaderNodeNewGeometry", output="Position"))
    share = n.smooth(n.math("ABSOLUTE", n.math("SUBTRACT", n.math("DIVIDE", n.math("SUBTRACT", split.outputs[2], low), high - low), 0.5)), 0.42, 0.0, 0.0, 0.42)
    return n.finish(n.mix(share, colour, glow), 0.7, height=n.noise(n.attribute("local", vector=True), 40.0, 2.0), bump=0.0008, creases=0.4)


def lacquer(colour="#b8342b"):
    return paint(colour, 0.14, edges=0.25)


def glaze(colour="cream"):
    return paint(colour, 0.13, edges=0.2)


def dish(kit, base, radius, colour, rim="cream", high=0.11, segments=52):
    """A plate for one portion. Its colour gives its price."""
    r = radius
    put(kit, base, kit.lathe([(0.0, 0.0), (r * 0.56, 0.0), (r * 0.6, high * 0.2), (r * 0.9, high * 0.66), (r * 0.975, high * 0.9), (r * 0.955, high), (r * 0.72, high * 0.62), (r * 0.6, high * 0.5), (0.0, high * 0.5)], segments, sharp=50), glaze(colour), tint=0.55)
    put(kit, base, kit.lathe([(r * 0.93, high * 0.82), (r * 0.985, high * 0.88), (r, high * 0.97), (r * 0.985, high * 1.05), (r * 0.94, high * 1.03)], segments, sharp=70), glaze(rim), tint=0.6, density=0.7)


def mound(kit, base, size, tint=0.5):
    """A pressed pad of rice, on z = 0."""
    w, d, h = size
    if kit.detail == "low":
        # Smaller, because its corners aren't round enough to stay under the slice and inside the plate.
        put(kit, base, kit.box((w * 0.87, d * 0.84, h * 0.73), 0.05, 1), rice(), (0, 0, h * 0.515), tint=tint)
        return
    put(kit, base, kit.box((w, d, h), min(w, d, h) * 0.42, 5), rice(), (0, 0, h / 2), tint=tint)


def slice_(kit, base, size, thick, look, droop=0.1, wave=0.0, tint=0.5, density=1.1, fine=1.0):
    """A slice that lies over a pad of rice. The top of its middle is at the origin of `base`."""
    w, d = size

    def shape(u, v):
        s, t = u * 2 - 1, v * 2 - 1
        pinch = 1 - 0.1 * abs(s) ** 6
        return (s * w / 2, t * d / 2 * pinch + 0.02 * math.sin(s * 2.6) * w, -droop * (abs(t) ** 3 * 0.75 + abs(s) ** 4) + wave * math.sin(s * 7))

    data = sheet(kit, shape, thick, round(20 * fine), round(11 * fine), 4)
    if kit.detail == "high":
        data = kit.soften(data, thick * 0.3, 2, 50)
    put(kit, base, data, look, tint=tint, density=density, grain=0)


TOPPINGS = {
    "salmon": lambda: flesh(),
    "tuna": lambda: flesh("#c93a45", "#e27a78", 6.0, 0.12),
    "bream": lambda: flesh("#f8dcd0", "#ee9f96", 5.0, 0.2),
    "egg": lambda: plain("#f7c545", 0.5, 26.0, 0.002),
}


def nigiri(kit, base, topping="salmon", size=1.0, fine=1.0):
    """A slice of fish, or an omelette, on a pad of rice. It is 0.8 m long at size 1, along x."""
    base = base @ Matrix.Scale(size, 4)
    mound(kit, base, (0.7, 0.32, 0.23))
    if topping == "egg":
        put(kit, base, kit.box((0.76, 0.35, 0.12), 0.035, 3), TOPPINGS["egg"](), (0, 0, 0.28), tint=0.6)
        put(kit, base, kit.box((0.12, 0.375, 0.37), 0.02, 2), seaweed(), (0, 0, 0.182), tint=0.5)
    elif topping == "prawn":
        prawn(kit, base @ spot((0, 0, 0.225)), fine)
    else:
        slice_(kit, base @ spot((0, 0, 0.325)), (0.84, 0.4), 0.075, TOPPINGS[topping](), fine=fine)


def prawn(kit, base, fine=1.0):
    """A cooked prawn, opened out, with stripes and a tail."""
    bands = kit.pick(7, 5, 3)
    for i in range(bands):
        t = (i + 0.5) / bands
        wide = 0.36 * (1 - 0.45 * t**2)
        look = plain("#f58d5f" if i % 2 == 0 else "#fdeadb", 0.32, 18.0, 0.0015)
        put(kit, base, kit.ball((0.72 / bands * 1.5, wide, 0.13), round(18 * fine)), look, (-0.34 + 0.62 * t, 0, 0.045 - 0.05 * abs(2 * t - 1) ** 3), tint=0.5)
    for way in (-1, 1):
        put(kit, base, kit.ball((0.24, 0.11, 0.035), round(16 * fine)), plain("#e4572e", 0.3), (0.38, way * 0.055, 0.03), (0, -14, way * 24), tint=0.55)


def roll(kit, base, radius=0.17, high=0.26, filling="salmon", segments=36):
    """A piece of rolled sushi that stands on its end."""
    r, h = radius, high
    put(kit, base, kit.lathe([(0.0, 0.0), (r * 0.94, 0.0), (r, h * 0.05), (r, h * 0.93), (r * 0.96, h * 0.97), (r * 0.9, h * 0.97), (r * 0.9, h * 0.8)], segments, sharp=50), seaweed(), tint=0.5)
    put(kit, base, kit.lathe([(r * 0.91, h * 0.92), (r * 0.82, h), (r * 0.36, h * 1.01), (r * 0.34, h * 0.9)] if kit.detail != "low" else [(r * 0.91, h * 0.95), (0.0, h)], segments, sharp=70), rice(), tint=0.6)
    look = {"salmon": plain("#f58a5e", 0.3), "tuna": plain("#c93a45", 0.3), "cucumber": plain("#8cc152", 0.35), "egg": plain("#f7c545", 0.5)}[filling]
    put(kit, base, kit.lathe([(0.0, h * 1.03), (r * 0.3, h * 1.03), (r * 0.37, h * 0.98), (r * 0.37, h * 0.88)], kit.pick(20, 20, 24), sharp=60), look, tint=0.6)


def noren(kit, base, wide, drop, colour="#2f5f93", mark="cream", flaps=3, sign="wave"):
    """A split curtain on a bamboo pole. The pole is at the origin of `base`, and the curtain faces -y."""
    put(kit, base, kit.rod(0.032, wide + 0.22, 14, 0.01), bamboo(), (0, 0, 0), (0, 90, 0), tint=0.5)
    each = wide / flaps
    cloth = plain(colour, 0.82, 55.0, 0.001)
    for i in range(flaps):
        x = -wide / 2 + (i + 0.5) * each

        def shape(u, v, x=x, i=i):
            return (x + (u - 0.5) * (each - 0.025), -0.035 - 0.03 * v * math.sin(u * 6 + i * 2.1) - 0.02 * v, 0.035 - v * drop)

        put(kit, base, sheet(kit, shape, 0.018, 12, 8, 3), cloth, tint=0.45 + 0.08 * (i % 2), density=1.0)
        if kit.detail != "low" and sign == "wave":
            for ring in (0.3, 0.19, 0.08):
                r = each * ring
                points = [(x + r * math.cos(a), -0.066 - 0.012, -drop * 0.62 + r * math.sin(a)) for a in [math.pi * k / 8 for k in range(9)]]
                put(kit, base, kit.tube(points, [0.013, 0.013], 6, 10), plain(mark, 0.8), tint=0.6, density=0.8)
    if kit.detail != "low":
        for i in range(flaps * 2):
            x = -wide / 2 + (i + 0.5) * each / 2
            put(kit, base, kit.box((0.05, 0.085, 0.1), 0.012, 1), cloth, (x, 0, 0.0), tint=0.5, density=0.6)


def lantern(kit, base, radius=0.36, high=0.8, colour="#d8402f", ribs=9, segments=40, band="charcoal"):
    """A round paper lantern. The middle of its foot is at the origin of `base`."""
    r, h = radius, high
    rows = kit.pick(ribs * 4, ribs * 2, 6)
    outline = []
    for i in range(rows + 1):
        t = i / rows
        swell = math.sin(math.pi * (0.13 + 0.74 * t)) ** 0.55
        rib = 0.022 * r * math.cos(2 * math.pi * ribs * t) if kit.detail != "low" else 0
        outline.append((r * swell * 0.98 + rib, h * (0.07 + 0.86 * t)))
    middle = base @ spot((0, 0, h / 2))
    low, top = (base @ spot((0, 0, 0))).translation.z, (base @ spot((0, 0, h))).translation.z
    put(kit, base, kit.lathe(outline, segments, sharp=180), lit_paper(colour, low=low, high=top), tint=0.5)
    for z in (0.045, 0.955):
        put(kit, base, kit.lathe([(0.0, h * (z - 0.045)), (r * 0.6, h * (z - 0.045)), (r * 0.64, h * (z - 0.03)), (r * 0.64, h * (z + 0.03)), (r * 0.6, h * (z + 0.045)), (0.0, h * (z + 0.045))], 32, sharp=50), paint(band, 0.4), tint=0.5, density=0.7)
    return middle


def tiled_roof(kit, base, wide, long, rows, look, ridge=None, seed=0):
    """Rows of round grey tiles on a slope: x runs along the eaves, y up the slope and z out of it. The eaves are at y = 0."""
    count = max(3, round(wide / 0.34))
    each = wide / count
    put(kit, base, kit.box((wide, long, 0.09), 0.02, 1), look, (0, long / 2, 0), tint=0.35, density=0.6)
    if kit.detail == "low":
        for i in range(count):
            put(kit, base, kit.box((each * 0.5, long + 0.04, 0.12), 0.02, 1), look, (-wide / 2 + (i + 0.5) * each, long / 2, 0.05), tint=0.4 + 0.2 * (i % 2), density=0.6)
        return
    def ridge_tile(b):
        put(kit, b, kit.tube([(0, 0, 0), (0, long / rows * 1.06, 0.028)], [each * 0.33, each * 0.27], 12, 1), look, tint=0.55, density=0.8)

    places = [base @ spot((-wide / 2 + (i + 0.5) * each, j * long / rows - 0.03, 0.06)) for i in range(count) for j in range(rows)]
    stock(kit, ridge_tile, places)

    def end(b):
        put(kit, b, kit.rod(each * 0.36, 0.05, 16, 0.012), look, turn=(90, 0, 0), tint=0.75, density=0.8)

    stock(kit, end, [base @ spot((-wide / 2 + (i + 0.5) * each, -0.045, 0.062)) for i in range(count)])


def shoji(kit, base, wide, high, columns=3, rows=4, frame="dark oak", thick=0.07):
    """A sliding screen of paper on a lattice. Its middle is at the origin of `base`, and it faces -y."""
    look = wood(frame)
    put(kit, base, kit.box((wide - 0.06, thick * 0.35, high - 0.06), 0.006, 1), plain("#fff3da", 0.75, 40.0, 0.0008), tint=0.6)
    edge = 0.075
    for side in (-1, 1):
        put(kit, base, kit.box((edge, thick, high), 0.014, 2), look, (side * (wide - edge) / 2, 0, 0), tint=0.5)
        put(kit, base, kit.box((wide - edge, thick * 0.96, edge), 0.014, 2), look, (0, 0, side * (high - edge) / 2), tint=0.55)
    if kit.detail == "low":
        rows, columns = min(rows, 2), min(columns, 2)
    for i in range(1, columns):
        put(kit, base, kit.box((0.03, thick * 0.7, high - edge), 0.007, 1), look, (-wide / 2 + wide * i / columns, 0, 0), tint=0.55, density=0.8)
    for j in range(1, rows):
        put(kit, base, kit.box((wide - edge, thick * 0.66, 0.03), 0.007, 1), look, (0, 0, -high / 2 + high * j / rows), tint=0.6, density=0.8)


def dumpling(kit, base, size=0.3):
    """A steamed bun with a twist of pleats on top."""
    r = size / 2
    turns = kit.pick(12, 8, 0)
    data = kit.lathe([(0.0, 0.0), (r * 0.8, 0.0), (r, r * 0.35), (r * 0.92, r * 0.85), (r * 0.5, r * 1.25), (r * 0.16, r * 1.42), (0.0, r * 1.36)], 48 if turns else 32, sharp=180)
    for v in data.vertices if turns else []:
        reach = math.hypot(v.co.x, v.co.y)
        if v.co.z > r * 0.5 and reach > 1e-5:
            a = math.atan2(v.co.y, v.co.x) + v.co.z / r * 1.1
            share = 1 + 0.07 * math.cos(a * turns) * min(1, (v.co.z / r - 0.5) * 2)
            v.co.x, v.co.y = v.co.x * share, v.co.y * share
    put(kit, base, data, plain("#fdf3e0", 0.5, 14.0, 0.0015), tint=0.6)


def chopsticks(kit, base, long=0.8, colour="#a8322b", apart=0.07):
    for side in (-1, 1):
        put(kit, base, kit.tube([(-long / 2, side * apart * 0.35, 0), (long / 2, side * apart, 0)], [0.013, 0.023], 10, 1), wood(colour, painted=True), tint=0.5 + 0.1 * side, density=1.1)


