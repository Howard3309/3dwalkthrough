# Existing CAD traces in 4,200px-high plan coordinates.
deck=.3048
core=json.loads((root/'data/parking-survey.json').read_text())['ground']

for room in data['zones']:
 id=room['id'];zone(id)
 lawn=id.startswith('tot-lot')
 drive=id.startswith('drive')
 ramp=id in ['exit','entry']
 mat='black' if id in ('lobby','waiting','reception','lift-lobby') else 'greige'
 if id.startswith('office') or id=='co-working':mat='carpet'
 if id in ('women','men-1','men-2','men-3','kitchen'):mat='stone'
 if id=='indoor-games':mat='teak'
 if id=='stage':mat='oak'
 if drive or ramp:mat='asphalt'
 if lawn:mat='lawn'
 floor=.018 if lawn else .024 if ramp else .001 if drive else deck
 poly('Floor '+id,room['polygon'],-floor-.106,floor+.106,mat)
floor=deck
zone('Architecture')
for r in data['lines']:
 side=r['axis']
 glass=[(x,y,'s' if (r['at'] in (413.8,439.4,440.6,546.5,597,108.4)) else 'w') for x,y in r['glass']]
 wall(side,r['at'],r['from'],r['to'],glass+[(x,y,'d') for x,y in r['doors']],r['thick'])
for x,y,X,Y in data['piers']:
 rect('Pier',x,y,X,Y,-deck,1.70,'shell',.02)
 rect('Cap',x,y,X,Y,1.396,.012,'smoke')
zone('entrance')
rect('Front tread',293,63,408,75,-.15,.16,'stone')
for x in [287,414]:plant(x,87,10)
zone('reception')
rect('Travertine desk',680,259,700,340,0,.99,'quartz',.048)
rect('Reception top',678,258,701,341,.99,.067,'steel',.016)
rect('Desk light',679,261,680,337,.64,.026,'light')
counter(701,324,745,341);chair(718,280,90,9,'wool')
part('Monitor',691,280,3,17,1.057,.25,'rubber')
join(740,225,746,321,1.24,'stone')
plant(729,331,7,.902)
rug(582,309,61,61)
chair(567,304,-48,10,'linen',True);chair(593,326,112,10,'linen',True);disc('Side table',566,327,17,17,0,.49,'teak')
zone('lobby')
for y in range(119,208,3):rect('Fluted travertine',537,y,542,y+1,0,1.34,'flute',.004)
rect('Lobby accent',532,185,537,224,0,1.27,'clay',.032)
plant(515,126,16);plant(143,392,12)
for x in [318,522]:rect('Brass inlay',x,122,x+.5,306,0,.006,'gold')
zone('waiting')
rug(267,364,158,82);sofa(268,394,81,29,'S')
chair(206,350,-30,13,'boucle',True);chair(331,350,30,13,'boucle',True)
low(269,352,48,27);join(125,312,140,378,.65)
zone('office-west')
counter(554,105,604,124);chair(577,92,0,9,'wool')
join(554,165,592,184,.76);plant(631,85,9)
zone('office-east')
counter(674,81,715,101);chair(692,116,180,10,'wool');plant(733,185,8)
zone('co-working')
counter(16,118,35,234);counter(120,117,160,184);counter(214,115,286,131)
for x,y,a in [(46,141,90),(46,178,90),(46,213,90),(105,128,-90),(105,162,-90),(175,128,90),(175,162,90),(231,144,180),(271,144,180)]:chair(x,y,a,9,'wool')
for x,y in [(25,141),(25,178),(25,213),(137,129),(137,163),(233,123),(271,123)]:part('Laptop',x,y,10,13,.9,.032,'steel')
for y in range(131,223,4):part('Slats',287,y,2,1.5,0,1.34,'walnut')
plant(269,186,10)
zone('multipurpose')
join(657,353,743,370,.84)
# Leave the open floor for flexible use.
plant(572,567,12);plant(724,545,12)
zone('indoor-games')
for i in range(18):rect('Plank seam',16,421+i*10,436,421.35+i*10,0,.004,'honey')
for x in (67,103):
 for y in (468,546):part('Table leg',x,y,5,5,0,.76,'walnut')
part('Pool table',85,507,50,92,.67,.19,'walnut',.045)
part('Pool felt',85,507,43,85,.86,.012,'felt')
for x in [64,106]:
 for y in [465,507,549]:disc('Pocket',x,y,4,4,.87,.01,'rubber')
for i in range(4):
 for j in range(i+1):ball('Pool ball',85+(j-i/2)*2.25,486+i*2.22,2,2,.87,.062,['gold','blue','red','linen'][j])
part('Cue',86,516,.7,49,.88,.021,'oak',0,-26)
for x in [181,257]:
 for y in [438,474]:part('Table leg',x,y,2,2,0,.76,'steel')
part('Table tennis',219,456,90,50,.75,.054,'sea')
part('Net',219,456,1,50,.804,.145,'white')
part('Centre line',219,456,90,.65,.804,.008,'white')
for x in [210,292]:
 disc('Games table',x,553,14,14,0,.72,'walnut')
 disc('Games table top',x,553,37,37,.72,.065,'honey')
 for i in range(4):
  t=pi/4+i*pi/2;chair(x+27*cos(t),553+27*sin(t),135+90*i,7)
sofa(419,532,64,26,'E',2);low(388,532,20,47)
chair(388,488,5,10,'linen',True);chair(388,571,175,10,'linen',True);plant(423,577,9)
for key,box in [('men-1',(26,313)),('men-2',(26,349)),('women',(954,1141)),('men-3',(954,1314))]:
 zone(key);x,y=box;wc(x,y,-90 if x<100 else 90)
 if key=='men-2':wc(26,394,-90)
 if key=='women':wc(954,1175,90)
 if x<100:
  for yy in ([294,317] if key=='men-1' else [345,368]):basin(104,yy,.85)
 else:basin(905,y+3,.8)
zone('banquet')
for x,y in data['tableCentres']:dining(x,y)
for x,y in [(35,1440),(419,1440),(407,1008)]:plant(x,y,11)
zone('stage')
rect('Stage lip',336,1117,436,1323,0,.3,'oak',.013)
rect('Brass nosing',336,1117,337,1323,.297,.011,'gold')
rect('Backdrop',429,1121,434,1319,.3,1.07,'stone')
for y in [1133,1302]:
 plant(409,y,10,.3)
 for i in range(9):ball('Blossom',409+6*sin(i),y+6*cos(i),4,4,.91,.08,'pillow',0,1)
for y in [1147,1193,1241,1288]:
 for i in range(5):
  ob=ball('Ginkgo relief',428,y+(i-2)*4,2.3,7,.62,.38,'gold');ob.rotation_euler.x=(i-2)*.35
zone('dining')
for x,y in [(634,1058),(780,1058),(905,1058),(634,1179),(780,1179),(634,1302),(780,1294),(678,1410)]:dining(x,y)
for y in [1217,1243,1269]:basin(961,y,.91)
for x,y in [(573,1446),(953,1010)]:plant(x,y,12)
for k,x in [('dining',554),('banquet',430)]:
 zone(k)
 for y in [1079,1363,1427]:
  for i in range(10):part('Walnut batten',x,y+i*2.3,2,1.36,.01,1.33,'walnut')
zone('kitchen')
counter(951,1354,970,1460);counter(788,1442,951,1460);sink(904,1450);hob(960,1402)
for x in (818,834,850):disc('Canister',x,1451,7,7,.91,.18,'clay')
for i,id in enumerate(['passenger-lift','service-lift']):
 zone(id)
 rect('Lift cab',*core['cabs'][i],0,.045,'metal')
 x,y,X,Y=core['doors'][i]
 u,v=(x+X)/2,(y+Y)/2
 if i==0:
  rect('Lift doors',u-1.4,y,u+1.4,Y,0,1.34,'steel');rect('Seam',u-2,v-.5,u+2,v+.5,0,1.34,'gold')
 else:
  rect('Lift doors',x,v-1.4,X,v+1.4,0,1.34,'steel');rect('Seam',u-.5,v-2,u+.5,v+2,0,1.34,'gold')
zone('lift-lobby')
for x in [454,531]:rect('Brass inlay',x,611,x+.6,1168,0,.005,'gold')
for i,id in enumerate(['stair-1','stair-2']):
 zone(id)
 for side in [0,1]:
  l,t,r,b=core['flights'][i*2+side]
  for j in range(8):
   h=.04+.105*(j if side==0 else 15-j)
   dx,dy=((r-l)/8,0) if i==0 else (0,(b-t)/8)
   rect('Tread',l+j*dx,t+j*dy,r-(7-j)*dx,b-(7-j)*dy,0,h,'stone',.009)
 rect('Landing',*core['landings'][i],0,.88,'stone')
 rect('Balustrade spine',*core['spines'][i],0,1.64,'steel')
for key,xa,ya,trees in [('tot-lot-02',212,713,[(58,650),(360,928),(57,916),(337,646)]),('tot-lot-01',825,707,[(664,637),(930,640),(925,932),(696,939)])]:
 zone(key);floor=.018
 for x,y in trees:plant(x,y,35,0,True)
 for i in range(16):
  x=(23 if key.endswith('02') else 961)
  plant(x,616+23*i,11)
 for y in [630,948]:
  x=260 if key.endswith('02') else 797
  rect('Bench',x-27,y-7,x+27,y+7,0,.48,'teak',.03)
 disc('Rubber play surface',xa,ya,134,104,0,.022,'clay',40)
 disc('Secondary pad',xa-42,ya+21,78,78,.022,.015,'honey',32)
 for i in (-15,15):
  for j in (-15,15):part('Timber leg',xa+i,ya+j,3,3,0,1.24,'walnut')
 part('Play deck',xa,ya,34,34,.95,.095,'oak')
 for j in range(5):part('Play step',xa-39+j*5,ya,6,19,0,.18*(j+1),'teak')
 slide=part('Slide',xa+38,ya,55,14,.48,.09,'porcelain');slide.rotation_euler.y=.58
l,t,r,b=core['rampClear'][0]
mid=(l+r)/2
for key,x,y,k in [('exit',(l+mid)/2,162,1),('entry',(r+mid)/2,385,-1)]:
 zone(key);floor=.024
 for j in range(71):part('Ramp groove',x,t+(j+.5)*(b-t)/71,(r-l)/2-2,1.5,0,.011,'steel')
 rect('Arrow',x-1.4,min(y,y+53*k),x+1.4,max(y,y+53*k),.013,.01,'paint')
 poly('Chevron',[(x,y),(x-11,y+k*18),(x+11,y+k*18)],.015,.009,'paint')
 if key=='exit':
  for i in range(70,590,32):rect('Lane marker',mid-1,i,mid+1,min(i+14,b),0,.019,'paint')
zone('Architecture');floor=0
rect('Ramp shoulder',938,63,978,597,-.01,.05,'tile')
