"""Vehicle library for the measured parking cutaways. Local X is the nose."""
@lru_cache(None)
def coach(material,stations):
 vs=[];fs=[]
 for i,(x,w,l,h) in enumerate(stations):
  c=min(.125,(h-l)*.26)
  vs.extend((x,y,z) for y,z in [(-w+c,l),(w-c,l),(w,l+c),(w,h-c),(w-c,h),(-w+c,h),(-w,h-c),(-w,l+c)])
  if i:
   for j in range(8):
    v=8*(i-1)+j;t=8*(i-1)+(j+1)%8
    fs.append((v,t,t+8,v+8))
 fs.extend([list(reversed(range(8))),list(range(8*i,8*i+8))])
 return mesh('Touring · '+material,vs,fs,material)
for i,((x,y,X,Y),front) in enumerate(zip(data['bays'],data['fronts'])):
 zone('bay-'+str(i+1))
 rect('Bay',x,y,X,Y,.001,.009,'Paved')
 for a,b,c,d in [(x,y,X,y),(x,Y,X,Y),(x,y,x,Y),(X,y,X,Y)]:
  line('Bay stripe',a,b,c,d,.011,.005,'Paint',.068)
 k=1 if front=='E' else -1
 cx,cy=xy((x+X)/2,(y+Y)/2)
 angle=0 if k>0 else pi
 style=(i*7+i//3)%3
 tint=paints[(i*3+i//5+int(level)*5)%len(paints)]
 nose=[2.22,2.17,2.00][style];rear=-nose
 high=[1.43,1.63,1.48][style];aft=[-1.11,-1.49,-1.36][style]
 def shell(name,m,*sections):
  ob=obj(name,coach(m,sections),cx,cy);ob.rotation_euler.z=angle
 def part(name,x,y,u,v,z,h,m,b=0,n=0):
  return box(name,cx+k*x,cy+k*y,u,v,z,h,m,b,angle,n)
 part('Contact',0,0,nose*2.07,1.95,.017,.006,'Soft',0,24)
 part('Underbody',0,0,nose*1.97,1.73,.024,.009,'Shadow',0,16)
 part('Sill',0,0,nose*1.95,1.68,.198,.19,'Dark',.05)
 shell('Coachwork',tint,(rear,.703,.33,.83),(rear+.146,.86,.24,1.01),(rear+.54,.89,.23,1.04),(.96,.893,.23,.96),(nose-.24,.862,.25,.88),(nose,.714,.34,.753))
 shell('Glazing','Glass tint',(rear+.38,.75,.99,1.03),(aft,.774,.947,high-.084),(aft+.28,.768,.945,high),(.333,.774,.943,high-.02),(1.13,.814,.927,.961))
 shell('Roof',tint,(aft-.014,.704,high-.12,high-.081),(aft+.247,.717,high-.068,high+.029),(.257,.703,high-.07,high+.011),(.398,.67,high-.09,high-.04))
 part('Grille',nose,0,.033,.91,.4,.223,'Dark')
 for sign in [1,-1]:
  part('Number plate',sign*nose,0,.041,.39,.458,.115,'Paint')
  part('Headlamp',nose-.023,.552*sign,.102,.31,.639,.096,'Light',.025)
  part('Brake lamp',rear+.009,.539*sign,.068,.341,.683,.137,'Rear',.016)
  part('Wing mirror',.717,.907*sign,.165,.188,.961,.098,tint,.038)
  part('B pillar',-.289,.773*sign,.096,.036,.987,high-1.037,'Tyre')
  part('Window sill',-.08,.814*sign,2.23,.027,.98,.032,'Chrome')
  for p in [-.966,-.115]:
   part('Door pull',p,.895*sign,.151,.027,.844,.037,'Chrome')
  for p in [rear+.77,nose-.78]:
   for m,w,r,t in [('Tyre',.84,.317,.208),('Chrome',.948,.208,.019),('Steel',.963,.148,.014),('Chrome',.975,.064,.014)]:
    wheel=part(m,p,sign*w,r*2,r*2,.332-t/2,t,m,0,16)
    wheel.rotation_euler.x=pi/2
