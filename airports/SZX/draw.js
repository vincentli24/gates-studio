 // Gate 05 before T3 renumbering. One 16:9 face shared by the cutout and the standalone export.
 const stand=shenzhenStand(s);
 ctx.save();
 if(stand){
  // The number lightbox stops short of the monitor's right edge.
  const shell=new Path2D('M0 280 A280 280 0 0 1 280 0 H922 Q963 0 963 41 V417 H1150 Q1200 417 1200 467 V1873 Q1200 1920 1153 1920 H47 Q0 1920 0 1873 Z');
  ctx.fillStyle=grad(0,0,425,H,[[0,'#171b1e'],[.23,'#0a0d10'],[.72,'#080a0d'],[1,'#101317']]);
  ctx.fill(shell);
  ctx.save();ctx.clip(shell);ctx.strokeStyle='#636970';ctx.lineWidth=5;ctx.stroke(shell);ctx.restore();
  // The door number is optically centered on the two displays, not the cabinet.
  ctx.save();
  ctx.font='400 322px "Helvetica Neue",Arial,sans-serif';
  const m=ctx.measureText(gate),scale=Math.min(1,758/m.width);
  ctx.translate(Math.min(633,917-m.width*scale/2),213);ctx.scale(scale,Math.min(1,scale*1.19));
  ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle='#f6f6fc';
  ctx.fillText(gate,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
  ctx.restore();
  block(160,454,1000,1157,11,'#040509');
  rect('#262c39',168,462,984,578);
  rect('#49505f',180,472,960,545);
  // Lower display, independently editable from the current flight.
  const cols=[224,370,548,814,949],widths=[127,164,251,124,175];
  const row=(values,y,c,weight)=>values.forEach((value,i)=>t(value,cols[i],y,42,widths[i],c,weight));
  rect('#080a13',168,1035,984,563);
  for(let i=0;i<6;i++)rect(i?'#171e34':'#20263d',168,1040+i*94,984,79);
  row(['STD','FLIGHT','VIA/TO','ETD','STATUS'],1080,'#cd8a59',550);
  v('szxLater').split('\n').map(a=>a.trim()).filter(Boolean).slice(0,5).forEach((raw,i)=>{
   const [route,etd='',note='']=raw.toUpperCase().split(/[|｜]/).map(a=>a.trim());
   const [std,flight,...city]=route.replace(/^(\S+\s+[A-Z0-9]{2})[ -]+(?=\d)/,'$1').split(/\s+/);
   row([std,flight,city.join(' '),etd,note],1173+i*94,i%2?'#d49566':'#86befc',520)
  });
  end('Page: 1/1',1130,1580,25,180,'#63be91',490);
  ctx.translate(184,476);ctx.scale(952/W,952/W)
 }
 const yellow='#ffc600',amber='#eabb56';
 rect('#fcfcff',0,0,1200,675);
 logo(244,73,280,100);
 if(code==='ZH')star(434,22,102);
 ctx.save();ctx.beginPath();ctx.roundRect(49,146,1102,381,23);ctx.clip();
 rect('#060607',49,146,1102,381);
 path([[49,146],[702,146],[605,527],[49,527]],yellow);
 ctx.restore();
 mid(f,343,241,103,521,ink,500);
 if(cn)mid(cn,343,d.en?363:392,101,497,ink,800);
 if(d.en)mid(upper,343,cn?455:391,62,488,ink,750);
 t('计划起飞',746,200,33,134,white,500);
 t('STD',890,204,21,68,white,600);
 t(time,748,269,64,327,'#f4cc7c',700);
 const chinese=board?'登机':d.z;
 if(chinese)t(chinese,715,status?377:408,70,396,amber,680);
 if(status)t(status,716,chinese?446:407,47,398,'#ebc784',520);
 end(now,1119,591,64,384,ink,720);
 ctx.restore()
