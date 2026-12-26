"""Extract the supplied PDF's new A3 images (never p1). Requires Poppler and Pillow."""
import sys,subprocess,tempfile,json
from pathlib import Path
from PIL import Image
pdf=Path(sys.argv[1])
out=Path('public/flats/a3')
with tempfile.TemporaryDirectory() as tmp:
 subprocess.run(['pdfimages','-f','2','-l','14','-all',str(pdf),tmp+'/page'],check=True)
 subprocess.run(['pdftoppm','-f','11','-l','11','-r','130','-png',str(pdf),tmp+'/drawing'],check=True)
 files=sorted(Path(tmp).glob('page-*'))
 assert len(files)==12
 def save(img,name,width):
  p=out/f'{name}-{width}.webp'
  im=img.copy(); im.thumbnail((width,width) if name=='step10-plan' else (width,10000)); im.save(p,'WEBP',quality=92 if width>640 else 84)
  return '/flats/a3/'+p.name
 def variants(file,name):
  im=Image.open(file).convert('RGB')
  for width in (320,640,1280,2048): save(im,name,width)
  return im.size
 w,h=variants(files[0],'step10-plan')
 names=['Drawing room','Family living','Kitchen','Master bedroom','Master bathroom','Children’s bedroom','Guest bedroom','North balcony','Dining and outdoor living','Dining from kitchen','Long balcony']
 # Camera markers are plan-relative, roughly corresponding to source-room positions.
 points=[(.20,.43),(.65,.43),(.76,.68),(.20,.82),(.10,.60),(.30,.25),(.69,.25),(.42,.07),(.43,.75),(.65,.68),(.92,.48)]
 shots=[]
 for i,(name,p) in enumerate(zip(names,points),1):
  stem='step10-view-'+str(i); variants(files[i],stem)
  shots.append(dict(id=stem,title=name,room=name,src='/flats/a3/'+stem+'-2048.webp',thumb='/flats/a3/'+stem+'-320.webp',x=p[0],y=p[1],lookAngleDeg=0))
 variants(next(Path(tmp).glob('drawing-*.png')),'step10-drawing')
 Path('data/flats/a3.step10.json').write_text(json.dumps(dict(plan=dict(src='/flats/a3/step10-plan-2048.webp',w=w,h=h),shots=shots),indent=2)+'\n')
