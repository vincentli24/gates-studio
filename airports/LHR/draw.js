 if(s==='lhr5'){
  rect('#222328',0,0,1200,H);
  rect(fade('#ffb805','#ffa719',0,410),24,24,1152,370);
  const a=/^A/i.test(gate);if(a)plane(178,202,111);
  t(gate,a?330:119,196,225,795,ink,700);
  rect('#0e1018',24,430,1152,1946);rect(fade('#121a29','#171825',900,1500),55,492,1090,1845);
  rect(fade('#0056b1','#002f79',492,345),55,492,1090,345);logo(600,665,976,193,true);
  t(dest+(d.airport?' ('+d.airport+')':''),88,937,100,1026,'#ffce52');
  t(time,88,1078,105,433);end(f,1108,1078,102,534);line(85,1174,1030);
  t(state==='soon'?'Please take a seat':grp?'Boarding '+grp:status,88,1296,99,1018,colour);
  line(85,1510,1030);
  const lines=[];let row='';
  for(const word of msg.split(/\s+/)){
   if(row&&(row+' '+word).length>23){lines.push(row);row=''}
   row+=(row?' ':'')+word
  }
  lines.push(row);
  lines.forEach((str,i)=>t(str,89,1611+i*92,80,1010,snow));
  rect('#5e729d',55,2227,1090,110);end(date,1104,2281,64,474);return
 }
 if(s==='lhr2'||s==='lhr3'){
  const oak=s==='lhr3';
  if(oak){
   rect(grad(0,0,1190,450,[[0,'#806247'],[.4,'#b69572'],[1,'#94775e']]),0,0,1200,H);
   for(let i=0;i<640;i++)line(0,(i*311)%1500,1200,i%3?'#44270f12':'#fff8e415',.5+i%3);
   for(const y of [575,1319]){line(0,y,1200,'#493b2f',13);line(0,y,1200,'#d1c6b0',5)}
   mid(gate,600,282,404,980,white,600);
   ctx.save();ctx.translate(239,711);ctx.scale(1.24,1.24)
  }else{
   rect(fade('#ffb200','#ffcb09'),19,18,590,364);plane(100,104,53);
   t(gate,181,105,108,389,ink,650);ctx.save();ctx.translate(623,18);ctx.scale(.954,1.066)
  }
  rect('#0d0f13',0,0,584,340);
  rect(oak?'#b20c57':'#fbb91e',9,9,oak?566:449,126);
  logo(oak?292:232,72,oak?460:399,91,true);if(!oak)star(457,9,118);
  t(dest,23,179,43,338,'#ffd976');end(f,560,179,42,199);
  t(time,23,251,41,190);end(state==='soon'?'Take a seat':status,560,251,42,330,colour);
  line(18,290,546);end(now,557,315,23,228);ctx.restore();return
 }
