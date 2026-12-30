"""Repeat the vector registration without overwriting the Step 14 audit."""
from collections import Counter
from tempfile import TemporaryDirectory
from pathlib import Path
from blender14.register import register
import fitz,json
root=Path.cwd()
out=root/'qa/step17/drawings'
out.mkdir(exist_ok=True,parents=True)
data=json.loads(Path('data/parking-survey.json').read_text())
doc=fitz.open('incoming/drawings/basement.pdf')
page=doc[0]
paths=page.get_drawings()
with TemporaryDirectory() as d:
    temp=Path(d)
    (temp/'incoming').symlink_to(root/'incoming')
    register(temp,data,paths)
    report=json.loads((temp/'qa/step14/drawing-audit.json').read_text())
counts=Counter(tuple(round(v,3) for v in path['rect']) for path in paths if len(path['items'])==2 and path['color'] and all(round(i*255)==118 for i in path['color']))
print('Printed outlines and distinct positions',sum(counts.values()),len(counts))
assert len(counts)==37 and sum(counts.values())==39
for i,b in enumerate(data['bays'],1):
    colour=(.84,.19,.03) if b in report['duplicates'] else (0,.4,.38)
    page.draw_rect(fitz.Rect(b),color=colour,width=1)
    page.insert_text(fitz.Point((b[0]+b[2])/2-4,(b[1]+b[3])/2+3),str(i),fontsize=8,color=colour)
report['viewerIdsWithDoubleTracing']=[i for i,b in enumerate(data['bays'],1) if b in report['duplicates']]
print('Double tracing',report['viewerIdsWithDoubleTracing'])
assert len(report['viewerIdsWithDoubleTracing'])==2
(out/'registration.json').write_text(json.dumps(report,indent=2))
page.get_pixmap(matrix=fitz.Matrix(3,3)).save(out/'basement.png')
layout=json.loads(Path('data/typical-layout.json').read_text())
for name in ('common','full','ALLFLOORS'):
    with fitz.open('incoming/drawings/'+name+'.pdf') as src:
        p=src[0]
        if name=='full':
            k=p.rect.width/layout['sheetWidth']
            for key,f in layout['flats'].items():
                x,y,w,h=f['rect']
                p.draw_rect(fitz.Rect(x*k,y*k,(x+w)*k,(y+h)*k),color=(0,.38,.34),width=1)
                p.insert_text((x*k+6,y*k+15),key,fontsize=12,color=(0,.38,.34))
        print(name,len(src),'pages',p.rect)
        scale=3200/p.rect.height
        p.get_pixmap(matrix=fitz.Matrix(scale,scale)).save(out/(name+'.png'))
