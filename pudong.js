// PVG T1 gate 18. Both displays use their own 1200 × 675 grid.
function pudongLater(value){
 return value.trim().split('\n').filter(s=>s.trim()).slice(0,2).map(line=>{
  const [info,status='']=line.split(/[|｜]/).map(s=>s.trim());
  const [,time='',flights='',place='']=info.match(/^(\d{1,2}[:：]\d{2})\s+(\S+)\s*(.*)$/)||[];
  const [flight='',share='']=flights.split('/');
  const cn=place.match(/^[^\s]*[\u3400-\u9fff][^\s]*/)?.[0]||'';
  return {time:time.replace('：',':'),flight:flight||info,share,cn,en:place.slice(cn.length).trim(),status}
 })
}
function pudongFlight(f,x,y,size,max){
 if(!f)return;
 const code=flightCode(f),side=size*.76,gap=side*.18;
 const badges=code==='MU'?['MU','FM']:['KE','DL'].includes(code)?[code,'SkyTeam']:[code];
 let offset=0;
 for(const k of badges){
  const img=k==='SkyTeam'?images.markSkyTeam:images['badge'+k]||images['wide'+k];
  if(!img)continue;
  const left=x+offset,top=y-side/2;
  if(k!=='SkyTeam')rect(k==='KE'?'#50e1f0':'#fff9f1',left,top,side,side);
  const scale=side*(k==='SkyTeam'?1:.91)/Math.max(img.width,img.height);
  ctx.drawImage(img,left+(side-img.width*scale)/2,y-img.height*scale/2,img.width*scale,img.height*scale);
  offset+=side+gap
 }
 type(f.toUpperCase().replace(/\s+/g,''),x+offset+gap,y,size,max-offset-gap,450,'#fff8f0')
}
function pudongWait(){
 ctx.save();ctx.translate(126,349);
 ctx.strokeStyle=ctx.fillStyle='#ffb44a';ctx.lineCap='round';ctx.lineJoin='round';
 const stroke=(d,width)=>{ctx.lineWidth=width;ctx.stroke(new Path2D(d))};
 const dot=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
 stroke('M40 6V190 M6 190H251',9);
 stroke('M80 119H154 M128 95L154 119L128 142',8);
 dot(215,42,43);ctx.strokeStyle='#291e12';stroke('M215 13V43L230 58',7);
 ctx.strokeStyle='#ffb44a';dot(376,30,27);
 stroke('M370 85L361 136H306L287 183',37);
 stroke('M365 86L335 103H314',30);stroke('M414 113L402 174H339',17);
 ctx.restore()
}
function pudongMain(d){
 const gold='#efb673',ink='#fff6ec',mx=980;
 rect(grad(0,0,1000,660,[[0,'#100f11'],[.52,'#201b1c'],[1,'#141213']]),0,0,1200,675);
 const line=grad(0,80,0,574,[[0,'#d7a16b00'],[.5,'#e2ac78cc'],[1,'#d7a16b00']]);
 rect(line,704,80,2,494);
 pudongFlight(d.flight,115,118,73,555);
 pudongFlight(d.share,115,195,73,555);
 if(d.state==='arriving')pudongWait();
 else{
  const active=d.state==='boarding',cx=349,cy=425,r=148;
  const accent=active?'#b7f7a0':d.state==='canceled'||d.state==='final'?'#ff845c':gold;
  const ring=(rad,size,c,v)=>{
   if(!v)return;
   ctx.beginPath();ctx.arc(cx,cy,rad,-Math.PI/2,Math.PI*(2*v-.5));ctx.lineWidth=size;ctx.strokeStyle=c;ctx.stroke()
  };
  ring(r,23,active?'#215551':'#604633',1);ring(r,23,accent,active?d.progress:1);
  ring(r-18,2,'#ffefd999',1);
  type(d.z,cx,cy-(d.e?25:0),51,228,550,white,'center');
  type(active?'Boarding':d.e,cx,cy+(d.z?42:0),30,214,500,white,'center')
 }
 const mid=(str,y,size,max,weight=450,c=ink)=>type(str,mx,y,size,max,weight,c,'center');
 mid('目的/经停地',101,25,300,550,gold);mid('TO/VIA',128,23,300,550,gold);
 mid(d.cn,187,69,394);mid(d.en,252,41,391);
 mid(d.viaZh,324,62,390);mid(d.viaEn,380,40,390);
 mid('预计起飞时间',453,26,327,550,gold);mid('Estimated Departure',486,25,387,500,gold);
 mid(d.time,558,86,356)
}
function pudongTable(d,rows){
 const yellow='#ffdd79';
 rect(grad(0,0,0,675,[[0,'#12131a'],[.55,'#141724'],[1,'#171b27']]),0,0,1200,675);
 [d,...rows,{},{}].slice(0,3).forEach((row,i)=>{
  const x=i*400;
  ctx.save();ctx.translate(x,0);
  rect('#242832',1,435,398,77);rect('#473f23',1,512,398,137);
  if(i)rect('#070912',-3,0,6,650);
  ctx.save();ctx.translate(200,35);ctx.fillStyle=yellow;
  ctx.fill(new Path2D('M-18 3L-22 -4L-18 -4L-12 0L-3 -2L-10 -13L-6 -14L6 -4L18 -6Q26 -6 22 -1L-14 8Z M-18 11H22V13H-18Z'));ctx.restore();
  type('航班号  FLIGHT',200,67,21,336,550,yellow,'center');
  pudongFlight(row.flight,15,115,51,365);pudongFlight(row.share,15,170,51,365);
  const bar=grad(8,0,365,0,[[0,'#ffdd7914'],[.53,'#ffdd7977'],[1,'#ffdd7900']]);
  rect(bar,13,205,376,2);rect(bar,13,433,376,2);
  type('目的地   TO',18,225,18,350,550,yellow);
  type(row.cn,18,275,48,361,500);
  type(row.en,18,323,37,361,500);
  type(row.viaZh,18,366,43,361,500);
  type(row.viaEn,18,408,34,361,500);
  type('计划时间',17,460,17,84,500,yellow);type('SCHED',17,484,19,84,500,yellow);
  type(row.time,116,473,55,264,500);
  const b=row.state==='boarding'||/正在登机|boarding/i.test(row.status||'');
  type(row.status,14,b?548:609,34,368,500,b?'#74eb9c':white);
  ctx.restore()
 })
}
function pudongDisplay(data,v,height=675){
 const mode=v('pvgView'),state=v('status');
 const d={...data,state,viaZh:v('pvgViaZh'),viaEn:v('pvgViaEn'),progress:+v('pvgProgress')/100,
  status:state==='boarding'?'正在登机 Boarding':[data.z,data.e].filter(Boolean).join(' ')};
 const rows=pudongLater(v('pvgLater'));
 ctx.save();
 if(mode!=='pair'){
  if(mode==='list')pudongTable(d,rows);else pudongMain(d);
  ctx.restore();return
 }
 const slab=grad(0,0,1180,height,[[0,'#1a1b21'],[.47,'#292b32'],[.8,'#20222a'],[1,'#16171c']]);
 ctx.shadowBlur=ctx.canvas.width*.018;ctx.shadowColor='#000a';
 rect(slab,0,0,1200,height+1);ctx.shadowBlur=0;ctx.shadowColor='transparent';
 rect('#0c0d12',0,0,1200,9);rect('#43444a',3,1,1194,2);
 for(const x of [0,1192])rect('#101218',x,0,8,height+1);
 for(const y of [221,623]){rect('#06070a',6,y,1188,5);rect('#393941',9,y+5,1180,1)}
 rect('#080a0c',598,7,5,height);rect('#41414a',603,9,1,height);
 ctx.save();ctx.shadowColor='#ffb40060';ctx.shadowBlur=ctx.canvas.width*.003;
 let width;
 if(/^1\d?$/.test(d.gate)){
  ctx.fillStyle='#ffbe05';ctx.fill(new Path2D('M52 64L89 39H110V192H87V67L64 82Z'));
  width=56+(d.gate.length>1?22+type(d.gate[1],132,116,205,125,500,'#ffbe05'):0)
 }else width=type(d.gate,54,116,205,302,500,'#ffbe05');
 ctx.shadowColor='#ffffff50';
 const left=54+width+25;
 type('登机口',left,142,55,197,600,'#fffcf7');type('Gate',left,188,36,188,600,'#fffcf7');
 ctx.restore();
 for(const x of [52,652]){
  const y=285;
  rect('#101115',x-19,y-20,534,319);
  rect(grad(x,y,x+410,y+313,[[0,'#1a1b21'],[.55,'#25262e'],[1,'#363941']]),x-17,y-18,530,315);
  rect('#08090d',x-4,y-5,504,288);
  ctx.save();ctx.translate(x,y);ctx.scale(496/1200,496/1200);
  if(x===52)pudongMain(d);else pudongTable(d,rows);
  ctx.restore();
  rect('#dfbe49',x+456,568,31,5);rect('#b3bac1',x+493,578,14,19);rect('#4a5365',x+495,581,10,10)
 }
 ctx.restore()
}
