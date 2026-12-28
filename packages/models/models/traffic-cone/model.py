"""A striped traffic cone on a square rubber foot."""

from kit import material, rubber


@material
def cone_skin(n):
    """Orange plastic with two pale reflective bands."""
    at = n.add("ShaderNodeNewGeometry", output="Position")
    split = n.tree.nodes.new("ShaderNodeSeparateXYZ")
    n.set(split.inputs[0], at)
    z = split.outputs[2]
    bands = n.math("ADD", n.math("MULTIPLY", n.smooth(z, 0.345, 0.35), n.smooth(z, 0.515, 0.51)), n.math("MULTIPLY", n.smooth(z, 0.645, 0.65), n.smooth(z, 0.775, 0.77)))
    scuffs = n.noise(n.attribute("local", vector=True), 5.0, 3.0)
    shade = n.mix(n.smooth(scuffs, 0.45, 0.75, 0.0, 0.3), "pumpkin", "#d85f12")
    shade = n.mix(bands, shade, "cream")
    return n.finish(shade, n.smooth(scuffs, 0.3, 0.7, 0.34, 0.5), height=n.noise(n.attribute("local", vector=True), 50.0, 2.0), bump=0.0006, edges=0.3)


def build(kit):
    foot = [(x * 0.39, y * 0.39) for x, y in ((1, 0.62), (0.62, 1), (-0.62, 1), (-1, 0.62), (-1, -0.62), (-0.62, -1), (0.62, -1), (1, -0.62))]
    kit.add(kit.plate(foot, 0.09, 0.025, 3), rubber(), at=(0, 0, 0.045), turn=(90, 0, 0), tint=0.4)
    # Bands are slightly raised, as if a sleeve had been pulled over the cone.
    profile = [(0.31, 0.085), (0.315, 0.12), (0.285, 0.15), (0.223, 0.345), (0.229, 0.35), (0.178, 0.512), (0.171, 0.517), (0.13, 0.645), (0.136, 0.65), (0.098, 0.772), (0.09, 0.777), (0.05, 0.94), (0.042, 0.985), (0.03, 1.0), (0.018, 0.985), (0.016, 0.9), (0.0, 0.9)]
    kit.add(kit.lathe(profile, 64, sharp=50), cone_skin(), tint=0.5, grain=2)
