# Local coordinates correspond to the A1 crop in the survey notes.
zone('01 Slab and finishes')
rect('Slab',13,17,804,890,-.206,.191,'edge')
rect('Exterior paving',13,17,804,890,-.015,.009,'tile')
for x in range(14,804,42):
 for y in range(18,890,43):
  if x<118 or y>=768 or (y>=635 and x>=350):
   rect('Stone paver',x,y,min(803.5,x+41.5),min(y+42.5,889.5),-.006,.006,'stone')
rect('Marble',115,17,804,657,-.003,.008,'marble')
rect('Main floor',115,657,366,789,-.003,.008,'marble')
rect('Service floor',614,657,804,789,-.003,.008,'marble')
for x,y,X,Y in [(125,28,228,143),(437,28,503,125),(503,28,600,168),(125,434,257,543),(723,658,794,779)]:
 rect('Bath stone',x,y,X,Y,.005,.006,'tile')
for x,y,X,Y in [(126,144,226,237),(226,28,433,237),(502,171,791,237),(602,28,792,171),(126,546,364,778),(259,435,363,546),(616,660,722,777)]:
 for i in range(x,X,10):rect('Timber strip',i,y,min(i+9.85,X),Y,.005,.006,random.choice(['teak','oak','oak','honey']))
for l in [300,402,527,633]:rect('Brass inlay',366,l,575,l+.43,.005,.002,'gold')
zone('02 Walls and openings')
D='d';W='w';S='s'
wall('H',23,115,804,[(278,404,W),(441,474,W),(553,584,W),(638,731,W)],12)
wall('V',120,17,789,[(61,92,W),(257,414,S),(461,491,W),(553,599,W)],12)
wall('V',798,17,789,[(299,359,D),(703,735,W)],12)
wall('H',239,125,792,[(386,434,D),(503,552,D)],6)
wall('V',434,28,239,[(182,226,'open')],6)
wall('V',504,29,237,[(182,226,'open')],6)
wall('V',225,29,144,[],6);wall('H',143,125,225,[(165,201,D)],6)
wall('H',125,434,504,[(440,476,D)],6)
wall('V',600,29,169,[],6);wall('H',167,504,600,[(546,581,D)],6)
wall('H',433,125,366,[],6);wall('H',433,576,792,[],6)
wall('V',366,433,783,[(555,600,D)],6)
wall('H',543,125,257,[],6);wall('V',256,434,543,[(494,531,D)],6)
wall('H',783,115,366,[(185,336,W)],12)
wall('V',576,433,509,[(447,493,S)],6)
wall('V',662,433,509,[],6);wall('H',509,576,792,[(669,713,D)],6)
wall('H',658,366,794,[(378,520,S),(571,615,D)],7)
wall('V',616,658,782,[(624+42,704,D)],6)
wall('V',724,705,784,[],6);wall('H',706,724,792,[(726,767,D)],6)
wall('H',783,615,803,[(678,720,W)],12)
for x,y,Y in [(366,783,890),(533,658,890),(725,784,824),(798,784,823)]:
 wall('V',x,y,Y,[],7)
zone('03 Balcony and landscape')
for x,y,X,Y in [(14,18,16,888),(14,888,802,890),(800,821,802,889),(14,17,115,19)]:
 rect('Glass',x,y,X,Y,0,.94,'glass');rect('Brass handrail',x,y,X,Y,.94,.028,'gold')
 for i in range(1+int(max(X-x,Y-y)/54)):
  t=i/max(1,int(max(X-x,Y-y)/54));part('Post',x+(X-x)*t,y+(Y-y)*t,1.6,1.6,0,.94,'bronze')
for x,y,X,Y in [(16,19,83,142),(16,436,83,543),(726,825,798,887)]:
 rect('Plant bed',x,y,X,Y,.01,.28,'stone');rect('Soil',x+2,y+2,X-2,Y-2,.29,.019,'soil')
 for u in [x+18,X-18]:
  for j in range(2):plant(u,y+16+j*(Y-y-32),random.uniform(13,20),.308)
for x,y in [(38,171),(37,392),(43,578),(72,843),(283,856),(326,856),(492,778),(691,852)]:plant(x,y,17)
for x,y,a in [(58,222,30),(58,319,140),(165,845,-15),(233,845,15),(404,711,-42),(502,711,42)]:chair(x,y,a,16,'linen',True)
for x,y in [(58,271),(199,845),(459,713)]:disc('Terrace table',x,y,24,24,0,.46,'porcelain')
zone('04 Living and drawing')
for x,y in [(253,339),(678,324)]:
 rug(x,y,196,116);low(x,y,56,31)
sofa(250,408,148,37,'S');sofa(677,261,151,37)
for x,y,a in [(177,319,-43),(314,306,40),(600,320,-65)]:chair(x,y,a,18,'linen',True)
for x,y in [(153,410),(347,410),(584,261),(775,261)]:
 part('Lamp table',x,y,27,27,0,.49,'teak',.02);disc('Lamp',x,y,13,13,.49,.2,'porcelain')
for x,y,L in [(256,252,193),(681,422,211)]:
 part('Media credenza',x,y,L,17,.08,.4,'walnut',.02);part('Screen',x,y,94,2,.49,.69,'rubber',.014)
plant(139,280,13);plant(776,405,12)
zone('05 Dining')
rug(455,497,125,186)
part('Walnut dining table',455,497,55,118,.718,.071,'teak',.028)
for x in [435,475]:
 for y in [453,538]:part('Table legs',x,y,4,4,0,.72,'walnut')
for j in range(3):
 y=462+j*36
 for s in [-1,1]:chair(455+42*s,y,s*90,13);disc('Plate',455+15*s,y,15,15,.789,.027,'porcelain')
for s in [-1,1]:
 chair(455,497+s*72,90+s*90,13);disc('Plate',455,497+s*46,15,15,.789,.027,'porcelain')
plant(455,497,7,.795)
zone('06 Kitchen and store')
join(666,437,791,459);counter(761,512,791,652);counter(615,622,761,652);counter(577,514,628,551)
sink(642,638);hob(775,567)
for y in [602,613]:disc('Jar',775,y,8,8,.9,.19,'clay')
disc('Bowl',599,533,19,19,.9,.12,'sage')
for i in range(6):ball('Fruit',599+6*cos(i),533+6*sin(i),5,5,1,.072,'clay')
zone('07 Pooja')
rect('Prayer slab',581,438,657,503,.005,.026,'white');rect('Prayer ledge',639,438,657,503,.03,.43,'marble')
for y in [451,474,495]:disc('Diya',647,y,8,8,.46,.125,'gold')
part('Prayer cushion',608,472,23,32,.035,.096,'clay',.04)
def bed(x,y,w,l,sign='E',fabric='clay'):
 v=sign=='S'
 def f(n,u,j,a,d,z,h,m,b=.021):
  return part(n,x+(u if v else j),y+(j if v else u),a if v else d,d if v else a,z,h,m,b)
 f('Walnut bed',0,0,w,l,.06,.245,'walnut')
 f('Mattress',0,0,w-2,l-2,.305,.235,'pillow',.068)
 f('Duvet',0,-14,w-2,l-29,.537,.116,'linen',.049)
 f('Foot runner',0,-l*.29,w,20,.647,.055,fabric,.017)
 f('Headboard',0,l/2-2,w+2,5,.1,.96,'walnut')
 for s in [-1,1]:
  f('Linen pillow',s*w*.235,l*.335,w*.41,25,.54,.164,'pillow',.078)
  f('Cushion',s*w*.21,l*.203,w*.29,15,.62,.136,fabric,.06)
  f('Nightstand',s*(w*.5+15),l*.35,25,25,0,.51,'teak')
  disc('Reading light',x+(s*(w*.5+15) if v else l*.35),y+(l*.35 if v else s*(w*.5+15)),12,12,.51,.19,'ceramic')
zone('08 Master suite')
rug(239,704,158,133);bed(237,726,93,100,'S','clay')
join(127,741,161,775);join(333,437,361,551);join(262,437,333,458)
part('Dressing stool',302,471,20,20,.015,.46,'linen',.06)
for x,y,a in [(198,571,29),(164,623,-124)]:chair(x,y,a,18,'linen',True)
disc('Tea table',184,598,23,23,0,.46,'marble');plant(141,704)
join(342,603,361,772,.49);part('Screen',351,686,2,83,.5,.72,'rubber')
zone('09 Children')
rug(351,114,146,143);bed(379,104,94,100,'E','clay')
join(130,204,331,235);join(230,30,247,145,.67);join(129,150,146,203,.74)
disc('Stool',260,61,21,21,0,.47,'linen');disc('Stool',158,188,20,20,0,.47,'linen');plant(284,47,13)
zone('10 Guest')
rug(708,112,144,151);bed(741,100,80,100,'E','wool')
join(658,205,791,235);join(605,33,623,146,.64);disc('Stool',631,60,17,17,0,.46,'linen');plant(772,188,11)
zone('11 Bathrooms')
for x,y,a in [(152,50,0),(459,50,0),(527,102,0),(151,459,0),(753,753,180)]:wc(x,y,a)
for x,y in [(144,121),(487,100),(525,148),(219,451),(776,680)]:basin(x,y)
for x,y,X,Y in [(176,30,221,78),(509,30,596,72),(128,494,169,537)]:
 rect('Shower tray',x,y,X,Y,.015,.02,'stone')
 rect('Glass',x,Y-1,X,Y,.035,1.01,'glass');disc('Mixer',x+12,y+5,4,4,.035,.93,'gold')
zone('12 Service room')
part('Service bed',668,750,94,47,.1,.22,'teak',.036)
part('Linen',668,750,92,46,.32,.2,'linen',.049)
part('Pillow',700,750,22,36,.52,.126,'pillow',.058)
