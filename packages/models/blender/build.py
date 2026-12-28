"""Builds one model at every level of detail. `pnpm models:build` runs this inside Blender.

Reads the model's script (model.py) or Blender file (model.blend), unwraps it, and bakes its materials
into three textures. Writes <detail>.glb, which holds only the shape, with <detail>-colour.rgba,
<detail>-surface.rgba (occlusion, roughness, metalness) and <detail>-normal.rgba beside it,
and <detail>.json with how to draw it.
"""

import json
import math
import pathlib
import runpy
import sys

import bpy
import numpy
from mathutils import Matrix

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import kit as kits  # noqa: E402

NEEDS = (5, 3)
DETAILS = ("high", "medium", "low")


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    bpy.ops.preferences.addon_enable(module="cycles")
    scene.render.engine = "CYCLES"
    # Not the GPU: compiling its kernels takes longer than these bakes do.
    scene.cycles.device = "CPU"
    scene.cycles.samples = 16
    scene.cycles.seed = 1
    scene.cycles.use_denoising = False
    scene.render.bake.margin_type = "EXTEND"


def activate(objects):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]


def joined(objects, name):
    """One new object made of copies of the given ones, which stay as they are."""
    made = []
    for obj in objects:
        copy = obj.copy()
        copy.data = obj.data.copy()
        bpy.context.scene.collection.objects.link(copy)
        copy.data.transform(copy.matrix_world)
        copy.matrix_world = Matrix.Identity(4)
        made.append(copy)
    activate(made)
    if len(made) > 1:
        bpy.ops.object.join()
    result = bpy.context.view_layer.objects.active
    result.name = name
    return result


def from_script(path, detail):
    kit = kits.Kit(detail)
    runpy.run_path(str(path))["build"](kit)
    return kit


def from_blend(path, detail, budget):
    """Uses the collection named after the level of detail. Without one, simplifies "high"."""
    bpy.ops.wm.open_mainfile(filepath=str(path))
    settings = bpy.context.scene
    own = bpy.data.collections.get(detail)
    collection = own or bpy.data.collections.get("high")
    if collection is None:
        sys.exit(f'{path} needs a collection named "high"')
    meshes = [obj for obj in collection.all_objects if obj.type == "MESH"]
    graph = bpy.context.evaluated_depsgraph_get()
    finished = [(bpy.data.meshes.new_from_object(obj.evaluated_get(graph)), obj.matrix_world.copy()) for obj in meshes]
    for obj in list(settings.objects):
        bpy.data.objects.remove(obj)
    kit = kits.Kit(detail)
    triangles = sum(len(p.vertices) - 2 for data, _ in finished for p in data.polygons)
    share = 1 if own else min(1, budget * 0.9 / triangles)
    for data, matrix in finished:
        materials = list(data.materials)
        slots = [p.material_index for p in data.polygons]
        if share < 1:
            data = kit.modified(data, ("DECIMATE", {"ratio": share}))
            slots = [p.material_index for p in data.polygons]
        obj = kit.add(data, materials[0], matrix=matrix)
        obj.data.materials.clear()
        for material in materials:
            obj.data.materials.append(material)
        obj.data.polygons.foreach_set("material_index", slots)
    return kit


def unwrap(objects, texture):
    """Gives each part its own place in one texture. Copies share their part's mesh, and so its place."""
    for obj in objects:
        layers = obj.data.uv_layers
        while layers:
            layers.remove(layers[0])
        layers.new(name="UVMap")
    activate(objects)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0.0, area_weight=0.2)
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode="OBJECT")
    for obj in objects:
        scale = math.sqrt(obj.get("density", 1.0))
        if scale != 1:
            for corner in obj.data.uv_layers[0].uv:
                corner.vector = corner.vector * scale
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.uv.select_all(action="SELECT")
    # Room for the smaller copies of the texture that are used at a distance.
    bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method="FRACTION", margin=6 / texture, shape_method="CONCAVE")
    bpy.ops.object.mode_set(mode="OBJECT")


def bake(target, texture, folder, detail, reach):
    materials = [slot.material for slot in target.material_slots]
    bpy.context.scene.render.bake.margin = max(4, texture // 128)

    def run(name, kind, wire):
        image = bpy.data.images.new(name, texture, texture, alpha=False)
        image.colorspace_settings.name = "sRGB" if name == "colour" else "Non-Color"
        restore = []
        for material in set(materials):
            tree = material.node_tree
            holder = tree.nodes.new("ShaderNodeTexImage")
            holder.image = image
            tree.nodes.active = holder
            output = tree.get_output_node("CYCLES")
            before = output.inputs["Surface"].links[0].from_socket
            if wire:
                emission = tree.nodes.new("ShaderNodeEmission")
                wire(tree, next(n for n in tree.nodes if n.type == "BSDF_PRINCIPLED"), emission.inputs["Color"])
                tree.links.new(emission.outputs[0], output.inputs["Surface"])
            restore.append((tree, before, output))
        activate([target])
        bpy.ops.object.bake(type=kind)
        for tree, before, output in restore:
            tree.links.new(before, output.inputs["Surface"])
        pixels = numpy.empty(texture * texture * 4, dtype=numpy.float32)
        image.pixels.foreach_get(pixels)
        # Blender stores the bottom row first, and glTF expects the top one.
        rows = numpy.flipud((pixels.clip(0, 1) * 255 + 0.5).astype(numpy.uint8).reshape(texture, texture * 4))
        (folder / f"{detail}-{name}.rgba").write_bytes(rows.tobytes())

    def feed(tree, source, socket):
        if source.links:
            tree.links.new(source.links[0].from_socket, socket)
        else:
            socket.default_value = source.default_value

    def colour(tree, principled, socket):
        feed(tree, principled.inputs["Base Color"], socket)

    def surface(tree, principled, socket):
        combine = tree.nodes.new("ShaderNodeCombineColor")
        shelter = tree.nodes.new("ShaderNodeAmbientOcclusion")
        shelter.samples = 32
        shelter.inputs["Distance"].default_value = reach
        strength = tree.nodes.new("ShaderNodeAttribute")
        strength.attribute_name = "shelter"
        mix = tree.nodes.new("ShaderNodeMapRange")
        tree.links.new(strength.outputs["Fac"], mix.inputs[0])
        mix.inputs[3].default_value = 1.0
        tree.links.new(shelter.outputs["AO"], mix.inputs[4])
        tree.links.new(mix.outputs[0], combine.inputs[0])
        feed(tree, principled.inputs["Roughness"], combine.inputs[1])
        feed(tree, principled.inputs["Metallic"], combine.inputs[2])
        tree.links.new(combine.outputs[0], socket)

    run("colour", "EMIT", colour)
    run("surface", "EMIT", surface)
    run("normal", "NORMAL", None)


def main():
    if bpy.app.version[:2] != NEEDS:
        sys.exit(f"This needs Blender {NEEDS[0]}.{NEEDS[1]}, but this is {bpy.app.version_string}")
    job = json.loads(sys.argv[sys.argv.index("--") + 1])
    folder = pathlib.Path(job["output"])
    source = pathlib.Path(job["source"])
    for detail in DETAILS:
        limits = job["limits"][detail]
        reset()
        if source.suffix == ".blend":
            kit = from_blend(source, detail, limits["triangles"])
            blend_settings = bpy.context.scene
            blend_settings.render.engine = "CYCLES"
            blend_settings.cycles.samples = 16
            blend_settings.render.bake.margin_type = "EXTEND"
        else:
            kit = from_script(source, detail)
        masters, copies = kit.masters, kit.copies
        unwrap(masters, limits["texture"])
        target = joined(masters, "bake")
        for obj in masters:
            obj.hide_render = True
        bake(target, limits["texture"], folder, detail, job["height"] * 0.25)
        bpy.data.objects.remove(target)

        model = joined([*(m for m in masters if not m["template"]), *copies], "model")
        # The game places every object by the centre of its collision shape.
        model.data.transform(Matrix.Translation((0, 0, -job["height"] / 2)))
        for name in [a.name for a in model.data.attributes if a.name in ("local", "tint", "shelter", "mask")]:
            model.data.attributes.remove(model.data.attributes[name])
        activate([model])
        bpy.ops.export_scene.gltf(
            filepath=str(folder / f"{detail}.glb"),
            export_format="GLB",
            use_selection=True,
            export_materials="NONE",
            export_animations=False,
            export_vertex_color="ACTIVE" if model.data.color_attributes else "NONE",
        )
        (folder / f"{detail}.json").write_text(json.dumps({"doubleSided": kit.double_sided}))
        triangles = sum(len(p.vertices) - 2 for p in model.data.polygons)
        low, high = ([round(f(v.co[i] for v in model.data.vertices), 3) for i in range(3)] for f in (min, max))
        print(f"BUILT {detail}: {triangles} triangles, from {low} to {high}")


if __name__ == "__main__":
    main()
