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
  if(shot.placement<0){ctx.translate(w,0);ctx.scale(-1,1);x=w-x-sw}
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
 const cx=(w-1040*scale)*(.5+.44*shot.placement)+520*scale;
 const y=floorTop(h,total*scale,shot);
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
