"""A garden gnome with a tall red hat, a round tummy and a long white beard."""

from mathutils import Matrix, Vector

from garden import brass, pebble, small_eyes
from kit import paint, plain, rubber


def build(kit):
    # The stone that it stands on.
    kit.add(kit.lathe([(0.0, 0.0), (0.36, 0.0), (0.385, 0.03), (0.37, 0.08), (0.33, 0.1), (0.0, 0.1)], 36, sharp=50), pebble(), tint=0.5)
    boots, breeches, coat, skin = rubber("#5b3a2a"), plain("#7a5a3c", 0.75), paint("#3f7fb5", 0.5, edges=0.3), paint("#f2b48f", 0.5, edges=0)
    for x in (-1, 1):
        kit.add(kit.blob([((x * 0.125, -0.1, 0.15), (0.17, 0.3, 0.13)), ((x * 0.125, -0.01, 0.2), (0.16, 0.17, 0.2))], 0.014, 5, kit.pick(600, 220, 24)), boots, tint=0.5)
        kit.add(kit.tube([(x * 0.12, 0.0, 0.22), (x * 0.115, 0.0, 0.31), (x * 0.09, 0.0, 0.4)], [0.095, 0.115, 0.13], 18, 5), breeches, tint=0.5)
    body = [(0.0, 0.3), (0.2, 0.31), (0.27, 0.36), (0.288, 0.44), (0.275, 0.53), (0.235, 0.62), (0.17, 0.69), (0.0, 0.71)]
    kit.add(kit.lathe(body if kit.detail != "low" else [body[k] for k in (1, 3, 5, 6)], 40, sharp=80), coat, tint=0.5)
    belt = [(0.262, 0.415), (0.3, 0.415), (0.303, 0.44), (0.3, 0.47), (0.262, 0.475)]
    kit.add(kit.lathe(belt if kit.detail != "low" else [belt[0], belt[2], belt[4]], 40, sharp=60), rubber("charcoal"), tint=0.5)
    if kit.detail != "low":
        kit.add(kit.box((0.12, 0.035, 0.09), 0.014, 1), brass(), at=(0, -0.3, 0.443), tint=0.6, density=1.4)
    for x in (-1, 1):
        kit.add(kit.tube([(x * 0.19, 0.0, 0.62), (x * 0.31, -0.03, 0.54), (x * 0.3, -0.16, 0.46), (x * 0.2, -0.27, 0.51)], [0.075, 0.08, 0.075, 0.07], 18, kit.pick(12, 10, 12)), coat, tint=0.62)
        if kit.detail != "low":
            # A rolled cuff that lies square across the end of the sleeve.
            way = Vector((x * -0.1, -0.11, 0.05)).to_track_quat("Z", "Y").to_matrix().to_4x4()
            kit.add(kit.ring(0.064, 0.02, 20, 8), paint("cream", 0.6), matrix=Matrix.Translation((x * 0.2, -0.27, 0.51)) @ way, tint=0.6)
        kit.add(kit.ball((0.13, 0.13, 0.12), 18), skin, at=(x * 0.165, -0.31, 0.53), tint=0.55)
    # The head sits deep in the beard.
    kit.add(kit.ball((0.4, 0.38, 0.36), 28), skin, at=(0, -0.01, 0.78), tint=0.6)
    locks = [((0, -0.17, 0.69), (0.36, 0.16, 0.2)), ((0, -0.24, 0.6), (0.27, 0.13, 0.2)), ((0, -0.29, 0.52), (0.14, 0.09, 0.16))]
    for x in (-1, 1):
        locks += [((x * 0.16, -0.09, 0.75), (0.13, 0.17, 0.24)), ((x * 0.1, -0.24, 0.6), (0.13, 0.12, 0.18)), ((x * 0.19, 0.02, 0.77), (0.09, 0.2, 0.2))]
    kit.add(kit.blob([*locks, ((0, 0.12, 0.76), (0.34, 0.22, 0.26))], 0.013, 4, kit.pick(2180, 760, 90)), plain("#fbf3e2", 0.8, 14.0, 0.006), tint=0.6)
    for x in (-1, 1):
        kit.add(kit.blob([((x * 0.05, -0.225, 0.725), (0.13, 0.09, 0.075)), ((x * 0.115, -0.205, 0.715), (0.1, 0.07, 0.055)), ((x * 0.16, -0.18, 0.73), (0.06, 0.05, 0.04))], 0.008, 3, kit.pick(400, 160, 24)), plain("#ffffff", 0.8), tint=0.9)
        if kit.detail != "low":
            kit.add(kit.ball((0.09, 0.05, 0.06), 14), paint("#ee8d78", 0.55, edges=0), at=(x * 0.125, -0.155, 0.775), tint=0.6)
    kit.add(kit.ball((0.105, 0.11, 0.1), 20), paint("#ee8f70", 0.45, edges=0), at=(0, -0.235, 0.775), tint=0.6)
    small_eyes(kit, [((x * 0.075, -0.175, 0.838), (x * 0.18, -1, 0)) for x in (-1, 1)], 0.68)
    # A felt hat with a rolled brim and a tip that flops to one side.
    red = plain("barn red", 0.72, 26.0, 0.0012)
    kit.add(kit.ring(0.205, 0.035, 36, kit.pick(10, 10, 12)), red, at=(0, 0.0, 0.888), turn=(-5, 0, 0), tint=0.7)
    kit.add(kit.tube([(0, 0.0, 0.88), (0, 0.01, 0.99), (0.015, 0.02, 1.1), (0.05, 0.02, 1.19), (0.1, 0.01, 1.235)], [0.212, 0.175, 0.112, 0.06, 0.03], 32, kit.pick(14, 14, 16)), red, tint=0.5, grain=0)
