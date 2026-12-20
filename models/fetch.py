"""Optional asset for re-rendering only. A website build never downloads files."""
import hashlib
from pathlib import Path
from urllib.request import urlopen

REV='dd53267690c6a4ecbb290a3acf0284333a5d68a9'
SHA='1357cbf5bc9560f44a81db8038a22a0fb37b62b9d21c5caab1a8dd6793dbec2b'
URL=f'https://raw.githubusercontent.com/Flightradar24/fr24-3d-models/{REV}/source/a350/a350.blend'
if __name__=='__main__':
    path=Path(__file__).with_name('a350.blend')
    if path.exists():
        data=path.read_bytes()
    else:
        with urlopen(URL,timeout=60) as response:
            data=response.read(6_000_000)
    if hashlib.sha256(data).hexdigest()!=SHA:
        raise SystemExit('Model checksum mismatch. No files were replaced.')
    if not path.exists():
        with path.open('xb') as out:out.write(data)
    print('A350 source verified')
