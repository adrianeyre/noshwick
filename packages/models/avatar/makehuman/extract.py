"""Packs the parts of MakeHuman that the Avatar uses into makehuman.npz. All of them are CC0.

Run it again only to add a target:

    git clone https://github.com/makehumancommunity/makehuman.git
    git -C makehuman checkout a8bc2d54ff0ac92e78ff71431b1023eda42bf482
    blender --background --python packages/models/avatar/makehuman/extract.py -- makehuman
"""

import json
import pathlib
import sys

import numpy

RACES = ("african", "asian", "caucasian")
SEXES = ("female", "male")
MACROS = [f"macrodetails/{race}-{sex}-{age}" for race in RACES for sex in SEXES for age in ("young", "child", "baby")]
BUILDS = [
    f"macrodetails/universal-{sex}-young-{build}"
    for sex in SEXES
    for build in ("averagemuscle-averageweight", "minmuscle-minweight", "averagemuscle-maxweight", "maxmuscle-averageweight", "maxmuscle-maxweight")
]
BODY = ["hip/hip-scale-horiz-incr", "buttocks/buttocks-volume-incr", "stomach/stomach-tone-incr", "stomach/stomach-pregnant-incr"]
FACE = [
    *(f"head/head-{name}" for name in ("round", "oval", "square", "triangular", "invertedtriangular", "diamond", "fat-incr", "age-decr")),
    *(f"nose/nose-{name}" for name in ("scale-horiz-incr", "scale-horiz-decr", "scale-vert-decr", "point-up", "width2-incr", "width3-incr", "hump-incr", "volume-incr", "curve-concave")),
    *(f"mouth/mouth-{name}" for name in ("scale-horiz-incr", "scale-horiz-decr", "upperlip-volume-incr", "lowerlip-volume-incr", "angles-up")),
    *(f"chin/chin-{name}" for name in ("width-incr", "width-decr", "prominent-incr", "height-decr")),
    *(f"cheek/{side}-cheek-{name}" for side in "lr" for name in ("volume-incr", "bones-incr")),
    *(f"eyes/{side}-eye-{name}" for side in "lr" for name in ("corner2-up", "corner2-down", "height2-incr", "epicanthus-in")),
]


def read_target(path):
    rows = [line.split() for line in path.read_text().splitlines() if line.strip() and not line.startswith("#")]
    return numpy.array([int(row[0]) for row in rows], numpy.int32), numpy.array([[float(v) for v in row[1:4]] for row in rows], numpy.float32).reshape(-1, 3)


def main():
    source = pathlib.Path(sys.argv[sys.argv.index("--") + 1]) / "makehuman/data"
    packed, points, groups, group = {}, [], {}, None
    for line in (source / "3dobjs/base.obj").read_text().splitlines():
        words = line.split()
        if not words:
            continue
        if words[0] == "v":
            points.append([float(v) for v in words[1:4]])
        elif words[0] == "g":
            group = words[1]
        elif words[0] == "f" and not group.startswith("joint-"):
            corners = [int(word.split("/")[0]) - 1 for word in words[1:]]
            # Every face has four corners, and a triangle repeats its last one.
            groups.setdefault(group, []).append((corners + corners[-1:])[:4])
    packed["points"] = numpy.array(points, numpy.float32)
    for name, faces in groups.items():
        packed[f"faces/{name}"] = numpy.array(faces, numpy.int32)
    expressions = [f"expression/units/caucasian/{path.stem}" for path in sorted((source / "targets/expression/units/caucasian").glob("*.target"))]
    for name in [*MACROS, *BUILDS, *BODY, *FACE, *expressions]:
        places, moves = read_target(source / f"targets/{name}.target")
        packed[f"target/{name}/places"] = places
        packed[f"target/{name}/moves"] = moves
    rig = json.loads((source / "rigs/default.mhskel").read_text())
    weights = json.loads((source / "rigs/default_weights.mhw").read_text())["weights"]
    bones = {
        name: {"parent": bone["parent"], "head": rig["joints"][bone["head"]], "tail": rig["joints"][bone["tail"]]}
        for name, bone in rig["bones"].items()
    }
    packed["bones"] = numpy.array(json.dumps(bones))
    for name, pairs in weights.items():
        packed[f"weight/{name}/places"] = numpy.array([p[0] for p in pairs], numpy.int32)
        packed[f"weight/{name}/shares"] = numpy.array([p[1] for p in pairs], numpy.float32)
    numpy.savez_compressed(pathlib.Path(__file__).parent / "makehuman.npz", **packed)


main()
