"""What the scripts of the Avatar's parts share.

A part's script defines build(kit) and is run once for each variant of the body: the average one first, then every
body shape, face and expression. It must add the same pieces with the same points each time, and only their places
may change. The differences become shape keys, so a part fits every body by design and needs no fitting by hand.

It uses the same shapes and materials as the game's other models, in kit.py.
"""

import math
import pathlib
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(pathlib.Path(__file__).parents[2] / "blender"))
import kit as kits  # noqa: E402
import person  # noqa: E402

BONES = list(person.SKELETON)
# Tinted surfaces are baked in this light grey, so that the web app can both darken and lighten them.
NEUTRAL = "#e6e6e6"


class AvatarKit(kits.Kit):
    def __init__(self, detail, variant=None, first=None):
        """variant is None for the average body, or ("shape" | "face" | "expression" | "fit", name)."""
        super().__init__(detail)
        self.variant = variant
        self.first = first or self
        kind, name = variant or (None, None)
        self.body = person.person(**{kind: name}) if kind in ("shape", "face", "expression") else person.average()
        self.joints = person.skeleton(self.body)
        # Anything kept from the average body for the variants to reuse, such as which points survive simplifying.
        self.kept = {} if first is None else first.kept
        self.chains = []
        self.zones = ["none"]
        self.pieces = []
        self.shared = None

    @property
    def average(self):
        return self.variant is None

    def fits(self, name):
        """Whether this variant is for something special that a part asked for, such as hair under a hat."""
        return self.variant == ("fit", name)

    def keep(self, name, make):
        if name not in self.kept:
            self.kept[name] = make()
        return self.kept[name]

    def add(self, mesh, material, *, part="outfit", zone=None, bones=None, faces="out", **options):
        """Adds a piece, as Kit.add does. part is the mesh that it belongs to, which the web app can hide.
        zone names what tints it. bones is one bone for a rigid piece, a table with a row for each point,
        or nothing to follow the skin beneath it.
        faces is "out", "in" for a lining, or the way that a flat piece faces."""
        self.turn_faces(mesh, faces)
        obj = super().add(mesh, material, **options)
        if zone and zone not in self.zones:
            self.zones.append(zone)
        points = np.empty(len(obj.data.vertices) * 3)
        obj.data.vertices.foreach_get("co", points)
        self.pieces.append({"object": obj, "part": part, "zone": self.zones.index(zone or "none"), "bones": bones, "points": points.reshape(-1, 3)})
        return obj

    def turn_faces(self, mesh, faces):
        """Turns over a piece whose faces point the wrong way. It would bake black, and might not be drawn at all."""
        def measure():
            points = np.empty(len(mesh.vertices) * 3)
            mesh.vertices.foreach_get("co", points)
            points = points.reshape(-1, 3) - points.reshape(-1, 3).mean(0)
            mesh.calc_loop_triangles()
            corners = np.array([t.vertices[:] for t in mesh.loop_triangles])
            a, b, c = (points[corners[:, i]] for i in range(3))
            if isinstance(faces, Vector):
                return float((np.cross(b - a, c - a) @ np.array(faces)).sum()) < 0
            return (float((a * np.cross(b, c)).sum()) < 0) == (faces == "out")

        # MakeHuman's own faces are right already.
        if not mesh.get("ready") and self.keep(("inwards", len(self.pieces)), measure):
            mesh.flip_normals()

    # The body.

    def surface(self, name, corners, triangles=None, lift=0.0):
        """A piece of MakeHuman's own mesh, with exactly its points. triangles simplifies it, and lift moves it outwards."""
        def choose():
            used = np.unique(corners)
            data = plain_mesh(person.average(), corners, used)
            if not triangles or sum(len(p.vertices) - 2 for p in data.polygons) <= triangles:
                return used, [tuple(used[i] for i in p.vertices) for p in data.polygons]
            count = sum(len(p.vertices) - 2 for p in data.polygons)
            light = self.modified(data, ("DECIMATE", {"ratio": triangles / count, "use_collapse_triangulate": True}))
            # Each point that is left becomes the nearest one of the original's that faces the same way.
            places, normals = arrays(data)
            found = []
            for vertex in light.vertices:
                away = ((places - np.array(vertex.co)) ** 2).sum(1) * (1.6 - normals @ np.array(vertex.normal))
                found.append(used[away.argmin()])
            faces = []
            for polygon in light.polygons:
                face = tuple(dict.fromkeys(found[i] for i in polygon.vertices))
                if len(face) == 3:
                    faces.append(face)
            return np.unique(faces), faces

        used, faces = self.keep(("surface", name), choose)
        points = self.body
        if lift:
            points = points + self.normals() * lift
        place = {int(old): new for new, old in enumerate(used)}
        data = bpy.data.meshes.new("part")
        data.from_pydata([tuple(p) for p in points[used]], [], [tuple(place[int(i)] for i in face) for face in faces])
        data.update()
        data.shade_smooth()
        data["ready"] = True
        if triangles:
            # Shaded with the normals of the full mesh, so that it still looks as smooth.
            data.normals_split_custom_set_from_vertices([Vector(n) for n in self.normals()[used]])
        return data, used

    def cut(self, data, used, name, inside):
        """Divides a piece from surface() in two along its edges: the faces that inside(middle) is false for, and the rest."""
        def choose():
            return [inside(sum((data.vertices[i].co for i in face.vertices), Vector()) / len(face.vertices)) for face in data.polygons]

        chosen, halves = self.keep(("cut", name), choose), []
        for wanted in (False, True):
            faces = [tuple(face.vertices) for face, half in zip(data.polygons, chosen) if half == wanted]
            points = sorted({i for face in faces for i in face})
            place = {old: new for new, old in enumerate(points)}
            half = bpy.data.meshes.new("part")
            half.from_pydata([tuple(data.vertices[i].co) for i in points], [], [tuple(place[i] for i in face) for face in faces])
            half.update()
            half.shade_smooth()
            half["ready"] = True
            # Both halves are shaded as the whole was, or the cut would show.
            half.normals_split_custom_set_from_vertices([Vector(n) for n in self.normals()[used[points]]])
            halves.append((half, used[points]))
        return halves

    def normals(self):
        """The direction that the skin faces at each of MakeHuman's points."""
        if not hasattr(self, "_normals"):
            total = np.zeros_like(self.body)
            for name in ("body", "helper-tights", "helper-skirt"):
                corners = person.DATA[f"faces/{name}"]
                a, b, c, d = (self.body[corners[:, i]] for i in range(4))
                across = np.cross(c - a, d - b)
                for i in range(4):
                    np.add.at(total, corners[:, i], across)
            self._normals = total / np.maximum(np.linalg.norm(total, axis=1, keepdims=True), 1e-12)
        return self._normals

    def tree(self, *names):
        """For finding the body's surface with rays."""
        if not hasattr(self, "_trees"):
            self._trees = {}
        names = names or ("body", "helper-tights")
        if names == ("trunk",) and names not in self._trees:
            # The suit without its arms, which would otherwise get in the way of anything measured around the chest.
            corners = self.suit_corners()
            arms = person.influences()[:, [i for i, bone in enumerate(BONES) if bone.startswith(("arm", "forearm", "twist", "hand"))]].sum(1)
            faces = [tuple(dict.fromkeys(face)) for face in corners[arms[corners].mean(1) < 0.45].tolist()]
            self._trees[names] = BVHTree.FromPolygons([tuple(p) for p in self.body], faces)
        if names not in self._trees:
            faces = [tuple(dict.fromkeys(face)) for name in names for face in person.DATA[f"faces/{name}"].tolist()]
            self._trees[names] = BVHTree.FromPolygons([tuple(p) for p in self.body], faces)
        return self._trees[names]

    def girth(self, start, end, share, angle, names=("helper-tights",), otherwise=0.05, most=0.45):
        """How far the body reaches from a line, in a direction around it. Angle 0 faces the front, and 90 the Avatar's left."""
        start, end = Vector(start), Vector(end)
        spot = start.lerp(end, share)
        out = around((end - start).normalized(), angle)
        tree, travelled, reach = self.tree(*names), 0.0, 0.0
        while travelled < most:
            # Goes on through a leg to its far side, and over the small gap between legs, but not as far as an arm.
            place, normal, _, away = tree.ray_cast(spot, out, most - travelled)
            if place is None:
                break
            leaving = normal.dot(out) > 0
            if not leaving and reach and travelled + away - reach > 0.05:
                break
            travelled += away + 1e-4
            spot = place + out * 1e-4
            if leaving:
                reach = travelled
        return reach or otherwise

    @staticmethod
    def suit_corners():
        return person.DATA["faces/helper-tights"]

    # Bones.

    def bone(self, name):
        return Vector(self.joints[name])

    def chain(self, name, parent, places, **spring):
        """Adds bones that swing from another, such as a sleeve's. places holds where each starts, and the tip of the last."""
        names = [f"{name}-{i + 1}" for i in range(len(places) - 1)]
        for i, each in enumerate(names):
            self.chains.append({"name": each, "parent": names[i - 1] if i else parent, "at": [float(v) for v in places[i]], "spring": spring | {"tip": [float(v) for v in places[-1]]} if i == len(names) - 1 else spring})
        return names

    def row(self, shares):
        """A row of a bones table from {bone: share}."""
        names = BONES + [bone["name"] for bone in self.chains]
        result = np.zeros(len(names))
        for name, share in shares.items():
            result[names.index(name)] += share
        return result

    def skin_weights(self, points, soften=0.0):
        """Weights of the nearest skin. soften spreads them, in metres, for thick or loose cloth."""
        table = person.influences()
        places = person.average()
        solid = np.concatenate([np.arange(13380), np.unique(person.DATA["faces/helper-tights"])])
        result = np.zeros((len(points), len(BONES) + len(self.chains)))
        for start in range(0, len(points), 256):
            away = np.sqrt(((points[start : start + 256, None] - places[None, solid]) ** 2).sum(2))
            if soften:
                share = np.exp(-(((away - away.min(1, keepdims=True)) / soften) ** 2))
            else:
                share = (away == away.min(1, keepdims=True)).astype(float)
            result[start : start + 256, : len(BONES)] = share @ table[solid] / share.sum(1, keepdims=True)
        return result

    def finished_weights(self, piece):
        """The four strongest bones of each point, and their shares."""
        points, bones = piece["points"], piece["bones"]
        if bones is None:
            table = self.skin_weights(points)
        elif isinstance(bones, str):
            table = np.tile(self.row({bones: 1.0}), (len(points), 1))
        else:
            table = np.asarray(bones)
        wide = np.zeros((len(points), len(BONES) + len(self.chains)))
        wide[:, : table.shape[1]] = table
        best = np.argsort(-wide, axis=1)[:, :4]
        shares = np.take_along_axis(wide, best, axis=1)
        return best.astype(np.uint8), (shares / shares.sum(1, keepdims=True)).astype(np.float32)

    # Shapes that follow the body.

    def sheet(self, rows, closed=True):
        """Joins rows of points into a surface. closed joins the ends of each row."""
        across = len(rows[0])
        faces = []
        for i in range(len(rows) - 1):
            for j in range(across if closed else across - 1):
                k = (j + 1) % across
                faces.append((i * across + j, i * across + k, (i + 1) * across + k, (i + 1) * across + j))
        data = bpy.data.meshes.new("part")
        data.from_pydata([tuple(p) for row in rows for p in row], [], faces)
        data.update()
        data.shade_smooth()
        return data

    def fan(self, rows, middle):
        """A surface like sheet(), closed with one point in the middle of its last row."""
        data = self.sheet(rows)
        faces = [tuple(face.vertices) for face in data.polygons]
        count, last = len(rows[0]), len(rows[0]) * (len(rows) - 1)
        faces += [(last + j, last + (j + 1) % count, last + count) for j in range(count)]
        fan = bpy.data.meshes.new("part")
        fan.from_pydata([tuple(p) for row in rows for p in row] + [tuple(middle)], [], faces)
        fan.update()
        fan.shade_smooth()
        return fan

    def tint(self, share=0.0):
        """The colour to give a material on a tinted zone. share darkens it."""
        value = round(0xE6 * (1 - share))
        return f"#{value:02x}{value:02x}{value:02x}"


def around(axis, angle):
    """A direction at a right angle to an axis. Angle 0 is as near to the front as it can be."""
    front = Vector((0, -1, 0))
    front = (front - axis * front.dot(axis)).normalized()
    side = front.cross(axis) if axis.z < 0 else axis.cross(front)
    return front * math.cos(math.radians(angle)) + side * math.sin(math.radians(angle))


def plain_mesh(points, corners, used):
    place = {int(old): new for new, old in enumerate(used)}
    data = bpy.data.meshes.new("part")
    data.from_pydata([tuple(p) for p in points[used]], [], [tuple(dict.fromkeys(place[int(i)] for i in face)) for face in corners])
    data.update()
    return data


def arrays(data):
    places, normals = np.empty(len(data.vertices) * 3), np.empty(len(data.vertices) * 3)
    data.vertices.foreach_get("co", places)
    data.vertices.foreach_get("normal", normals)
    return places.reshape(-1, 3), normals.reshape(-1, 3)


def variants(part):
    """Every variant that a part is built for, after the average one. "face" is "still" for what fits every face, such
    as glasses, or "moving" for what also follows its expressions."""
    wanted = [("shape", name) for name in person.SHAPES]
    if part.get("face"):
        wanted += [("face", name) for name in person.FACES]
    if part.get("face") == "moving":
        wanted += [("expression", name) for name in person.EXPRESSIONS]
    return wanted + [("fit", name) for name in part.get("fits", [])]
