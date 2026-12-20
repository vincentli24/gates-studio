 if(theme==='SIN'){
  const old=s==='sin3',red=s==='sin2',g14=s==='sin4';
  // Concourse B uses raised letters and a separate clock. T2 and T1 use
  // a screen header and footer instead. G14 has the carrier above the desk.
  let x=0,y=0,width=1200;
  if(old||g14){
   rect(grad(0,0,1180,H,[[0,g14?'#333738':'#a49b8b'],[1,g14?'#1e1f22':'#61594e']]),0,0,1200,H);
   for(const at of [394,800])rect('#100d0852',at,0,2,H);
   line(0,647,1200,'#100d084a');
   if(old){
    ctx.save();ctx.shadowColor='#1a1207b0';ctx.shadowBlur=ctx.canvas.width*.022;ctx.shadowOffsetY=ctx.canvas.width*.025;
    mid(gate,586,340,508,966,'#21180a',700);ctx.restore();
    mid(gate,600,307,508,966,'#e7a61d',700);
    x=59;y=675;width=681;rect('#150d0d',822,678,311,133);mid(now,976,744,79,268,'#fb5265',400)
   }else{
    t(gate,264,240,298,754,'#cba46d',400);x=246;y=524;width=706;
    rect('#bbbcc2',572,890,46,310)
   }
   rect('#0d0f11',x-9,y-9,width+18,width*9/16+18)
  }
  if(red){
   rect(grad(0,0,1200,0,[[0,'#861d1c'],[.53,'#bd342d'],[1,'#81211d']]),0,0,1200,125);
   symbolText('✈',95,64,71,116,white);mid('Gate',600,65,74,449);end(gate,1153,63,78,326);y=125
  }
  ctx.save();ctx.translate(x,y);ctx.scale(width/1200,width/1200);
  const col=old&&next?787:1200;
  rect(fade('#0c1224','#05060d',0,675),0,0,1200,675);
  if(old&&next){
   rect('#eee7bd',789,4,410,70);mid('⚠  Gate Change',994,39,37,384,ink,650);
   const parts=next.trim().split(/\s{2,}/);
   mid(parts.slice(0,3).join('   '),994,117,32,385);mid(parts.slice(3).join(' '),994,172,33,365);
   rect('#9da4b2',786,0,3,597)
  }
  const sq=code==='SQ',aw=sq?col-186:col;
  rect(g14?'#fff':code==='EK'?'#c10c25':'#0e42ae',0,0,aw,176);
  logo(aw/2,90,aw*.88,129,!g14);
  if(sq)star(aw,0,180);
  const font=old?78:91;
  t(f,25,255,font,col*.57,white,650);
  if(red)share.split(/\s{2,}/).slice(0,2).forEach((a,i)=>t(a,655,226+52*i,40,503));
  t(dest,25,367,font,col-45,white,650);
  t('Departing '+(g14?time:time.replace(':',''))+(g14?' Hr':' Hrs'),25,477,font*.89,col-45,white,650);
  rect(old?'#1025aa':'#1477cc',0,541,col,72);mid(open,col/2,578,55,col-44,white,550);
  if(!g14){
   t([date,year,now,red?'Terminal 2':''].filter(Boolean).join('    '),24,646,old?29:26,645);
   if(!old)end('No boarding call will be made',1174,646,26,510)
  }
  ctx.restore()
 }
