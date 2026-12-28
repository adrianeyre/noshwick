"""Builds one part of the Avatar at every level of detail. `pnpm avatar:build` runs this inside Blender.

It bakes textures exactly as the game's other models do, in ../../blender/build.py. Instead of a .glb it writes
<detail>.bin with each mesh's points, bones and shape keys, and <detail>.json that says what is where in it.
"""

import json
import pathlib
import runpy
import sys

import numpy as np

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import avatar  # noqa: E402
import bpy  # noqa: E402
import person  # noqa: E402

shared = runpy.run_path(str(pathlib.Path(__file__).parents[2] / "blender/build.py"), run_name="shared")
SMALLEST = 2e-5


def to_web(vectors):
    """From z up to y up, with the front facing +z."""
    return np.stack((vectors[:, 0], vectors[:, 2], -vectors[:, 1]), 1).astype(np.float32)


def corners_of(obj):
    """Triangles as corners that share a point only when they also share a normal and a place in the texture."""
    data = obj.data
    data.calc_loop_triangles()
    count = len(data.loops)
    vertex, normal, uv = np.empty(count, np.int32), np.empty(count * 3, np.float32), np.empty(count * 2, np.float32)
    data.loops.foreach_get("vertex_index", vertex)
    data.corner_normals.foreach_get("vector", normal)
    data.uv_layers[0].uv.foreach_get("vector", uv)
    normal, uv = normal.reshape(-1, 3), uv.reshape(-1, 2)
    loops = np.empty(len(data.loop_triangles) * 3, np.int32)
    data.loop_triangles.foreach_get("loops", loops)
    keys = np.concatenate([vertex[:, None], np.round(normal * 200), np.round(uv * 20000)], 1).astype(np.int64)
    _, chosen, place = np.unique(keys, axis=0, return_index=True, return_inverse=True)
    return vertex[chosen], normal[chosen], uv[chosen], place.ravel()[loops]


def write(kit, others, folder, detail, settings):
    meshes = {}
    for index, piece in enumerate(kit.pieces):
        vertex, normal, uv, triangles = corners_of(piece["object"])
        joints, weights = kit.finished_weights(piece)
        mesh = meshes.setdefault(piece["part"], {name: [] for name in ("position", "normal", "uv", "joints", "weights", "zone", "index")} | {"count": 0, "keys": {}})
        mesh["index"].append(triangles + mesh["count"])
        mesh["count"] += len(vertex)
        mesh["position"].append(to_web(piece["points"][vertex]))
        mesh["normal"].append(to_web(normal))
        mesh["uv"].append(np.stack((uv[:, 0], 1 - uv[:, 1]), 1))
        mesh["joints"].append(joints[vertex])
        mesh["weights"].append(weights[vertex])
        mesh["zone"].append(np.full(len(vertex), piece["zone"], np.uint8))
        for other in others:
            moved = other.pieces[index]["points"]
            if len(moved) != len(piece["points"]):
                sys.exit(f"Piece {index} of {piece['part']} has {len(piece['points'])} points, but {len(moved)} for {other.variant}")
            mesh["keys"].setdefault(":".join(other.variant), []).append(to_web((moved - piece["points"])[vertex]))

    binary, layout = bytearray(), []
    def store(array):
        start = len(binary)
        binary.extend(array.tobytes())
        return [start, len(array)]

    for name, mesh in meshes.items():
        keys = {key: np.concatenate(moves) for key, moves in mesh["keys"].items()}
        layout.append({
            "name": name,
            "index": store(np.concatenate(mesh["index"]).astype(np.uint32)),
            **{field: store(np.concatenate(mesh[field]).astype(kind)) for field, kind in (("position", np.float32), ("normal", np.float32), ("uv", np.float32), ("joints", np.uint8), ("weights", np.float32), ("zone", np.uint8))},
            "keys": {key: store(moves.astype(np.float32)) for key, moves in keys.items() if np.abs(moves).max() > SMALLEST},
        })
        print(f"BUILT {detail} {name}: {len(np.concatenate(mesh['index'])) // 3} triangles, {mesh['count']} points")

    place = lambda at: [round(v, 5) for v in to_web(np.array([at]))[0].tolist()]
    def bones(each):
        own = [{"name": name, "parent": person.SKELETON[name][0], "at": place(each.joints[name])} for name in avatar.BONES] if settings.get("skeleton") else []
        for bone in each.chains:
            spring = dict(bone["spring"])
            if "tip" in spring:
                spring["tip"] = place(spring["tip"])
            own.append({"name": bone["name"], "parent": bone["parent"], "at": place(bone["at"]), "spring": spring})
        return own
    average = bones(kit)
    moved = {}
    for other in others:
        if other.variant[0] == "shape":
            moved[other.variant[1]] = [{"at": bone["at"], **({"tip": bone["spring"]["tip"]} if "tip" in bone.get("spring", {}) else {})} for bone in bones(other)]
    (folder / f"{detail}.bin").write_bytes(binary)
    (folder / f"{detail}.json").write_text(json.dumps({
        "doubleSided": kit.double_sided, "meshes": layout,
        "rig": {"zones": kit.zones, "order": [bone["name"] for bone in kit.chains], "bones": average, "shapes": moved, **settings.get("extras", {})},
    }))


def main():
    job = json.loads(sys.argv[sys.argv.index("--") + 1])
    folder, source = pathlib.Path(job["output"]), pathlib.Path(job["source"])
    for detail in job.get("details", shared["DETAILS"]):
        shared["reset"]()
        script = runpy.run_path(str(source))
        settings = script.get("SETTINGS", {})
        kit = avatar.AvatarKit(detail)
        script["build"](kit)
        masters = kit.masters
        others = []
        for variant in avatar.variants(settings):
            other = avatar.AvatarKit(detail, variant, kit)
            script["build"](other)
            if len(other.pieces) != len(kit.pieces):
                sys.exit(f"{variant} has {len(other.pieces)} pieces, not {len(kit.pieces)}")
            others.append(other)
            for obj in other.masters:
                bpy.data.objects.remove(obj)
        texture = script["TEXTURES"][detail]
        shared["unwrap"](masters, texture)
        target = shared["joined"](masters, "bake")
        for obj in masters:
            obj.hide_render = True
        if job.get("bake", True):
            shared["bake"](target, texture, folder, detail, settings.get("reach", 0.12))
        bpy.data.objects.remove(target)
        write(kit, others, folder, detail, settings)


main()
