// Departure symbol on a 96 × 64 grid, shared by the two airport signs.
function takeoffSign(color){
 ctx.fillStyle=color;
 ctx.fill(new Path2D('M4 26 L11 24 L24 32 L41 27 L21 5 L30 2 L61 21 L81 15 C88 13 94 15 94 20 C94 23 91 26 86 27 L26 45 Q20 47 17 43 Z M6 55 H91 V61 H6 Z'))
}
// Three photographs capture different backgrounds on one T3 module.
const pekStyles={t3:'T3 · 航班竖屏',triple:'T3 · 三连屏',t2:'T2 · 航班横屏'};
function pekExample(style){
 if(style==='triple')return {gate:'E06',flight:'CA965',share:'',cn:'法兰克福',en:'Frankfurt',time:'02:30',now:'01:41',date:'2025-04-04',temperature:'21 / 8',skyZh:'晴',skyEn:'Sunny'};
 if(style==='t2')return {flight:'HU7957',share:'',cn:'特拉维夫',en:'Tel Aviv',time:'02:15',today:'多云  27°C',tomorrow:'多云  25°C',ticker:'请注意您的登机时间！  Please pay attention to your boarding time!'};
 return {flight:'GJ8888',share:'3U4148',cn:'杭州',en:'Hangzhou',time:'10:40',temperature:'24 / 21',skyZh:'大雨',skyEn:'Heavy rain',next:'13:05   CA1533   上海虹桥',ticker:'登机口于航班起飞前15分钟关闭，请您注意登机时间！'}
}
const t3Phases=['c11','c13','e28'];
let t3Phase=0,phaseTimer;
function cycleT3(){
 if(!live||theme!=='PEK'||$('variant').value!=='t3'||$('phase').value!=='auto')return;
 if(document.hidden||document.querySelector('dialog[open]')||$('export').disabled){
  phaseTimer=setTimeout(cycleT3,6000);return
 }
 t3Phase=(t3Phase+1)%t3Phases.length;
 render()
}
function pekDisplay(d,v){
 const phase=v('phase')==='auto'?t3Phases[t3Phase]:v('phase');
 const e=phase==='e28',b=phase==='c13',w=607.5;
 ctx.save();ctx.scale(1200/w,1200/w);
 ctx.beginPath();ctx.rect(0,0,w,1080);ctx.clip();
 const wash=(a,b,c,d,...colors)=>grad(a,b,c,d,colors.map((c,i)=>[i/(colors.length-1),c]));
 function ribbon(fill,start,...curves){
  ctx.beginPath();ctx.moveTo(...start);
  for(const c of curves)c.length===2?ctx.lineTo(...c):ctx.bezierCurveTo(...c);
  ctx.closePath();ctx.fillStyle=fill;ctx.fill()
 }
 if(e){
  rect(wash(0,0,337,965,'#06389e','#080f2a','#050814'),0,0,w,1080);
  ribbon(wash(0,388,330,72,'#1453bc','#ee4931'),[0,0],[328,0],[315,273,98,226,0,549]);
  ribbon(wash(0,0,314,260,'#005bc6','#00378e'),[0,0],[397,0],[307,142,77,205,0,300]);
 }else{
  rect(wash(78,0,413,1040,b?'#00317b':'#29429f',b?'#003483':'#074498','#0055c4'),0,0,w,1080);
  if(b){
   ribbon(wash(0,0,298,822,'#d6272c','#78295f','#1345a3'),[0,0],[477,0],[337,319,81,670,0,847]);
   ribbon(wash(153,355,531,726,'#0058bd','#003891'),[0,694],[116,238,322,282,480,0],[830,0],[695,480,398,569,0,822]);
   ribbon(wash(165,877,447,1030,'#034496','#058bd3'),[0,1080],[387,914,563,1055,577,682],[616,527],[616,1080]);
  }else{
   ribbon(wash(0,0,186,757,'#de312d','#b1493b','#ffa928'),[0,0],[391,0],[366,287,171,180,151,449],[136,614,74,718,0,752]);
   ribbon(wash(68,12,357,377,'#cf3241','#3c3b91'),[0,0],[384,0],[351,277,217,230,154,400],[103,203,255,90,0,0]);
   ctx.save();ctx.clip();
   ctx.strokeStyle='#fff2';ctx.lineWidth=1.35;
   for(let row=0;row<10;row++)for(let i=0;i<9;i++){
    const x=124+i*31+(row%2)*15.5,y=73+row*27;
    ctx.beginPath();
    for(let t=0;t<13;t+=.25)ctx.lineTo(x+1.1*t*Math.cos(t),y+1.1*t*Math.sin(t));
    ctx.stroke()
   }
   ctx.restore();
   ribbon(wash(319,416,591,1080,'#045db3','#008ed6'),[278,1080],[381,929,207,403,616,344],[616,1080]);
  }
 }
 const left=44,span=w-2*left;
 const label=(text,y)=>type(text,left,y,20,span,500,'#f4f8ff');
 label('航班 Flight',48);
 const flight=d.flight.replace(/[\s-]/g,'');
 const mark=airlineMark(flight,left,119,49),inset=mark?(64):0;
 type(flight,left+inset,119,91,span-inset,600);
 if(d.share){
  const offset=airlineMark(d.share,left,201,37)?51:0;
  type(d.share,left+offset,201,39,span-offset,500)
 }
 label('目的地 To     经停地 Via',266);
 const dual=d.cn&&d.en;
 type(d.cn||d.en,left,325,65,span,700);
 if(dual)type(d.en,left,389,38,span,500);
 label('预计起飞 ETD',450);
 type(d.time,left,506,74,span,600);
 // An explicit Celsius suffix is optional. Keep the unit small and raised.
 const temp=v('temperature').replace(/\s*(?:°\s*C?|℃|C)$/i,'').trim().replace(/\s*[/／]\s*/g,' / ');
 const weatherY=643;
 if(temp){
  const advance=type(temp,left,weatherY,50,span-47,600);
  type('°C',left+advance+5,weatherY-9,26,42,600);
  const x=274,y=696;
  light('目的地天气',x,y,17,264,'#e0ebff');light('Destination weather',x,y+23,16,264,'#e0ebff')
 }
 type(v('skyZh'),left,691,24,202,500);
 light(v('skyEn'),left,721,22,202);
 if(v('next')||v('ticker')){
  for(let y=753;y<=986;y+=78)rule(20,y,587,1,'#ffffff55');
  const next=v('next'),match=next.match(/^(\d\d?:\d\d)\s+([A-Z0-9]{2}[ -]?\d+[A-Z]?)\s+(.+)$/i);
  if(match){
   light(match[1],28,792,33,91);airlineMark(match[2].toUpperCase(),131,792,32);
   type(match[2]+'  '+match[3],175,792,33,406,500)
  }else light(next,28,792,33,551);
  if(v('ticker')){
   block(14,1020,w-28,46,21,'#ad1624');
   light(v('ticker'),28,1043,20,w-56)
  }
 }
 ctx.restore()
}

// Square logo tiles and split blue panels are visible in both T2 language states.
function squareEmblem(flight,x,y,size){
 const code=flightCode(flight),image=images['badge'+code]||images['wide'+code];
 if(code==='HU'&&image){
  // Use the same local emblem with the red-and-gold tile seen at gate 08.
  rect('#ac1023',x,y,size,size);
  const tile=document.createElement('canvas');tile.width=tile.height=384;
  const pen=tile.getContext('2d');pen.drawImage(image,0,0,384,384);
  pen.globalCompositeOperation='source-in';pen.fillStyle='#ffcb55';pen.fillRect(0,0,384,384);
  ctx.drawImage(tile,x+size*.18,y+size*.04,size*.64,size*.64);
  type('海南航空',x+size*.5,y+size*.83,size*.175,size*.89,500,white,'center');
  return
 }
 rect('#fafbff',x,y,size,size);
 if(!image){type(code,x+size/2,y+size/2,size*.45,size*.88,700,'#102353','center');return}
 const f=size*.92/Math.max(image.width,image.height);
 ctx.drawImage(image,x+(size-image.width*f)/2,y+(size-image.height*f)/2,image.width*f,image.height*f)
}
function pekT2(d,v){
 const zh=v('t2Lang')==='cn',state=zh?d.z:d.state==='boarding'?'Boarding':d.e;
 const color=({boarding:'#53bc35',final:'#df761c',delayed:'#ba540a',canceled:'#bb2c35',closed:'#484f64'})[d.state]||'#1772b8';
 rect('#050713',0,0,W,675);
 rect('#071539',0,0,699,157);
 rect(color,701,0,499,157);
 squareEmblem(d.flight,0,0,157);
 type(d.flight.replace(/\s/g,''),419,79,107,495,500,white,'center');
 type(state,950,79,88,462,500,white,'center');
 rect(grad(0,157,575,574,[[0,'#091a52'],[1,'#153477']]),0,159,699,409);
 rect(grad(704,161,1200,569,[[0,'#153977'],[1,'#26549b']]),701,159,499,409);
 ctx.save();ctx.translate(25,179);ctx.scale(1.24,1.24);
 takeoffSign('#edf4ff');ctx.restore();
 type(d.share,408,218,48,461,500,white,'center');
 if(v('t2Panel')==='weather'){
  signTitle(zh?d.cn:d.en,350,347,119,640,75,500,white,'center');
  type((zh?'预计起飞  ':'ETD  ')+d.time,350,486,51,602,500,white,'center');
  for(const [x,label,value] of [[825,zh?'今天':'Today',v('today')],[1075,zh?'明天':'Tomorrow',v('tomorrow')]]){
   if(value){
    ctx.save();ctx.translate(x,292);ctx.fillStyle=white;
    if(/晴|sun/i.test(value)){
     ctx.fillStyle='#ffdf73';ctx.beginPath();ctx.arc(0,0,41,0,2*Math.PI);ctx.fill();
     for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.fillRect(-3,51,6,16)}
    }else{
     ctx.beginPath();ctx.moveTo(-64,34);ctx.bezierCurveTo(-100,30,-80,-15,-44,-9);
     ctx.bezierCurveTo(-38,-65,41,-61,45,-5);ctx.bezierCurveTo(85,-11,93,34,60,34);ctx.fill();
     if(/雨|rain/i.test(value))for(const u of [-35,0,35])path([[u,46],[u+8,46],[u-2,68],[u-10,68]],white);
     if(/雪|snow/i.test(value))for(const u of [-35,0,35])block(u-5,51,11,11,5,white)
    }
    ctx.restore()
   }
   type(label,x,422,33,210,500,'#d5e4fc','center');
   type(value,x,493,37,225,500,white,'center')
  }
 }else{
  signTitle(zh?d.cn:d.en,350,d.share?398:382,123,647,96,500,white,'center');
  type(zh?'预计起飞':'ETD:',733,213,51,421,500);
  type(d.time,951,386,132,443,500,white,'center')
 }
 type(v('ticker'),22,619,34,1156,400,'#f0f4ff')
}
// Gate 7, Yanji. The gate number is on a separate fixed panel within the same header.
function yanjiDisplay(d){
 const h=1200*4/11,gold='#f6e8d0',pale='#ecebef';
 rect('#050711',0,0,424,h);
 rect(grad(426,0,1200,h,[[0,'#11131a'],[1,'#060911']]),427,0,773,h);
 type(d.gate,212,176,332,383,600,'#eee7d9','center');
 squareEmblem(d.flight,443,30,78);
 const serif=(text,x,y,size,max)=>{
  if(!text)return;
  ctx.save();ctx.font='bold '+size+'px "Times New Roman",serif';
  const m=ctx.measureText(text),scale=Math.min(1,max/m.width);
  ctx.translate(x,y);ctx.scale(scale,scale);ctx.fillStyle=gold;ctx.textAlign='left';
  ctx.fillText(text,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);ctx.restore()
 };
 serif(d.flight.replace(/\s/g,''),533,70,101,633);
 type(d.cn,448,193,73,467,500,gold);
 const status=[d.z,d.e].filter(Boolean).join('  ');
 rect(grad(455,0,907,0,[[0,'#151722'],[.7,'#192337'],[1,'#164585']]),453,271,455,66);
 type(status,681,304,42,438,500,gold,'center');
 rule(930,148,3,81,gold);rule(930,249,3,137,gold);
 type('起飞时间 Dep',944,161,26,243,500,pale);
 serif(d.time,944,209,46,237);
 type('下一航班 Next',944,266,27,242,500,pale);
 if(d.next)signTitle(d.next,944,330,33,238,32,500,gold)
}
