"""Build parity and evidence checks. No network or third-party dependencies."""
import base64
import hashlib
import json
import re
import struct
import zlib
from pathlib import Path

def media(path):
    return json.loads(Path(path).read_text().split('const media=',1)[1].split(';\n',1)[0])

web=media('dist/index.html')
embedded=media('GatesStudio.html')
assert web.keys()==embedded.keys()
for key,relative in web.items():
    path=Path('dist',relative)
    assert path.resolve().is_relative_to(Path('dist/media').resolve())
    raw=path.read_bytes()
    assert raw==base64.b64decode(embedded[key].split(',',1)[1]),key
    assert path.stem==hashlib.sha256(raw).hexdigest()[:20]
assert Path('assets/terminal-hero.jpg').read_bytes()==Path('dist',web['terminal-hero']).read_bytes()
for view in ('hall','gallery','apron'):
    for prefix in ('terminal-','terminal-floor-'):
        key=prefix+view
        assert web[key].endswith('.jpg')
        assert Path('assets',key+'.jpg').read_bytes()==Path('dist',web[key]).read_bytes()
terminals=json.loads(Path('models/terminals.json').read_text())
plates={k+'-'+v for k in terminals if k!='HKG1' for v in ('hall','gallery','apron')}
assert {p.stem for p in Path('assets/concourses').glob('*.webp')}==plates
assert len({web['terminal-'+p] for p in plates})==len(plates)
depths=plates|{prefix+v for prefix in ('','floor-') for v in ('hall','gallery','apron')}
lines=depths|{'hero'}
assert {p.stem for p in Path('assets/lines').glob('*.webp')}==lines
assert {key[5:] for key in web if key.startswith('wire-')}==lines
for name in lines:
    raw=Path('dist',web['wire-'+name]).read_bytes()
    assert raw==Path('assets/lines',name+'.webp').read_bytes()
    assert raw[8:12]==b'WEBP' and raw[12:16] in (b'VP8X',b'VP8 '),name
    if raw[12:16]==b'VP8X':
        w,h=(1+int.from_bytes(raw[i:i+3],'little') for i in (24,27))
    else:
        w,h=struct.unpack('<HH',raw[26:30])
    assert (w,h)==((1600,1100) if name in plates else (1080,2160) if name=='hero' else (2048,1152)),name
assert {p.stem for p in Path('assets/depth').glob('*.png')}==depths
assert {key[6:] for key in web if key.startswith('depth-')}==depths
for name in depths:
    raw=Path('dist',web['depth-'+name]).read_bytes()
    assert raw==Path('assets/depth',name+'.png').read_bytes()
    assert raw[:8]==b'\x89PNG\r\n\x1a\n'
    w,h,bits,color=struct.unpack('>IIBB',raw[16:26])
    assert (w,h,bits,color)==(960,660 if name in plates else 540,8,0),name
    pos=8
    chunks={}
    while pos<len(raw):
        size,kind=struct.unpack('>I4s',raw[pos:pos+8])
        value=raw[pos+8:pos+8+size]
        assert zlib.crc32(kind+value)==int.from_bytes(raw[pos+8+size:pos+12+size],'big'),name
        chunks[kind]=value
        pos+=size+12
    horizon,k=json.loads(chunks[b'tEXt'].split(b'\0')[1])
    assert .4<horizon<.7 and k>0,name
    if name=='BKK-hall':
        # The boarding ramp starts at the mezzanine. Focus relative to
        # the landing under the camera, 3.72 m above the hold room.
        assert abs(k-2.34*21/44)<1e-5 and abs(horizon-.421)<1e-5
    data=zlib.decompress(chunks[b'IDAT'])
    assert len(data)==(w+1)*h and not any(data[::w+1]) and len(set(data))>25,name
for name in plates:
    path=Path('dist',web['terminal-'+name])
    assert path.suffix=='.webp' and path.read_bytes()[8:12]==b'WEBP',name
for p in Path('airports').glob('*/airport.json'):
    data=json.loads(p.read_text())
    for i,entry in enumerate(data['variants']):
        key='thumb'+data['code']+('-'+entry['id'] if i else '')
        assert key in web and web[key].endswith('.jpg'),f'{key} needs a thumbnail'
assert not any(p.suffix.lower() in ('.jpg','.jpeg','.heic','.png') for p in Path('airports').rglob('*'))
print(len(web),'media entries, parity OK')
