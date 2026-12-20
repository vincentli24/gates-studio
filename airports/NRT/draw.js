 if(s==='nrt1'){
  const n=grp.match(/^(?:Group\s*)?([1-5])$/i)?.[1];
  rect('#ebe5f8',3,6,529,228);rect('#192a99',3,6,529,61);
  mid('Priority Boarding',131,34,23,229);mid('Boarding Sequence',399,34,22,242);
  rect('#292384',260,0,4,240);rect('#a52260',147,67,113,167);
  mid(n?'Group':'',73,94,19,124,navy);mid(n||grp,73,160,115,127,navy,700);
  mid('優先搭乗',203,132,18,101);mid('PRIORITY',203,159,14,102);
  mid('GROUPS',395,101,19,184,navy,700);
  for(let i=1;i<=5;i++)mid(String(i),237+i*53,173,65,44,i===+n?'#ac205d':navy,650);
  mid(gate,661,117,143,216);
  rect(fade('#5739a6','#29207e'),784,6,413,228);
  rect('#6550c8',784,6,413,30);
  t('先発   First Flight',795,21,16,273);end(now,1189,21,18,98);
  t(cn,797,74,32,183);end(upper,1188,74,33,198);
  rect('#190c57',784,111,413,55);t(time,797,138,32,110);
  t(board?'搭乗中  BOARDING':status,924,138,21,261);
  tag(f,797,191,32,21);t(f,834,191,26,147);t(share,1004,191,24,180);
  t(share?'共同運航便です。 This is a code share flight.':'',797,224,14,380,'#ffef7a');return
 }
 if(s==='nrt2'){
  rect('#666770',0,0,250,H);mid(gate,125,131,127,218);
  for(const x of [255,731])rect(grad(0,0,0,H,[[0,'#25356c'],[.27,'#101747'],[1,'#182c64']]),x,3,467,H-6);
  t('先発   First Flight',272,24,20,375);line(268,47,437);
  t(cn,272,102,38,431);t(upper,272,155,31,429);
  t(time,272,227,42,202);
  tag(f,748,78,77,33);t(f,839,78,32,155);end(share,1181,79,26,181);
  line(749,134,429);t('搭乗開始時刻',752,168,23,228,'#f8dfa4');t('Boarding Time',752,208,21,215);
  end(d.boarding,1178,196,48,183);return
 }
 if(s==='nrt3'){
  rect('#eceeea',0,0,445,400);const parts=gate.match(/^(\d+)([A-Z])$/);
  mid(parts?parts[1]:gate,222,parts?104:198,161,385,ink);
  if(parts)mid(parts[2],222,291,165,385,ink);
  rect('#fff',482,8,710,126);logo(681,71,346,92);
  rect(fade('#fda01b','#ed691b',134,260),482,134,710,258);
  t(f,504,203,54,262);t(cn,782,203,47,196);end(dest,1170,203,36,180);
  t(time,504,322,73,279);end('出発時刻   Departure',1167,323,32,367);return
 }
