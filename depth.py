"""Camera-space depth plates for the gate editor. Run through model.py or terminal.py."""
import json
from pathlib import Path
import struct
import zlib

from mathutils import Vector
from mathutils.bvhtree import BVHTree


def geometry(groups):
    vertices, polygons = [], []
    for (_,mat), (vs,faces) in groups.items():
        if mat.name=='Bridge glazing':continue
        offset = len(vertices)
        vertices.extend(vs)
        polygons.extend(tuple(i + offset for i in face) for face in faces)
    return BVHTree.FromPolygons(vertices, polygons)


def chunk(name, data):
    return struct.pack('>I', len(data)) + name + data + struct.pack('>I', zlib.crc32(name + data))


def write(scene, tree, path, ground=0):
    """One first-hit ray per pixel. Use axial Z so a front-facing plane stays in focus."""
    cam = scene.camera
    width, height = scene.render.resolution_x, scene.render.resolution_y
    frame = cam.data.view_frame(scene=scene)
    left = min(p.x / -p.z for p in frame)
    right = max(p.x / -p.z for p in frame)
    top = max(p.y / -p.z for p in frame)
    bottom = min(p.y / -p.z for p in frame)
    rotation = cam.rotation_euler.to_matrix()
    forward = rotation @ Vector((0, 0, -1))
    origin = cam.location.copy()
    dx = rotation @ Vector(((right - left) / width, 0, 0))
    dy = rotation @ Vector((0, (bottom - top) / height, 0))
    first = rotation @ Vector((left, top, -1)) + (dx + dy) * .5
    offsets = [dx * i for i in range(width)]
    data = bytearray()
    cast = tree.ray_cast
    for j in range(height):
        row = first + dy * j
        data.append(0)  # PNG scanline filter
        for offset in offsets:
            hit = cast(origin, row + offset)[0]
            if hit is None:
                data.append(0)
            else:
                z = (hit - origin).dot(forward)
                data.append(round(255 * 1.5 / max(1.5, z)))
    # For these level cameras the floor at image fraction y is at Z = k/(y-horizon).
    assert abs(forward.z) < .0001
    calibration = [top / (top - bottom), (origin.z - ground) / (top - bottom)]
    meta = json.dumps([round(v, 6) for v in calibration]).encode('ascii')
    png = (b'\x89PNG\r\n\x1a\n' +
           chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 0, 0, 0, 0)) +
           chunk(b'tEXt', b'camera\x00' + meta) +
           chunk(b'IDAT', zlib.compress(data, 9)) + chunk(b'IEND', b''))
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(png)
    print('Depth', path, len(png), meta, flush=True)
