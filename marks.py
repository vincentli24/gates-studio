"""Build-time airline identification for the hosted editor. See NOTICE.md.
All network requests use fixed public catalog paths. No user data is involved.
"""
import base64
import hashlib
import json
import re
import subprocess
import tarfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

REGISTRY = 'https://registry.npmjs.org/soaring-symbols/-/soaring-symbols-0.6.6.tgz'
PACKAGE = '4d3f7e11c5738d8c7a228bc5b385d03df2d961b992196b00d322f35c63983649'
CACHE = Path('.marks-cache')
AIRPORT_MARKS = {
    'LAX': ('https://upload.wikimedia.org/wikipedia/commons/6/66/LAX_blue_logo.svg',
            'f7f233edf941eac26d8e40e8bab8b3b2080ee4b241ab655fa1ea4f8d27769a5e'),
    'PHX': ('https://www.skyharbor.com/theme/2022/assets/img/logo--phx.svg',
            'f4b37b28498389416902fcae25ec75e1b813457e43979226d19d8027b434ec00'),
    'TPE': ('https://upload.wikimedia.org/wikipedia/commons/b/ba/Taoyuan_Airport_Logo.svg',
            '70ee22beaf55ac37c9ea9312cedbc5b7cbd83ffedd73ae3f2cf6ab04857826e2'),
}


def fetch(url, digest):
    if not re.fullmatch('[a-f0-9]{64}', digest):
        raise ValueError('Invalid asset hash')
    path = CACHE / digest
    if path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest() == digest:
        return path
    result = subprocess.run(['curl', '-qfsSL', '--proto', '=https', '--max-time', '14',
                             '--max-filesize', '24000000', '--retry', '1', url], capture_output=True)
    if result.returncode or hashlib.sha256(result.stdout).hexdigest() != digest:
        print('Unavailable or changed:', url)
        return None
    path.write_bytes(result.stdout)
    return path


def image(data, kind='svg+xml'):
    return 'data:image/' + kind + ';base64,' + base64.b64encode(data).decode()


def svg(archive, folder, variant, bounds):
    # Read only the named artwork, without extracting the package or executing its code.
    path = f'package/dist/{folder}/{variant}.svg'
    raw = archive.extractfile(path).read().decode()
    if re.search(r'<script|href\s*=|<image|foreignObject|<!DOCTYPE|\son\w+=|url\((?!#)', raw, re.I):
        raise ValueError(path)
    box = ' '.join(map(str, bounds))
    size = f'width="720" height="{round(720*bounds[3]/bounds[2])}"'
    raw = re.sub('viewBox="[^"]+"', f'viewBox="{box}" {size}', raw, count=1)
    return image(raw.encode())


def install(assets, carriers):
    CACHE.mkdir(exist_ok=True)
    index = json.loads(Path('assets/marks.json').read_text())
    package = fetch(REGISTRY, PACKAGE)
    if not package:
        raise RuntimeError('Could not verify Soaring Symbols 0.6.6')
    jobs = {}
    for code, entry in index.items():
        if code not in carriers:
            raise ValueError(code)
        if 'kiwi' in entry:
            size, digest = entry['kiwi']
            jobs['badge'+code] = (f'https://images.kiwi.com/airlines/{size}/{code}.png',digest)
        if 'avs' in entry:
            jobs['wide'+code] = (f'https://pics.avs.io/300/120/{code}.png',entry['avs'])
    art = {}
    with ThreadPoolExecutor(max_workers=6) as pool:
        tasks = {key: pool.submit(fetch, *job) for key, job in jobs.items()}
        with tarfile.open(package, 'r:gz') as archive:
            for code, entry in index.items():
                if 'slug' not in entry:
                    continue
                folder = 'airlines/' + entry['slug']
                for variant, prefix in [('icon','badge'),('logo','wide')]:
                    if variant in entry:
                        art[prefix+code] = svg(archive,folder,variant,entry[variant])
                if code in ('UA','AA','DL','AS','CX','WN','B6'):
                    art[code.lower()+'White'] = svg(archive,folder,'logo-dark',entry['logo'])
                if code == 'AS':
                    # Only the script wordmark sits in the blue gate header.
                    # The lower AIRLINES line starts at y=40.6 in this pinned SVG.
                    art['asGate'] = svg(archive,folder,'logo-dark',[-0.16,17.92,64.32,19.92])
            for name, folder, variant in [('Alliance','star-alliance','icon-dark'),('SkyTeam','skyteam','icon'),
                                           ('SkyTeamWhite','skyteam','icon-dark'),('Oneworld','oneworld','icon')]:
                art['mark'+name] = svg(archive,'alliances/'+folder,variant,[0,0,24,24])
        for key, task in tasks.items():
            path = task.result()
            if path and path.read_bytes().startswith(b'\x89PNG'):
                art[key] = image(path.read_bytes(),'png')
    for code,entry in index.items():
        icon,wide = art.get('badge'+code),art.get('wide'+code)
        if not (icon or wide):
            continue
        carriers[code].update(mark=True,vector='icon' in entry)
        art['badge'+code],art['wide'+code] = icon or wide,wide or icon
        if 'mark'+code in assets:
            art['mark'+code] = art[code.lower()+'White'] if code in ('B6','WN') else wide or icon
    for code in ['UA','DL','AA','AS','CX']:
        art[code.lower()] = art['wide'+code]
        art[code.lower()+'Icon'] = art['badge'+code]
    art['dlMono'] = art['dlWhite']
    # Keep the airport mark separate from airline artwork and flight codes.
    for code, (url, digest) in AIRPORT_MARKS.items():
        path = fetch(url, digest)
        if not path:
            raise RuntimeError(f'Could not verify the {code} airport mark')
        raw = path.read_bytes()
        if code == 'TPE':
            # A6 uses the square symbol with a separate bilingual inscription.
            # Omit the grey English lettering in the horizontal source file.
            raw = re.sub(rb'<(?:path|polygon) fill="#9D9D9E"[^>]+/>', b'', raw)
            raw = raw.replace(b'width="500px" height="208.753px"',
                              b'width="512" height="512" viewBox="0 0 208.753 208.753"')
        art['airport'+code] = image(raw)
    assets.update(art)
    missing = [k for k in carriers if not carriers[k].get('mark')]
    print(f'Carrier identification: {len(carriers)-len(missing)}/{len(carriers)}', *missing)
