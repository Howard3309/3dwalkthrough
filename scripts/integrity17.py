"""Verify the full set of original public and incoming model, reference and photograph assets."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
import json,sys
file=Path(sys.argv[1])
with ZipFile(file) as z:
    original=[n for n in z.namelist() if n.startswith(('incoming/','public/')) and not n.endswith('/')]
    changed=[]; binaries={}; counts={}
    for n in original:
        p=Path(n)
        if not p.exists() or z.read(n)!=p.read_bytes(): changed.append(n)
        elif p.suffix in ('.blend','.glb','.pdf') or n.startswith(('public/terrace/night/','public/terrace/morning/')):
            binaries[n]=sha256(p.read_bytes()).hexdigest()
            kind=p.suffix if p.suffix!='.webp' else p.parent.name
            counts[kind]=counts.get(kind,0)+1
    report=dict(archiveCount=len(z.namelist()),originalAssetCount=len(original),changedOriginalAssets=changed,binarySignatures=binaries,counts=counts)
    out=Path('qa/step17')
    out.mkdir(exist_ok=True,parents=True)
    (out/'integrity.json').write_text(json.dumps(report,indent=2))
    print(len(original),counts,changed)
    assert not changed
