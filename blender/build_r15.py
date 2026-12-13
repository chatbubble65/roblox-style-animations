"""Blocky 15-part avatar (elbows, wrists, knees, ankles) with two outfits on one rig.

Run:
    .venv/bin/python blender/build_r15.py [--out public/models/star.glb] [--blend blender/out/star.blend]

Writes the .glb and an embedded-JSON copy (.gltf.json) for artifact hosting.

Rig conventions (same as build_character.py):
  * every bone points straight up with zero roll -> identity rest rotation in Three.js
  * the avatar faces +Z in Three.js (-Y in Blender)
  * every part is skinned 100% to one bone (rigid blocky parts)

Meshes (toggle visibility in Three.js to change outfits):
  Body          head, face, hair-less skin parts (forearms, hands)
  OutfitDefault blue shirt / green pants starter look
  OutfitStar    fedora, sequin jacket, white shirt, single glove, black pants,
                white socks, glossy loafers, hair
"""
import argparse
import math
import sys

import bpy
import bmesh
from mathutils import Matrix, Vector

# ---------------------------------------------------------------- skeleton
# name: (pivot xyz in Blender coords, parent)
BONES = {
    "Root":          ((0, 0, 0), None),
    "LowerTorso":    ((0, 0, 2.0), "Root"),
    "UpperTorso":    ((0, 0, 2.4), "LowerTorso"),
    "Head":          ((0, 0, 4.0), "UpperTorso"),
    "LeftUpperArm":  ((1.5, 0, 3.75), "UpperTorso"),
    "LeftLowerArm":  ((1.5, 0, 3.0), "LeftUpperArm"),
    "LeftHand":      ((1.5, 0, 2.35), "LeftLowerArm"),
    "RightUpperArm": ((-1.5, 0, 3.75), "UpperTorso"),
    "RightLowerArm": ((-1.5, 0, 3.0), "RightUpperArm"),
    "RightHand":     ((-1.5, 0, 2.35), "RightLowerArm"),
    "LeftUpperLeg":  ((0.5, 0, 2.0), "LowerTorso"),
    "LeftLowerLeg":  ((0.5, 0, 1.0), "LeftUpperLeg"),
    "LeftFoot":      ((0.5, 0, 0.3), "LeftLowerLeg"),
    "RightUpperLeg": ((-0.5, 0, 2.0), "LowerTorso"),
    "RightLowerLeg": ((-0.5, 0, 1.0), "RightUpperLeg"),
    "RightFoot":     ((-0.5, 0, 0.3), "RightLowerLeg"),
}

# ---------------------------------------------------------------- materials
# name: (base color, roughness, metallic)
MATS = {
    "Skin":     ((0.96, 0.80, 0.26), 0.55, 0.0),
    "Face":     ((0.03, 0.03, 0.04), 0.4, 0.0),
    "EyeShine": ((1.0, 1.0, 1.0), 0.3, 0.0),
    "Shirt":    ((0.13, 0.45, 0.85), 0.6, 0.0),
    "Pants":    ((0.20, 0.62, 0.30), 0.6, 0.0),
    "Sequin":   ((0.03, 0.03, 0.035), 0.28, 0.75),   # jacket; Three.js adds a sparkle map
    "BlackCloth": ((0.025, 0.025, 0.03), 0.65, 0.0),
    "White":    ((0.92, 0.92, 0.95), 0.5, 0.0),
    "Glove":    ((0.95, 0.95, 1.0), 0.22, 0.55),    # sparkly glove; Three.js adds a sparkle map
    "Shoe":     ((0.015, 0.015, 0.02), 0.12, 0.2),
    "Hat":      ((0.03, 0.03, 0.035), 0.5, 0.0),
    "HatBand":  ((0.95, 0.95, 0.95), 0.45, 0.0),
    "Hair":     ((0.02, 0.015, 0.012), 0.45, 0.0),
}
MAT_NAMES = list(MATS)


def make_materials():
    out = []
    for name, (col, rough, metal) in MATS.items():
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        b = m.node_tree.nodes.get("Principled BSDF")
        b.inputs["Base Color"].default_value = (*col, 1.0)
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metal
        out.append(m)
    return out


# ---------------------------------------------------------------- geometry helpers
class Builder:
    """Collects boxes/cylinders into one bmesh, each part skinned to one bone."""

    def __init__(self):
        self.bm = bmesh.new()
        self.deform = self.bm.verts.layers.deform.verify()
        self.uv = self.bm.loops.layers.uv.verify()
        self.groups = {}

    def _finish(self, verts, mat, bone, bevel, rot=None, pivot=(0, 0, 0)):
        bm = self.bm
        if rot is not None:
            m = Matrix.Translation(Vector(pivot)) @ rot @ Matrix.Translation(-Vector(pivot))
            for v in verts:
                v.co = m @ v.co
        faces = list({f for v in verts for f in v.link_faces})
        for f in faces:
            f.material_index = MAT_NAMES.index(mat)
            f.smooth = False
        if bevel:
            edges = list({e for f in faces for e in f.edges})
            res = bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=2, affect="EDGES", profile=0.5)
            faces = [f for f in faces if f.is_valid] + list(res.get("faces", []))
            for f in faces:
                f.material_index = MAT_NAMES.index(mat)
                f.smooth = False
        gi = self.groups.setdefault(bone, len(self.groups))
        for v in {v for f in faces for v in f.verts}:
            v[self.deform][gi] = 1.0

    def box(self, center, size, mat, bone, bevel=0.05, rot=None, pivot=None):
        geom = bmesh.ops.create_cube(self.bm, size=1.0, calc_uvs=True)
        verts = geom["verts"]
        for v in verts:
            v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2])) + Vector(center)
        bevel = min(bevel, min(size) * 0.3)
        self._finish(verts, mat, bone, bevel, rot, pivot or center)

    def cyl(self, center, radius, depth, mat, bone, segments=28, rot=None, pivot=None, radius_top=None):
        geom = bmesh.ops.create_cone(self.bm, cap_ends=True, segments=segments, radius1=radius,
                                     radius2=radius_top if radius_top is not None else radius,
                                     depth=depth, calc_uvs=True)
        verts = geom["verts"]
        for v in verts:
            v.co += Vector(center)
        self._finish(verts, mat, bone, 0.0, rot, pivot or center)

    def to_object(self, name, rig, materials):
        me = bpy.data.meshes.new(name)
        self.bm.to_mesh(me)
        self.bm.free()
        for m in materials:
            me.materials.append(m)
        obj = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(obj)
        for bone, _gi in sorted(self.groups.items(), key=lambda kv: kv[1]):
            obj.vertex_groups.new(name=bone)
        obj.parent = rig
        mod = obj.modifiers.new("Armature", "ARMATURE")
        mod.object = rig
        return obj


FRONT = -1  # Blender -Y is the avatar's front


def limb_x(side):
    return 1.5 if side == "Left" else -1.5


def leg_x(side):
    return 0.5 if side == "Left" else -0.5


# ---------------------------------------------------------------- parts
def build_body(b):
    # Head with a classic rounded-block feel.
    b.box((0, 0, 4.62), (1.22, 1.22, 1.22), "Skin", "Head", bevel=0.16)
    b.box((0, 0, 4.06), (0.55, 0.55, 0.16), "Skin", "Head", bevel=0.03)  # neck
    fy = FRONT * 0.62
    # Eyes: tall rounded ovals with a highlight.
    for ex in (-0.22, 0.22):
        b.box((ex, fy, 4.72), (0.15, 0.04, 0.27), "Face", "Head", bevel=0.05)
        b.box((ex + 0.03, fy - 0.022, 4.79), (0.05, 0.02, 0.07), "EyeShine", "Head", bevel=0.012)
    # Confident smirk built from small blocks.
    for sx, sz, w in ((-0.22, 4.42, 0.1), (-0.11, 4.37, 0.12), (0.02, 4.36, 0.14), (0.15, 4.39, 0.12), (0.25, 4.46, 0.1)):
        b.box((sx, fy, sz), (w, 0.04, 0.07), "Face", "Head", bevel=0.015)
    # Forearms + hands (skin) for both outfits; outfits cover what they need.
    for side in ("Left", "Right"):
        x = limb_x(side)
        b.box((x, 0, 2.675), (0.94, 0.94, 0.65), "Skin", f"{side}LowerArm", bevel=0.05)
        b.box((x, 0, 2.17), (0.9, 0.9, 0.36), "Skin", f"{side}Hand", bevel=0.08)


def build_default(b):
    b.box((0, 0, 3.2), (2.0, 1.0, 1.6), "Shirt", "UpperTorso")
    b.box((0, 0, 2.2), (1.98, 0.98, 0.42), "Pants", "LowerTorso")
    for side in ("Left", "Right"):
        x, lx = limb_x(side), leg_x(side)
        b.box((x, 0, 3.5), (1.0, 1.0, 1.0), "Shirt", f"{side}UpperArm")
        b.box((lx, 0, 1.5), (1.0, 1.0, 1.0), "Pants", f"{side}UpperLeg")
        b.box((lx, 0, 0.65), (0.96, 0.96, 0.7), "Pants", f"{side}LowerLeg")
        b.box((lx, FRONT * 0.08, 0.15), (1.0, 1.15, 0.3), "Pants", f"{side}Foot")


def build_star(b):
    # Jacket: sequin black over the upper torso, with a white shirt + collar showing.
    b.box((0, 0, 3.2), (2.04, 1.04, 1.62), "Sequin", "UpperTorso")
    b.box((0, FRONT * 0.525, 3.42), (0.5, 0.04, 1.1), "White", "UpperTorso", bevel=0.02)  # shirt V
    for sx in (-0.33, 0.33):  # lapels
        b.box((sx, FRONT * 0.535, 3.55), (0.16, 0.04, 0.85), "BlackCloth", "UpperTorso", bevel=0.02)
    b.box((0, 0, 4.0), (1.05, 0.7, 0.12), "White", "UpperTorso", bevel=0.03)  # collar
    # Pants + belt.
    b.box((0, 0, 2.2), (2.0, 1.0, 0.42), "BlackCloth", "LowerTorso")
    b.box((0, 0, 2.36), (2.02, 1.02, 0.1), "Shoe", "LowerTorso", bevel=0.02)
    for side in ("Left", "Right"):
        x, lx = limb_x(side), leg_x(side)
        b.box((x, 0, 3.5), (1.04, 1.04, 1.02), "Sequin", f"{side}UpperArm")
        b.box((x, 0, 2.7), (1.0, 1.0, 0.62), "Sequin", f"{side}LowerArm")
        b.box((x, 0, 2.38), (0.98, 0.98, 0.07), "White", f"{side}LowerArm", bevel=0.02)  # cuff
        b.box((lx, 0, 1.5), (1.02, 1.02, 1.0), "BlackCloth", f"{side}UpperLeg")
        b.box((lx, 0, 0.74), (0.98, 0.98, 0.52), "BlackCloth", f"{side}LowerLeg")   # high-water pants
        b.box((lx, 0, 0.4), (0.9, 0.9, 0.2), "White", f"{side}LowerLeg", bevel=0.03)  # white socks
        b.box((lx, FRONT * 0.12, 0.15), (0.98, 1.25, 0.3), "Shoe", f"{side}Foot", bevel=0.08)
    # The single glove (right hand).
    b.box((-1.5, 0, 2.17), (0.95, 0.95, 0.4), "Glove", "RightHand", bevel=0.09)
    # Hair under the hat: back + one front curl.
    b.box((0, 0.22, 4.98), (1.28, 0.86, 0.5), "Hair", "Head", bevel=0.1)
    b.box((0.38, FRONT * 0.64, 4.98), (0.1, 0.06, 0.32), "Hair", "Head", bevel=0.02)
    # Fedora, tilted forward and slightly to the side.
    tilt = Matrix.Rotation(math.radians(12), 4, "X") @ Matrix.Rotation(math.radians(-7), 4, "Y")
    pivot = (0, 0, 5.2)
    b.cyl((0, 0, 5.2), 1.0, 0.07, "Hat", "Head", rot=tilt, pivot=pivot)                    # brim
    b.cyl((0, 0, 5.47), 0.64, 0.5, "Hat", "Head", rot=tilt, pivot=pivot, radius_top=0.56)  # crown
    b.cyl((0, 0, 5.3), 0.655, 0.13, "HatBand", "Head", rot=tilt, pivot=pivot)              # band
    b.box((0, 0, 5.71), (0.5, 0.95, 0.06), "Hat", "Head", bevel=0.0, rot=tilt, pivot=pivot)  # crease


# ---------------------------------------------------------------- scene
def build_armature():
    arm = bpy.data.armatures.new("Rig")
    rig = bpy.data.objects.new("Avatar", arm)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    for name, (head, _p) in BONES.items():
        eb = arm.edit_bones.new(name)
        eb.head = head
        eb.tail = (head[0], head[1], head[2] + 0.4)
        eb.roll = 0.0
    for name, (_h, parent) in BONES.items():
        if parent:
            arm.edit_bones[name].parent = arm.edit_bones[parent]
    bpy.ops.object.mode_set(mode="OBJECT")
    return rig


def glb_to_embedded_gltf(glb_path, out_path):
    import base64, json, struct
    data = open(glb_path, "rb").read()
    assert data[:4] == b"glTF"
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
    p.add_argument("--out", default="public/models/star.glb")
    p.add_argument("--json", default="public/models/star.gltf.json")
    p.add_argument("--blend", default=None)
    a = p.parse_args(argv)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    rig = build_armature()
    mats = make_materials()
    for name, fn in (("Body", build_body), ("OutfitDefault", build_default), ("OutfitStar", build_star)):
        b = Builder()
        fn(b)
        b.to_object(name, rig, mats)
    if a.blend:
        bpy.ops.wm.save_as_mainfile(filepath=a.blend)
    bpy.ops.export_scene.gltf(filepath=a.out, export_format="GLB", export_yup=True,
                              export_skins=True, export_animations=False)
    print(f"Exported {a.out}")
    if a.json:
        glb_to_embedded_gltf(a.out, a.json)
        print(f"Exported {a.json}")


if __name__ == "__main__":
    main(sys.argv[1:])
