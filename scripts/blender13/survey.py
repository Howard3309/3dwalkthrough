"""Read the original CAD vectors, retaining printed drawing points (+Y south). Requires PyMuPDF."""
from pathlib import Path
import fitz, json
root=Path(__file__).resolve().parents[2]
doc=fitz.open(root/'incoming/drawings/basement.pdf')
assert len(doc)==1
D=doc[0].get_drawings()
def rgb(d):
 return ''.join('%02x'%round(v*255) for v in d['color']) if d['color'] else ''
def bounds(d):return tuple(round(x,3) for x in d['rect'])
def path(d):return [tuple(round(x,3) for x in i[1]) for i in d['items']]
def inside(b):return b.x0>60 and b.x1<446 and b.y0>130 and b.y1<670
outer=[]
cars={}
cols=[]
for d in D:
 b=d['rect']
 if not inside(b): continue
 if rgb(d)=='767676' and 46<b.width<48 and 23<b.height<24 and len(d['items'])==5:
  # Two west symbols are double plotted. First dashed return ends on the long side facing the aisle.
  cars[bounds(d)] = 'W' if d['items'][0][2].x > (b.x0+b.x1)/2 else 'E'
 if rgb(d)=='ff0000' and len(d['items'])==1 and d['items'][0][0]=='qu':cols.append(bounds(d))
 if rgb(d)=='ff0000' and b.width>360 and len(d['items'])==8:outer.append(path(d))
# Keep the existing anonymous bay index order for screen readers.
def order(r):
 x,y=r[:2]
 group=0 if x<170 else 1 if x<240 else 2 if x>270 and y<340 else 3 if x<270 else 4 if x<350 else 5
 return group,y,x
bays=sorted(cars,key=order)
assert len(bays)==37 and len(cols)==52 and len(outer)==2
# Register the lifts, stairs and ramp together. Use the dimensioned 18 ft ramp span.
data=dict(scale=5.4864/(384.846-332.201),
 outline=max(outer,key=lambda p:p[4][1]),inner=min(outer,key=lambda p:p[4][1]),
 bays=bays,fronts=[cars[b] for b in bays],columns=cols,
 lifts=[[269.984,365.331,293.378,388.724],[269.984,457.411,303.639,480.805]],
 stairs=[[287.558,396.764,327.760,430.419],[238.551,534.368,272.205,594.862]],
 ramp=[330.019,209.770,387.028,399.942],
 unmarked=[[73.992,622.697,167.222,662.362],[298.317,369.427,327.492,397.185]])
import sys
sys.path.insert(0,str(root/'scripts/blender14'))
sys.dont_write_bytecode=True
from register import register
register(root,data,D)
out=root/'data/parking-survey.json'
out.write_text(json.dumps(data,indent=2)+'\n')
print(len(bays),'marked bays.',len(cols),'red rectangles.',len(data['lifts']),'lifts.',len(data['stairs']),'stairs.')
