"""Build an offline proof with live layer switching and the real, registered drawing clips."""
import base64,json,fitz,sys
from pathlib import Path
root=Path(__file__).resolve().parents[2]
qa=root/'qa/step14'
def raw(name):return json.loads((qa/name).read_text())
s=json.loads((root/'data/parking-survey.json').read_text())
audit=raw('drawing-audit.json')
ox,oy=s['origin'];scale=s['scale']
def url(b,mime='png'):return 'data:image/'+mime+';base64,'+base64.b64encode(b).decode()
def sheet(name):
 doc=fitz.open(root/('incoming/drawings/'+name+'.pdf'))
 # Affine from the PDF sheet into the same camera window used by proof.py.
 k=4200/842*8/261.5/scale if name=='common' else 1
 x=ox-(785+493)*8/261.5/scale if name=='common' else 0
 y=oy-(1478+790)*8/261.5/scale if name=='common' else 0
 transform=fitz.Matrix(4*k,0,0,4*k,4*(x-49),4*(y-126))
 crop=fitz.Rect(0,0,1648,2224)*~transform
 pix=doc[0].get_pixmap(matrix=transform,clip=crop)
 assert pix.width==1648 and pix.height==2224, (pix.width,pix.height)
 return url(pix.tobytes('png'))
measured={name:raw(name+'.json') for name in ['ground','01','02']}
assert measured['01']==measured['02']
def residual(tag):
 p=measured['ground'][tag];q=measured['01'][tag]
 return max(abs(l-r) for l,r in zip(p[:3] if tag=='Ramp' else p,q))
errors={k:residual(k) for k in measured['ground']}
assert max(errors.values())<.0001,errors
(qa/'model-deltas.json').write_text(json.dumps(errors,indent=2)+'\n')
sheets={name:sheet(name) for name in ['common','basement']}
models={name:url((qa/('plan-'+name+'.jpg')).read_bytes(),'jpeg') for name in measured}
d={'drawings':sheets,'models':models,'audit':audit,'survey':s}
page=(root/'scripts/blender14/review.html').read_text().replace('/*ASSETS*/null',json.dumps(d,separators=(',',':')))
out=Path(sys.argv[1]) if len(sys.argv)>1 else qa/'Alignment.html'
out.write_text(page)
print('Model differences',errors,'wrote',out,out.stat().st_size)
