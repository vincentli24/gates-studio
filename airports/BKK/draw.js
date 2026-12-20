 if(s==='bkk'||s==='sat1'){
  const tall=s==='sat1',ochre=fade('#ffc936','#e8a413',0,tall?698:302);
  if(tall){
   rect(ochre,19,22,1162,687);t('Gate',116,185,113,690,ink,400);t(gate,111,450,313,978,ink);
   rect('#16181b',82,855,1036,1844);rect('#020305',97,872,1006,1810);
   rect('#49146c',133,949,490,161);logo(373,1028,427,126,true);
   tag(share,678,1020,356,131);end(share,1034,1169,55,397);
   t(f,153,1262,129,835);t('To:',157,1440,61,109);t(upper,289,1440,94,760,'#85dbff');
   t('Schedule Time',154,1686,55,793);t(time,154,1810,100,875,gold);
   mid(open.toUpperCase(),601,2060,98,893,'#4eebf4',650);
   line(134,2240,927);t('Next Flight',150,2319,51,445);
   t(next,152,2469,61,874);rect('#1838c8',98,2570,1004,108);
   t('Suvarnabhumi Airport',143,2626,41,853);return
  }
  rect(ochre,0,0,1200,327);mid(gate,611,160,254,653,ink,600);
  ctx.save();ctx.translate(77,54);ctx.strokeStyle=ink;ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=23;
  ctx.stroke(new Path2D('M12 160H48L157 53H182Q210 53 210 80Q210 103 183 103H166L61 209H12Q-12 185 12 160Z M72 121V72'));
  ctx.beginPath();ctx.arc(72,35,18,0,7);ctx.fillStyle=ink;ctx.fill();ctx.restore();
  rect('#171c22',1001,69,155,161);mid('↘',1078,148,99,126);
  rect('#113577',53,368,378,93);logo(243,413,345,74,true);t(f,462,414,62,289);
  tag(share,796,385,163,48);end(share,1138,445,38,286);
  t('To:',58,535,42,88);t(upper,151,534,57,637,'#c9efff',650);
  t('Schedule Time',840,503,30,303);t(time,840,562,52,308,'#ffce54');
  if(v('actual')){t('Estimated Time',840,623,26,313);t(v('actual'),840,675,46,308,'#82d779')}
  t(open,59,678,48,719,'#94e9aa');line(54,730,1092);
  t('Next Flight',57,773,30,224);end(next,1137,774,32,831);rect('#1744c4',0,838,1200,62);return
 }
