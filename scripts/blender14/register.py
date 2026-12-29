"""Register the shared basement plan to the stilt, without rotating or stretching either PDF.
All coordinates in this module refer to drawing linework, not a construction survey."""
import fitz, json, collections, math
from pathlib import Path
from statistics import mean

def register(root, data, basement):
    doc=fitz.open(root/'incoming/drawings/common.pdf')
    ground=doc[0].get_drawings()
    unit=8/261.5
    k=data['scale']/unit
    # Corresponding vector endpoints. Ground uses the original 4200 high crop.
    # Only transverse ramp control points are common at the south end.
    controls={
        'passenger':([272.205,367.513,291.195,386.542],[550.26,600.61,615,665.54]),
        'service':([272.205,459.593,301.456,478.622],[550.26,914.39,649.95,979.33]),
        'central stair':([287.558,398.947,325.577,428.198],[602.58,707.75,732.26,807.44]),
        'south stair':([240.733,554.66,269.984,592.68],[443.12,1238.30,542.81,1367.97]),
        'ramp mouth':([332.201,209.77,384.846,209.77],[754.8,63.19,934.13,63.19])
    }
    # Verify that the paired coordinates occur on the actual wall / flight paths.
    def endpoints(lines,isGround):
        pts=[]
        for d in lines:
            if not d['color'] or tuple(d['color']) not in [(0,0,0),(0,0,1),(1,0,0)]:continue
            for seg in d['items']:
                for val in (list(seg[1]) if seg[0]=="qu" else seg[1:]):
                    if isinstance(val,fitz.Point):
                        pts.append(tuple(round(val[j]*4200/842-[785,1478][j],2) if isGround else round(val[j],3) for j in (0,1)))
        return pts
    # Fit a translation at fixed scale. Keep the ramp dimension, axes and ground datum.
    origin=[round(mean(p[0][j]-(p[1][j]-base)/k for p in controls.values() for j in [i,i+2]),7) for i,base in enumerate([493,790])]
    data['origin']=origin
    def project(v):return [round([493,790][i%2]+(n-origin[i%2])*k,6) for i,n in enumerate(v)]
    # Clear lift boxes, thresholds, true starts/ends of the paired flights and landings.
    core={
      'cabs':[controls['passenger'][0],controls['service'][0]],
      'doors':[[269.984,371.992,272.205,383.593],[280.973,457.411,292.650,459.593]],
      'flights':[[287.558,398.947,311.066,413.113],[287.558,414.07,311.066,428.198],
                 [240.733,554.66,254.899,578.169],[255.856,554.66,269.984,578.169]],
      'landings':[[311.066,398.947,325.577,428.198],[240.733,578.169,269.984,592.68]],
      'spines':[[287.558,413.113,311.066,414.07],[254.899,554.66,255.856,578.169]],
      'rampClear':[[332.201,209.770,384.846,399.942]],
      'shafts':data['lifts']+data['stairs'],
    }
    # Preserve the visible Ground approach stop at its own south wall. The
    # longer ramp in the basement continues underneath the east courtyard.
    common={key:list(map(project,values)) for key,values in core.items()}
    common['rampClear'][0][3]=593.16
    common['rampWallEnd']=600.61
    data['core']=core
    data['ground']=common
    # Independent controls for doorway edges and the splits between stairs and landings.
    # Do not use these to fit the registration. Require local stroke endpoints on both PDFs.
    details={
        'west door':(core['doors'][0],[542.81,615.89,550.26,655.42]),
        'north door':(core['doors'][1],[580.24,906.94,620.16,914.39]),
        'central landing':(core['landings'][0],[682.80,707.75,732.26,807.44]),
        'south landing':(core['landings'][1],[443.12,1318.51,542.81,1367.97]),
        'central flight 1':(core['flights'][0],[602.58,707.75,682.80,756.07]),
        'central flight 2':(core['flights'][1],[602.58,759.32,682.80,807.44]),
        'south flight 1':(core['flights'][2],[443.12,1238.30,491.43,1318.51]),
        'south flight 2':(core['flights'][3],[494.68,1238.30,542.81,1318.51]),
    }
    for index,ds in enumerate([basement,ground]):
        pts=endpoints(ds,bool(index))
        for name,pair in {**controls,**details}.items():
            box=pair[index]
            for j,val in enumerate(box):
                axis=j%2
                assert any(abs(pt[axis]-val)<.01 and box[1-axis]-.01<=pt[1-axis]<=box[3-axis]+.01
                           for pt in pts),(index,name,j,val)
    def baylike(d,f):
        w,h=d['rect'].width*f,d['rect'].height*f
        return (44<w<49 and 22<h<25) or (44<h<49 and 22<w<25)
    outlines=[d for d in basement if baylike(d,1)]
    counts=collections.Counter(tuple(round(x,3)for x in d['rect']) for d in outlines)
    # Also verify the dashed inners independent of the outline count.
    symbols=[d for d in basement if d['color'] and all(round(v*255)==118 for v in d['color'])]
    assert len(outlines)==39 and len(counts)==37 and set(counts)==set(map(tuple,data['bays']))
    assert len(symbols)==17*39 and sum(len(d['items'])==2 for d in symbols)==39
    assert not any(baylike(d,4200/842/k) for d in ground)
    # Check that every dash and return belongs to one of the 37 locations.
    parts=[]
    for b in data['bays']:
        parts.append(sum(1 for d in symbols if fitz.Rect(b).contains((d['rect'].tl+d['rect'].br)*.5)))
    assert sum(parts)==len(symbols) and all(n==17*counts[tuple(b)] for n,b in zip(parts,data['bays']))
    audit=dict(symbolPathsPerViewerBay=parts,independentChecks=details,origin=origin,scale=data['scale'],groundUnit=unit,controls=controls,
      paths=len(outlines),duplicates=[p for p,n in counts.items() if n>1],
      marks=len(counts),byGroup=[22,6,4,5],groundOutlineMatches=0,
      residuals={key:[round((a-b)*unit*1000,2) for a,b in zip(project(p),q)] for key,(p,q) in {**controls,**details}.items()},
      drawingRampSouth=[common['rampClear'][0][3],project(core['rampClear'][0])[3]])
    assert max(abs(v) for p in audit['residuals'].values() for v in p)<15
    out=root/'qa/step14'
    out.mkdir(exist_ok=True,parents=True)
    (out/'drawing-audit.json').write_text(json.dumps(audit,indent=2)+'\n')
    print('Shared origin',origin,'drawing trace residuals (model mm)',audit['residuals'])
