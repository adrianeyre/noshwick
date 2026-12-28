"""Shapes, materials and helpers shared by every model script.

A model script defines build(kit). It works in metres with z up, the ground at z = 0 and the front
facing -y. The same script makes every level of detail: kit.detail is "high", "medium" or "low", and
kit.steps() turns the number of segments that a shape needs up close into the number for this level.
"""

import json
import math
import pathlib
import random

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

PALETTE = json.loads((pathlib.Path(__file__).parent.parent / "palette.json").read_text())
SHARE = {"high": 1.0, "medium": 0.5, "low": 0.25}
# Less of an edge's wear shows from further away, where it would cover a larger share of the texture.
WEAR = {"high": 1.0, "medium": 0.45, "low": 0.3}


def linear(colour):
    """A palette name or #rrggbb as linear RGBA."""
    digits = PALETTE.get(colour, colour).lstrip("#")
    channels = [int(digits[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels], 1.0)


class Nodes:
    """Builds a material's node tree. Every value is a number, a colour or another node's output."""

    def __init__(self, name):
        self.wear = WEAR[_detail]
        self.material = bpy.data.materials.new(name)
        self.material.use_nodes = True
        self.tree = self.material.node_tree
        self.principled = self.tree.nodes["Principled BSDF"]

    def set(self, socket, value):
        if isinstance(value, bpy.types.NodeSocket):
            self.tree.links.new(value, socket)
        elif isinstance(value, str):
            socket.default_value = linear(value)
        else:
            socket.default_value = value

    def add(self, kind, output=0, inputs=None, **settings):
        node = self.tree.nodes.new(kind)
        for name, value in settings.items():
            setattr(node, name, value)
        for key, value in (inputs or {}).items():
            self.set(node.inputs[key], value)
        return node.outputs[output]

    def math(self, operation, a, b=0.0, c=0.0, clamp=False):
        return self.add("ShaderNodeMath", operation=operation, use_clamp=clamp, inputs={0: a, 1: b, 2: c})

    def mix(self, share, a, b, blend="MIX"):
        node = self.tree.nodes.new("ShaderNodeMix")
        node.data_type = "RGBA"
        node.blend_type = blend
        node.clamp_factor = True
        self.set(node.inputs[0], share)
        self.set(node.inputs[6], a)
        self.set(node.inputs[7], b)
        return node.outputs[2]

    def smooth(self, value, start, end, low=0.0, high=1.0):
        return self.add(
            "ShaderNodeMapRange", interpolation_type="SMOOTHSTEP", inputs={0: value, 1: start, 2: end, 3: low, 4: high}
        )

    def attribute(self, name, vector=False):
        return self.add("ShaderNodeAttribute", output="Vector" if vector else "Fac", attribute_name=name)

    def stretch(self, vector, scale):
        return self.add("ShaderNodeMapping", inputs={"Vector": vector, "Scale": scale})

    def noise(self, vector, scale, detail=3.0, distortion=0.0):
        inputs = {"Vector": vector, "Scale": scale, "Detail": detail, "Distortion": distortion}
        return self.add("ShaderNodeTexNoise", inputs=inputs)

    def darker(self, colour, share):
        """Deeper and a little richer, as paint looks in a crease. Plain black would look dirty."""
        return self.add("ShaderNodeHueSaturation", inputs={"Color": colour, "Saturation": 1.12, "Value": share})

    def finish(self, colour, roughness, metallic=0.0, height=None, bump=0.004, edges=0.0, creases=0.35, edge_width=0.012):
        """The treatment that makes all models one set: part-to-part variation, soft creases, worn edges."""
        tint = self.attribute("tint")
        colour = self.add(
            "ShaderNodeHueSaturation",
            inputs={"Color": colour, "Value": self.add("ShaderNodeMapRange", inputs={0: tint, 1: 0.0, 2: 1.0, 3: 0.88, 4: 1.12})},
        )
        if edges > 0:
            rounded = self.add("ShaderNodeBevel", samples=8, inputs={"Radius": edge_width})
            normal = self.add("ShaderNodeNewGeometry", output="Normal")
            facing = self.add("ShaderNodeVectorMath", output="Value", operation="DOT_PRODUCT", inputs={0: rounded, 1: normal})
            worn = self.smooth(facing, 0.995, 0.9)
            open_air = self.add("ShaderNodeAmbientOcclusion", output="AO", samples=8, inside=False, inputs={"Distance": 0.03})
            worn = self.math("MULTIPLY", worn, self.smooth(open_air, 0.6, 0.95))
            colour = self.mix(self.math("MULTIPLY", worn, edges * self.wear), colour, self.mix(0.45, colour, "#fff4dc"))
        if creases > 0:
            shelter = self.add("ShaderNodeAmbientOcclusion", output="AO", samples=16, inputs={"Distance": 0.14})
            amount = self.math("MULTIPLY", self.smooth(shelter, 0.85, 0.2), creases)
            amount = self.math("MULTIPLY", amount, self.attribute("shelter"))
            colour = self.mix(amount, colour, self.darker(colour, 0.35))
        self.set(self.principled.inputs["Base Color"], colour)
        self.set(self.principled.inputs["Roughness"], roughness)
        self.set(self.principled.inputs["Metallic"], metallic)
        if height is not None:
            inputs = {"Height": height, "Distance": bump, "Strength": 1.0}
            self.set(self.principled.inputs["Normal"], self.add("ShaderNodeBump", inputs=inputs))
        return self.material


# Materials.


_made = {}
_detail = "high"


def material(build):
    """Turns a function that fills in Nodes into one that makes each material once and shares it."""

    def get(*args, **options):
        key = (build.__name__, args, tuple(sorted(options.items())))
        if key not in _made:
            _made[key] = build(Nodes(build.__name__), *args, **options)
        return _made[key]

    return get


@material
def wood(n, colour="oak", painted=False, roughness=0.68):
    """Planks with broad, simplified grain that runs along each part's longest side."""
    at = n.attribute("local", vector=True)
    bands = n.noise(n.stretch(at, (0.55, 7.0, 7.0)), 1.6, 2.0, 0.6)
    lines = n.math("PINGPONG", n.math("MULTIPLY", bands, 9.0), 1.0)
    fibres = n.noise(n.stretch(at, (1.2, 26.0, 26.0)), 2.2, 3.0)
    grain = n.math("ADD", n.math("MULTIPLY", lines, 0.6), n.math("MULTIPLY", fibres, 0.4))
    if painted:
        shade = n.mix(n.smooth(grain, 0.2, 0.8, 0.0, 0.22), colour, n.darker(colour, 0.7))
        return n.finish(shade, n.smooth(fibres, 0.3, 0.7, roughness - 0.18, roughness), height=grain, bump=0.0025, edges=0.75)
    shade = n.mix(n.smooth(grain, 0.15, 0.85, 0.0, 0.62), colour, n.darker(colour, 0.55))
    return n.finish(shade, n.smooth(fibres, 0.3, 0.7, roughness - 0.08, roughness + 0.12), height=grain, bump=0.004, edges=0.6)


@material
def paint(n, colour, roughness=0.32, metallic=0.0, edges=0.35):
    """Smooth coloured metal or plastic, with the faint unevenness of real paint."""
    at = n.attribute("local", vector=True)
    broad = n.noise(at, 2.4, 2.0)
    fine = n.noise(at, 60.0, 2.0)
    shade = n.mix(n.smooth(broad, 0.35, 0.7, 0.0, 0.16), colour, n.darker(colour, 0.78))
    return n.finish(shade, n.smooth(broad, 0.3, 0.7, roughness - 0.05, roughness + 0.1), metallic, fine, 0.0003, edges)


@material
def metal(n, colour="steel", roughness=0.38, metallic=1.0):
    """Bare metal. Something large and smooth needs less `metallic`, or it mirrors the grass and looks like glass."""
    at = n.attribute("local", vector=True)
    brushed = n.noise(n.stretch(at, (2.0, 40.0, 40.0)), 3.0, 2.0)
    patches = n.noise(at, 5.0, 3.0)
    shade = n.mix(n.smooth(patches, 0.4, 0.75, 0.0, 0.3), colour, n.darker(colour, 0.7))
    return n.finish(shade, n.smooth(brushed, 0.3, 0.7, roughness - 0.08, roughness + 0.12), metallic, brushed, 0.0004, 0.5)


@material
def rubber(n, colour="charcoal"):
    at = n.attribute("local", vector=True)
    dust = n.noise(at, 6.0, 4.0)
    shade = n.mix(n.smooth(dust, 0.45, 0.75, 0.0, 0.28), colour, "#8d7a66")
    return n.finish(shade, n.smooth(dust, 0.3, 0.7, 0.72, 0.92), height=n.noise(at, 90.0, 2.0), bump=0.0006, edges=0.35)


@material
def plain(n, colour, roughness=0.6, bump_scale=30.0, bump=0.0008, creases=0.35):
    """Skin, cloth, hooves and other soft surfaces."""
    at = n.attribute("local", vector=True)
    shade = n.mix(n.smooth(n.noise(at, 4.0, 2.0), 0.35, 0.7, 0.0, 0.18), colour, n.darker(colour, 0.75))
    return n.finish(shade, roughness, height=n.noise(at, bump_scale, 3.0), bump=bump, creases=creases)


class Kit:
    def __init__(self, detail):
        global _detail
        _made.clear()
        _detail = detail
        self.detail = detail
        self.random = random.Random(1)
        self.masters = []
        self.copies = []
        # Whether thin parts, such as leaves, can be seen from behind.
        self.double_sided = False

    def steps(self, up_close, least=3):
        """Segments for this level of detail."""
        return max(least, round(up_close * SHARE[self.detail]))

    def pick(self, high, medium, low):
        return {"high": high, "medium": medium, "low": low}[self.detail]

    # Every part goes through here.

    def add(self, mesh, material, *, at=(0, 0, 0), turn=(0, 0, 0), scale=(1, 1, 1), grain=None, tint=None, density=1.0, shelter=1.0, mask=0.0, matrix=None, template=False):
        """Adds a part. density is its share of texture compared with other parts of the same size.
        shelter scales how dark its creases are, and mask is a value for each point that a material can use.
        A template is textured but only its copies appear. Keep templates apart, so they don't shade each other."""
        obj = mesh if isinstance(mesh, bpy.types.Object) else bpy.data.objects.new("part", mesh)
        if obj.name not in bpy.context.scene.collection.objects:
            bpy.context.scene.collection.objects.link(obj)
        data = obj.data
        points = [v.co.copy() for v in data.vertices]
        sizes = [max(p[i] for p in points) - min(p[i] for p in points) for i in range(3)]
        along = grain if grain is not None else sizes.index(max(sizes))
        order = [along, (along + 1) % 3, (along + 2) % 3]
        offset = Vector([self.random.uniform(-9, 9) for _ in range(3)])
        local = data.attributes.new("local", "FLOAT_VECTOR", "POINT")
        for index, p in enumerate(points):
            local.data[index].vector = Vector([p[i] for i in order]) + offset
        self.fill(data, "tint", self.random.random() if tint is None else tint)
        self.fill(data, "shelter", shelter)
        self.fill(data, "mask", mask)
        data.materials.clear()
        data.materials.append(material)
        if matrix is None:
            rotation = Matrix.Rotation(math.radians(turn[2]), 4, "Z") @ Matrix.Rotation(math.radians(turn[1]), 4, "Y") @ Matrix.Rotation(math.radians(turn[0]), 4, "X")
            matrix = Matrix.Translation(at) @ rotation @ Matrix.Diagonal((*scale, 1))
        data.transform(matrix)
        obj.matrix_world = Matrix.Identity(4)
        obj["density"] = density
        obj["template"] = template
        self.masters.append(obj)
        return obj

    def repeat(self, part, matrices):
        """Copies a finished part. The copies share its place in the texture, which keeps it sharp."""
        made = []
        for matrix in matrices:
            copy = bpy.data.objects.new("copy", part.data)
            bpy.context.scene.collection.objects.link(copy)
            copy.matrix_world = matrix
            self.copies.append(copy)
            made.append(copy)
        return made

    @staticmethod
    def fill(data, name, value):
        attribute = data.attributes.new(name, "FLOAT", "POINT")
        attribute.data.foreach_set("value", value if isinstance(value, list) else [value] * len(data.vertices))

    # Shapes. Each returns a mesh centred on its own origin unless it says otherwise.

    def mesh(self, vertices, faces, smooth=True):
        data = bpy.data.meshes.new("part")
        data.from_pydata(vertices, [], faces)
        data.update()
        bm = bmesh.new()
        bm.from_mesh(data)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(data)
        bm.free()
        if smooth:
            data.shade_smooth()
        return data

    def modified(self, data, *modifiers):
        """The mesh after applying modifiers, each given as (type, settings)."""
        obj = bpy.data.objects.new("temporary", data)
        bpy.context.scene.collection.objects.link(obj)
        for kind, settings in modifiers:
            modifier = obj.modifiers.new(kind, kind)
            for name, value in settings.items():
                setattr(modifier, name, value)
        bpy.context.view_layer.update()
        result = bpy.data.meshes.new_from_object(obj.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bpy.data.objects.remove(obj)
        return result

    def soften(self, data, radius, steps=3, angle=30):
        """Rounds every sharp edge. Nothing in the game has a razor-sharp one."""
        data.shade_smooth()
        if self.detail == "low" or (self.detail == "medium" and radius < 0.016):
            # Too far away for a rounded edge to show.
            data.set_sharp_from_angle(angle=math.radians(angle))
            return data
        settings = {"width": radius, "segments": self.pick(steps, 1, 1), "limit_method": "ANGLE", "angle_limit": math.radians(angle), "harden_normals": True, "use_clamp_overlap": True}
        return self.modified(data, ("BEVEL", settings))

    def box(self, size, radius=0.02, steps=3, bend=0.0):
        """A box with rounded edges. bend makes hand-made parts slightly uneven, in metres."""
        w, d, h = (s / 2 for s in size)
        jitter = lambda: self.random.uniform(-bend, bend)
        corners = [(x * w + jitter(), y * d + jitter(), z * h + jitter()) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
        faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        return self.soften(self.mesh(corners, faces, smooth=False), min(radius, min(size) * 0.45), steps)

    def lathe(self, profile, segments=48, sharp=35, radius=0.0):
        """Turns a line of (distance from the axis, height) points around z. Ends on the axis are closed."""
        count = self.steps(segments, 8)
        vertices, faces = [], []
        for r, z in profile:
            vertices += [(r * math.cos(2 * math.pi * i / count), r * math.sin(2 * math.pi * i / count), z) for i in range(count)]
        for ring in range(len(profile) - 1):
            for i in range(count):
                j = (i + 1) % count
                faces.append((ring * count + i, ring * count + j, (ring + 1) * count + j, (ring + 1) * count + i))
        data = self.clean(self.mesh(vertices, faces))
        if radius:
            return self.soften(data, radius, 2, sharp)
        data.set_sharp_from_angle(angle=math.radians(sharp))
        return data

    @staticmethod
    def clean(data):
        """Removes the faces that collapse where a turned shape or tube meets its axis."""
        bm = bmesh.new()
        bm.from_mesh(data)
        bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-5)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(data)
        bm.free()
        return data

    def rod(self, radius, length, segments=24, rounded=None):
        """A cylinder along z with rounded rims."""
        edge = min(radius, length / 2) * 0.35 if rounded is None else rounded
        half = length / 2
        if self.detail == "low":
            return self.lathe([(0.0, half), (radius, half), (radius, -half), (0.0, -half)], segments)
        rim = self.pick(3, 2, 1)
        arc = [(radius - edge + edge * math.sin(a), half - edge + edge * math.cos(a)) for a in [math.pi / 2 * i / rim for i in range(rim + 1)]]
        top = [(0.0, half), *arc]
        return self.lathe([*top, *[(r, -z) for r, z in reversed(top)]], segments, sharp=80)

    def ball(self, size, segments=32):
        """An ellipsoid."""
        count = self.steps(segments, 8)
        data = bpy.data.meshes.new("part")
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=count, v_segments=max(5, count // 2), radius=0.5)
        bmesh.ops.scale(bm, verts=bm.verts, vec=size)
        bm.to_mesh(data)
        bm.free()
        data.shade_smooth()
        return data

    def ring(self, radius, thickness, segments=48, around=12):
        """A torus around z."""
        around = self.steps(around, 5)
        profile = [(radius + thickness * math.cos(a), thickness * math.sin(a)) for a in [2 * math.pi * i / around for i in range(around + 1)]]
        return self.lathe(profile, segments, sharp=180)

    def curve(self, points, count):
        """Points along a smooth curve through the given ones."""
        points = [Vector(p) for p in points]
        padded = [points[0] * 2 - points[1], *points, points[-1] * 2 - points[-2]]
        result = []
        for i in range(count + 1):
            place = i / count * (len(points) - 1)
            k = min(int(place), len(points) - 2)
            t = place - k
            a, b, c, d = padded[k : k + 4]
            result.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t))
        return result

    def tube(self, points, radii, segments=16, along=16, ridges=None):
        """A round bar along a smooth curve. radii are spread evenly; ridges(angle, share) scales the radius."""
        along, around = self.steps(along, max(3, len(points) - 1)), self.steps(segments, 5)
        path = self.curve(points, along)
        vertices, faces = [], []
        side = None
        for i, p in enumerate(path):
            heading = (path[min(i + 1, along)] - path[max(i - 1, 0)]).normalized()
            if side is None:
                side = heading.orthogonal().normalized()
            side = (side - heading * side.dot(heading)).normalized()
            other = heading.cross(side)
            place = i / along * (len(radii) - 1)
            k = min(int(place), len(radii) - 2)
            radius = radii[k] + (radii[k + 1] - radii[k]) * (place - k)
            for j in range(around):
                angle = 2 * math.pi * j / around
                r = radius * (ridges(angle, i / along) if ridges else 1)
                vertices.append(p + side * (r * math.cos(angle)) + other * (r * math.sin(angle)))
        for i in range(along):
            for j in range(around):
                k = (j + 1) % around
                faces.append((i * around + j, i * around + k, (i + 1) * around + k, (i + 1) * around + j))
        for ring, centre in ((0, path[0]), (along, path[-1])):
            vertices.append(centre)
            faces += [(ring * around + j, ring * around + (j + 1) % around, len(vertices) - 1) for j in range(around)]
        data = self.mesh([tuple(v) for v in vertices], faces)
        data.set_sharp_from_angle(angle=math.radians(60))
        return data

    def plate(self, outline, thickness, radius=0.01, steps=2):
        """A flat shape in the x-z plane, given by its outline, with thickness along y and rounded edges."""
        half, count = thickness / 2, len(outline)
        vertices = [(x, -half, z) for x, z in outline] + [(x, half, z) for x, z in outline]
        faces = [tuple(range(count)), tuple(range(2 * count - 1, count - 1, -1))]
        faces += [(i, (i + 1) % count, count + (i + 1) % count, count + i) for i in range(count)]
        data = self.mesh(vertices, faces, smooth=False)
        return self.triangulated(self.soften(data, min(radius, half * 0.95), steps, 25))

    def triangulated(self, data):
        return self.modified(data, ("TRIANGULATE", {"min_vertices": 5}))

    def blob(self, balls, voxel, smooth=6, triangles=None):
        """Melts overlapping balls, given as (centre, size), into one soft shape."""
        bm = bmesh.new()
        for centre, size in balls:
            size = (size,) * 3 if isinstance(size, (int, float)) else size
            matrix = Matrix.Translation(centre) @ Matrix.Diagonal((*size, 1))
            bmesh.ops.create_icosphere(bm, subdivisions=4, radius=0.5, matrix=matrix)
        data = bpy.data.meshes.new("blob")
        bm.to_mesh(data)
        bm.free()
        dense = self.modified(data, ("REMESH", {"mode": "VOXEL", "voxel_size": voxel, "use_smooth_shade": True}), ("SMOOTH", {"factor": 0.5, "iterations": smooth}))
        dense.shade_smooth()
        return self.simplified(dense, triangles) if triangles else dense

    def simplified(self, dense, triangles):
        """Fewer triangles, shaded with the normals of the dense mesh so that it still looks as smooth."""
        count = sum(len(p.vertices) - 2 for p in dense.polygons)
        light = self.modified(dense, ("DECIMATE", {"ratio": min(1, triangles / count), "use_collapse_triangulate": True}))
        tree = BVHTree.FromPolygons([v.co for v in dense.vertices], [tuple(p.vertices) for p in dense.polygons])
        corners = [v.normal.copy() for v in dense.vertices]
        normals = []
        for vertex in light.vertices:
            place, _, face, _ = tree.find_nearest(vertex.co)
            weights = [(1 / ((dense.vertices[i].co - place).length + 1e-6), corners[i]) for i in dense.polygons[face].vertices]
            normals.append(sum((normal * weight for weight, normal in weights), Vector()).normalized())
        light.shade_smooth()
        light.normals_split_custom_set_from_vertices(normals)
        return light

    @staticmethod
    def drape(data, points, lift=0.0):
        """Moves points along y, from the front, onto the surface of a mesh."""
        tree = BVHTree.FromPolygons([v.co for v in data.vertices], [tuple(p.vertices) for p in data.polygons])
        result = []
        for x, z in points:
            place, _, _, _ = tree.ray_cast(Vector((x, -10, z)), Vector((0, 1, 0)))
            result.append(place + Vector((0, -lift, 0)))
        return result

    @staticmethod
    def on_surface(count, seed=1):
        """Directions spread evenly over a sphere, slightly shuffled."""
        shuffle = random.Random(seed)
        golden = math.pi * (3 - math.sqrt(5))
        result = []
        for i in range(count):
            z = 1 - 2 * (i + 0.5) / count
            angle = golden * i + shuffle.uniform(-0.25, 0.25)
            r = math.sqrt(max(0, 1 - z * z))
            result.append(Vector((r * math.cos(angle), r * math.sin(angle), z)))
        return result
