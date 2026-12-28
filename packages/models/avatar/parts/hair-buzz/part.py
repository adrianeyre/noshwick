"""Hair cut very short all over."""

from head import close_cap
from kit import material

SETTINGS = {"fits": ["covered"]}
TEXTURES = {"high": 1024, "medium": 512, "low": 192}


@material
def stubble(n):
    """Hairs too short to lie down, which show as a fine, soft grain."""
    at = n.attribute("local", vector=True)
    grain = n.noise(at, 210.0, 2.0)
    broad = n.noise(at, 9.0, 3.0)
    shade = n.mix(n.smooth(grain, 0.32, 0.68), "#a9a3a2", "#f0edeb")
    shade = n.mix(n.smooth(broad, 0.35, 0.7, 0.0, 0.25), shade, "#b5afad")
    return n.finish(shade, 0.78, height=grain, bump=0.0022, creases=0.2)


def build(kit):
    close_cap(kit, 0.009, stubble(), shelter=0.3)
