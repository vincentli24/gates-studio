// Lettering built from the proportions of the supplied TFU boards.
// One cap is 100 units. Straight stems, narrow bowls and clipped corners.
const tfuGlyph={
 0:'M10 6H38Q42 6 42 10V90Q42 94 38 94H10Q6 94 6 90V10Q6 6 10 6Z',
 1:'M3 16L15 7V100',2:'M6 28V7H42V37L6 70V94H48',3:'M1 6H42V40L33 49L42 58V94H1M10 49H34',
 4:'M34 100V6H31L5 64V68H49',5:'M47 6H6V47H42V94H6V76',6:'M41 25V6H6V94H42V48H7',
 7:'M0 6H43L16 99',8:'M6 6H42V40L33 49L42 58V94H6V58L15 49L6 40ZM14 49H34',
 9:'M6 75V94H42V6H6V51H42',
 A:'M5 99L23 6H28L46 99M10 72H40',B:'M6 6H37L43 12V40L34 49L43 58V88L37 94H6ZM7 49H35',
 C:'M42 32V7H6V93H42V67',D:'M6 6H31L44 18V82L31 94H6Z',E:'M46 6H6V94H46M6 49H38',
 F:'M6 100V6H46M6 49H38',G:'M42 30V6H6V94H42V52H25',H:'M6 0V100M42 0V100M6 49H42',
 I:'M6 0V100',J:'M41 0V94H6V69',K:'M6 0V100M44 2L8 54M20 38L45 98',L:'M6 0V94H44',
 M:'M6 100V6H9L31 67L53 6H56V100',N:'M6 100V6H8L43 94H45V0',
 O:'M6 7H42V93H6Z',P:'M6 100V6H42V54H7',Q:'M6 6H42V94H6ZM26 76L47 103',
 R:'M6 100V6H42V52H7M24 52L45 98',S:'M42 29V6H6V36L42 64V94H6V71',
 T:'M0 6H48M24 6V100',U:'M6 0V94H42V0',V:'M5 1L23 94H27L45 1',W:'M5 1L18 94H21L34 33L47 94H50L63 1',
 X:'M4 2L44 98M44 2L4 98',Y:'M5 1L24 51L43 1M24 51V100',Z:'M1 6H42V12L6 88V94H48',
 a:'M5 44V32H35V94H6V61H35',b:'M6 0V94H36V32H6',c:'M35 48V32H6V94H35V77',d:'M36 0V94H6V32H36',
 e:'M35 78V94H6V32H35V62H6',f:'M11 100V6H30M1 32H28',g:'M6 108V117H36V32H6V90H35',
 h:'M6 0V100M6 32H36V100',i:'M6 4V17M6 26V100',j:'M13 4V17M13 26V117H0',k:'M6 0V100M36 27L7 66M18 54L38 98',
 l:'M6 0V100',m:'M6 100V32H58V100M32 32V100',n:'M6 100V32H36V100',o:'M6 32H36V94H6Z',
 p:'M6 123V32H36V94H6',q:'M36 123V32H6V94H36',r:'M6 100V32H30V48',s:'M35 47V32H6V53L35 72V94H6V79',
 t:'M13 6V94H32M0 32H30',u:'M6 26V94H36V26',v:'M5 27L20 94H23L38 27',w:'M5 27L16 94L31 50L44 94L55 27',
 x:'M5 27L36 99M36 27L5 99',y:'M6 27V94H36M36 26V117H5',z:'M0 32H35L6 94H40',
 ':':'M6 33V47M6 78V92','.':'M6 86V100','-':'M0 56H31','/':'M3 100L36 0',' ':''
};
const tfuPaths=new Map();
function tfuType(value,x,y,cap,max,color='#fff',align='left',width=1){
 if(!value)return;
 const letters=Array.from(value),adv={' ':28,':':15,'.':14,'-':34,'/':39,1:22,I:13,J:46,M:62,W:68,i:12,j:20,l:13,f:30,r:31,t:32,m:64,w:60};
 const widths=letters.map(c=>adv[c]||(/[a-z]/.test(c)?42:49));
 const units=widths.reduce((sum,n)=>sum+n+10,-10);
 const sx=Math.min(max/units,cap/100*width),sy=Math.min(cap/100,sx/width*1.16);
 if(letters.some(c=>!Object.hasOwn(tfuGlyph,c)))return type(value,x,y,cap*1.28,max,600,color,align);
 ctx.save();ctx.translate(x-units*sx*(align==='right'?1:align==='center'?.5:0),y-sy*50);ctx.scale(sx,sy);
 ctx.strokeStyle=color;ctx.lineWidth=12;ctx.lineJoin='round';ctx.lineCap='butt';
 letters.forEach((c,i)=>{
  if(!tfuPaths.has(c))tfuPaths.set(c,new Path2D(tfuGlyph[c]));
  ctx.stroke(tfuPaths.get(c));ctx.translate(widths[i]+10,0)
 });
 ctx.restore()
}
function tfuLogo(d){
 const code=flightCode(d.flight),badge=images['badge'+code],star=code==='CA'&&images.markAlliance;
 const width=star?283:309;
 block(40,44,width,104,5,'#fbfbff');
 if(badge&&['3U','BK'].includes(code)){
  const red=code==='3U',color=red?'#cd142d':'#222654';
  ctx.drawImage(badge,46,53,84,84);
  type(red?'四川航空':'奥凯航空',142,79,42,194,700,color);
  type(red?'SICHUAN AIRLINES':'OKAY AIRWAYS',142,126,19,194,700,color)
 }else if(!drawCarrier(code,40+width/2,96,width-18,92)){
  type(code||d.flight,40+width/2,96,48,width-30,700,'#0c2545','center')
 }
 if(star){
  rect('#090b12',323,44,90,104);ctx.drawImage(star,330,50,76,72);
  type('STAR ALLIANCE',368,135,10,84,500,'#ddd','center')
 }
 return star?433:365
}
function tfuFooter(d,v){
 const gold='#f2e33d',mins=v('closeMins');
 rect('#020e34',0,550,1200,125);rect('#09296b',10,559,944,95);rect('#082663',965,559,225,95);
 if(mins){
  ctx.save();ctx.translate(244,606);ctx.lineWidth=4.8;ctx.strokeStyle=gold;
  ctx.beginPath();ctx.moveTo(-26,15);ctx.bezierCurveTo(-13,4,-29,-18,0,-21);ctx.bezierCurveTo(29,-18,13,4,26,15);
  ctx.closePath();ctx.moveTo(-7,20);ctx.quadraticCurveTo(0,27,7,20);ctx.moveTo(0,-21);ctx.lineTo(0,-27);ctx.stroke();ctx.restore();
  type('登机口于起飞前'+mins+'分钟关闭',294,587,38,614,700,gold);
  tfuType('THE GATE WILL CLOSE '+mins+' MINUTES BEFORE DEPARTURE',294,632,24,619,gold)
 }
 ctx.lineWidth=4;ctx.strokeStyle=gold;ctx.beginPath();ctx.arc(1016,606,31,0,2*Math.PI);ctx.moveTo(1016,585);ctx.lineTo(1016,606);ctx.lineTo(1033,612);ctx.stroke();
 type('北京时间',1063,577,22,116,500);tfuType('Beijing Time',1064,598,12,121);
 tfuType(v('now'),1063,630,37,117);
 const notice=v('tfuNotice');
 if(notice){
  ctx.save();ctx.beginPath();ctx.rect(0,653,1200,22);ctx.clip();
  ctx.font='500 20px "PEK Sans",sans-serif';ctx.fillStyle='#f4f5ff';
  ctx.textAlign='center';ctx.textBaseline='alphabetic';
  ctx.fillText(notice.replace(/\s+/g,' '),600,671,1176);ctx.restore()
 }
}
function tianfuDisplay(d,v){
 const withGate=v('tfuView')==='gate';
 ctx.save();
 // 16:9 active display with an attached black gate lightbox.
 if(withGate)ctx.scale(16/21,16/21);
 rect('#010a24',0,0,1200,675);
 block(12,11,1176,536,18,grad(0,0,1170,550,[[0,'#365898'],[1,'#243c76']]));
 block(15,14,1170,530,16,grad(228,7,680,578,[[0,'#051641'],[.55,'#07297a'],[1,'#08308b']]));
 const start=tfuLogo(d);
 tfuType(d.flight.replace(/[\s-]/g,''),start,97,93,1151-start,'#f6f8ff','left',.95);
 if(d.share){block(start-10,161,Math.min(684,d.share.length*21+45),52,4,'#041439');tfuType(d.share,start,187,32,670)}
 type(d.cn,36,309,135,834,700);
 tfuType(d.en,36,435,87,832,'#fafaff','left',1.08);
 type('预计起飞',918,238,37,154,600);tfuType('ETD',1083,238,29,76);
 tfuType(d.time,1032,325,71,251,white,'center',1.13);
 rule(918,392,235,1.5,'#bbcff875');tfuFooter(d,v);
 if(withGate){
  rect('#060708',1200,0,375,675);
  type('登机口',1260,131,79,275,400);light('Gate',1260,223,65,255);
  type(d.gate,1387,447,264,309,450,'#ffe512','center')
 }
 ctx.restore()
}
