 // The inset is a still from the local jet bridge model, never a live feed.
 const cyan='#80e0db',pale='#f2edf9',dark='#181421',camera=images.hghBridge;
 rect(cyan,0,0,1200,H);
 if(camera)ctx.drawImage(camera,6,6,276,H-12);
 rect('#0009',6,H-49,276,43);
 mid('廊桥监控   Jet Bridge',144,H-28,16,255,white);
 rect(dark,287,6,587,H-12);rect('#101622',879,6,315,H-12);
 const icon=images['badge'+code];
 rect(white,303,56,48,48);
 if(icon)ctx.drawImage(icon,306,59,42,42);
 t(d.flight.toUpperCase(),365,80,55,306,pale,550);
 rect(board?'#326341':states[state][3],684,43,174,87);
 mid(d.z,771,70,27,158,white,560);mid(status,771,108,21,160,white,550);
 rect(cyan,287,160,587,36);
 t('目的地/经停  TO / VIA',303,179,17,233,dark);
 end('计划起飞时间  SCHED TIME',859,179,17,244,dark);
 t(cn||dest,302,246,46,305,pale,580);
 if(cn)t(d.en,302,306,30,313,pale);
 end(time,857,255,76,230,pale,530);
 rect('#cccde1',879,6,315,41);
 for(const [x,a,b] of [[890,'航班号','Flight'],[973,'目的地/经停','To / Via'],[1076,'时刻','Time'],[1141,'状态','Status']]){
  t(a,x,18,13,93,dark,580);t(b,x,35,11,82,dark,500)
 }
 next.split('\n').slice(0,5).forEach((row,i)=>t(row,892,76+i*49,18,293,pale));
