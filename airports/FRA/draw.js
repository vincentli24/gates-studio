 // Lufthansa's older gate monitor at B28. A blank status area is intentional on schedule.
 const accent='#ffca34',starMember=['LH','UA','LX','AC','NH','SQ','CA','OS','BR','TK','AI','SK','TP','LO','OZ'].includes(code);
 rect('#08090a',0,0,1200,H);
 rect(grad(0,0,1200,118,[[0,'#e69217'],[1,'#ffb623']]),0,0,1200,126);
 logo(284,64,492,94,true);
 if(starMember)star(1091,13,98);
 rect('#083298',0,126,1200,61);
 mid(msg,600,156,28,1166,white,480);
 for(const [x,a] of [[45,'Flug/Flight'],[401,'Code share'],[834,'Zeit/Time'],[44,'nach - über/to - via'],[839,'Status']]){
  t(a,x,a==='Status'||a.startsWith('nach')?409:244,34,440,white,490)
 }
 t(d.flight.toUpperCase(),44,308,61,329,white,510);
 t(share,399,308,61,409);
 t(time,834,308,62,332);
 t(dest,44,475,64,755);
 if(state!=='ontime')t(status,838,475,62,338,accent);
