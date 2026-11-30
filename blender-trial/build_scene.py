#!/usr/bin/env python3
"""Blender trial: karakter 2.5D (mesh pipih ber-armature) di dunia 3D.
Hero teal + topi putih, teman mustard + rambut hitam.
Animasi prosedural: walk cycle -> berhenti -> hero menunjuk -> teman melambai/tertawa.
Render: Eevee Next, 1080x1920, 30fps, 240 frame (8 dtk).
"""
import bpy
import math
import random
from mathutils import Vector

random.seed(42)

# ---------------------------------------------------------------- setup
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for coll in (bpy.data.meshes, bpy.data.curves, bpy.data.armatures, bpy.data.cameras, bpy.data.lights):
    pass  # orphan purge below
bpy.ops.outliner.orphans_purge(do_recursive=True)

scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE_NEXT'
scene.render.resolution_x = 1080
scene.render.resolution_y = 1920
scene.render.resolution_percentage = 100
scene.render.fps = 30
scene.frame_start = 1
scene.frame_end = 240
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = '/home/hatch/workspace/blender-trial/out/frames/f_'
scene.eevee.taa_render_samples = 16
scene.view_settings.view_transform = 'Filmic'
scene.view_settings.look = 'Medium High Contrast'
scene.render.film_transparent = False

FPS = 30
FRAMES = 240

# ---------------------------------------------------------------- materials
def mat(name, color, rough=0.85, metallic=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*color, 1.0)
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metallic
    m.diffuse_color = (*color, 1.0)
    return m

M_BLACK  = mat('outline_black', (0.02, 0.02, 0.02), 0.9)
M_SKIN   = mat('skin',   (0.98, 0.74, 0.52), 0.7)
M_TEAL   = mat('teal',   (0.00, 0.44, 0.50), 0.7)
M_MUST   = mat('mustard',(0.92, 0.56, 0.02), 0.7)
M_WHITE  = mat('white',  (0.97, 0.97, 0.97), 0.6)
M_HAIR   = mat('hair',   (0.05, 0.04, 0.04), 0.85)
M_PANTS  = mat('pants',  (0.16, 0.18, 0.28), 0.85)
M_SHOE   = mat('shoe',   (0.25, 0.15, 0.08), 0.8)
M_TRUNK  = mat('trunk',  (0.42, 0.28, 0.16), 0.95)
M_LEAF1  = mat('leaf1',  (0.08, 0.45, 0.15), 0.9)
M_LEAF2  = mat('leaf2',  (0.04, 0.34, 0.11), 0.9)
M_LEAF3  = mat('leaf3',  (0.18, 0.55, 0.16), 0.9)
M_WATER  = mat('water',  (0.13, 0.55, 0.80), 0.08)
M_SAND   = mat('sand',   (0.92, 0.82, 0.58), 0.95)
M_CLOUD  = mat('cloud',  (1.00, 1.00, 1.00), 1.0)
M_HILL   = mat('hill',   (0.45, 0.62, 0.55), 1.0)
M_HILL2  = mat('hill2',  (0.55, 0.68, 0.60), 1.0)

def ground_mat():
    m = bpy.data.materials.new('ground')
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = 0.95
    tex = nt.nodes.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value = 2.2
    tex.inputs['Detail'].default_value = 3.0
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.35
    ramp.color_ramp.elements[0].color = (0.22, 0.55, 0.20, 1)
    ramp.color_ramp.elements[1].position = 0.75
    ramp.color_ramp.elements[1].color = (0.38, 0.68, 0.26, 1)
    nt.links.new(tex.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bsdf.inputs['Base Color'])
    m.diffuse_color = (0.30, 0.60, 0.22, 1)
    return m

# ---------------------------------------------------------------- world / sky
world = bpy.data.worlds['World']
world.use_nodes = True
wnt = world.node_tree
bg = wnt.nodes['Background']
tc = wnt.nodes.new('ShaderNodeTexCoord')
sep = wnt.nodes.new('ShaderNodeSeparateXYZ')
ramp = wnt.nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].position = 0.42
ramp.color_ramp.elements[0].color = (0.82, 0.90, 1.00, 1)   # horizon
ramp.color_ramp.elements[1].position = 0.58
ramp.color_ramp.elements[1].color = (0.22, 0.52, 0.95, 1)   # zenith
wnt.links.new(tc.outputs['Window'], sep.inputs['Vector'])
wnt.links.new(sep.outputs['Y'], ramp.inputs['Fac'])
wnt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
bg.inputs['Strength'].default_value = 0.85

sun = bpy.data.objects.new('Sun', bpy.data.lights.new('Sun', 'SUN'))
sun.data.energy = 2.4
sun.data.angle = 0.35
sun.rotation_euler = (math.radians(52), math.radians(8), math.radians(-28))
scene.collection.objects.link(sun)
amb = bpy.data.objects.new('Hemi', bpy.data.lights.new('Hemi', 'SUN'))
amb.data.energy = 0.35
amb.rotation_euler = (math.radians(-40), 0, math.radians(150))
scene.collection.objects.link(amb)

# ---------------------------------------------------------------- primitives
def add_mesh(obj_type, name, loc, scale, material, rot=(0, 0, 0), smooth=False):
    if obj_type == 'sphere':
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, location=loc)
    elif obj_type == 'cube':
        bpy.ops.mesh.primitive_cube_add(location=loc)
    elif obj_type == 'cylinder':
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, location=loc)
    elif obj_type == 'cone':
        bpy.ops.mesh.primitive_cone_add(vertices=20, location=loc)
    elif obj_type == 'plane':
        bpy.ops.mesh.primitive_plane_add(location=loc)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = scale
    ob.rotation_euler = rot
    if material:
        ob.data.materials.append(material)
    if smooth:
        for p in ob.data.polygons:
            p.use_smooth = True
    return ob

def flat_part(name, kind, loc, dims, material, outline=True):
    """Mesh pipih 2.5D (kedalaman tipis di Y) + salinan outline hitam di belakang."""
    group = []
    if outline:
        o = add_mesh(kind, name + '_ol', (loc[0], loc[1] + 0.018, loc[2]),
                     (dims[0] * 1.10, dims[1], dims[2] * 1.07), M_BLACK, smooth=True)
        group.append(o)
    m = add_mesh(kind, name, loc, dims, material, smooth=True)
    group.append(m)
    return group

DEPTH = 0.085  # setengah kedalaman karakter (pipih)

# ---------------------------------------------------------------- environment
ground = add_mesh('plane', 'Ground', (0, 6, 0), (30, 22, 1), ground_mat())
pond = add_mesh('plane', 'Pond', (3.6, 2.6, 0.02), (2.6, 1.5, 1), M_WATER)
pond.rotation_euler = (0, 0, math.radians(12))
shine1 = add_mesh('sphere', 'PondShine1', (3.0, 2.2, 0.05), (0.55, 0.28, 0.012), M_WHITE)
shine2 = add_mesh('sphere', 'PondShine2', (4.3, 3.1, 0.05), (0.38, 0.20, 0.012), M_WHITE)
path = add_mesh('plane', 'Path', (-0.4, -0.9, 0.012), (7.5, 0.85, 1), M_SAND)
path.rotation_euler = (0, 0, math.radians(-4))

hills = []
for i, (x, y, s, m) in enumerate([(-9, 16, (9, 3.5, 3.2), M_HILL), (7, 18, (11, 4, 3.8), M_HILL2),
                                  (0, 21, (13, 4.5, 4.4), M_HILL)]):
    hills.append(add_mesh('sphere', f'Hill{i}', (x, y, -0.6), s, m))

trees = []  # (canopy_group_objects, phase)
def make_tree(x, y, s, leafmat):
    trunk = add_mesh('cylinder', 'Trunk', (x, y, 0.75 * s), (0.14 * s, 0.14 * s, 0.75 * s), M_TRUNK)
    canopy = []
    for dx, dy, dz, r in [(0, 0, 1.95, 0.95), (-0.55, 0.1, 1.55, 0.66), (0.55, -0.08, 1.6, 0.70), (0.1, 0, 2.45, 0.62)]:
        canopy.append(add_mesh('sphere', 'Canopy', (x + dx * s, y + dy * s, dz * s),
                               (r * s, r * s * 0.82, r * s), leafmat))
    return canopy

tree_canopies = []
for (x, y, s, lm) in [(-4.6, 3.4, 1.15, M_LEAF1), (5.6, 4.6, 1.35, M_LEAF2), (-6.4, 6.5, 1.5, M_LEAF3),
                      (7.6, 7.5, 1.1, M_LEAF1), (-2.8, 8.6, 1.25, M_LEAF2), (3.4, 9.6, 1.45, M_LEAF3),
                      (9.2, 2.2, 0.95, M_LEAF3)]:
    tree_canopies.append((make_tree(x, y, s, lm), random.uniform(0, 6.28), (x, y)))

clouds = []
for i, (x, y, z, s) in enumerate([(-7, 9, 6.4, 1.2), (4.5, 11, 7.4, 1.6), (10.5, 8, 5.8, 0.9), (-1.5, 13, 8.2, 1.35)]):
    parts = []
    for dx, dz, r in [(0, 0, 0.62), (-0.75, -0.08, 0.45), (0.78, -0.05, 0.48), (0.15, 0.22, 0.5)]:
        parts.append(add_mesh('sphere', f'Cloud{i}', (x + dx * s, y, z + dz * s), (r * s, r * s * 0.7, r * s * 0.45), M_CLOUD, smooth=True))
    clouds.append((parts, x))

flower_mats = [mat('fl_r', (0.95, 0.3, 0.35)), mat('fl_y', (0.98, 0.85, 0.2)), mat('fl_w', (0.98, 0.98, 0.98)), mat('fl_p', (0.85, 0.45, 0.9))]
for i in range(26):
    fx, fy = random.uniform(-7.5, 8.5), random.uniform(-2.4, 5.5)
    if abs(fy + 0.9) < 0.8:
        continue
    add_mesh('sphere', f'Flower{i}', (fx, fy, 0.07), (0.055, 0.055, 0.055), random.choice(flower_mats), smooth=True)

# ---------------------------------------------------------------- characters
def build_character(name, body_mat, head_extra):
    """Return dict with armature + pose bones. Character faces -Y, walks +X."""
    arm_data = bpy.data.armatures.new(name + '_Arm')
    arm = bpy.data.objects.new(name, arm_data)
    scene.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_data.edit_bones
    def bone(n, head, tail, parent=None):
        b = eb.new(n)
        b.head = head
        b.tail = tail
        if parent:
            b.parent = eb[parent]
        return b
    bone('hips',   (0, 0, 0.86), (0, 0, 1.00))
    bone('spine',  (0, 0, 1.00), (0, 0, 1.30), 'hips')
    bone('head',   (0, 0, 1.30), (0, 0, 1.66), 'spine')
    bone('armL',   (0.30, 0, 1.26), (0.36, 0, 0.99), 'spine')
    bone('foreL',  (0.36, 0, 0.99), (0.38, 0, 0.74), 'armL')
    bone('armR',   (-0.30, 0, 1.26), (-0.36, 0, 0.99), 'spine')
    bone('foreR',  (-0.36, 0, 0.99), (-0.38, 0, 0.74), 'armR')
    bone('legL',   (0.12, 0, 0.88), (0.12, 0, 0.52), 'hips')
    bone('shinL',  (0.12, 0, 0.52), (0.12, 0, 0.16), 'legL')
    bone('legR',   (-0.12, 0, 0.88), (-0.12, 0, 0.52), 'hips')
    bone('shinR',  (-0.12, 0, 0.52), (-0.12, 0, 0.16), 'legR')
    bpy.ops.object.mode_set(mode='OBJECT')

    def attach(objs, bone_name):
        # Official operator path: manual parent_bone + matrix_parent_inverse
        # double-transforms (Blender bakes local on assignment). keep_transform
        # preserves each part's world placement exactly.
        arm_data.bones.active = arm_data.bones[bone_name]
        for ob in objs:
            bpy.ops.object.select_all(action='DESELECT')
            arm.select_set(True)
            ob.select_set(True)
            bpy.context.view_layer.objects.active = arm
            bpy.ops.object.parent_set(type='BONE', keep_transform=True)
        bpy.ops.object.select_all(action='DESELECT')

    # head + face (head bone)
    attach(flat_part(name + '_Head', 'sphere', (0, 0, 1.50), (0.335, DEPTH, 0.355), M_SKIN), 'head')
    for sx in (1, -1):
        eye = add_mesh('sphere', name + '_Eye', (0.115 * sx, -0.155, 1.55), (0.034, 0.02, 0.046), M_BLACK, smooth=True)
        attach([eye], 'head')
    mouth = add_mesh('sphere', name + '_Mouth', (0, -0.163, 1.415), (0.055, 0.012, 0.02), M_BLACK, smooth=True)
    attach([mouth], 'head')
    if head_extra == 'cap':
        cap = add_mesh('sphere', name + '_Cap', (0, 0.012, 1.615), (0.345, DEPTH + 0.012, 0.20), M_WHITE, smooth=True)
        brim = add_mesh('sphere', name + '_Brim', (0, -0.27, 1.615), (0.175, 0.10, 0.028), M_WHITE, smooth=True)
        attach([cap, brim], 'head')
    elif head_extra == 'hair':
        hair = add_mesh('sphere', name + '_Hair', (0, 0.045, 1.60), (0.35, DEPTH + 0.015, 0.235), M_HAIR, smooth=True)
        attach([hair], 'head')
    # body capsule (spine) + buttons
    attach(flat_part(name + '_Body', 'sphere', (0, 0, 1.06), (0.295, DEPTH, 0.335), body_mat), 'spine')
    for bz in (1.13, 0.99):
        btn = add_mesh('cylinder', name + '_Btn', (0, -0.168, bz), (0.032, 0.032, 0.016), M_BLACK,
                       rot=(math.radians(90), 0, 0), smooth=True)
        attach([btn], 'spine')
    # arms
    for side, sx in (('L', 1), ('R', -1)):
        attach(flat_part(f'{name}_Arm{side}', 'sphere', (0.33 * sx, 0, 1.115), (0.088, DEPTH * 0.9, 0.20), body_mat), f'arm{side}')
        attach(flat_part(f'{name}_Fore{side}', 'sphere', (0.37 * sx, 0, 0.85), (0.075, DEPTH * 0.9, 0.185), M_SKIN), f'fore{side}')
        hand = add_mesh('sphere', f'{name}_Hand{side}', (0.38 * sx, 0, 0.70), (0.07, DEPTH * 0.9, 0.07), M_SKIN, smooth=True)
        attach([hand], f'fore{side}')
    # legs + shoes
    for side, sx in (('L', 1), ('R', -1)):
        attach(flat_part(f'{name}_Leg{side}', 'sphere', (0.12 * sx, 0, 0.70), (0.095, DEPTH * 0.95, 0.235), M_PANTS), f'leg{side}')
        attach(flat_part(f'{name}_Shin{side}', 'sphere', (0.12 * sx, 0, 0.335), (0.082, DEPTH * 0.95, 0.225), M_PANTS), f'shin{side}')
        shoe = add_mesh('sphere', f'{name}_Shoe{side}', (0.12 * sx, -0.045, 0.075), (0.095, 0.15, 0.06), M_SHOE, smooth=True)
        attach([shoe], f'shin{side}')
    return arm

hero = build_character('Hero', M_TEAL, 'cap')
friend = build_character('Friend', M_MUST, 'hair')
hero.location = (-3.4, 0, 0)
friend.location = (-4.15, 0.55, 0)

# ---------------------------------------------------------------- camera
cam_data = bpy.data.cameras.new('Cam')
cam_data.lens = 38
cam = bpy.data.objects.new('Camera', cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
target = bpy.data.objects.new('CamTarget', None)
target.location = (-1.2, 0, 1.15)
scene.collection.objects.link(target)
con = cam.constraints.new('TRACK_TO')
con.target = target
con.track_axis = 'TRACK_NEGATIVE_Z'
con.up_axis = 'UP_Y'
cam.location = (-1.2, -8.6, 2.1)

# ---------------------------------------------------------------- animation
def sstep(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)

def key_rot(arm, bone_name, frame, rot):
    pb = arm.pose.bones[bone_name]
    pb.rotation_mode = 'XYZ'
    pb.rotation_euler = rot
    pb.keyframe_insert('rotation_euler', frame=frame)

def key_loc(obj, frame, loc):
    obj.location = loc
    obj.keyframe_insert('location', frame=frame)

def animate_char(arm, role, phase_off, x0, x1, y):
    """role: 'hero' points; 'friend' waves+laughs."""
    stride = 15.0  # frame per walk cycle
    for f in range(1, FRAMES + 1, 2):
        t = f / FPS
        walk_amt = 1.0 - sstep(92, 112, f)          # 1 while walking -> 0 stopped
        p = 2 * math.pi * (f / stride) + phase_off
        # root travel with ease-out
        raw = min(1.0, max(0.0, (f - 1) / 104.0))
        ease = 1 - (1 - raw) ** 3
        x = x0 + (x1 - x0) * ease
        bob = (0.030 * abs(math.sin(p)) * walk_amt) + 0.006 * math.sin(2 * math.pi * t / 2.6)
        key_loc(arm, f, (x, y, bob))
        # AXES (measured empirically): swing in walk plane (X-Z) = rotation Z
        # (negative Z = forward/+X step); knee/elbow bend = rotation X
        # (positive X = backward bend for shin, negative X = forward for forearm);
        # rotation Y on a limb bone is a twist -- never use it for swings.
        sw = 0.55 * walk_amt
        key_rot(arm, 'legL', f, (0, 0, -sw * math.sin(p)))
        key_rot(arm, 'legR', f, (0, 0, -sw * math.sin(p + math.pi)))
        key_rot(arm, 'shinL', f, (0.85 * walk_amt * max(0.0, math.sin(p - 2.0)), 0, 0))
        key_rot(arm, 'shinR', f, (0.85 * walk_amt * max(0.0, math.sin(p + math.pi - 2.0)), 0, 0))
        # arms: natural swing while walking (axis Z, opposite phase to legs)
        arm_swing = 0.42 * walk_amt
        aL = -arm_swing * math.sin(p + math.pi)
        aR = -arm_swing * math.sin(p)
        fL = -0.25 * walk_amt * (0.5 + 0.5 * math.sin(p))
        fR = -0.25 * walk_amt * (0.5 + 0.5 * math.sin(p + math.pi))
        head_rx, head_rz = 0.02 * math.sin(2 * math.pi * t / 3.1), 0.03 * math.sin(2 * math.pi * t / 4.3)
        if role == 'hero':
            point = sstep(118, 132, f) * (1 - sstep(178, 192, f))
            aL = aL * (1 - point) + (-1.52) * point           # arm L (+X side) raises to point +X
            fL = fL * (1 - point) + (-0.18) * point
            head_rz += 0.10 * point
            head_rx += 0.05 * sstep(150, 165, f) * (1 - sstep(215, 230, f))
        else:
            wave = sstep(148, 160, f) * (1 - sstep(212, 226, f))
            aL = aL * (1 - wave) + (-2.45) * wave              # arm up
            fL = -0.15 * (1 - wave) + (0.55 * math.sin(2 * math.pi * f / 9.0)) * wave
            laugh = sstep(160, 172, f) * (1 - sstep(205, 218, f))
            head_rx += 0.10 * laugh * math.sin(2 * math.pi * f / 7.0)
            head_rz += 0.06 * laugh
        idle_arm = 0.04 * math.sin(2 * math.pi * t / 2.2)
        key_rot(arm, 'armL', f, (0, 0, aL + idle_arm * (1 - walk_amt)))
        key_rot(arm, 'armR', f, (0, 0, aR - idle_arm * (1 - walk_amt)))
        key_rot(arm, 'foreL', f, (fL, 0, 0))
        key_rot(arm, 'foreR', f, (fR, 0, 0))
        key_rot(arm, 'head', f, (head_rx, 0, head_rz))
        key_rot(arm, 'spine', f, (0.015 * math.sin(2 * math.pi * t / 2.6) + 0.05 * walk_amt, 0, 0.012 * math.sin(2 * math.pi * t / 3.7)))
        key_rot(arm, 'hips', f, (0, 0, 0.03 * math.sin(p) * walk_amt))

animate_char(hero, 'hero', 0.0, -3.4, -0.55, 0.0)
animate_char(friend, 'friend', 0.7, -4.15, -1.55, 0.55)

# camera dolly push-in
for f, loc, tloc in [(1, (-1.15, -7.4, 1.95), (-1.15, 0, 1.10)),
                     (120, (-1.05, -6.5, 1.82), (-1.05, 0, 1.12)),
                     (240, (-1.0, -5.6, 1.68), (-1.0, 0, 1.14))]:
    cam.location = loc
    cam.keyframe_insert('location', frame=f)
    target.location = tloc
    target.keyframe_insert('location', frame=f)

# environment life: clouds drift, canopies sway, pond shine shimmers
# store bases then animate env properly
cloud_bases = [(ob, ob.location.x) for parts, _ in clouds for ob in parts]
canopy_bases = [(ob, ob.rotation_euler.z, ph) for parts, ph, _ in tree_canopies for ob in parts]
shine_bases = [(shine1, shine1.location.x), (shine2, shine2.location.x)]
for f in range(1, FRAMES + 1, 6):
    t = f / FPS
    for ob, bx in cloud_bases:
        ob.location.x = bx + 0.14 * t
        ob.keyframe_insert('location', frame=f)
    for ob, bz, ph in canopy_bases:
        ob.rotation_euler.z = 0.02 * math.sin(2 * math.pi * t / 3.4 + ph)
        ob.keyframe_insert('rotation_euler', frame=f)
    for ob, bx in shine_bases:
        ob.location.x = bx + 0.10 * math.sin(2 * math.pi * t / 2.8)
        ob.keyframe_insert('location', frame=f)

# linear interpolation for densely keyed curves
env_objs = [o for parts, _ in clouds for o in parts] + \
           [o for parts, _, _ in tree_canopies for o in parts] + [shine1, shine2]
for ob in [hero, friend, cam, target] + env_objs:
    if ob.animation_data and ob.animation_data.action:
        for fc in ob.animation_data.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = 'LINEAR'

bpy.ops.wm.save_as_mainfile(filepath='/home/hatch/workspace/blender-trial/sample.blend')
print('SCENE BUILT OK — objects:', len(bpy.data.objects))
