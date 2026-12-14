
import bpy
import math


# Reset the default scene.
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)


# Configure render settings.
scene = bpy.context.scene

scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 50
scene.render.fps = 30

scene.render.engine = "BLENDER_EEVEE_NEXT"


# Create a simple object.
bpy.ops.mesh.primitive_cube_add(
    size=2,
    location=(0, 0, 0)
)

cube = bpy.context.object
cube.name = "MTM_Main_Object"


# Create a material.
material = bpy.data.materials.new(
    name="MTM_Material"
)

material.diffuse_color = (0.15, 0.4, 0.8, 1)

cube.data.materials.append(material)


# Animate the object.
cube.rotation_euler[2] = 0
cube.keyframe_insert(
    data_path="rotation_euler",
    frame=1
)

cube.rotation_euler[2] = math.radians(360)
cube.keyframe_insert(
    data_path="rotation_euler",
    frame=90
)


# Configure the camera.
bpy.ops.object.camera_add(
    location=(5, -7, 5)
)

camera = bpy.context.object
camera.name = "MTM_Camera"

scene.camera = camera

direction = cube.location - camera.location
camera.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


# Add lighting.
bpy.ops.object.light_add(
    type="AREA",
    location=(2, -4, 5)
)

light = bpy.context.object
light.name = "MTM_Key_Light"
light.data.energy = 1000
light.data.shape = "DISK"
light.data.size = 5


# Configure animation.
scene.frame_start = 1
scene.frame_end = 90

scene.frame_set(1)
