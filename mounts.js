// The front display always remains orthographic, including over a modeled desk.
function monitor(d,style,val,x,y,sw,sh,line){
 ctx.save();ctx.shadowColor='#010512a1';ctx.shadowBlur=sw*.041;ctx.shadowOffsetY=sw*.014;
 block(x-line*1.4,y-line*1.4,sw+line*2.8,sh+line*2.9,line*.72,'#070a0f');ctx.restore();
 rule(x-line,y-line*1.36,sw+line*2,Math.max(1,line*.18),'#6c7480');
 rule(x-line,y+sh+line,sw+line*2,Math.max(1,line*.16),'#454954');
 ctx.save();ctx.beginPath();ctx.rect(x,y,sw,sh);ctx.clip();ctx.translate(x,y);ctx.scale(sw/W,sw/W);
 screen(d,style,val);ctx.restore()
}
function supportBeam(x,y,width,h){
 rect(grad(x,0,x+width,0,[[0,'#16191e'],[.07,'#62666e'],[.16,'#444954'],[.67,'#31353e'],[.69,'#15181e'],[1,'#0e1116']]),x,y,width,h);
 rect('#292d33',x+width*.96,y,width*.04,h)
}
function standModel(kind,x,y,sw,sh,w,h,shot){
 ctx.save();
 const z=Math.min(sw,sh);
 if(kind==='side'){
  // The wall continues past the crop. A deep single bracket carries the bezel.
  if(x+sw/2>w*.5+.001){ctx.translate(w,0);ctx.scale(-1,1);x=w-x-sw}
  const gap=Math.min(x*.30,z*.23),wall=x-gap,cy=y+sh*.49;
  const t=Math.min(z*.088,wall*.21);
  const panel=grad(0,0,wall,0,[[0,'#292d34'],[.87,'#34383f'],[1,'#30343b']]);
  rect(panel,0,0,wall,h);rect('#11141a',wall-t*.6,0,t*.6,h);
  rect('#555964',wall-t*.64,0,t*.055,h);
  for(let iy=cy-.77*z;iy<h;iy+=z*1.54){
   rect('#181c22',0,iy,wall-t*.6,z*.005);rect('#454953',0,iy+z*.005,wall-t*.6,z*.003)
  }
  rect('#090b10',wall-t*.8,cy-t*1.95,t*1.05,t*3.9);
  rect('#343942',wall-t*.72,cy-t*1.87,t*.59,t*3.74);
  rect('#111419',wall,cy-t*.5,gap+2*t,t);
  rect('#3c424d',wall,cy-t*.5,gap+2*t,t*.14);
  rect('#191c22',x-t*.45,cy-z*.27,t,z*.54);
 }else{
  const space=h-y-sh,foot=space>sw*.32,base=foot?h-Math.min(h*.065,sw*.12):h;
  const t=sw*.031,cx=x+sw/2;
  if(foot){
   contactShadow(cx,base+t*.24,sw*.88,sw*.10,shot);
   block(cx-sw*.44,base-t*.4,sw*.88,t*.64,t*.21,'#0a0c11');
   block(cx-sw*.436,base-t*.56,sw*.872,t*.49,t*.2,'#34383f')
  }
  for(const pivot of [.15,.85]){
   const left=x+sw*pivot-t*.5;
   supportBeam(left,y+sh-t,t,base-y-sh+t-t*.1);
   rect('#171a2099',left-t*.12,y+sh,t*1.24,t*1.38);
   if(foot)rect('#1a1c20',left-t*.18,base-t*.93,t*1.36,t*.7)
  }
  if(space>sw*.20){
   const bar=base-sw*.11;
   rect('#21252d',cx-sw*.34,bar,sw*.68,t*.44);
   rect('#484d56',cx-sw*.34,bar,sw*.68,t*.06)
  }
 }
 ctx.restore()
}
function boardingDesk(d,style,v,w,h,shot,cabinet){
 const [nw,nh]=screenSize(style);
 // A single monitor occupies one station of a shared, low counter.
 const ratio=nw/nh,signW=cabinet?620:Math.min(590,Math.max(425,ratio*196),ratio*469);
 const signH=signW/ratio,gap=cabinet?92:252,total=signH+gap+294;
 const scale=shot.coverage/100*Math.min(w/1040,h/total);
 const {x,y}=subjectPosition(shot,w,h,1040*scale,total*scale,true,0,cabinet?0:Math.min(signW,signH)*.026*scale);
 const cx=x+520*scale;
 lounge(w,h,shot,y+(total-3)*scale);
 contactShadow(cx,y+(signH+gap+291)*scale,930*scale,134*scale,shot);
 ctx.save();ctx.translate(cx,y);ctx.scale(scale,scale);
 const base=signH+gap;
 if(cabinet){
  ctx.save();ctx.translate(-signW/2,0);ctx.scale(signW/1200,signW/1200);
  pudongDisplay({...d,share:v('share')},v,(base+3)*1200/signW);ctx.restore()
 }else{
  for(const side of [-1,1]){
   const x=side*signW*.34;
   supportBeam(x-6,signH-3,12,gap+6);
   rect('#11141a',x-7,signH,14,18)
  }
  monitor(d,style,v,-signW/2,0,signW,signH,Math.min(signW,signH)*.018)
 }

 rect('#111419',-465,base+247,930,44);
 rect(grad(0,base,0,base+274,[[0,'#11141a'],[.17,'#363a42'],[1,'#272b32']]),-489,base+4,978,262);
 for(const x of [-164,164])rect('#191d23',x,base+18,2,248);
 rect('#434850',-500,base,1000,16);rect('#686e75',-500,base,1000,2);
 ctx.restore()
}

// The A6 identification is printed on the lower cabinet, outside the LCD.
function taoyuanBadge(right,bottom,room,sw){
 const size=Math.min(sw*.108,room*.81);
 if(size<sw*.046)return;
 const y=bottom-room/2;
 ctx.save();ctx.translate(right-4.12*size,y);ctx.scale(size,size);
 if(images.airportTPE)ctx.drawImage(images.airportTPE,0,-.5,1,1);
 type('桃 園 國 際 機 場',1.09,-.12,.37,3.03,650,'#f0f0f3');
 type('Taoyuan International Airport',1.09,.20,.219,3.03,550,'#dddfe5');
 ctx.restore()
}
// Airport-specific fittings are part of the automatic installation only.
// A manual mount always uses the unmodified front face.
function isFacade(style){
 return ['sin3','sin4','lhr3'].includes(style)
}
function airportFitting(style,x,y,sw,sh,w,h,t,shot){
 const cx=x+sw/2,end=y+sh;
 const edge=(left,span,stops)=>grad(left,0,left+span,0,stops);
 const metal=[[0,'#1a1e25'],[.09,'#616974'],[.34,'#363c43'],[.91,'#21262c'],[1,'#101217']];
 const post=(at,width,top,bottom)=>rect(edge(at-width/2,width,metal),at-width/2,top,width,bottom-top);
 if(style==='dxbb23'){
  const at=x-sw*.092;
  post(at,sw*.081,0,h);
  for(const [center,depth] of [[y+sh*.31,sw*.135],[y+sh*.83,sw*.091]]){
   rect('#343940',at,center-depth*.22,cx-at,depth*.44);
   post(at,sw*.106,center-depth/2,center+depth/2)
  }
 }else if(style==='pkxa01'){
  post(cx,sw*.081,end,h);
  for(const side of [-1,1]){
   ctx.beginPath();ctx.moveTo(cx,end+sw*.106);ctx.lineTo(cx+side*sw*.151,end-t);
   ctx.strokeStyle='#84878b';ctx.lineWidth=sw*.046;ctx.stroke()
  }
 }else if(style==='frab28'){
  const gap=sw*.039;
  post(cx,sw*.068,0,y);
  rect('#68696b',x-gap,y-gap,sw+2*gap,sh+2*gap);
  rect(edge(0,w,metal),0,end+gap,w,sw*.063);
  rect('#65676a',0,end+gap,w,sw*.053)
 }else if(style==='kulh'){
  post(cx,sw*.048,0,y);
  rect('#14171c',x-2*t,y-2*t,sw+4*t,sh+4*t)
 }else if(style==='cana165'||style==='hgh467'){
  for(const offset of [-.32,.32])post(cx+sw*offset,sw*.014,0,y);
  const gap=style==='cana165'?3*t:1.65*t;
  block(x-gap,y-gap,sw+2*gap,sh+2*gap,gap,style==='cana165'?'#787b80':'#343739')
 }else if(theme==='TFU'&&$('tfuView').value==='gate'){
  // Single mast behind the black number box, with the screen cantilevered to the left.
  const at=x+sw*1387.5/1575,r=sw*.024;
  post(at,sw*.078,end-t,h);
  rect('#646972',at-sw*.031,end,sw*.062,h-end);
  rect(grad(0,end,0,end+5*t,[[0,'#080a10d9'],[1,'#080a1000']]),at-sw*.039,end,sw*.078,5*t);
  // Small camera fitted to the flat front below the number panel.
  const cy=end+sw*.093;
  ctx.fillStyle='#0d1015';ctx.beginPath();ctx.arc(at,cy,r,0,Math.PI);ctx.fill();
  block(at-r*1.16,cy-r*.99,r*2.32,r*1.1,t*.5,edge(at-r,r*2,[[0,'#42464c'],[.46,'#b1b6c1'],[1,'#535863']]));
  rect('#24282f',at-r*1.08,cy-r*.32,r*2.16,r*.094)
 }else if(theme==='DEN'&&style==='local'||theme==='TPE'){
  // Denver B has a flush steel pedestal. Taoyuan A rests on a wider shoe.
  const wide=theme==='TPE',body=sw+t*2.8;
  const foot=wide?sw*1.13:body,base=Math.min(h,h*.938+Math.max(0,end-h*.86));
  rect(wide?'#282b31':edge(x,sw,[[0,'#494e53'],[.5,'#393f44'],[1,'#25292f']]),cx-body/2,end-t,body,base-end+t);
  rect('#14171d',cx-body/2,end,body,1.9*t);
  if(wide&&style==='local')taoyuanBadge(x+sw*.96,base-3*t,base-end-5*t,sw);
  if(base<h){
   contactShadow(cx,base,foot,.19*sw,shot);
   rect('#0b0c10',cx-foot/2,base-3*t,foot,3*t);
   rect(wide?'#595d65':'#464d51',cx-foot/2,base-3*t,foot,t*.62)
  }
 }else if(isFacade(style)||theme==='PHX'||theme==='DOH'||theme==='LAX'&&$('laxView').value==='wall'){
  // A sign inset in an architectural pier, viewed straight on.
  const width=sw*({PHX:1.28,LAX:1.16,DOH:1.17}[theme]||1);
  const left=cx-width/2;
  if(theme==='DOH'){
   rect(edge(left,width,[[0,'#0e0b0c'],[.15,'#231c1d'],[.49,'#32272b'],[.91,'#191419'],[1,'#07080a']]),left,0,width,h);
   for(let v=0;v<h;v+=sw*.21)rect('#0004',left,v,width,Math.max(1,.3*t))
  }else if(isFacade(style)){
   const old=style==='sin3',g14=style==='sin4';
   rect(old?grad(x,y,x+sw*.983,y+sw,[[0,'#a49b8b'],[1,'#61594e']]):
    g14?grad(x,y,x+sw*.983,y+sw,[[0,'#333738'],[1,'#1e1f22']]):
    grad(x,y,x+sw*.992,y+sw*.375,[[0,'#806247'],[.4,'#b69572'],[1,'#94775e']]),left,0,width,h);
   if(old||g14)for(const k of [394,800])rect('#100d0852',x+sw*k/1200,0,sw/600,h);
   rect('#090a0b36',left,y,width,Math.max(1,t*.24));
   rect('#08090b36',left,end,width,Math.max(1,t*.24))
  }else{
   rect(theme==='LAX'?'#333437':'#42474d',left,0,width,h);
   for(let v=y-sh*.45;v<h+sh;v+=sh*.72){
    rect('#0005',left,v,width,t*.32);
    if(theme==='LAX')for(const u of [.04,.96]){
     ctx.fillStyle='#121518';ctx.beginPath();ctx.arc(left+width*u,v+t*2,t*.41,0,Math.PI*2);ctx.fill()
    }
   }
   rect('#666b72',left,0,t*.32,h)
  }
 }else if(style==='hnd72'||style==='hnd110'||style==='hnd114'){
  rect('#0b0d10',0,y+t*2,w,sh-4*t);
  for(const k of [.1,.91])post(x+sw*k,sh*.047,0,y+sh*.12)
 }else if(style==='lhr5'){
  post(cx,sw*.092,0,h);
  for(const k of [-1,1]){
   const u=cx+k*sw*.617;
   rect('#161a20',u-sw*.081,y+sh*.124,sw*.162,sh*.717);
   rect('#353c47',u-sw*.08,y+sh*.125,sw*.017,sh*.715);
   for(const d of [.15,.29,.45,.61,.78])rect('#0e0f11',u-sw*.082,y+sh*d,sw*.163,t*.5)
  }
 }else if(theme==='BOM'||theme==='FCO'||theme==='JFK'){
  if(theme==='FCO'){
   const left=x-2*t,right=x+sw+2*t;
   ctx.save();ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(left-y*.52,0);
   ctx.lineTo(right+y*.52,0);ctx.lineTo(right,y);ctx.closePath();ctx.clip();
   rect('#111217',0,0,w,y);
   for(let v=y-.032*sw;v>0;v-=.041*sw+(y-v)*.115){
    rect('#2c3037',0,v,w,.019*sw);rect('#838589',0,v,w,.005*sw)
   }
   ctx.restore()
  }else rect('#17191c',0,y-sh*.1,w,sh*.57);
  if(theme==='BOM')rect('#979999',x,end+t*2,sw,t*.67)
 }else if(theme==='MAD'){
  for(const u of [.14,.86])post(x+sw*u,sw*.034,0,h);
  for(const v of [y*.82,end+sw*.085])rect('#46494d',x+sw*.14,v,sw*.72,sw*.019);
  for(const u of [.14,.86])for(const v of [y*.82,end+sw*.085])
   rect('#20252c',x+sw*(u-.024),v-.008*sw,sw*.048,sw*.036)
 }else if(style==='bkk'){
  for(const k of [-1,1])post(cx+k*sw*.525,sw*.023,0,h)
 }else if(theme==='YNJ'){
  // Lattice side lights around the glazed doors of gate 7.
  const span=sw*.54;
  for(const k of [-1,1]){
   const a=k<0?x-span:x+sw;
   for(const row of [y-.02*sh,end])rect('#383634',a,row,span,t*1.8);
   for(let i=1;i<=6;i++)rect('#514e49',a+i*span/7,y,t*.5,sh);
   for(let i=1;i<=3;i++)rect('#514e49',a,y+i*sh/4,span,t*.5);
   rect('#353432',cx+k*sw*.495,end,t*2.2,h-end);
   post(cx+k*sw*.038,sw*.006,0,y)
  }
 }else return false;
 return true
}
