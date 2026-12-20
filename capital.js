// T3 has three synchronized 9:16 displays. The layout and the wallpaper
// can change independently. Gate numbers describe the reference photographs.
function capitalMode(v){
 if(v('tripleSky')!=='auto')return v('tripleSky');
 if(v('tripleLayout')==='guide')return 'forest';
 return ({boarding:'ribbon',final:'orange'})[v('status')]||'blue'
}
let pekWoods;
function forestHaze(){
 if(pekWoods)return pekWoods;
 const art=document.createElement('canvas');art.width=1620;art.height=960;
 const c=art.getContext('2d');
 let seed=911;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 // Layer small, backlit leaf clusters around the opening in the mist.
 for(let j=0;j<530;j++){
  const x=rand()*1620,y=960-rand()*(80+360*Math.exp(-Math.pow((x-1080)/304,2)));
  const radius=9+rand()*49;
  c.fillStyle='rgba(1,19,36,.26)';c.beginPath();c.arc(x,y,radius,0,7);c.fill();
  for(let n=0;n<98;n++){
   const a=rand()*6.28,r=Math.sqrt(rand())*radius;
   const alpha=(.03+.54*Math.max(0,-Math.sin(a)*r/radius))*rand();
   c.fillStyle='rgba(46,184,185,'+alpha+')';
   c.fillRect(x+Math.cos(a)*r,y+Math.sin(a)*r,1+rand()*5,1+rand()*3)
  }
 }
 pekWoods=art;return art
}
function pekSky(mode){
 const wash=(x,y,a,b,...colors)=>grad(x,y,a,b,colors.map((color,i)=>[i/(colors.length-1),color]));
 function ribbon(d,fill){ctx.fillStyle=fill;ctx.fill(new Path2D(d))}
 if(mode==='forest'){
  rect(wash(435,0,753,960,'#001b56','#012d54','#011e35'),0,0,1620,960);
  ctx.save();ctx.globalAlpha=.8;ctx.drawImage(forestHaze(),0,0);ctx.restore();
  const mist=ctx.createRadialGradient(910,695,4,910,695,400);
  mist.addColorStop(0,'#14618890');mist.addColorStop(1,'#1c7bd100');rect(mist,0,0,1620,960);
  rect(wash(0,740,1090,510,'#001649','#022362e8','#00184200'),0,0,1620,960);
  ribbon('M0 0H460C375 239 100 256 0 641Z',wash(276,0,145,539,'#db2926','#0f53b8','#dd351d'));
  ribbon('M0 0H362C326 123 63 130 0 559Z',wash(0,32,193,490,'#075cc2','#06459f','#023c90'));
  ribbon('M346 0H790C510 297 318 452 0 907V611C145 310 95 287 346 0Z',wash(259,60,458,452,'#063994','#011d5700'));
  ribbon('M275 0H371C350 60 236 152 162 208C215 132 220 55 275 0Z',wash(280,0,226,194,'#dd3027','#ce2926','#51437a66'));
  return
 }
 const img=images.pekClouds,srcH=img.height*.778,srcW=srcH*27/16;
 ctx.drawImage(img,(img.width-srcW)*.296,0,srcW,srcH,0,0,1620,960);
 if(mode==='blue'){
  rect(wash(0,0,1060,840,'#034075b5','#226ab16c','#2567a055'),0,0,1620,960);
  return
 }
 if(mode==='orange'){
  rect(grad(0,0,0,960,[[0,'#101225fc'],[.32,'#211639a3'],[.64,'#0941c651'],[1,'#087cffb6']]),0,0,1620,960);
  ribbon('M0 0H1508C1324 478 631 194 612 960H0Z',wash(114,109,528,1010,'#ec581e','#ff7527','#ff995f'));
  ribbon('M0 0H507C408 213 220 189 0 274Z',wash(179,0,386,210,'#475b80','#376091','#1955a1'));
  ribbon('M0 0H231Q209 122 0 229Z',wash(0,44,159,159,'#c7255d','#b72a55aa'));
  return
 }
 rect(grad(0,0,0,960,[[0,'#0c0d22'],[.25,'#080c29f4'],[.51,'#162260be'],[1,'#5375fff6']]),0,0,1620,960);
 ribbon('M0 0H1147C1145 288 1286 404 1067 576C908 707 801 799 738 960H0Z',wash(320,30,845,942,'#254aa5','#2473c9','#38b4ff'));
 ribbon('M0 0H893C724 303 520 120 435 740C419 862 394 905 298 960H0Z',wash(0,625,563,951,'#243489','#1958a5','#238cdc'));
 ribbon('M0 0H748C443 262 291 401 111 806L0 960Z',wash(425,0,235,842,'#2361c7','#3076d7','#2954ad'));
 ribbon('M0 0H350C435 292 89 197 0 804Z',wash(194,0,60,701,'#de1849','#d72164','#932479'));
 ribbon('M0 0H302Q208 231 0 201Z',wash(0,0,312,0,'#ef0026','#d50025','#183ab666'))
}
function pekFollow(v,guide){
 const d=v('date').split('-'),month='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[+d[1]-1];
 if(month){
  type(month+' '+d[2]+', '+d[0],1490,34,15,166,600,white,'right');
  type(d[1]+'月'+d[2]+'日',1490,52,14,150,550,white,'right')
 }
 type(v('now'),1598,44,36,95,600,white,'right');
 ctx.save();ctx.translate(guide?540:1080,0);
 const cols=[[27,114,'预计起飞','ETD'],[151,114,'航班','Flight'],[275,143,'目的地 / 经停','To / Via'],[426,94,'状态','Remarks']];
 cols.forEach(([x,w,zh,en])=>{type(zh,x,123,14,w,550);type(en,x,140,12,w,500)});
 rule(20,161,500,1.3,'#ffffff80');
 v('following').split('\n').filter(s=>s.trim()).slice(0,5).forEach((s,i)=>{
  const y=204+i*82;
  const parts=s.trim().match(/^(\d{1,2}:\d{2})\s+([A-Za-z0-9]{2}\s?\d+[A-Za-z]?)\s+(.+?)(?:\s+(\S+))?$/);
  if(parts)cols.forEach(([x,w],col)=>type(parts[col+1],x,y,23,w-3,550));
  else type(s,24,y,24,492,550);
  rule(20,y+39,500,1,'#ffffff52')
 });
 ctx.restore()
}
// The guide is a static illustration on the exported sign.
function capitalGuide(){
 ctx.save();ctx.translate(1080,0);
 block(15,82,509,810,42,'#001f48d9');
 const cyan='#459bff',muted='#b0cfef';
 const line=(t,x,y,s,w,c=white,b=550)=>type(t,x,y,s,w,b,c);
 line('免费无线上网指南',47,122,24,426);line('Free Wireless Internet Access Guide',47,144,11,420,muted);
 function step(n,y,zh,en){
  line(n,28,y+10,55,36);line(zh,75,y,26,418);line(en,75,y+23,15,421,muted)
 }
 step('1',178,'选择无线网络','Choose the Network');
 line('AIRPORT-FREE-WIFI-NEW',76,228,24,348,cyan,750);
 ctx.strokeStyle=cyan;ctx.lineWidth=3;
 for(const r of [4,10,16]){ctx.beginPath();ctx.arc(448,236,r,-2.4,-.74);ctx.stroke()}
 rule(76,246,416,1,'#6782a3');
 step('2',274,'通过浏览器打开任意网页','Open any webpage through the browser');
 for(const [i,color] of ['#248ef6','#db5340','#0dbba4','#f88539'].entries()){
  const x=94+i*58;
  ctx.beginPath();ctx.arc(x,332,18,0,7);ctx.fillStyle=color;ctx.fill();
  ctx.beginPath();ctx.arc(x,332,10,0,7);ctx.lineWidth=1.45;ctx.strokeStyle=white;ctx.stroke();
  ctx.beginPath();ctx.ellipse(x,332,4,10,.42,0,7);ctx.stroke();rule(x-10,332,20,1.5,white)
 }
 rule(76,358,416,1,'#6782a3');
 step('3',390,'通过以下三种方式认证','Authentication by three different means');
 line('方式一    手机短信认证',75,439,22,417,cyan);line('Authentication by SMS',75,461,13,410,muted);
 const tab=(x,y,w,label)=>{block(x,y-17,w,34,6,'#1466cf');type(label,x+w/2,y,17,w-8,500,white,'center')};
 for(const [i,a,b,t] of [[0,'输入手机号','Enter mobile number','获得验证码'],[1,'输入验证码','Enter verification code','登录']]){
  const y=491+i*38;line(a,75,y,16,108);line(b,191,y,12,150,muted);tab(353,y,139,t);rule(75,y+17,266,1,'#607ca1')
 }
 line('方式二    使用身份证或护照取号',75,570,21,424,cyan);
 line('自助取号机获取账号',75,597,19,413,cyan);
 line('Use the self-service machine to obtain an account',75,619,13,412,muted);
 ['输入账号','输入密码','登录'].forEach((a,i)=>tab(77+i*143,657,119,a));
 line('方式三    点击“护照登录”',75,708,22,414,cyan);
 line('Click on “Passport Login” on the authentication page',75,732,13,411,muted);
 for(let i=0;i<4;i++){
  const x=77+i*80;block(x,753,51,85,6,'#8bb6ee');rect('#e3edff',x+3,762,45,68);
  rect('#2274cc',x+8,777+i*3,35,7);rect('#7f9fc8',x+8,798,34,2);rect('#7f9fc8',x+8,805,30,2)
 }
 ctx.restore()
}
function capitalTriptych(d,v){
 ctx.save();ctx.scale(1200/1620,1200/1620);
 const guide=v('tripleLayout')==='guide',mode=capitalMode(v);
 pekSky(mode);
 ctx.shadowColor='#061c4677';ctx.shadowBlur=ctx.canvas.width*.0016;ctx.shadowOffsetY=1;
 const flight=d.flight.replace(/[\s-]/g,''),x=38;
 type('航班 Flight',x,41,15,464,500);
 const inset=airlineMark(flight,x,101,42)?54:0;
 type(flight,x+inset,101,95,470-inset,600);
 type(v('share').toUpperCase(),x+inset,174,33,470-inset,550);
 type('目的地 To    ·    经停地 Via',x,244,14,465,500);
 type(d.cn||d.en,x,296,68,472,600);
 if(d.cn&&d.en)type(d.en,x,364,34,472,500);
 type('预计起飞 ETD',x,431,15,463,500);
 type(d.time,x,483,78,470,550);
 const temp=v('temperature').replace(/\s*(?:°\s*C?|℃|C)$/i,'').replace(/\s*[/／]\s*/g,' / ');
 if(temp){
  const len=type(temp,x,755,63,414,550);
  type('°C',x+len+5,744,30,54,500)
 }
 type(v('skyZh'),x,801,19,468,500);type(v('skyEn'),x,824,18,468,500);
 type('目的地天气',x,855,13,458,500);type('Destination weather',x,874,12,459,500);
 if(guide)capitalGuide();
 else{
  const labels={boarding:['正在登机','Boarding'],final:['立即登机','Last Call']};
  const lines=(labels[v('status')]||[d.z,d.e]).filter(Boolean);
  lines.forEach((s,i)=>type(s,611,lines.length===1?480:429+105*i,i?85:96,410,600))
 }
 pekFollow(v,guide);
 ctx.shadowColor='transparent';ctx.shadowBlur=0;
 for(const seam of [540,1080]){
  rule(seam-1.8,0,3.6,960,'#030b22a8');rule(seam+2,0,1,960,'#f6fbff35')
 }
 ctx.restore()
}
function capitalStand(d,v,w,h,shot){
 // E30 reference: 456 × 270 screen on a 600 × 638 free-standing frame.
 const scale=Math.min(w/1200,h/1276)*shot.coverage/100,sw=1200*scale;
 const x=(w-sw)*(.5+.44*shot.placement),y=floorTop(h,1276*scale,shot);
 const base=y+1268*scale;
 lounge(w,h,shot,base);
 contactShadow(x+sw/2,base,1160*scale,158*scale,shot);
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);

 const steel=(x,w)=>grad(x,0,x+w,0,[[0,'#101217'],[.28,'#363a40'],[.53,'#171920'],[1,'#080910']]);
 const blue=capitalMode(v)==='forest';
 block(20,1226,1160,42,21,'#080a0e');
 block(24,1218,1152,33,16,grad(0,1218,0,1251,[[0,'#292b31'],[1,'#11141a']]));
 rect('#080a0f',116,208,968,27);
 for(const p of [96,1072]){
  rect(steel(p,32),p,202,32,1040);
  rect('#5a5c61',p+7,210,6,68);
  rect('#11131a',p-3,268,38,10);
  rect('#0b0c11',p-3,548,38,54);
  rect('#090a0e',p<600?p+25:p-45,562,68,30)
 }
 rect('#0f1116',591,266,18,18);block(579,258,42,14,5,'#0c0d12');
 ctx.save();ctx.shadowColor='#000a';ctx.shadowBlur=sw*.024;ctx.shadowOffsetY=sw*.009;
 rect('#05060a',140,0,920,228);rect('#090b10',141,275,918,546);ctx.restore();
 rect(blue?'#073654':'#08090c',152,12,896,204);
 ctx.save();ctx.shadowColor='#fdf1be55';ctx.shadowBlur=sw*.006;
 type(d.gate,188,114,178,822,600,'#fffbe9');ctx.restore();
 ctx.save();ctx.translate(144,278);ctx.scale(912/1200,912/1200);
 capitalTriptych(d,v);ctx.restore();
 ctx.save();ctx.lineWidth=15;ctx.strokeStyle=grad(0,1130,0,1204,[[0,'#393b42'],[.28,'#0b0d11'],[.79,'#383a40'],[1,'#101117']]);
 ctx.stroke(new Path2D('M81 1138H1119Q1153 1138 1170 1164L1184 1185Q1190 1201 1156 1201H44Q10 1201 16 1185L30 1164Q47 1138 81 1138Z'));
 ctx.restore();
 const right=v('gate').toUpperCase()==='E06';
 ctx.save();ctx.translate(right?1088:112,1096);
 rect('#080a0e',-75,-35,150,70);
 const green='#67d990';
 type('安全出口',right?-38:38,-6,10,47,550,green,'center');
 type('EXIT',right?-38:38,9,11,40,600,green,'center');
 if(right)ctx.scale(-1,1);
 ctx.strokeStyle=green;ctx.lineWidth=4.5;
 ctx.stroke(new Path2D('M-60 1H-34M-51 -8L-61 1L-51 10M-24 18V-23H12V18M-28 1L-18 -10L-6 -6L3 4H10M-6 -6L-11 6L-1 13L4 21M-11 6L-18 20H-28'));
 ctx.beginPath();ctx.arc(-7,-14,4.3,0,7);ctx.fillStyle=green;ctx.fill();
 ctx.restore();ctx.restore();
 floorReflection(x+20*scale,base,1160*scale,240*scale,shot)
}
