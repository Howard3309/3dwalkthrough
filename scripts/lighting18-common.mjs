// Stilt drawing coordinates, shared with scripts/blender12/common.py.
// Radius is in metres. Locations below are illumination on existing surfaces.
export function shared(field, layout, core) {
  const {wash,spot,perimeter}=field
  function pool(x,y,p=.36,r=.85) {
    spot(x,y,r,p)
    spot(x,y,r*.39,p*.54)
  }
  function graze(x,y,u,v,flux=.34,peak=.11) {
    wash(x,y,u,v,.52,flux)
    wash(x,y,u,v,.113,.18,peak)
  }
  function grid(xs,ys,p,r) { for(const x of xs)for(const y of ys)pool(x,y,p,r) }
  // Entry, lobby travertine and waiting area. Give the threshold a stronger pool.
  graze(302,106,401,106,.47,.27)
  grid([308,352,396],[86],.54,.79)
  graze(536,123,536,217,.55,.27)
  graze(301,126,301,228)
  grid([350,460],[166,264,363],.43,1.18)
  grid([486],[445,527,582],.42,1.03)
  graze(449,427,449,585,.39)
  graze(126,317,126,378,.44,.31)
  graze(192,407,343,407,.37,.16)
  grid([175,256],[274],.4,.92)
  grid([206,268,330],[354],.42,.79)
  // Work surfaces and fluted wall.
  perimeter(14,114,290,237,.29,.16)
  graze(286,135,286,220,.37)
  graze(25,127,25,221,.39)
  graze(222,123,280,123,.33)
  grid([82,206],[177],.3,1.11)
  grid([137],[129,170],.40,.64)
  grid([577,693],[149],.37,.98)
  pool(579,111,.39,.64);pool(693,94,.41,.70)
  graze(558,181,590,181);graze(744,85,744,179,.23)
  // Multipurpose room and games. Centre the washes over the two long tables.
  perimeter(554,355,743,590,.31,.22)
  graze(663,367,735,367)
  grid([596,696],[403,475,550],.36,1.05)
  perimeter(14,421,433,590,.33,.17)
  wash(85,476,85,537,.72,.48);wash(190,456,248,456,.83,.49)
  for(const x of [210,292])pool(x,553,.52,.84)
  grid([150,320],[498],.34,1.06)
  pool(390,533,.43,1.07)
  graze(426,490,426,565)
  // WCs and basin mirrors.
  for(const y of [293,371]){
    pool(51,y,.46,.89);graze(104,y-13,104,y+19,.37,.23)
  }
  for(const y of [1156,1315]){
    pool(948,y,.48,.79);graze(905,y-14,905,y+12,.38,.26)
  }
  graze(961,1214,961,1271,.44,.24)
  // Hall coves, table centres, stage edge and relief panels.
  perimeter(15,990,431,1460,.44,.236)
  perimeter(555,990,971,1460,.44,.20)
  for(const [x,y] of [...layout.tableCentres,[634,1058],[780,1058],[905,1058],[634,1179],[780,1179],
      [634,1302],[780,1294],[678,1410]])pool(x,y,.53,1.26)
  grid([179,273],[1169,1285],.43,1.32)
  grid([386,572],[1034,1397],.34,.98)
  grid([704,855],[1113,1233],.22,1.21)
  for(const y of [1086,1374,1433])for(const x of [429,557])graze(x,y-7,x,y+10,.24)
  graze(428,1135,428,1305,.49,.24)
  graze(337,1126,337,1315,.31,.14)
  grid([380],[1158,1220,1282],.42,.93)
  // Service and kitchen worktops.
  graze(958,1360,958,1450,.43,.17)
  graze(799,1450,943,1450,.43,.17)
  grid([830,905],[1399],.42,.97)
  pool(493,1420,.41,1.02)
  // Passage, lifts and stair landings.
  for(const x of [452,533])graze(x,617,x,1161,.23,.09)
  grid([492],[651,738,823,907,982,1067,1148],.44,1.05)
  grid([578],[708,836],.38,1.1)
  for(const [x,y,u,v] of core.cabs)pool((x+u)/2,(y+v)/2,.5,.92)
  for(const [x,y,u,v] of core.doors)graze(x,y,u,v,.52,.35)
  for(const [x,y,u,v] of [...core.landings,...core.flights])pool((x+u)/2,(y+v)/2,.42,1.1)
  for(const [x,y,u,v] of core.spines)graze(x,y,u,v,.28,.13)
  // Courtyard edges get small warm pools, keeping the lawn darker than the lobby.
  for(const x of [31,958])grid([x],[651,754,850,935],.27,.88)
  grid([132,297,738,873],[629,948],.31,.96)
  grid([205,815],[724],.31,1.35)
  grid([384,677],[671,864],.27,.92)
  // Stilt ramp. Ground and both underground decks use the same core survey.
  const [[l,t,r,b]]=core.rampClear
  for(const x of [l+5,r-5])for(let y=t+12;y<b;y+=48)spot(x,y,.37,.43,.27)
  for(const x of [l+45,r-45])grid([x],[95,205,310,415,535],.23,1.3)
}
