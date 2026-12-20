 // B23. Separate bilingual gate box and inset flight strip.
 const cyan=grad(0,0,1200,649,[[0,'#026997'],[1,'#0093bd']]);
 const ar={soon:'البوابة مفتوحة',ontime:'في الموعد',boarding:'الصعود إلى الطائرة',final:'النداء الأخير',
  delayed:'تأخير',closed:'البوابة مغلقة',canceled:'ألغيت',custom:v('arStatus')};
 rect('#0c1822',0,0,1200,H);
 rect(cyan,12,12,1176,623);
 t('البوابة',49,228,70,209,white);
 t('Gate',48,320,85,207,white);
 ctx.beginPath();ctx.arc(151,481,103,0,2*Math.PI);ctx.fillStyle=white;ctx.fill();
 ctx.save();ctx.translate(151,481);ctx.scale(1.83,1.83);ctx.fillStyle='#007da7';
 ctx.fill(new Path2D('M-39 -6 L-35 -11 -22 -5 -10 -10 -26 -27 -16 -29 7 -17 29 -24 Q41 -26 38 -18 L-19 7 -32 6 Z M-33 18 H33 V24 H-33Z'));
 ctx.restore();
 mid(gate,719,370,548,827,white,560);
 rect('#060a0f',0,657,1200,H-657);
 rect(fade('#90172e','#bc1231',680,304),179,679,842,300);
 rect('#ffffff88',616,680,2,182);rect('#ffffff88',804,680,2,182);
 line(179,862,842,'#ffffff88',2);
 t(v('arCity'),196,724,54,400,white,550);
 t(dest,196,v('arCity')?812:770,54,397);
 mid(f,711,726,52,170);mid(time,711,807,52,169);
 logo(913,773,178,154,true);
 t(open,196,918,46,373);
 end(ar[state],1005,918,45,411);
