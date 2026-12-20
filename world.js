// Each screen has a fixed design width. Airport signs and airline screens
// deliberately keep separate layouts even when the flight is the same.
function wordmark(key,x,y,width,maxH){
 const im=images['mark'+key]||images[key];
 if(!im)return;
 const f=Math.min(width/im.width,maxH/im.height);
 ctx.drawImage(im,x-im.width*f/2,y-im.height*f/2,im.width*f,im.height*f)
}
function worldDisplay(d,v){
 const k=theme,s=d.style,[w,h]=screenSize(s),H=1200*h/w;
 const dark='#08142b',white='#fff',gold='#ffcf25',sky='#abddff',navy='#061b45',blue='#123fbf',chalk='#e9eff8',black='#07090d';
 const t=(str,x,y,size,max,c=white,weight=500,align='left')=>type(str,x,y,size,max,weight,c,align);
 const mid=(str,x,y,size,max,c=white,weight=500)=>t(str,x,y,size,max,c,weight,'center');
 const right=(str,x,y,size,max,c=white,weight=500)=>t(str,x,y,size,max,c,weight,'right');
 const band=(c,y,height)=>rect(c,0,y,1200,height);
 const fade=(a,b)=>grad(0,0,1200,H,[[0,a],[1,b]]);
 const mark=wordmark;
 const f=d.flight.replace(/\s/g,''),dest=d.en,upper=dest.toUpperCase(),time=d.time,now=v('now'),gate=d.gate;
 const board=d.state==='boarding',status=board?'Boarding':d.e;
 const grp=isGlobal(theme)?v('localGroup'):d.custom?d.title:(theme==='dl'?'Zone ':'Group ')+d.group;
 const a=board&&grp?grp:status,tag=board?'Now Boarding':status,dt=v('date').replaceAll('-',' / ');
 const dep=d.departure.toUpperCase(),list=v('names').split('\n').slice(0,5);
 const singleStatus=board&&grp?'Boarding  '+grp:status;
 const icon=(x,y,size,c=white)=>symbolText('✈',x,y,size,size+8,c);
 const standby=(x,y,width,dy,c=dark)=>list.forEach((name,i)=>{
  rule(x,y+i*dy-dy/2,width,1,'#788aa655');t(String(i+1).padStart(2,'0'),x+7,y+i*dy,dy*.49,49,c);t(name,x+65,y+i*dy,dy*.54,width-74,c)
 });
 const line=(y,c='#ffffff65')=>rule(0,y,1200,2,c);
 band(black,0,H);
 if(s==='queue'){
  signTitle(route(d),26,43,47,742,34,500);mark('uaWhite',903,42,204,44);right(gate,1175,43,51,145);
  band(blue,83,106);icon(24,136,44);t(f,87,136,57,288);
  t('Est. departure',414,110,22,216);t(dep,414,153,38,240);
  t('Boarding time',695,110,22,221);t(d.boarding,695,153,38,240);
  const [txt,c,ink]=statusTag(d);block(942,104,234,67,32,c);mid(txt,1059,139,36,203,ink);
  rect('#e0efff',0,189,600,410);rect('#c2dcf6',0,189,600,62);
  ['Flight','Upgrades','Standby'].forEach((item,i)=>mid(item,100+200*i,220,31,172,navy));
  t('United Business®',25,283,36,543,navy);standby(26,351,540,49);
  if(!board){
   rect('#0d25a0',600,189,600,410);
   mid(status,900,354,69,527);mid(dep,900,446,41,528,sky)
  }else{
  mid(tag,900,213,28,551);rect('#0d25a0',600,242,300,313);rect('#35dcb1',900,242,300,313);
  const next=d.custom?d.queue:+d.group<6?'Group '+(+d.group+1):'';
  unitedLanes('BOARDING','LINE UP NEXT',750,1050,351,26,268,[white,dark],true);
  unitedLanes(board?grp:'—',board&&next?next:'—',750,1050,450,67,260,[white,dark],true);
  mid('Watch for your group number',900,576,25,555);
  }
  t(d.next?'Next departure   '+d.next:'United Airlines',25,637,25,965);right(d.now,1176,637,25,168);return
 }
 if(s==='older'){
  band(fade('#007bd3','#042886'),0,H);band(white,0,54);t('Gate '+gate,19,27,31,400,navy);mark('aa',1048,28,258,46);
  signTitle(dest,32,130,87,674,58,500);t('Flight',32,221,28,645);t(d.flight,32,278,55,650);
  t(singleStatus,32,368,51,693);t('Departs',32,454,27,290);t(dep,32,517,46,310);t('Arrives',370,454,27,290);t(d.arrive,370,517,46,310);
  t('Customers (standby)',752,100,34,406);rect('#f1f7ff',744,142,416,339);standby(764,177,378,61);
  band(white,610,65);t('American Airlines   •   '+d.airport,19,642,27,795,navy);right(d.now,1170,642,30,300,navy);return
 }
 if(s==='navy'){
  t(gate,42,128,213,1114,white,550);
  band(fade('#1d419d','#092578'),256,H-256);band('#101e51',256,140);
  mark('dlMono',164,290,243,32);t(d.flight,42,351,57,515);right(singleStatus,1158,351,42,558);
  signTitle(dest,42,516,96,1112,91,650);t('DEPARTS',42,667,33,620);t(d.departure,42,755,85,699);
  ctx.drawImage(images.dlIcon,886,673,265,211);return
 }
 if(k==='WN'){
  const ink='#163884',sun='#ffca26';
  if(s==='rows'){
   for(let i=0;i<2;i++){
    const x=i*605;rect(sun,x,0,595,400);rect(white,x,0,595,59);
    t(gate,x+18,29,38,137,ink,700);right(board?(i?'Next in line':tag):'Gate',x+577,29,24,393,ink);
    const range=i?(board?v('lineUp'):'—'):a;
    const m=range.match(/^([A-C])\s*(\d.+)$/i);
    mid(m?m[1]:range,x+298,m?164:228,145,545,ink,700);
    if(m)mid(m[2],x+298,312,80,544,ink,700)
   }return
  }
  const tall=s==='sky';
  band(tall?white:'#70c5f4',0,tall?374:141);
  t(gate,32,tall?177:69,tall?172:105,tall?368:239,ink,750);
  const x=tall?436:303;
  t(f+'  •  DEPARTS '+dep,x,tall?80:30,tall?39:28,601,ink,600);
  signTitle(dest,x,tall?189:96,tall?78:56,tall?708:587,tall?67:37,650,ink);
  mark('WN',tall?938:1052,tall?308:70,tall?420:232,63);
  if(tall){
   band(fade('#001679','#123cdb'),374,H-374);t(tag,55,523,74,1084);
   t(board?grp:dep,55,810,182,1090,white,700);
   t(v('seats'),55,1080,51,1060);
   path([[465,1479],[1003,1201],[1003,1479]],'#3f6ff852');
   path([[806,1628],[1110,1628],[958,2004]],'#e2eeff');
   mid('THIS',958,1695,50,260,ink,750);mid('WAY',958,1762,50,230,ink,750);
   band('#0b245d',2014,120);t('Southwest',33,2074,48,544);right(d.now,1163,2074,48,443);return
  }
  band(sun,141,449);t(tag,32,223,86,1120,ink,700);
  const m=grp.match(/^(?:Group\s*)?([1-8])$/i);
  t(board?(m?'Group '+m[1]:grp):dep,32,425,195,m&&board?782:1136,ink,750);
  if(m&&board)t('of 8',864,443,133,304,ink,550);
  band(ink,590,85);t('Southwest Airlines',31,635,34,772);right(d.now.toUpperCase(),1165,635,33,320);return
 }
 if(k==='B6'){
  band(fade('#002285','#0237b6'),0,H);t(f.replace(/^B6/,''),36,77,89,190,white,700);
  signTitle(dest,251,d.share?51:77,55,570,d.share?38:54,650);t(d.share,251,111,29,577);right('Scheduled Departure',1163,46,24,307);right(dep,1163,104,41,309);
  band(board?'#1dbc74':'#009cca',154,68);mark('B6',121,188,167,47);
  right(singleStatus,1164,188,39,880,white,650);
  if(s==='hback'){
   mid('Gate',153,295,32,222);mid(gate,153,405,101,245);rect('#103587',306,239,876,264);
   t('Even More Space',336,271,29,807);standby(336,321,818,39,white)
  }else{
   t(tag,35,276,38,1080);
   const index=/^(?:Group\s*)?[A-E]$/i.test(grp)?'ABCDE'.indexOf(grp.slice(-1).toUpperCase()):-1;
   const groups=['MOSAIC','A','B','C','D','E','Doors close'];
   groups.forEach((g,i)=>{
    const x=29+163*i,on=board&&i<=index+1;
    path([[x,323],[x+142,323],[x+180,404],[x+142,485],[x,485],[x+(i?37:0),404]],on?'#fff':'#144ece');
    const c=on?navy:white;
    if(i===0)mid(index<0&&board?grp:g,x+76,405,29,126,c,700);
    else{mid(i===6?g:'Group',x+92,373,23,108,c);mid(i===6?clock12(adjustTime(time,-15)):g,x+92,431,i===6?23:57,112,c,650)}
   })
  }
  line(521);line(622);
  ;[['BOARDING',d.boarding],['DEPARTURE',dep],['FLIGHT',v('duration')],['ARRIVAL',d.arrive]].forEach(([lab,z],i)=>{
   mid(lab,150+i*300,550,26,273,white,600);mid(z,150+i*300,594,31,272)
  });
  right(dt+'    •    '+d.now,1162,648,23,967);return
 }
 if(k==='F9'){
  const sel=grp.match(/\d+/)?.[0];
  for(const i of [0,1]){
   const x=i*604;rect(i?'#006aad':'#007447',x,0,596,675);
   mid(i?'ZONE 1':'ZONE 2–5',x+298,86,87,561,white,750);
   mid(i?'Paid Carry-On':'No Carry-On',x+298,179,55,538);
   mid(i?'Carry-on bag purchased':'Personal item only',x+298,240,30,552);
   ctx.save();ctx.translate(x+297,371);ctx.strokeStyle=white;ctx.lineWidth=7;ctx.strokeRect(-51,-56,102,117);ctx.strokeRect(-23,-79,46,23);ctx.restore();
   if(!i){ctx.beginPath();ctx.arc(x+297,369,93,0,7);ctx.strokeStyle='#f15750';ctx.lineWidth=14;ctx.stroke();path([[x+228,298],[x+238,288],[x+370,436],[x+360,446]],'#f15750')}
   mid(i?'→':'←',x+297,531,123,475);
   if(board&&sel&&(sel==='1')===!!i)rect('#e3fb8d',x+14,593,568,7)
  }
  band('#0b2736',608,67);t('Gate '+gate,24,642,32,338);right(singleStatus,1177,642,34,796);return
 }
 if(k==='HA'){
  band(fade('#262030','#050811'),0,H);right(dt,1170,31,21,765);
  t('DESTINATION',36,81,25,684,'#c3bace');signTitle(dest,36,186,95,693,75,500);
  mark('HA',817,165,134,121);right(f,1164,165,69,252);
  line(293);t(board?grp:status,36,366,70,board?683:1128);if(board)right(tag,1164,366,42,422);
  t(v('seats'),36,451,32,1134);line(501);
  ;[['BOARDING',d.boarding],['DEPARTURE',dep],['ARRIVAL',d.arrive],['LOCAL TIME',d.now]].forEach(([label,z],i)=>{
   t(label,36+i*295,547,24,258,'#c1bbcf');t(z,36+i*295,610,48,253)
  });return
 }
 if(k==='NK'){
  band('#ffdf00',0,H);mark(k,196,106,315,108);right(gate,1164,96,100,411,black,700);right(f,1163,202,41,419,black);
  signTitle(dest,40,310,101,1120,77,600,black);t('DEPARTURE',40,425,31,555,black,650);
  t(dep,40,522,92,517,black,650);rect(board?'#0d9745':black,607,410,552,158);
  mid(singleStatus,883,489,61,510,white,650);
  t('spirit.com',41,637,30,344,black,700);right(d.now,1161,637,29,466,black);return
 }
 if(k==='G4'){
  if(s==='msplit'){
   band('#d9eeff',0,H);mark(k,225,199,404,223);rect(blue,461,0,258,400);mid('GATE',590,101,58,207);mid(gate,590,257,142,223);
   mark(k,959,56,198,72);signTitle(upper,959,159,61,430,51,500,navy,'center');mid(f+'     '+dep,959,254,39,430,navy);mid(singleStatus,959,342,35,430,blue)
  }else{
   band(fade('#092988','#102165'),0,H);t(gate,52,205,337,518,white,650);
   rect(white,658,60,481,154);mark(k,898,136,419,140);
   signTitle(upper,1140,465,110,1080,89,650,white,'right');right('FLIGHT '+d.number,1140,612,70,1080);right('DEPARTS '+dep,1140,720,62,1080);
   band('#102052',800,100);mid(singleStatus,600,850,46,1144)
  }return
 }
 if(k==='SY'){
  band('#050b17',0,H);rect('#1261cc',0,0,581,400);rect(white,609,0,591,83);
  rect(white,31,158,522,86);mark(k,292,201,480,70);t(gate,630,42,51,128,navy,650);mark(k,963,41,377,64);
  rect(fade('#1667d5','#002d83'),609,85,591,315);
  t(f,630,141,28,130);signTitle(dest,780,141,35,238,31,500);right(dep,1179,141,27,140);
  t(singleStatus,630,230,48,548);rule(611,293,590,3,white);t('Sun Country',630,348,26,298);right(d.now,1179,348,26,221);return
 }
 airportPanel({k,s,t,mid,right,mark,band,fade,line,icon,d,v,H,navy,blue,black,dark,white,gold,sky,chalk,f,dest,upper,time,now,gate,board,status,grp,tag,dep,list,singleStatus})
}
function airportPanel({k,s,t,mid,right,mark,band,fade,line,icon,d,v,H,navy,blue,black,dark,white,gold,sky,chalk,f,dest,upper,time,now,gate,board,status,grp,tag,dep,list,singleStatus}){
 const brands={BA:'BRITISH AIRWAYS',KE:'KOREAN AIR',NH:'ANA',DL:'DELTA',SQ:'SINGAPORE AIRLINES',PG:'BANGKOK AIRWAYS',JX:'STARLUX',AF:'AIRFRANCE',AI:'AIR INDIA','6E':'IndiGo',QR:'QATAR AIRWAYS',F9:'FRONTIER',BR:'EVA AIR',UA:'UNITED',AA:'AMERICAN',UX:'Air Europa',AS:'Alaska'};
 const code=flightCode(f),air=brands[code]||carriers[code]?.en||code,ink='#151a24',yellow='#ffd900';
 const brand=(x,y,w,h,c=white)=>{
  if(images['mark'+code]&&c!==white)mark(code,x,y,w,h);
  else if(carriers[code]&&images[code.toLowerCase()])mark(code.toLowerCase()+(c===white?'White':''),x,y,w,h);
  else if(!drawCarrier(code,x,y,w,h,c===white))mid(air,x,y,h*.66,w,c,650)
 };
 const placard=(x,y,width,height)=>{
  rect(white,x,y,width,height);brand(x+width/2,y+height/2,width*.9,height*.76,navy)
 };
 const route=upper+(d.airport?'  ('+d.airport+')':'');
 if(k==='DEN'){
  const b='#161e74';
  if(s==='counters'){
   rect(gold,0,0,277,300);mid(gate,140,150,107,242,black);
   rect(b,281,0,919,300);mark('uaWhite',407,41,202,44);t(route,541,41,38,629);rect('#f7f9ff',287,83,571,208);
   t(f,313,131,38,212,dark);right(dep,833,131,38,281,dark);
   t('Boarding  '+d.boarding,313,202,35,520,dark);if(d.next)t('Next  '+d.next,313,259,23,520,dark);mid(board?tag:'Departure',1028,122,31,294);mid(board?grp:status,1028,205,69,285);right(d.now,1182,273,18,241);return
  }
  band(fade('#172383','#060d3c'),0,H);
  t(gate,66,217,287,554);mark('uaWhite',900,98,470,111);right(d.now,1130,275,78,474);
  line(424);t(f,66,556,82,1066);signTitle(dest,66,742,141,1068,111,500);t(d.airport,66,925,76,580,sky);
  t('Departure',65,1096,73,493);right(dep,1134,1099,85,533);line(1210);t('Boarding',66,1322,73,488);right(d.boarding,1136,1325,85,552);
  t(d.next?'Next departure':'',65,1516,55,992,sky);t(d.next,65,1638,73,1067);
  band('#0b101b',1810,1141);mid(tag,600,2118,143,1106);
  mid(board?grp:dep,600,2531,378,1108);band(chalk,2951,649);
  mid(board?'Please have your boarding pass ready':'Flight  '+f,600,3151,73,1118,navy);mid('UNITED     /     '+gate,600,3396,108,1103,navy,650);return
 }
 if(k==='PHX'){
  band('#f3f4ee',0,H);band('#27364b',0,213);
  if(s==='local'&&images.airportPHX)mark('airportPHX',201,106,348,94);
  else t('PHX',36,106,129,408,white,800);
  right('GATE '+gate,1160,106,111,649);
  brand(366,313,620,120,navy);right(d.number,1146,310,110,378,dark);
  line(404,'#a6b7bf');signTitle(dest,54,509,115,1092,86,500,dark);line(613,'#a6b7bf');
  t('Time',54,667,39,405,dark);t(dep,52,749,64,506,dark);t('Status',638,667,39,382,dark);t(status,639,749,68,504,board?'#ba402c':dark);
  rect(grad(0,798,0,1467,[[0,'#edf2ee'],[1,'#71a6c4']]),0,798,1200,660);
  // Stylized city illustration, no downloaded destination photograph.
  for(let i=0;i<26;i++){
   const x=i*49,y=1091+Math.sin(i*7.67)*84+Math.cos(i*4.6)*96;
   rect(['#6e8395','#778997','#577387','#475967'][i%4],x,y,56,1460-y);
   for(let j=y+12;j<1410;j+=20)rule(x+6,j,38,4,'#abc6d0aa')
  }
  if(d.en.toLowerCase().includes('louis')){
   ctx.beginPath();ctx.moveTo(173,1417);ctx.bezierCurveTo(394,615,871,615,1057,1417);
   ctx.bezierCurveTo(845,685,406,685,211,1417);ctx.fillStyle='#dae6e8';ctx.fill()
  }
  band('#192636',1412,77);t('UP NEXT',26,1451,41,950);
  const columns=[[37,184],[245,389],[662,225],[923,240]];
  const row=(values,y,size,weight)=>values.forEach((value,i)=>t(value,columns[i][0],y,size,columns[i][1],dark,weight));
  row(['FLIGHT','DESTINATION','TIME','STATUS'],1542,36,650);
  list.slice(0,4).forEach((txt,i)=>{
   const match=txt.trim().match(/^([A-Z0-9]{2}[- ]?\d+[A-Z]?)\s+(.+?)\s+(\d{1,2}:\d{2}(?:\s?[AP]M)?)\s+(.+)$/i);
   rule(28,1591+i*100,1144,2,'#bdc4c5');
   if(match)row(match.slice(1),1641+i*100,43,500);
   else t(txt,37,1641+i*100,43,1126,dark)
  });
  band('#192636',2013,121);mid(d.now+'        '+v('date'),600,2071,50,1102);return
 }
 if(k==='JFK'){
  band(fade('#151b29','#263451'),0,H);band('#f0d513',0,89);t('Gate '+gate,34,45,52,1080,black);
  t(f,34,150,65,551,white,600);placard(630,91,565,113);
  signTitle(upper+(d.airport?' - '+d.airport:''),600,273,82,1128,59,650,white,'center');mid(time,600,383,82,1065);
  mid(status.toUpperCase(),600,480,73,1143,board?'#37ed72':gold,700);
  mid('EMBARQUEMENT   '+v('boarding')+'     BOARDING   '+v('boarding'),600,558,31,1118);
  line(605);right(now,1168,641,30,485);return
 }
 if(k==='MAD'||k==='BCN'){
  const wide=k==='BCN',pane=wide?404:1200,xx=wide?408:0,yy=wide?0:278;
  rect('#91bd32',0,0,pane,wide?400:267);mid(gate,pane/2,wide?200:134,wide?172:213,pane-65,white,650);
  ctx.save();ctx.translate(xx,yy);ctx.scale((1200-xx)/1200,(H-yy)/620);
  band('#102548',0,620);band('#1b4680',0,137);placard(16,14,361,108);
  t(f,425,69,61,402);right(time,1160,69,64,303);
  signTitle(upper+(d.airport?'–'+d.airport:''),600,269,105,1108,91,700,yellow,'center');
  mid(status,600,419,69,1111,'#79ffa8');band('#1559ba',505,115);
  t(wide?'Embarcament   /   Boarding':'Embarque   /   Boarding',38,560,43,776);right(gate,1162,560,55,318);ctx.restore();return
 }
 if(k==='FCO'){
  band('#15181b',0,H);t(gate,39,191,239,427,white,550);block(505,112,155,155,13,white);icon(523,190,119,black);
  rect('#13203c',709,53,460,337);placard(715,62,203,87);right(f,1152,109,32,217);
  signTitle(upper,939,206,49,407,41,650,white,'center');mid(d.airport?'('+d.airport+')':'',939,278,44,401);t(status,729,354,25,241);right(time,1151,354,28,143);
  t('E-GATE   ▼   ECONOMY',39,503,49,670);right('PRIORITY   ↗',1160,510,48,425);return
 }
 if(k==='BOM'){
  band('#775638',0,240);for(let x=2;x<1200;x+=9)for(let y=2;y<240;y+=9)rect('#00000050',x,y,4,4);
  mid(gate,600,120,179,285,'#58e5fa',600);for(let x=456;x<747;x+=9)rule(x,15,2,211,'#38342ac9');for(let y=15;y<226;y+=9)rule(456,y,291,2,'#38342ac9');
  for(const x of [23,775]){
   rect('#141b26',x,17,403,206);rect('#042aba',x,17,403,56);
   t(air,x+13,45,40,373);signTitle(upper,x+13,115,33,376,32,650);
   t(time+'    '+(x===23?f:(d.share||f)),x+13,173,25,208);right(status,x+389,173,23,145);
   rule(x+10,198,382,1)
  }return
 }
 if(k==='DOH'){
  // Draw in screen coordinates. The logo and type share the same pixel aspect.
  band(fade('#322727','#120c12'),0,H);
  mid(gate,600,273,406,1072,yellow,600);
  rect('#d6ecfa',124,564,952,1678);
  brand(600,770,780,194,'#5c133e');
  rect('#141f76',153,957,894,670);
  signTitle(dest,994,1170,126,783,121,500,white,'right');
  t(singleStatus,204,1482,64,795);
  t(air,197,1789,47,806,navy);
  t(f,197,1922,84,475,navy);right(time,1003,1922,84,307,navy);
  rule(124,2041,952,3,navy);
  t('Boarding',197,2141,46,461,dark);right(v('boarding'),1003,2141,55,321,dark);return
 }
 if(k==='DEL'){
  band('#121013',0,H);mid(gate,600,236,391,1086,'#ffb500',600);
  rect('#222731',33,474,1134,678);rect('#f1dfa9',33,474,1134,130);
  brand(600,539,839,92,'#b71921');
  t(f,69,698,73,348);signTitle(dest,1131,703,69,673,68,500,white,'right');
  mid(status,600,914,110,1057,gold);rule(33,1039,1134,2);
  t('Departure',69,1096,36,481);right(time,1131,1096,54,438);return
 }
 if(k==='TPE'){
  band(fade('#3c5069','#0d1c38'),0,H);
  t(gate,49,92,95,523);right(now,1151,92,59,415);
  placard(40,189,487,285);right(time,1155,272,135,575,white,650);right(f,1155,417,85,574);
  signTitle(dest,600,646,151,1090,113,600,white,'center');mid(d.cn,600,827,73,1097);
  rect('#117071',24,944,1152,508);mid(status,600,1198,135,1107,white,650);
  mid('登機資訊    Boarding Information',600,1628,57,1088);return
 }
}
