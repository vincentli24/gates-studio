 const jp=({boarding:'搭乗ご案内中',soon:'搭乗準備中',delayed:'遅延',closed:'搭乗終了',final:'最終案内',ontime:'定刻',canceled:'欠航'})[state]||'';
 if(s==='hnd1'||s==='hnd2'||s==='hnd2a'){
  const jal=s==='hnd1',pair=s==='hnd2a';
  // T1 and T2 use a square gate tile next to a widescreen FIDS.
  ctx.save();
  const edge=jal?451:pair?424:282,px=jal?462:pair?443:290,pw=jal?731:pair?750:450;
  const ph=pw*9/16,top=(H-ph)/2;
  if(!jal)block(edge*.11,(H-edge*.79)/2,edge*.79,edge*.79,edge*.045,'#47ec71');
  mid(gate,edge*.5,H/2,edge*(gate.length>2?.38:.53),edge*.72,jal?'#20efb4':'#050b08',550);
  ctx.save();ctx.translate(px,top);ctx.scale(pw/800,pw/800);
  rect(jal?'#14244e':'#090a10',0,0,800,450);
  rect(jal?'#61e2c4':'#54b996',0,8,jal?800:360,51);
  t('先　 発     1st.Flt.',13,33,38,330,jal?navy:white,580);
  tag(f,16,101,159,42);t(f,193,102,50,390);line(1,131,798);
  if(jal){
   t(cn,105,237,68,261);
   end(time,564,238,57,157);t('→',574,238,38,46);end(v('actual')||time,782,238,57,154,'#ffe886')
  }else{
   t(cn,101,238,89,332,white,650);t(dest,101,307,38,341,white,650);
   mid(time.replace(/^0/,''),613,249,72,277);mid('定刻/Time',613,313,23,238)
  }
  line(1,374,798);
  t(jp,21,410,40,342,'#ffe966',600);t(board?'Now Boarding':status,jp?393:21,410,40,jp?380:752,'#ffe966',600);
  ctx.restore();
  if(s==='hnd2'){
   rect('#e0e6f8',752,10,437,278);rect('#1430a8',752,10,437,58);
   mid(status+'    '+jp,971,39,28,416);
   const num=grp.match(/^Group\s*(.+)$/i);
   mid(num?'Group':'',840,119,30,164,navy);mid(num?num[1]:grp,840,197,96,157,blue,650);
   msg.split(/\s{2,}/).slice(0,2).forEach((str,i)=>mid(str,1055,151+i*44,26,237,navy))
  }
  ctx.restore();return
 }
 if(isHanedaIntl(s))return hanedaInternational(d,v);

// The three international gates share a 16:9 flight panel. Compose the
// neighbouring signs at that panel's scale so the face can also stand alone.
function hanedaInternational(d,v){
 const s=d.style,mode=v('hanedaView'),jk=v('hanedaLang')==='jk';
 const [w,h]=screenSize(s),unit=1200*h/w/675,full=1200/unit;
 const ink='#0c0f1a',ice='#e2edff',mint='#44e999',lemon='#ffef36',navy='#101c54';
 const text=(str,x,y,size,width,c=ice,weight=500,align='left')=>type(str,x,y,size,width,weight,c,align);
 const mid=(str,x,y,size,width,c,weight)=>text(str,x,y,size,width,c,weight,'center');
 const end=(str,x,y,size,width,c,weight)=>text(str,x,y,size,width,c,weight,'right');
 const panel=(x,draw)=>{ctx.save();ctx.translate(x,0);draw();ctx.restore()};
 const group=v('localGroup'),suffix=d.airport?'('+d.airport+')':'';
 const cities=jk?[v('jpCity'),v('krCity')]:[v('en').toUpperCase(),v('cn')];
 const city=cities.filter(Boolean).map(c=>c+suffix).join('  ');
 const face=()=>{
  rect(grad(0,0,0,675,[[0,'#040a22'],[.21,'#122575'],[.65,'#0a1854'],[1,'#102166']]),0,0,1200,675);
  rect('#060c29',0,0,1200,73);rect(mint,0,71,1200,5);
  rect(mint,25,16,46,41);
  ctx.save();ctx.translate(28,23);ctx.scale(.42,.42);takeoffSign('#073248');ctx.restore();
  text(jk?'先発  선발편':'1st Flight   先发航班',106,38,47,754);
  end(d.now,1163,38,47,216);
  rect(lemon,37,104,23,102);text(city,93,158,104,1080);
  text(jk?'定刻  출발시각':'Scheduled Time 定点',86,329,30,470,'#f7eeaa');
  end(jk?'搭乗予定  탑승시간':'Boarding at 登机预定',1162,329,30,474,'#f7eeaa');
  text(d.time,96,401,102,449);end(d.boarding,1154,401,102,450,lemon);
  rect(grad(0,468,0,571,[[0,'#283f93'],[1,'#132768']]),0,468,1200,103);
  for(const y of [466,571])rect('#8da5ef7a',0,y,1200,2);
  for(const [raw,x,width,size] of [[d.flight,129,354,81],[d.share,664,384,66]]){
   const f=raw.replace(/[\s-]+/g,'');if(!f)continue;
   const code=flightCode(f),dark=code==='UA';
   if(code){
    rect(dark?'#112cbd':'#f6f8ff',x,483,139,71);
    if(dark&&images.uaWhite)wordmark('uaWhite',x+69,519,126,60);
    else signLogo(code,x+69,519,126,60)
   }
   text(f,x+(code?158:0),521,size,width)
  }
 };
 const weather=()=>{
  rect('#0c1c47',0,0,1200,675);
  text('天気情報  Weather Information   天气预报   날씨 정보',23,40,42,1150);
  const temps=v('forecast').match(/[+-]?\d+\s*\/\s*[+-]?\d+/g)||[];
  rect('#435e78',0,77,312,529);
  text(jk?v('jpCity'):v('cn'),18,222,39,274);
  text(cities[jk?1:0],18,278,36,274);text(d.airport,18,332,43,274);
  for(let i=0;i<3;i++){
   const x=463+295*i;
   rect('#376fac',x-146,77,291,529);
   rect('#d1e4ed',x-146,77,291,79);
   mid(['今日  Today','明日  Tomorrow','明後日  Day 3'][i],x,116,34,268,ink);
   ctx.fillStyle='#ffe681';ctx.beginPath();ctx.arc(x-19,268,68,0,Math.PI*2);ctx.fill();
   if(i!==1){
    ctx.fillStyle='#f5fbff';
    for(const [a,b,r] of [[-25,316,35],[19,293,58],[79,310,41]]){
     ctx.beginPath();ctx.arc(x+a,b,r,0,Math.PI*2);ctx.fill()
    }
    rect('#f5fbff',x-25,313,103,38)
   }
   const val=temps[i]?.split('/')||[];
   mid(val[0]?val[0].trim()+'°C':'—',x,440,64,251,'#ffe3bc');
   mid(val[1]?val[1].trim()+'°C':'—',x,535,64,251)
  }
  text('東京  Tokyo   '+d.now,18,640,32,987);
 };
 const glass=(x,width)=>{
  rect(grad(x,0,x+width,660,[[0,'#839495'],[.55,'#c0ceca'],[1,'#9cacab']]),x,0,width,675);
  mid(d.gate,x+width/2,323,382,width*.89,'#0c1013',650)
 };
 const priority=()=>{
  rect('#e9ecf4',0,0,1160,675);rect('#813342',29,26,1102,439);
  mid(group.toUpperCase(),450,239,160,786,white);
  mid('F',970,207,144,190,'#d3b780',400);mid('FIRST CLASS',970,325,27,245,'#e9cf9b');
  for(const [x,label,c] of [[153,'JMB','#a68360'],[358,'JGC','#112244']]){
   rect(c,x,511,193,123);mid(label,x+97,573,40,172,white)
  }
  mid('Priority',814,569,75,410,ink)
 };
 const sequence=()=>{
  rect('#eff2f8',0,0,1200,675);rect(navy,0,0,1200,233);
  mid('Boarding Sequence',600,87,83,1140,white,600);mid('ご搭乗の順番',600,182,55,954);
  rect(navy,0,294,1200,89);mid(group,600,338,49,1130,white,600);
  mid('事前改札',128,507,42,226,navy);mid('Pre-boarding',128,568,32,229,navy);
  const n=group.match(/\d+/)?.[0];
  for(let i=1;i<=5;i++){
   const x=343+(i-1)*182,selected=n===String(i);
   if(selected)rect('#123484',x-68,415,136,210);
   mid(String(i),x,518,157,130,selected?white:navy,600);
   if(i<5)mid('›',x+91,517,85,35,navy)
  }
 };
 const passport=()=>{
  rect('#e9eff9',0,0,1200,675);rect(navy,0,0,1200,264);
  mid('Please have your',600,71,66,1078);
  mid('Passport   パスポート',600,185,90,1080,'#ff8a8f');
  for(const [x,c] of [[104,'#242449'],[326,'#932236']]){
   rect(c,x,321,193,261);mid('PASSPORT',x+96,395,26,162,'#dcc690');
   ctx.strokeStyle='#dcc690';ctx.lineWidth=5;ctx.beginPath();ctx.arc(x+96,485,42,0,Math.PI*2);ctx.stroke()
  }
  mid('搭乗券とパスポートを',860,412,50,610,ink);
  mid('ご用意ください',860,501,50,610,ink)
 };
 ctx.save();ctx.scale(unit,unit);rect('#090b10',0,0,full,675);
 if(mode==='face')face();
 else if(s==='hnd72'){
  for(let y=13;y<675;y+=34)rect('#181b22',0,y,full,9);
  mid(d.gate,242,353,429,465,'#f2faff',750);panel(487.5,face);
  if(mode==='weather')panel(full-1200,weather)
 }else if(s==='hnd114'){
  glass(0,604);panel(623,face);panel(full-1160,priority)
 }else{
  face();panel(1325,sequence);panel(2650,sequence);panel(3975,passport);
  glass(5190,full-5190)
 }
 ctx.restore()
}
