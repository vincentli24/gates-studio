 // A165. The unlit gate panel separates the live face and the allocations board.
 const a=489,b=771,mint='#88ec71',sep='#77b899',sky='#e0ecff';
 const waiting=state==='soon',zh=waiting?'等待':d.z,remark=waiting?'Waiting':status;
 const dayText=v('date'),right=1195;
 rect('#272729',0,0,1200,H);
 rect(fade('#191c20','#10151b'),5,7,a-8,286);
 rect(fade('#2a2b2c','#16191b'),b,7,right-b,286);
 const band=code==='CZ'?'#162777':'#152139',team=code==='CZ'&&images.markSkyTeamWhite;
 rect(band,5,7,281,65);rect('#e55b40',5,68,281,5);
 logo(team?126:145,37,team?207:248,52,true);
 if(team){
  const badge=images.badgeCZ;
  if(badge){
   rect(band,19,10,65,55);
   ctx.drawImage(badge,21,13,61,45)
  }
  ctx.drawImage(team,233,17,40,40)
 }
 for(const [x,y] of [[465,31],[850,22]]){
  end(dayText,x,y,x===465?18:14,149,mint,540);
  end(now,x,y+24,x===465?24:18,87,sky,600)
 }
 line(5,73,482,mint,3);
 t(f,32,106,51,242,sky,570);
 t('预计起飞',289,98,21,104,sky,540);
 t('Departure',289,121,14,93,sky,540);
 end(time,471,103,32,86,sky,620);
 t(cn||dest,30,163,33,431,mint);
 if(cn)t(d.en,30,198,31,431,mint);
 rect('#30343b',30,224,169,53);
 mid(zh,114,239,19,157,sky,550);mid(remark,114,263,16,155,sky,540);
 mid('登机口',630,68,52,226,'#d0d0cf',500);mid('Gate',630,119,36,188,'#cdcccb',500);
 mid(gate,630,198,99,245,'#f1f0ee',500);
 rect('#515984',b,119,right-b,69);
 for(const [x,zhTitle,enTitle] of [[879,'终点/经停','To/Via'],[1008,'预计起飞','Departure'],[1094,'状态','Status']]){
  t(zhTitle,x,22,15,86,sky,540);t(enTitle,x,40,13,80,sky,500)
 }
 line(b,54,right-b,sep,1.4);
 for(const x of [1000,1064])rect(sep,x,55,1.2,238);
 t(f,779,77,22,96,sky,620);t(share,779,104,21,96,sky,580);
 t(cn||dest,882,78,16,111,sky);if(cn)t(d.en,882,104,15,111,sky);
 mid(time,1032,91,19,58,sky,560);
 mid(zh,1129,79,20,121,sky,550);mid(remark,1129,106,15,118,sky,520);
