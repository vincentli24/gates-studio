"""Static and optional offline builds. Run with Python 3.9+ from this directory."""
import base64, hashlib, html, json, re
from pathlib import Path
from urllib.parse import urlsplit
import argparse

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('offline',nargs='?',help='optional standalone HTML filename')
parser.add_argument('--marks',action='store_true',help='verify and load airline artwork for identification')
parser.add_argument('--site-thumbs',action='store_true',help='use freshly rendered local previews')
options=parser.parse_args()

def uri(data,kind="svg+xml"):
    return 'data:image/'+kind+';base64,'+base64.b64encode(data).decode()

def read(path):
    return Path(path).read_text(encoding='utf-8')

def text_art(text,icon=False,light=False):
    # Ordinary typeset labels. No external image requests.
    w=120 if icon else max(190,len(text)*59+32)
    size=70 if icon else 85
    shade='#fff' if light else '#132e64'
    return uri(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="120"><text x="50%" y="74%" fill="{shade}" text-anchor="middle" font-family="Arial,sans-serif" font-size="{size}" font-weight="700" textLength="{w-20}" lengthAdjust="spacingAndGlyphs">{html.escape(text)}</text></svg>'.encode())

def airport_data():
    presets,listing,art,seen={},[],[],set()
    fields=set('flight gate now time cn en share boarding status actual airport next date temperature seats localGroup jpCity krCity arCity skyZh forecast szxLater'.split())
    for folder in sorted(Path('airports').iterdir()):
        if not folder.is_dir():continue
        data=json.loads(read(folder/'airport.json'))
        code=data['code']
        if not re.fullmatch('[A-Z]{3}',code) or code!=folder.name or not data['variants']:
            raise ValueError(f'Invalid airport in {folder}')
        listing.append(dict(code=code,name=data['name'],english=data['english'],airline=False))
        presets[code]={}
        for item in data['variants']:
            key,values=item['id'],item['sample']
            if not re.fullmatch('[a-z][a-z0-9]{2,25}',key) or key in seen:raise ValueError(key)
            seen.add(key)
            if not re.fullmatch('[1-9][0-9]?:[1-9][0-9]?',item['ratio']):raise ValueError(key+' ratio')
            if item['evidence'] not in ['reference','contributor-photo','historical','approximate']:raise ValueError(key+' evidence')
            url=urlsplit(item['reference'])
            if url.scheme!='https' or not url.hostname or url.username:raise ValueError(key+' reference')
            if set(values)-fields or not values.get('flight') or not (values.get('cn') or values.get('en')):raise ValueError(key+' fields')
            if not re.fullmatch(r'(?:[01]\d|2[0-3]):[0-5]\d',values['time']):raise ValueError(key+' departure')
            presets[code][key]=[item['label'],item['ratio'],item['reference'],values,item['evidence']]
        art.append("if(theme==='"+code+"'){\n"+read(folder/'draw.js')+"\nreturn;\n}")
    return presets,listing,art

presets,listing,art=airport_data()
assets={p.stem:uri(p.read_bytes(),'jpeg') for p in sorted(Path('assets').glob('*.jpg'))}
terminals=json.loads(read('models/terminals.json'))
for model in terminals:
    if model=='HKG1':continue
    for lens in ('hall','gallery','apron'):
        key=model+'-'+lens
        assets['terminal-'+key]=uri(Path('assets/concourses',key+'.webp').read_bytes(),'webp')
cameras={}
for key in list(assets):
    if key.startswith('terminal-'):
        name=key.removeprefix('terminal-')
        assets['wire-'+name]=uri(Path('assets/lines',name+'.webp').read_bytes(),'webp')
        if name=='hero':continue
        raw=Path('assets/depth',name+'.png').read_bytes()
        # Each camera's level horizon and floor projection travel with its PNG.
        calibration=re.search(rb'tEXtcamera\x00(\[[0-9., ]+\])',raw)
        if not calibration:raise ValueError('Camera calibration missing for '+name)
        cameras[key]=json.loads(calibration[1])
        assets['depth-'+name]=uri(raw,'png')
assets['pekClouds']=assets['sky']
icao=json.loads(read('assets/icao.json'))
carriers={}
for row in read('carriers.txt').splitlines():
    if row.startswith('# '):
        region=row[2:]
        continue
    name,_,aliases=row.partition('|')
    key,zh,en=name.strip().split(' ',2)
    if key in carriers or not re.fullmatch('[A-Z0-9]{2}',key):raise ValueError(key)
    carriers[key]=dict(zh=zh,en=en,region=region,aliases=aliases,icao=icao.get(key,''),vector=True)
    assets['badge'+key]=text_art(key,icon=True)
    assets['wide'+key]=text_art(en)
for key in ('hk','cx','aa','ua','dl','as'):
    name=carriers[key.upper()]['en'] if key!='hk' else 'Hong Kong'
    assets[key]=text_art(name)
    assets[key+'White']=text_art(name,light=True)
    assets[key+'Icon']=text_art(key.upper(),icon=True)
assets['dlMono']=assets['dlWhite']
for key in ['Alliance','SkyTeam','WN','B6','F9','BA','G4','HA','KE','NK','SY']:
    assets['mark'+key]=text_art(carriers.get(key,{}).get('en',key),light=key in ['B6','HA','Alliance','WN'])
for key in list(presets)+['std','ua','aa','dl','as','hk']+re.findall(r'"code":"([A-Z0-9]+)"',read('catalog.js')):
    assets['thumb'+key]=text_art(key.upper(),light=True)
assets.update({'thumb'+p.stem:uri(p.read_bytes(),'jpeg') for p in sorted(Path('assets/thumbs').glob('*.jpg'))})
if options.marks:
    from marks import install
    install(assets,carriers)
if options.site_thumbs:
    for p in Path('.marks-cache/thumbs').glob('*.jpg'):
        if 'thumb'+p.stem in assets:
            assets['thumb'+p.stem]=uri(p.read_bytes(),'jpeg')
messages={key:json.loads(read('locales/'+key+'.json')) for key in ('en','zh-Hant')}
if messages['en'].keys()!=messages['zh-Hant'].keys():raise ValueError('UI locale keys differ')
airline_tw=json.loads(read('locales/airlines.zh-Hant.json'))
if airline_tw.keys()!=carriers.keys():raise ValueError('Missing Traditional Chinese airline names')
locale=read('locale.js').replace('/*MESSAGES*/',json.dumps(messages,ensure_ascii=False)).replace('/*AIRLINE_TW*/',json.dumps(airline_tw,ensure_ascii=False))
source=read('app.js').replace('/*LOCALE*/',locale)
def sources(*files):
    return '\n'.join(read(name+'.js') for name in files)
source=source.replace('/*CATALOG*/','const carriers='+json.dumps(carriers,ensure_ascii=False)+';\n'+sources('carriers','catalog','terminals','beijing'))
source=source.replace('/*LIBRARY*/',sources('library','carrier-picker')).replace('/*SCREENS*/',sources('screens','framing','world','terminal-signs','capital','pudong','mounts','airport-signs'))
source=source.replace('/*FRAME_EVENTS*/',sources('controls','placement','imprint','covers')).replace('/*ASSET_LOADER*/',sources('scene-loader','studio'))
source=source.replace('/*AIRPORT_ART*/','\n'.join(art)).replace('/*AIRPORT_PRESETS*/',json.dumps(presets)).replace('/*AIRPORT_LIST*/',json.dumps(listing))
source=source.replace('/*TERMINAL_MODELS*/',json.dumps(terminals,ensure_ascii=False))
source=source.replace('/*DEPTH_RENDERER*/',read('depth.js')).replace('/*CAMERAS*/',json.dumps(cameras))
source=source.replace('</script','<\\/script')
credits=read('assets/OFL.txt')+'\n'+read('assets/SOARING-LICENSE.txt')+'\n'+read('models/README.md')
def build(media,font_url):
 style=Path('style.css').read_text().replace('/*HALL*/',media['terminal-hall']).replace('/*PORTRAIT*/',media['terminal-hero']).replace('data:font/woff2;base64,/*PEK_FONT*/',font_url)
 style=style.replace('/*HALL_LINES*/',media['wire-hall']).replace('/*PORTRAIT_LINES*/',media['wire-hero'])
 return Path('index.html').read_text().replace('<!--WORDMARK-->',Path('assets/gates-studio.svg').read_text()).replace('<!--COMPACT-->',Path('assets/gates-studio-compact.svg').read_text()).replace('/*STYLES*/',style).replace('<!--CREDITS-->','<!--\n'+credits+'\n-->').replace('/*SOURCE*/','const media='+json.dumps(media)+';\n'+source)

dist=Path('dist')
(dist/'media').mkdir(parents=True,exist_ok=True)
def store_asset(data,ext):
 filename=hashlib.sha256(data).hexdigest()[:20]+'.'+ext
 target=dist/'media'/filename
 if not target.exists():target.write_bytes(data)
 return 'media/'+filename
paths={}
for key,url in assets.items():
 kind,payload=url.split(',',1)
 ext={'image/svg+xml':'svg','image/jpeg':'jpg','image/webp':'webp','image/png':'png'}[kind[5:].split(';')[0]]
 paths[key]=store_asset(base64.b64decode(payload),ext)
font=Path('assets/PEK.woff2').read_bytes()
font_url=store_asset(font,'woff2')
(dist/'index.html').write_text(build(paths,font_url))
# Only retire the build outputs previously emitted by this content-addressed packer.
used=set(paths.values())|{font_url}
for f in (dist/'media').iterdir():
 if re.fullmatch(r'[a-f0-9]{20}\.(?:svg|jpg|webp|png|woff2)',f.name) and 'media/'+f.name not in used:f.unlink()
if options.offline:
 Path(options.offline).write_text(build(assets,'data:font/woff2;base64,'+base64.b64encode(font).decode()))
