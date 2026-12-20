 if(s==='icn2'){
  rect(grad(0,0,1200,180,[[0,'#102a48'],[.55,'#24496a'],[1,'#122f53']]),0,0,1200,240);
  rect('#f2f3f3',20,29,322,182);logo(181,120,285,78);
  t('탑승구',393,94,47,131);line(392,129,131);t('Gate',393,165,32,129);
  mid(gate,682,121,152,269,'#ffd431');
  ctx.save();ctx.translate(852,27);rect('#050e4b',0,0,327,186);
  const row=(y,at,num,city,cs,one)=>{
   rect('#073fca',0,y,327,35);rect('#111984',0,y+35,327,one?125:45);
   t(at,7,y+17,21,63);tag(num,78,y+17,34,19);t(num,117,y+17,20,86);
   end(cs,320,y+17,18,107);
   mid(city,164,y+(one?96:58),one?40:26,309)
  };
  if(next){
   const [at,num,...city]=next.replace(/([A-Z0-9]{2}) +(\d{2,4})/,'$1$2').split(/\s+/);
   row(0,at,num||'',city.join(' ').toUpperCase(),'',false)
  }
  row(next?80:0,time,f,upper,share,!next);
  t(status,7,173,14,233);end(now,318,173,16,69,gold);ctx.restore();return
 }
 if(s==='icn1'){
  rect('#1c3452',0,0,1200,188);
  t('탑승구',45,99,64,205);rect(white,275,42,3,112);
  t('登机口・ゲート',303,68,35,265);t('Gate',303,132,51,218);
  mid(gate,679,95,113,185,'#ffe000',700);
  rect('#223d5e',786,0,414,300);
  ctx.save();ctx.translate(810,29);
  rect(fade('#041b93','#0738d8',0,235),0,0,365,240);
  tag(f,8,24,48,23);t(f,62,24,24,101);tag(share,188,24,47,22);end(share,355,24,22,111);
  line(4,47,356);t(time,9,81,34,95);t(upper,121,81,32,230);
  mid(status,182,147,26,344);
  rect('#8e1ecd',0,169,365,42);mid(grp?'〈 '+grp+' 〉':'',183,190,24,353);
  rect('#06091b',0,211,365,29);t(msg,7,226,14,279);end(now,356,226,15,62,'#ffeb97');ctx.restore();return
 }
