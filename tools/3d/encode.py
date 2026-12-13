"""Junta os quadros da vitrine num MP4 (H.264), usando o ffmpeg que vem dentro do Blender.

    blender -b -P encode.py -- <pasta_dos_quadros> <saida.mp4>
"""
import bpy, os, sys

SRC, OUT = sys.argv[sys.argv.index("--") + 1:][:2]
files = sorted(f for f in os.listdir(SRC) if f.endswith(".png"))

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.sequence_editor_create()
strips = scene.sequence_editor.strips if hasattr(scene.sequence_editor, "strips") else scene.sequence_editor.sequences
strip = strips.new_image("vitrine", os.path.join(SRC, files[0]), channel=1, frame_start=1)
for f in files[1:]:
    strip.elements.append(f)

scene.frame_start, scene.frame_end = 1, len(files)
scene.render.fps = 30
scene.render.resolution_x, scene.render.resolution_y = 1600, 900
scene.render.resolution_percentage = 100
scene.render.use_sequencer = True
try:
    scene.view_settings.view_transform = "Standard"  # os quadros já estão prontos: sem mexer nas cores
except TypeError:
    pass

r = scene.render
if hasattr(r.image_settings, "media_type"):  # Blender 5: vídeo é um tipo de saída à parte
    r.image_settings.media_type = "VIDEO"
r.image_settings.file_format = "FFMPEG"
r.ffmpeg.format = "MPEG4"
r.ffmpeg.codec = "H264"
r.ffmpeg.constant_rate_factor = "HIGH"
r.ffmpeg.ffmpeg_preset = "GOOD"
r.ffmpeg.gopsize = 30
r.filepath = OUT
bpy.ops.render.render(animation=True)
print("OK", OUT)
