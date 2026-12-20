 // A01, 2019. One of the two faces on the forked mast, viewed straight on.
 const cut=722,slate='#28292b',back=board?'#527b3b':state==='soon'||state==='ontime'?'#286b70':'#713631';
 const accent=board?'#ffdc42':'#fff';
 rect(slate,0,0,1200,H);
 rect('#f5f6f5',25,18,663,117);
 logo(356,76,554,97);
 rect(back,cut,0,1200-cut,H);
 t(f,29,211,72,650,'#f1eee9',440);
 t(cn||dest,27,361,cn?131:102,655,'#fff',450);
 if(cn) t(d.en,28,488,68,655,'#fff',430);
 const weather=v('skyZh');
 if(weather==='晴'){
  ctx.save();ctx.translate(48,588);ctx.strokeStyle='#d0d0ce';ctx.lineWidth=2.7;
  ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.stroke();
  for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);rect('#d0d0ce',-1.5,15,3,7)}
  ctx.restore()
 }
 t(weather,weather==='晴'?80:29,588,38,weather==='晴'?65:116,'#ccced0',430);
 t(v('temperature')?v('temperature').replace(/(?:°[cC]?)?$/,'°C'):'',165,588,42,496,'#e2e1e3',450);
 t('预计起飞',743,66,35,179);
 t('Estimated',744,108,29,163);
 end(time,1181,88,86,233,white,600);
 mid(board?'开始登机':d.z,961,365,81,440,accent,600);
 mid(status,961,461,57,433,accent,520);
 mid(gate,600,650,27,215,'#b7b8ba',450);
