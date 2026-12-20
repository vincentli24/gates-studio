 if(theme==='LAX'){
  const single=v('laxView')==='face';
  ctx.save();
  if(single){ctx.scale(2,2);ctx.translate(-600,-337.5)}
  const twin=s==='lax148',ice='#f6f8ff',sea=twin?'#1751b9':'#00507d';
  const field=fade(twin?'#2369de':'#045d88',twin?'#12399c':'#032f50');
  const localDate=month?new Date(+year,+month-1,+day).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}):'';
  const stamp=localDate+'  '+clock12(now).toUpperCase();
  const brand=(x,y,width,height)=>{
   if(code!=='AZ'){
    rect(ice,x,y,width,height);logo(x+width/2,y+height/2,width*.94,height*.68);return
   }
   rect(sea,x,y,width,height);logo(x+width/2,y+height/2,width*.82,height*.58,true)
  };
  rect(field,0,0,1200,H);
  if(!single)for(const x of twin?[0,600]:[0]){
   rect(ice,x,0,600,66);
   const mark=images.airportLAX;
   if(mark)ctx.drawImage(mark,x+16,8,50*mark.width/mark.height,50);
   else t('LAX',x+16,33,57,140,'#104351',700);
   end('GATE',x+583,34,55,217,ink,400);
   mid(gate,x+300,186,218,555,ice,400);mid(stamp,x+300,316,26,572,ice)
  }
  if(!single&&!twin)brand(600,0,600,338);
  if(!single)brand(0,338,600,337);
  t('GATE  '+gate,612,365,44,315);brand(611,392,307,78);
  t('DESTINATION',612,488,14,249);t([dest,d.airport].filter(Boolean).join(' '),612,521,41,322);
  for(const [y,label,value] of [[355,'FLIGHT',f.slice(0,2)+' '+f.slice(2)],[427,'TIME',d.departure.toUpperCase()],[499,'STATUS',status]]){
   t(label,958,y,15,213);t(value,958,y+32,39,226,ice,label==='TIME'?700:400)
  }
  rect('#c6dbf7',615,552,566,90);rect(fade(sea,'#001935',553,90),617,554,562,86);
  t('COMMENTS',628,567,14,136);mid(msg,898,597,27,537);
  if(twin)mid(stamp,900,658,17,559);
  if(!single){rect('#090f1c',0,335,1200,5);rect('#090f1c',598,0,5,675)}
  ctx.restore();return
 }
