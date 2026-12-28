"""The Avatar's body: MakeHuman's CC0 body, reshaped to match the model style guide.

MakeHuman describes every body, face and expression as the same points in different places. reshape() turns
any such set of points into the stylised body, so everything that MakeHuman can do still works afterwards.
Lengths are in metres with z up, the ground at z = 0 and the front facing -y. "l" is the Avatar's own left, at +x.
"""

import functools
import json
import pathlib

import numpy as np

DATA = dict(np.load(pathlib.Path(__file__).parent.parent / "makehuman/makehuman.npz"))
BONES = json.loads(str(DATA["bones"]))
BODY = slice(0, 13380)
# The points that are smoothed: the body, the helpers between them, and the loose suit over the body.
SKIN = slice(0, 18002)
EXPRESSION = "expression/units/caucasian/"

# How the finished body differs from life: (along the bone, across it).
PROPORTIONS = {
    "root": (1.0, 1.0),
    "pelvis": (1.0, 1.0),
    "spine": (0.86, 1.0),
    "breast": (0.86, 0.9),
    "clavicle": (0.9, 1.0),
    "shoulder": (0.9, 1.0),
    "upperarm": (0.86, 1.3),
    "lowerarm": (0.84, 1.3),
    "wrist": (1.28, 1.34),
    "metacarpal": (1.28, 1.34),
    "finger": (1.16, 1.5),
    "neck": (0.62, 0.92),
    "upperleg": (0.72, 1.08),
    "lowerleg": (0.7, 1.2),
    "foot": (1.3, 1.36),
    "toe": (1.3, 1.36),
}
# Along x, y and z.
HEAD = (2.0, 1.66, 1.74)
EYES = 1.42
# Height of the face below the eyes.
JAW = 0.88
METRES = 0.124

AGES = {"young": 0.35, "child": 0.5, "baby": 0.15}
# Applied to every face, before its own.
BASE_FACE = {"nose/nose-scale-vert-decr": 0.5, "nose/nose-point-up": 0.3, "mouth/mouth-angles-up": 0.45, "mouth/mouth-scale-horiz-incr": 0.2, "eyes/corner2-up": 0.8, "cheek/volume-incr": 0.2}
# Opens the eyes wider than life.
BASE_EXPRESSION = {"eye-left-opened-up": 0.95, "eye-right-opened-up": 0.95, "eye-left-closure": -0.4, "eye-right-closure": -0.4, "mouth-corner-puller": 0.25}

# MakeHuman's targets for each body shape, and how much thicker it makes the body and limbs.
SHAPES = {
    "slight": ({"minmuscle-minweight": 0.42}, 0.95),
    "strong": ({"maxmuscle-averageweight": 0.7, "maxmuscle-maxweight": 0.3}, 1.07),
    "curvy": ({"averagemuscle-maxweight": 0.6, "hip/hip-scale-horiz-incr": 0.7, "buttocks/buttocks-volume-incr": 0.4}, 1.06),
    "round": ({"averagemuscle-maxweight": 0.9, "maxmuscle-maxweight": 0.3, "stomach/stomach-pregnant-incr": 0.35}, 1.2),
}
FACES = {
    "soft": {"head/head-round": 0.7, "cheek/volume-incr": 0.8, "nose/nose-scale-horiz-incr": 0.5, "nose/nose-width3-incr": 0.6, "mouth/mouth-upperlip-volume-incr": 0.7, "mouth/mouth-lowerlip-volume-incr": 0.7, "chin/chin-width-incr": 0.3},
    "angular": {"head/head-invertedtriangular": 0.6, "cheek/bones-incr": 0.9, "chin/chin-prominent-incr": 0.6, "chin/chin-width-decr": 0.4, "nose/nose-hump-incr": 0.5, "nose/nose-scale-horiz-decr": 0.4, "eyes/corner2-up": 0.7},
    "broad": {"head/head-square": 0.8, "chin/chin-width-incr": 0.9, "nose/nose-volume-incr": 0.6, "mouth/mouth-scale-horiz-incr": 0.6, "eyes/corner2-down": 0.4},
}

both = lambda name, amount: {f"eye{kind}": amount for kind in (f"-left-{name}", f"-right-{name}")}
brows = lambda name, amount: {f"eyebrows-{side}-{name}": amount for side in ("left", "right")}
# Each is a shape key that the web app mixes.
EXPRESSIONS = {
    "blink": both("closure", 1.5) | both("opened-up", -0.95),
    "smile": {"mouth-corner-puller": 0.7, "mouth-parling": 0.15} | both("slit", 0.18),
    "open": {"mouth-open": 0.62},
    "frown": {"mouth-depression": 0.75, "mouth-corner-puller": -0.45},
    "raise": brows("up", 1.0) | brows("inner-up", 0.7),
    "worry": brows("inner-up", 1.35),
    "wide": both("closure", -0.45),
}


def target(name, amount, points):
    """Moves points by one of MakeHuman's targets. Names without a side move both."""
    folder, _, rest = name.partition("/")
    names = [name] if f"target/{name}/places" in DATA else [f"{folder}/{side}-{folder.rstrip('s')}-{rest}" for side in "lr"]
    for each in names:
        points[DATA[f"target/{each}/places"]] += amount * DATA[f"target/{each}/moves"]


def raw(shape=None, face=None, expression=None):
    """MakeHuman's own points, for a mixture of every sex and race it knows and slightly younger than adult."""
    points = DATA["points"].astype(np.float64).copy()
    for sex in ("female", "male"):
        for race in ("african", "asian", "caucasian"):
            for age, share in AGES.items():
                target(f"macrodetails/{race}-{sex}-{age}", share / 6, points)
        builds = SHAPES[shape][0] if shape else {}
        fat = [(name, amount) for name, amount in builds.items() if "/" not in name]
        target(f"macrodetails/universal-{sex}-young-averagemuscle-averageweight", 0.5 * (1 - sum(amount for _, amount in fat)), points)
        for name, amount in fat:
            target(f"macrodetails/universal-{sex}-young-{name}", 0.5 * amount, points)
    for name, amount in (SHAPES[shape][0] if shape else {}).items():
        if "/" in name:
            target(name, amount, points)
    for name, amount in [*BASE_FACE.items(), *(FACES[face] if face else {}).items()]:
        target(name, amount, points)
    for name, amount in [*BASE_EXPRESSION.items(), *(expression or {}).items()]:
        target(EXPRESSION + name, amount, points)
    return np.stack((points[:, 0], -points[:, 2], points[:, 1]), 1)


def group(bone):
    """The row of PROPORTIONS for a bone, or "head" for the many small ones in the face."""
    return next((name for name in PROPORTIONS if bone.startswith(name)), "head")


@functools.cache
def weights():
    """Bone names, and how much each bone moves each point. Helpers follow the nearest part of the body."""
    names = [name for name in BONES if f"weight/{name}/places" in DATA or name == "root"]
    table = np.zeros((len(DATA["points"]), len(names)))
    for column, name in enumerate(names):
        if f"weight/{name}/places" in DATA:
            table[DATA[f"weight/{name}/places"], column] = DATA[f"weight/{name}/shares"]
    bare = np.flatnonzero(table.sum(1) < 1e-6)
    known = np.flatnonzero(table[BODY].sum(1) >= 1e-6)
    points = DATA["points"]
    for start in range(0, len(bare), 500):
        some = bare[start : start + 500]
        away = ((points[some, None] - points[None, known]) ** 2).sum(2)
        table[some] = table[known[away.argmin(1)]]
    return names, table / table.sum(1, keepdims=True)


def place(points, corners):
    return points[corners].mean(0)


def ordered():
    done = []
    while len(done) < len(BONES):
        done += [name for name, bone in BONES.items() if name not in done and (bone["parent"] is None or bone["parent"] in done)]
    return done


ORDER = ordered()


def proportioned(points, girth=1.0):
    """Changes the length and thickness of each part of the body, working outwards from the hips."""
    moves = {}
    for name in ORDER:
        bone = BONES[name]
        start, end = place(points, bone["head"]), place(points, bone["tail"])
        kind = group(name)
        if bone["parent"] is None:
            origin = start
        else:
            matrix, shift = moves[bone["parent"]]
            origin = matrix @ start + shift
        if kind == "head":
            matrix = np.diag(HEAD)
            if name != "head":
                moves[name] = moves["head"] if "head" in moves else (matrix, origin - matrix @ start)
                continue
        else:
            along = (end - start) / max(np.linalg.norm(end - start), 1e-9)
            length, across = PROPORTIONS[kind]
            if kind not in ("wrist", "metacarpal", "finger", "foot", "toe"):
                across *= girth
            matrix = np.eye(3) * across + np.outer(along, along) * (length - across)
        moves[name] = (matrix, origin - matrix @ start)
    names, table = weights()
    result = np.zeros_like(points)
    for column, name in enumerate(names):
        share = table[:, column]
        if share.any():
            matrix, shift = moves[name]
            result += share[:, None] * (points @ matrix.T + shift)
    return result


@functools.cache
def neighbours():
    """For smoothing: every edge of the body and the suit, in both directions."""
    faces = np.concatenate([DATA["faces/body"], DATA["faces/helper-tights"]])
    edges = np.concatenate([faces[:, [i, (i + 1) % 4]] for i in range(4)])
    edges = np.unique(np.concatenate([edges, edges[:, ::-1]]), axis=0)
    edges = edges[edges[:, 0] != edges[:, 1]]
    return edges, np.maximum(np.bincount(edges[:, 0], minlength=SKIN.stop), 1)


def smoothed(points, amount, times, back=1.02):
    """Rounds off the muscles, bones and folds that the style guide has no use for. amount is a share for each point.

    Each step inwards is followed by one back outwards, so that nothing shrinks. Without it, the skin is pulled tight."""
    edges, count = neighbours()
    result = points.copy()
    amount = np.where(np.bincount(edges[:, 0], minlength=SKIN.stop) > 0, amount, 0)
    for step in range(times * 2):
        mean = np.zeros((SKIN.stop, 3))
        np.add.at(mean, edges[:, 0], result[edges[:, 1]])
        way = 1.0 if step % 2 == 0 else -back
        result[SKIN] += way * (mean / count[:, None] - result[SKIN]) * amount[:, None]
    return result


def fade(distance, inner, outer):
    share = np.clip((distance - inner) / (outer - inner), 0, 1)
    return 1 - share * share * (3 - 2 * share)


@functools.cache
def landmarks():
    """Where the parts of the average face are, before it is restyled. Every face is warped around the same spots."""
    points = proportioned(raw())
    eye = {side: points[DATA[f"faces/helper-{side}-eye"].ravel()].mean(0) for side in "lr"}
    return {
        "eye": eye,
        "eye radius": np.ptp(points[DATA["faces/helper-l-eye"].ravel()][:, 0]) / 2,
        "nose": points[DATA["target/nose/nose-point-up/places"]].mean(0),
        "mouth": points[DATA["target/mouth/mouth-upperlip-volume-incr/places"]].mean(0),
        "top": points[BODY][:, 2].max(),
        "chin": points[DATA["target/chin/chin-prominent-incr/places"]][:, 2].min(),
    }


def bulge(points, centre, scale, inner, outer, stretch=(1, 1, 1)):
    """How far each point moves to scale everything around a spot, less and less towards the outer distance."""
    away = np.linalg.norm((points - centre) / np.array(stretch), axis=1)
    return (points - centre) * ((np.array(scale) - 1) * fade(away, inner, outer)[:, None])


def restyled(points):
    """Larger eyes and a smaller nose. Eyes keep the same scale each way, so that lids still fit the eyeballs."""
    marks = landmarks()
    radius = marks["eye radius"]
    warped = points + sum([
        bulge(points, marks["eye"]["l"], [EYES] * 3, radius * 1.25, radius * 2.95),
        bulge(points, marks["eye"]["r"], [EYES] * 3, radius * 1.25, radius * 2.95),
        bulge(points, marks["nose"] + [0, radius * 0.9, 0], (0.82, 0.72, 0.8), radius * 0.6, radius * 1.9),
    ])
    level, chin = marks["eye"]["l"][2], marks["chin"]
    # Only the face gets shorter. Below the chin everything moves up with it.
    below = np.clip(level - warped[:, 2], 0, level - chin)
    warped[:, 2] += below * (1 - JAW) * headness()
    return warped


@functools.cache
def headness():
    """How much each point belongs to the head, and not to the neck."""
    names, table = weights()
    return table[:, [group(name) == "head" for name in names]].sum(1)


@functools.cache
def softness():
    """How much each point is smoothed: the body and forehead a lot, and hands and features barely."""
    names, table = weights()
    kinds = [group(name) for name in names]
    share = np.array([{"head": 0.6, "neck": 0.6, "wrist": 0.25, "metacarpal": 0.3, "finger": 0.1}.get(kind, 0.6) for kind in kinds])
    amount = (table[SKIN] * share).sum(1)
    marks = landmarks()
    points = proportioned(raw())[SKIN]
    radius = marks["eye radius"]
    features = [(marks["eye"]["l"], 1.3, 2.3, (1.25, 1, 0.8)), (marks["eye"]["r"], 1.3, 2.3, (1.25, 1, 0.8)), (marks["nose"], 0.2, 1.5, (1, 1, 1)), (marks["mouth"], 1.5, 2.8, (1.5, 1, 0.8))]
    for centre, inner, outer, stretch in features:
        amount = amount * (1 - fade(np.linalg.norm((points - centre) / np.array(stretch), axis=1), radius * inner, radius * outer))
    return amount


@functools.cache
def tightness():
    """How much the skin is pulled tight again around the features, where making the eyes larger creased it."""
    marks = landmarks()
    points = proportioned(raw())[SKIN]
    radius = marks["eye radius"]
    away = lambda spot, stretch=(1, 1, 1): np.linalg.norm((points - spot) / np.array(stretch), axis=1) / radius
    eyes = np.minimum(away(marks["eye"]["l"]), away(marks["eye"]["r"]))
    amount = (1 - fade(eyes, 1.3, 1.65)) * fade(eyes, 3.0, 4.6)
    amount = amount * (1 - fade(away(marks["mouth"], (1.6, 1, 0.8)), 1.5, 2.4)) * (1 - 0.75 * fade(away(marks["nose"]), 0.6, 1.5))
    # Knees, elbows and chests lose their dents too.
    names, table = weights()
    limbs = table[:, [group(name) in ("spine", "breast", "upperarm", "lowerarm", "upperleg", "lowerleg", "clavicle", "shoulder", "root", "pelvis") for name in names]].sum(1)[SKIN]
    return amount * 0.6 + limbs * 0.7


def reshape(points, girth=1.0):
    points = restyled(smoothed(proportioned(points, girth), softness(), 25))
    return smoothed(points, tightness(), 14, 0.0) * METRES


@functools.cache
def average():
    points = reshape(raw())
    points[:, 2] -= points[BODY][:, 2].min()
    return points


@functools.cache
def variable():
    """How much of the face each point belongs to. The skull never changes, so that all hair and headwear fits everyone."""
    marks = landmarks()
    points = proportioned(raw())
    radius = marks["eye radius"]
    front = 1 - fade(-points[:, 1], radius * 0.2, radius * 3.4)
    low = fade(points[:, 2], marks["eye"]["l"][2] + radius * 1.0, marks["eye"]["l"][2] + radius * 3.2)
    return front * low * headness()


@functools.cache
def person(shape=None, face=None, expression=None):
    """Every point of MakeHuman's mesh, helpers included, for one body, face and expression."""
    points = average().copy()
    if shape:
        moved = reshape(raw(shape), SHAPES[shape][1])
        moved[:, 2] -= moved[BODY][:, 2].min()
        # The whole head goes where its neck takes it, and only the cheeks fill out.
        whole = joint(moved, "head") - joint(points, "head")
        head = headness()[:, None]
        cheeks = 0.5 * variable()[:, None]
        change = moved - points
        points += change * (1 - head) + head * (whole + cheeks * (change - whole))
    if face:
        points += (reshape(raw(None, face)) - reshape(raw())) * variable()[:, None]
    if expression:
        points += reshape(raw(None, None, EXPRESSIONS[expression])) - reshape(raw())
    return points


def joint(points, bone, end="head"):
    return place(points, BONES[bone][end])


# The Avatar's own skeleton. Each bone stands for all of MakeHuman's bones that start with one of its names.
SIDES = {"l": ".L", "r": ".R"}
SKELETON = {
    "hips": (None, "root", ("root", "pelvis")),
    "spine": ("hips", "spine04", ("spine05", "spine04")),
    "chest": ("spine", "spine02", ("spine03", "spine02", "breast")),
    "ribs": ("chest", "spine01", ("spine01",)),
    "neck": ("ribs", "neck01", ("neck",)),
    "head": ("neck", "head", ()),
}
for _side, _end in SIDES.items():
    SKELETON |= {
        f"eye-{_side}": ("head", f"eye{_end}", (f"eye{_end}",)),
        f"shoulder-{_side}": ("ribs", f"clavicle{_end}", (f"clavicle{_end}", f"shoulder01{_end}")),
        f"arm-{_side}": (f"shoulder-{_side}", f"upperarm01{_end}", (f"upperarm01{_end}", f"upperarm02{_end}")),
        f"forearm-{_side}": (f"arm-{_side}", f"lowerarm01{_end}", (f"lowerarm01{_end}",)),
        f"twist-{_side}": (f"forearm-{_side}", f"lowerarm02{_end}", (f"lowerarm02{_end}",)),
        f"hand-{_side}": (f"twist-{_side}", f"wrist{_end}", (f"wrist{_end}", *(f"metacarpal{i}{_end}" for i in range(1, 5)))),
        f"thigh-{_side}": ("hips", f"upperleg01{_end}", (f"upperleg01{_end}", f"upperleg02{_end}")),
        f"shin-{_side}": (f"thigh-{_side}", f"lowerleg01{_end}", (f"lowerleg01{_end}", f"lowerleg02{_end}")),
        f"foot-{_side}": (f"shin-{_side}", f"foot{_end}", (f"foot{_end}",)),
        f"toes-{_side}": (f"foot-{_side}", f"toe2-1{_end}", tuple(f"toe{i}-{k}{_end}" for i in range(1, 6) for k in range(1, 4))),
    }
    for _finger in range(1, 6):
        SKELETON |= {
            f"finger{_finger}-{_side}": (f"hand-{_side}", f"finger{_finger}-1{_end}", (f"finger{_finger}-1{_end}",)),
            f"tip{_finger}-{_side}": (f"finger{_finger}-{_side}", f"finger{_finger}-2{_end}", (f"finger{_finger}-2{_end}", f"finger{_finger}-3{_end}")),
        }


@functools.cache
def influences():
    """How much each bone of the Avatar's skeleton moves each point, in the skeleton's order."""
    names, table = weights()
    result = np.zeros((len(table), len(SKELETON)))
    taken = np.zeros(len(names), bool)
    for row, (_, _, sources) in enumerate(SKELETON.values()):
        mine = np.array([any(name == source or (source in ("root", "pelvis", "breast", "neck") and name.startswith(source)) for source in sources) for name in names])
        result[:, row] = table[:, mine].sum(1)
        taken |= mine
    result[:, list(SKELETON).index("head")] += table[:, ~taken].sum(1)
    return result


def skeleton(points):
    """Where each bone starts."""
    return {name: joint(points, source) for name, (_, source, _) in SKELETON.items()}
