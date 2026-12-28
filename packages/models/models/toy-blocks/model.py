"""Three wooden letter blocks, one on top of the other two."""

from mathutils import Matrix

from bedroom import heart, star
from kit import paint, wood
from school import lettering
from shop import put, spot

SIZE = 0.46


def block(kit, base, letter, colour, side, top):
    """A block with a letter on its front and back, and pictures on its sides and top."""
    oak, look = wood("#e2b578", roughness=0.6), paint(colour, 0.42)
    middle = base @ Matrix.Translation((0, 0, SIZE / 2))
    put(kit, middle, kit.box((SIZE, SIZE, SIZE), 0.035, 4), oak, tint=0.55)
    if kit.detail == "low":
        side = top = None  # Too small to see from far away.
    faces = [(0, letter), (180, letter), (90, side), (270, side), (None, top)]
    for turn, picture in faces:
        face = middle @ (Matrix.Rotation(-1.5707963, 4, "X") if turn is None else spot((0, 0, 0), (0, 0, turn)))
        out = face @ Matrix.Translation((0, -SIZE / 2, 0))
        # A raised coloured square, with the picture on it.
        put(kit, out, kit.box((SIZE * 0.82, 0.018, SIZE * 0.82), 0.008, 2), look, tint=0.55)
        if picture is None:
            continue
        if picture == "star":
            put(kit, out, kit.plate(star(0.155), 0.02, 0.007, 2), paint("sunshine", 0.4), (0, -0.012, -0.008), tint=0.65)
        elif picture == "heart":
            put(kit, out, kit.plate(heart(0.25), 0.02, 0.007, 2), paint("cream", 0.4), (0, -0.012, 0.012), tint=0.65)
        else:
            lettering(kit, picture, out @ Matrix.Translation((0, -0.012, 0)), 0.27, paint("cream", 0.4), 0.22, 0.02, tint=0.7)


def build(kit):
    block(kit, spot((-0.262, 0.0, 0), (0, 0, 5)), "A", "barn red", "star", "heart")
    block(kit, spot((0.262, 0.01, 0), (0, 0, -7)), "B", "sky", "heart", "star")
    block(kit, spot((0.0, -0.005, SIZE + 0.009), (0, 0, 14)), "C", "leaf", "star", "star")
