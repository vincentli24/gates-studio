 const ally=code==='MH'&&images.markOneworld,cyan='#5ce5fb',lime='#77ec96',sun='#fff268';
 rect('#0b0a0c',0,0,1200,H);
 rect(fade('#162d78','#0045ca',0,156),0,0,1200,156);
 if(ally)ctx.drawImage(ally,52,32,94,94);
 logo(862,77,490,122,true);
 t(d.flight.toUpperCase(),15,237,105,651,white,660);
 if(share){
  tag(share,713,211,462,96);mid(share,941,318,68,437,sun,630)
 }
 t(dest,16,351,83,652,cyan,670);
 t('SCHEDULE DEPARTURE TIME:',16,436,33,531,white,600);
 t(time,572,435,51,199,lime,650);
 t('BOARDING TIME:',16,502,33,339,white,600);
 t(d.boarding,369,501,52,198,sun,670);
 if(v('actual')){
  mid('ESTIMATED',1063,514,38,245,'#ff5334',600);
  mid(v('actual'),1063,576,62,248,'#ff4b31',640)
 }
 mid(open.toUpperCase(),439,586,81,838,cyan,640);
 rect('#e1e2fa',0,628,1200,47);
 rect('#d53c28',0,628,184,47);rect('#d53c28',1097,628,103,47);
 mid(date,92,652,27,169,ink,650);end(msg,1083,652,29,860,ink,530);mid(now,1148,652,28,96,ink,660);
