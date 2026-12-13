"""Build a blocky, rigged avatar in Blender and export it as GLB for Three.js.

Run (headless, Blender-as-a-Python-module):
    .venv/bin/python blender/build_character.py [--out public/models/character.glb] [--blend out.blend]

Rig conventions (the Three.js animation code relies on these):
  * Every bone points straight up (+Z in Blender) with zero roll, so after the
    glTF Y-up conversion every bone's rest rotation is identity. Animations can
    then set absolute rotations: rotation.x swings a limb forward/back,
    rotation.z raises it sideways, rotation.y twists.
  * Each bone's head sits on the joint pivot (neck, shoulders, hips).
  * Each body part is skinned 100% to one bone, so parts move rigidly
    like a classic blocky avatar.
Bone names: Root, Torso, Head, LeftArm, RightArm, LeftLeg, RightLeg
(no dots: Three.js strips them from node names)
"""
import argparse
import sys

import bpy
import bmesh
from mathutils import Vector

# ---------------------------------------------------------------- settings
# Proportions in studs-ish units (1 unit = 1 m in Blender / glTF).
TORSO = (2.0, 1.0, 2.0)     # width (x), depth (y), height (z)
LIMB = (1.0, 1.0, 2.0)
HEAD = (1.2, 1.2, 1.2)
LEG_TOP = 2.0               # legs occupy z 0..2, torso 2..4, head above

COLORS = {                  # base colors, linear-ish sRGB
    "Skin":  (0.96, 0.80, 0.26, 1.0),
    "Shirt": (0.13, 0.45, 0.85, 1.0),
    "Pants": (0.20, 0.62, 0.30, 1.0),
    "Face":  (0.08, 0.08, 0.10, 1.0),
}

# name: (bone head (pivot), size, center, material, bone parent)
PARTS = {
    "Torso": ((0, 0, LEG_TOP), TORSO, (0, 0, LEG_TOP + 1.0), "Shirt", "Root"),
    "Head":  ((0, 0, LEG_TOP + 2.0), HEAD, (0, 0, LEG_TOP + 2.0 + HEAD[2] / 2), "Skin", "Torso"),
    "LeftArm": ((1.5, 0, LEG_TOP + 1.75), LIMB, (1.5, 0, LEG_TOP + 1.0), "Skin", "Torso"),
    "RightArm": ((-1.5, 0, LEG_TOP + 1.75), LIMB, (-1.5, 0, LEG_TOP + 1.0), "Skin", "Torso"),
    "LeftLeg": ((0.5, 0, LEG_TOP), LIMB, (0.5, 0, LEG_TOP / 2), "Pants", "Torso"),
    "RightLeg": ((-0.5, 0, LEG_TOP), LIMB, (-0.5, 0, LEG_TOP / 2), "Pants", "Torso"),
}
# Shirt sleeves: top part of each arm gets the shirt color.
SLEEVE = 0.7


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def material(name):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = COLORS[name]
    bsdf.inputs["Roughness"].default_value = 0.55
    return mat


def bevelled_box(bm, center, size, mat_index, bevel=0.06):
    """Add a slightly bevelled box to bm; return its new faces."""
    geom = bmesh.ops.create_cube(bm, size=1.0)
    verts = geom["verts"]
    for v in verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2])) + Vector(center)
    faces = list({f for v in verts for f in v.link_faces})
    for f in faces:
        f.material_index = mat_index
    edges = list({e for f in faces for e in f.edges})
    res = bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=2, affect="EDGES", profile=0.5)
    faces = [f for f in faces if f.is_valid] + list(res.get("faces", []))
    for f in faces:
        f.material_index = mat_index
    return faces


def build_armature():
    arm_data = bpy.data.armatures.new("Rig")
    rig = bpy.data.objects.new("Avatar", arm_data)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm_data.edit_bones
    root = eb.new("Root")
    root.head, root.tail, root.roll = (0, 0, 0), (0, 0, 0.5), 0.0
    for name, (head, *_rest, parent) in PARTS.items():
        b = eb.new(name)
        b.head = head
        b.tail = (head[0], head[1], head[2] + 0.5)   # straight up, zero roll
        b.roll = 0.0
    for name, (*_r, parent) in PARTS.items():
        eb[name].parent = eb[parent]
        eb[name].use_connect = False
    bpy.ops.object.mode_set(mode="OBJECT")
    return rig


def build_mesh(rig):
    mats = [material(n) for n in COLORS]
    idx = {n: i for i, n in enumerate(COLORS)}
    me = bpy.data.meshes.new("AvatarMesh")
    obj = bpy.data.objects.new("AvatarMesh", me)
    bpy.context.scene.collection.objects.link(obj)
    for m in mats:
        me.materials.append(m)

    bm = bmesh.new()
    deform = bm.verts.layers.deform.verify()
    groups = {}

    def assign(faces, bone):
        gi = groups.setdefault(bone, len(groups))
        for v in {v for f in faces for v in f.verts}:
            v[deform][gi] = 1.0

    for name, (_head, size, center, mat, _parent) in PARTS.items():
        if name.endswith("Arm"):
            # Sleeve (shirt) + hand/forearm (skin) as two boxes on one bone.
            top = center[2] + size[2] / 2
            s_h = size[2] * SLEEVE
            assign(bevelled_box(bm, (center[0], 0, top - s_h / 2), (size[0], size[1], s_h), idx["Shirt"]), name)
            a_h = size[2] - s_h
            assign(bevelled_box(bm, (center[0], 0, top - s_h - a_h / 2), (size[0] * 0.98, size[1] * 0.98, a_h), idx["Skin"]), name)
        else:
            assign(bevelled_box(bm, center, size, idx[mat], bevel=0.12 if name == "Head" else 0.06), name)

    # Simple face: two eyes + smile as thin boxes on the head's front (-Y is the front).
    hz = LEG_TOP + 2.0 + HEAD[2] / 2
    fy = -HEAD[1] / 2 - 0.01
    for ex in (-0.22, 0.22):
        assign(bevelled_box(bm, (ex, fy, hz + 0.12), (0.12, 0.04, 0.22), idx["Face"], bevel=0.015), "Head")
    for sx, sz in ((-0.24, -0.16), (-0.12, -0.22), (0.0, -0.24), (0.12, -0.22), (0.24, -0.16)):
        assign(bevelled_box(bm, (sx, fy, hz + sz), (0.13, 0.04, 0.07), idx["Face"], bevel=0.015), "Head")

    bm.to_mesh(me)
    bm.free()
    for bone, gi in sorted(groups.items(), key=lambda kv: kv[1]):
        obj.vertex_groups.new(name=bone)
    for poly in me.polygons:
        poly.use_smooth = False

    obj.parent = rig
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = rig
    return obj


def export(path, fmt="GLB"):
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format=fmt,
        export_yup=True,
        export_skins=True,
        export_animations=False,   # animations are authored in Three.js
        export_apply=False,
    )


def glb_to_embedded_gltf(glb_path, out_path):
    """Rewrite a .glb as glTF JSON with its binary buffer inlined as a data URI."""
    import base64, json, struct
    data = open(glb_path, "rb").read()
    magic, _ver, _len = struct.unpack_from("<4sII", data, 0)
    assert magic == b"glTF", "not a GLB file"
    off, doc, binary = 12, None, b""
    while off < len(data):
        clen, ctype = struct.unpack_from("<I4s", data, off)
        chunk = data[off + 8: off + 8 + clen]
        if ctype == b"JSON":
            doc = json.loads(chunk)
        elif ctype == b"BIN\x00":
            binary = chunk
        off += 8 + clen
    doc["buffers"][0]["uri"] = "data:application/octet-stream;base64," + base64.b64encode(binary).decode()
    with open(out_path, "w") as f:
        json.dump(doc, f, separators=(",", ":"))


def main(argv):
    p = argparse.ArgumentParser()
    p.add_argument("--out", default="public/models/character.glb")
    p.add_argument("--json", default="public/models/character.gltf.json",
                   help="also export embedded glTF JSON ('' to skip)")
    p.add_argument("--blend", default=None, help="also save a .blend file")
    a = p.parse_args(argv)
    reset_scene()
    rig = build_armature()
    build_mesh(rig)
    if a.blend:
        bpy.ops.wm.save_as_mainfile(filepath=a.blend)
    export(a.out)
    print(f"Exported {a.out}")
    # Same model as embedded-JSON glTF: the web viewer loads this one, because
    # artifact hosting serves .json files but not .glb.
    if a.json:
        glb_to_embedded_gltf(a.out, a.json)
        print(f"Exported {a.json}")


if __name__ == "__main__":
    main(sys.argv[1:])
