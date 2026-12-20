"""Build parity and evidence checks. No network or third-party dependencies."""
import base64
import hashlib
import json
import re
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
