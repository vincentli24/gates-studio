"""Visible construction lines for a studio camera. Run via model.py or terminal.py."""
from pathlib import Path

import bpy
import numpy as np


def prepare(scene):
    """Keep the camera, geometry and occluders. Replace lighting with a line pass."""
    scene.world.color=(0,0,0)
    scene.render.image_settings.file_format='WEBP'
    scene.render.image_settings.quality=54
    scene.view_settings.view_transform='Raw'
    scene.render.dither_intensity=0
    scene.cycles.samples=8
    scene.cycles.use_denoising=False
    scene.cycles.filter_width=1.15
    scene.cycles.max_bounces=0
    lines=bpy.data.materials.new('Projected mesh lines')
    lines.use_nodes=True
    tree=lines.node_tree
    tree.nodes.clear()

    def node(kind,*inputs):
        n=tree.nodes.new('ShaderNode'+kind)
        for i,value in enumerate(inputs):
            if isinstance(value,bpy.types.NodeSocket):
                tree.links.new(value,n.inputs[i])
            else:
                n.inputs[i].default_value=value
        return n

    def math(operation,a,b):
        op=node('Math',a,b)
        op.operation=operation
        return op.outputs[0]

    # Fade small facets in the distance, before their edges become a solid fill.
    size=node('Attribute')
    size.attribute_name='line_span'
    z=node('CameraData').outputs['View Z Depth']
    span=math('DIVIDE',size.outputs['Fac'],math('ADD',z,1.5))
    strength=math('MINIMUM',1,math('MULTIPLY',span,54))
    falloff=math('DIVIDE',25,math('ADD',z,16))
    wire=node('Wireframe',max(1.15,scene.render.resolution_y/635))
    wire.use_pixel_size=True
    power=math('MULTIPLY',wire.outputs[0],math('MULTIPLY',strength,falloff))
    node('OutputMaterial',node('Emission',(.35,.399,.47,1),power).outputs[0])
    for obj in scene.objects:
        if obj.type!='MESH':continue
        mesh=obj.data
        name=mesh.materials[0].name
        if name=='Bridge glazing':
            obj.hide_render=True
            continue
        if name not in ('Haze','Distant sky','Light slots','Roof glazing','Diffused daylight') and not name.startswith(('Airframe ambient','Distant ')):
            data=face_spans(mesh)
            mesh.attributes.new('line_span','FLOAT','FACE').data.foreach_set('value',data)
        mesh.materials[0]=lines


def face_spans(mesh):
    """Use both area and shortest side so long narrow mullions don't glow."""
    def read(items,key,width=1,dtype=np.float32):
        values=np.empty(len(items)*width,dtype=dtype)
        items.foreach_get(key,values)
        return values if width==1 else values.reshape(-1,width)

    indices=read(mesh.loops,'vertex_index',dtype=np.int32)
    points=read(mesh.vertices,'co',3)[indices]
    first=read(mesh.polygons,'loop_start',dtype=np.int32)
    following=np.roll(points,-1,axis=0)
    following[first-1]=points[first]
    shortest=np.minimum.reduceat(np.linalg.norm(points-following,axis=1),first)
    area=read(mesh.polygons,'area')
    spans=np.minimum(np.sqrt(area),shortest*2.6)
    # Keep the floor quieter than the vault and the gate hardware.
    floor=read(mesh.polygons,'center',3)[:,2]<.16
    spans[floor]=np.minimum(spans[floor]*.13,.085)
    spans[area>55]=0
    return spans


def write(scene,path):
    Path(path).parent.mkdir(parents=True,exist_ok=True)
    scene.render.filepath=str(Path(path).resolve())
    bpy.ops.render.render(write_still=True)
