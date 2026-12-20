function updateFields(style,language){
 const hk=theme==='hk',us=live&&!hk&&!isGlobal(theme),alone=live&&['bare','counter'].includes(style),back=style==='back';
 const general=live&&theme==='std';
 $('appearance').hidden=live&&!general;
 $('originField').hidden=!general;
 $('posterRatio').hidden=live;
 $('layoutSwitch').hidden=!live;
 $('variant').disabled=$('variant').length<2;
 $('languageSwitch').hidden=!live||!hk;
 $('carrier').hidden=live&&!general&&style!=='counter';
 $('gateField').hidden=alone;
 $('mainFlight').classList.toggle('full',alone);
 $('chinese').hidden=language==='en';
 $('english').hidden=language==='cn';
 $('english').classList.toggle('full',language==='en');
 $('chinese').classList.toggle('full',language==='cn');
 $('sharing').hidden=!live||!['hk','as'].includes(theme)&&!['info','dark'].includes(style);
 const codeOnly=live&&style==='balloon';
 const pillar=live&&hk&&(codeOnly||isPillar(style)&&!(style==='tower'&&frameFor(style).pick==='native'));
 $('balloonField').hidden=!pillar;
 $('airportField').hidden=pillar?!usesBalloons():!us||theme==='as'||style==='zone';
 $('airportLabel').textContent=t(pillar?'机场三字码':'机场代码');
 $('balloonField').classList.toggle('full',pillar&&!usesBalloons());
 const closedAS=live&&theme==='as'&&style!=='legacy'&&$('status').value==='closed';
 const upgrades=live&&style==='upgrades'&&['boarding','final'].includes($('status').value);
 $('timeField').hidden=closedAS||us&&theme==='as'&&['boarding','final'].includes($('status').value);
 $('arrivalField').hidden=!us||theme!=='aa';
 $('groupField').hidden=!us||back||closedAS;
 $('nowField').hidden=!us;
 $('boardingField').hidden=!us||theme!=='ua';
 $('aircraftField').hidden=!us||theme!=='as';
 $('nextField').hidden=!us||theme!=='ua';
 const edit=us&&!back&&$('group').value==='custom'&&$('status').value==='boarding';
 $('groupNameField').hidden=!edit;
 $('groupProgressField').hidden=!edit||!(style==='zone'||theme==='as');
 $('lineField').hidden=!edit||theme!=='ua';
 $('mainFlight').hidden=$('statusField').hidden=codeOnly;
 if(codeOnly)for(const id of ['gateField','chinese','english','timeField','sharing','languageSwitch'])$(id).hidden=true;
 const local=live&&isGlobal(theme),has=(...keys)=>local&&keys.includes(theme);
 $('nextTitle').textContent=t(has('ICN')?'上排航班（时间 航班号 目的地）':'下一航班（选填）');
 $('lineTitle').textContent=t(style==='rows'?'右侧排队号（如 B 1–30）':'下一组（选填）');
 $('localGroupField').hidden=!local||!byCode[theme].group;
 $('listField').hidden=!(upgrades||live&&['queue','older','hback'].includes(style)||has('PHX'));
 $('listName').textContent=t(upgrades?'升舱名单（每行一组缩写，可附座位号，如 Lin/A 9C）':has('PHX')?'后续航班（每行一班）':'候补名单（每行一项，建议用缩写）');
 $('dateField').hidden=!has('PHX','B6','HA');
 $('durationField').hidden=!has('B6');
 const priorityNote=live&&theme==='as'&&style==='standard'&&$('group').value==='Priority'&&$('status').value==='boarding';
 $('seatsField').hidden=!(priorityNote||has('HND','LHR','HA')||style==='sky'&&live);
 if(local){
  $('lineField').hidden=style!=='rows';
  $('mainFlight').classList.toggle('full',theme==='HA'||theme==='B6'&&style!=='hback');
  $('timeField').hidden=style==='rows'||theme==='F9';
  $('mainFlight').hidden=style==='rows'||theme==='F9';
  $('gateField').hidden=['B6','HA'].includes(theme)&&style!=='hback';
  $('english').hidden=style==='rows'||theme==='F9';
  $('chinese').hidden=!has('HND','TPE');
  $('english').classList.toggle('full',$('chinese').hidden);
  $('arrivalField').hidden=!has('HA','B6');
  $('airportField').hidden=!has('JFK','MAD','FCO','DEN','LHR','BCN');
  $('sharing').hidden=!has('B6','ICN','BKK','BOM');
  $('nowField').hidden=style==='rows'||!has('PHX','B6','HA','DEN','ICN','SIN','TPE','JFK','NK','WN','SY');
  $('boardingField').hidden=!has('DEN','JFK','HA','B6','DOH');
  $('nextField').hidden=!has('ICN','DEN','BKK','SIN');
 }
 if(general){
  $('chinese').hidden=language==='en';$('english').hidden=language==='cn';
  $('chinese').classList.toggle('full',language==='cn');
  $('english').classList.toggle('full',language==='en');
  $('airportField').hidden=$('sharing').hidden=$('boardingField').hidden=false;
  $('airportLabel').textContent=t('到达机场代码')
 }
 const pvg=has('PVG'),pvgMode=$('pvgView').value;
 $('status').querySelector('[value="arriving"]').hidden=!pvg;
 $('pvgViewField').hidden=$('pvgViaZhField').hidden=$('pvgViaEnField').hidden=!pvg;
 $('pvgProgressField').hidden=!pvg||pvgMode==='list'||$('status').value!=='boarding';
 $('pvgLaterField').hidden=!pvg||pvgMode==='main';
 if(pvg){
  $('gateField').hidden=pvgMode!=='pair';
  $('mainFlight').classList.toggle('full',$('gateField').hidden);
  $('chinese').hidden=$('english').hidden=$('sharing').hidden=false;
  $('english').classList.remove('full');$('chinese').classList.remove('full')
 }
 const pek=has('PEK'),triple=pek&&style==='triple',t3=pek&&(style==='t3'||triple),tfu=has('TFU'),city=live&&style==='destination',zoneOnly=live&&style==='zoneNow';
 for(const id of ['temperatureField','skyZhField','skyEnField'])$(id).hidden=!t3;
 $('tickerField').hidden=!pek||triple;
 $('phaseField').hidden=!t3||triple;
 for(const id of ['tripleViewField','tripleLayoutField','tripleSkyField','followingField'])$(id).hidden=!triple;
 for(const id of ['tfuViewField','tfuNoticeField','closeMinsField'])$(id).hidden=!tfu;
 if(tfu){
  $('statusField').hidden=true;$('gateField').hidden=$('tfuView').value==='face';
  $('mainFlight').classList.toggle('full',$('gateField').hidden);
  $('chinese').hidden=$('english').hidden=$('sharing').hidden=$('nowField').hidden=false;
  $('english').classList.remove('full');$('chinese').classList.remove('full')
 }
 $('t2LangField').hidden=$('t2PanelField').hidden=!pek||t3;
 $('todayField').hidden=$('tomorrowField').hidden=!pek||t3||$('t2Panel').value!=='weather';
 $('regionField').hidden=$('actualField').hidden=!city;
 if(has('YNJ')){
  $('chinese').hidden=false;$('chinese').classList.add('full');
  $('english').hidden=true;$('nextField').hidden=false
 }
 if(pek){
  $('gateField').hidden=!triple||$('tripleView').value==='face';$('statusField').hidden=t3&&(!triple||$('tripleLayout').value==='guide');
  $('dateField').hidden=$('nowField').hidden=!triple;
  $('chinese').hidden=language==='en';$('english').hidden=language==='cn';$('sharing').hidden=false;
  $('mainFlight').classList.toggle('full',$('gateField').hidden);$('timeField').classList.toggle('full',!triple);
  $('english').classList.toggle('full',!t3);$('chinese').classList.toggle('full',!t3);$('nextField').hidden=!t3||triple;
 }else $('timeField').classList.toggle('full',false);
 if(live&&theme==='dl'){
  $('gateField').hidden=$('airportField').hidden=style!=='zone'&&style!=='navy';
  $('mainFlight').classList.toggle('full',$('gateField').hidden);
  $('mainFlight').hidden=$('english').hidden=$('timeField').hidden=zoneOnly;
  $('sharing').hidden=!(city||style==='dark');
  $('nowField').hidden=city||style==='navy';
  $('nextField').hidden=style!=='dark';
  $('groupField').hidden=style==='dark';
  if(style==='dark')$('groupNameField').hidden=true;
  for(const id of ['group','groupProgress']){
   for(const opt of Array.from($(id).options||[]))opt.disabled=style==='zone'&&Number(opt.value)>3;
   if(style==='zone'&&Number($(id).value)>3)$(id).value='3'
  }
 }
 if(live&&style==='older')$('sharing').hidden=true;
 if(live&&style==='navy'){$('airportField').hidden=true;$('nowField').hidden=true}
 terminalFields(style);
 for(const key of ['leaves','plain'])$('balloons').querySelector('[value="'+key+'"]').disabled=codeOnly;
}
function screenSize(style,key=theme){
 if(arguments.length===1&&style==='szx05'&&!shenzhenStand(style))return [2560,1440];
 if(arguments.length===1&&isHanedaIntl(style)){
  if($('hanedaView').value==='face')return [2560,1440];
  if(style==='hnd110')return [5440,640];
  if(style==='hnd72'&&$('hanedaView').value==='weather')return [3600,720]
 }
 if(arguments.length===1&&key==='TFU'&&$('tfuView').value==='face')return [2560,1440];
 if(arguments.length===1&&style==='triple'&&$('tripleView').value==='face')return [3240,1920];
 return localSize(style,key)||({pillar:[1440,1920],balloon:[1440,2560],face:[720,3960],tower:[1440,1920],counter:[3200,320]})[style]||[1920,1080]
}
function screen(d,style,val){
 const state=val('status'),as=theme==='as';
 const data={...d,cn:['TPE','HND'].includes(theme)?val('cn'):d.cn,state,style,share:val('share').toUpperCase(),number:flightCode(d.flight)?d.flight.slice(2).replace(/^[\s-]+/,''):d.flight,
  group:val('group')==='custom'?val('groupProgress'):val('group'),
  custom:val('group')==='custom',title:val('groupName'),queue:val('lineUp'),next:val('next'),airport:val('airport').toUpperCase(),aircraft:val('aircraft'),
  arrive:clock12(val('arrive')),now:clock12(val('now')),boarding:clock12(val('boarding')),departure:clock12(d.time)};
 if(theme==='std')return generalDisplay(data,val);
 if(terminalSets[theme])return airportSign({...data,now:val('now'),boarding:val('boarding')},val);
 if(theme==='PVG')return pudongDisplay(data,val);
 if(theme==='TFU')return tianfuDisplay(data,val);
 if(style==='triple')return capitalTriptych(data,val);
 if(theme==='PEK')return style==='t2'?pekT2(data,val):pekDisplay(data,val);
 if(theme==='YNJ')return yanjiDisplay(data);
 if(isGlobal(theme)||['queue','older','navy'].includes(style))return worldDisplay(data,val);
 if(theme==='hk')hongKong(data);
 if(theme==='ua')united(data);
 if(theme==='dl')deltaAir(data);
 if(theme==='aa')american(data);
 if(as)alaska(data,val);
}
function clock12(time){
 if(!validTime(time))return time;
 const [h,m]=time.split(':');return (+h%12||12)+':'+m+(+h>=12?' pm':' am')
}
function rule(x,y,w,h=1,color='#fff9'){rect(color,x,y,w,h)}
function light(text,x,y,size,width,color=white,side='left'){type(text,x,y,size,width,400,color,side)}
function narrow(text,x,y,size,width,color=white,side='left',scale=.85){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,1);light(text,0,0,size,width/scale,color,side);ctx.restore()
}
function hkPanel(d,x,y,w,h,flush){
 ctx.save();ctx.translate(x,y);ctx.scale(w/1200,h/675);
 const blue='#121332',cream='#ffe374',cn=d.cn,en=d.en;
 const top=flush?250:273;
 rect(grad(0,0,1200,top,[[0,'#dce5ff'],[.4,'#f6f8ff'],[1,'#dee7ff']]),0,0,1200,675);
 const font=flush?109:124;
 function lcd(text,x,y,size,width,color,side,aspect=.85){narrow(text,x,y,flush?size*.76:size,width,color,side,flush?aspect*1.97:aspect)}
 lcd(d.flight,29,d.share?top*.27:top*.43,font,730,blue);
 lcd(d.time,1171,d.share?top*.27:top*.43,font,378,blue,'right');
 lcd(d.share,29,top*.746,font*.83,1142,blue);
 rect(grad(0,top,0,680,[[0,'#650915'],[.58,'#860c18'],[1,'#740a16']]),0,top,1200,675-top);
 if(flush)rect(grad(0,top,1150,510,[[0,'#680416'],[1,'#a30e20']]),0,top,W,675-top);
 const active=d.state!=='ontime';
 const statusColor=flush?'#e5f3ff':['boarding','soon'].includes(d.state)?'#87ffac':d.state==='final'?'#ffe074':'#fff';
 lcd(d.destLabel,29,top+65,flush?68:77,1160);
 const zh=!!cn,dual=cn&&en;
 const nameWidth=active&&!flush?738:1158;
 lcd(cn||en,29,top+(flush?163:195),flush?100:zh?114:124,nameWidth,cream,'left',zh?1:.88);
 if(dual)lcd(en,29,top+(flush?251:310),flush?76:90,nameWidth,cream);
 if(active){
  const words=[d.z,d.e].filter(Boolean);
  if(!flush&&words.length===2)words.forEach((word,i)=>lcd(word,1171,top+164+i*92,75,378,statusColor,'right'));
  else lcd(words.join('  '),1171,flush?606:top+202,flush?79:83,flush?1140:390,statusColor,'right')
 }
 if(d.style!=='bare'){
  rect(grad(0,0,1200,500,[[0,'#b0caff2b'],[.48,'#f4f8ff08'],[1,'#02031b24']]),0,0,W,675);
  for(let i=0;i<675;i+=3)rect('#0012380b',0,i,W,1)
 }
 ctx.restore()
}
function hongKong(d){
 if(d.style==='balloon'){
  ctx.save();ctx.scale(2,2);ctx.translate(0,-1612);balloonPanel(d.airport,$('balloons').value);ctx.restore();return
 }
 if(d.style==='bare'){hkPanel(d,0,0,1200,675,false);return}
 if(d.style==='counter'){
  ctx.save();ctx.scale(.5,.5);
  ctx.drawImage(images.sky,0,0,images.sky.width,images.sky.height*.48,0,0,2040,240);
  rect(grad(0,0,1720,0,[[0,'#eaf7ff'],[.165,'#ebfaff'],[.21,'#0875aaac'],[1,'#0667a6aa']]),0,0,2110,200);
  if(d.air==='other')logo(d,200,94,355,'center',false);
  else if(!images[d.air+'Icon'])drawCarrier(d.air.toUpperCase(),200,94,360,153,true);
  else {const mark=images[d.air+'Icon'];const w=d.air==='as'?300:130;ctx.drawImage(mark,200-w/2,94-(w*mark.height/mark.width)/2,w,w*mark.height/mark.width)}
  light(d.flight,478,58,81,908);light([d.cn,d.en].filter(Boolean).join('  '),478,148,69,961);
  light(d.timeLabel,1760,40,37,265,white,'right');light(d.time,1760,133,99,265,white,'right');
  ctx.fillStyle='#2b3294';ctx.beginPath();ctx.moveTo(1960,0);ctx.lineTo(2400,0);ctx.lineTo(2400,240);ctx.lineTo(1790,240);ctx.fill();
  const words=d.both?[d.z,d.e]:d.e&&d.e.includes(' ')?[d.e.split(' ')[0],d.e.split(' ').slice(1).join(' ')]:[d.e||d.z];
  words.forEach((s,i)=>light(s,2156,words.length===1?99:54+i*88,73,405,white,'center'));
  rect('#16214e',0,200,2400,40);light(d.share,478,220,31,1130);ctx.restore();return
 }
 drawTower(d,d.style==='tower');
}
function block(x,y,w,h,r,c){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill()
}
function path(points,fill){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill()
}
// Break only where two balanced lines recover space for the letterforms.
// Use one scale for both lines and respect the surrounding fixed bands.
function signTitle(value,x,y,size,width,row,weight=600,color=white,align='left'){
 if(!value)return;
 ctx.save();ctx.font=weight+' '+size+'px "Helvetica Neue",Arial,sans-serif';
 const measure=s=>ctx.measureText(s).width;
 const full=measure(value);
 let best=full,lines;
 if(full>width*1.43){
  const words=value.trim().split(/\s+/);
  for(let i=1;i<words.length;i++){
   const a=words.slice(0,i).join(' '),b=words.slice(i).join(' ');
   const n=Math.max(measure(a),measure(b),width*size/row);
   if(n<best*.98&&b.length>2&&!a.endsWith('(')){best=n;lines=[a,b]}
  }
 }
 ctx.restore();
 if(!lines||best>full*.87)return type(value,x,y,size,width,weight,color,align);
 const font=Math.min(row,size*width/best);
 lines.forEach((s,i)=>type(s,x,y+(i-.5)*font*1.09,font,width,weight,color,align))
}
function route(d){return (d.en||'')+(d.airport?' ('+d.airport+')':'')}
function statusTag(d){return d.state==='closed'?['Closed','#475465',white]:d.state==='final'?['Final call','#ad380b',white]:d.state==='custom'?[d.e,d.color,white]:d.state==='delayed'?['Delayed','#ffd350','#101525']:d.state==='canceled'?['Canceled','#bf0b2b',white]:['On time','#017741',white]}
function symbolText(text,x,y,size,width,color=white){
 const [icon,...rest]=text;
 ctx.save();ctx.translate(x,y);ctx.scale(size/24,size/24);
 ctx.lineWidth=2;ctx.strokeStyle=color;ctx.fillStyle=color;
 if(icon==='◷'){
  ctx.beginPath();ctx.arc(12,0,9,0,2*Math.PI);ctx.stroke();ctx.beginPath();ctx.moveTo(12,-6);ctx.lineTo(12,0);ctx.lineTo(16,2);ctx.stroke();
 }else{
  if(icon==='↗'){ctx.translate(12,0);ctx.rotate(-.49);ctx.translate(-12,0)}
  path([[1,-5],[4,-5],[7,-1.7],[10,-1.7],[7,-10],[10,-10],[16,-1.7],[21,-1.7],[24,0],[21,1.7],[16,1.7],[10,10],[7,10],[10,1.7],[7,1.7],[4,5],[1,5],[3,0]],color);
 }
 ctx.restore();light(rest.join('').trim(),x+size*1.3,y,size,width-size*1.3,color)
}
// Both lanes share a baseline and font size, even if one contains descenders
// or the other needs to fit a long custom label.
function unitedLanes(left,right,x1,x2,baseline,size,limit,colors,center=false){
 ctx.save();
 const font=n=>'400 '+n+'px "Helvetica Neue",Arial,"PingFang SC","Microsoft YaHei",sans-serif';
 ctx.font=font(size);
 const scale=Math.min(1,limit/Math.max(1,ctx.measureText(left).width,ctx.measureText(right).width));
 ctx.textBaseline='alphabetic';ctx.textAlign=center?'center':'left';
 ctx.font=font(size*scale);
 const line=baseline-size*.32*(1-scale);
 for(const [i,word] of [left,right].entries()){
  ctx.fillStyle=colors[i];ctx.fillText(word,i?x2:x1,line)
 }
 ctx.restore()
}
function united(d){
 const black='#050505',blue='#1716d8',navy='#06145b',isBack=d.style==='back',[tag,color,ink]=statusTag(d);
 rect(black,0,0,1200,675);
 logo(d,20,29,141);
 light(d.now,1176,30,24,430,white,'right');
 rect(blue,0,58,1200,isBack?492:247);
 const f=d.flight.replace(/\s+/g,'');
 if(isBack){
  type(d.gate,1158,213,195,396,600,white,'right');
  signTitle(d.en,42,148,78,674,65,400);
  light(d.airport?'('+d.airport+')':'',42,260,65,343);
  if(d.boarding)light('Boarding  '+d.boarding,721,260,34,326,white,'right');
  rule(42,334,680);rule(267,372,2,146);
  symbolText('✈  Flight',42,405,27,200);light(f,42,475,54,212);
  symbolText('↗  Est. departure',302,405,27,301);light(d.departure,302,475,55,385);
  type(d.e,1158,475,56,386,550,white,'right');
  rect(white,0,550,W,125);
  light(d.next?'Next departure':'Flight status',42,579,27,1000,black);light(d.next||tag,42,637,43,1116,black);return
 }
 signTitle(route(d),28,124,68,907,51,400);light(d.gate,1172,124,68,207,white,'right');
 let x=28;
 for(const [label,v,width] of [['✈  Flight',f,179],['↗  Est. departure',d.departure,232],['◷  Boarding time',d.boarding,260]]){
  symbolText(label,x,212,23,width-5);light(v,x,258,45,width-5);
  if(x<245)rule(x+width+13,198,2,79,'#ffffff70');
  x+=width+36
 }
 block(931,200,240,65,34,white);block(934,203,234,59,31,color);type(tag,1051,233,36,210,500,ink,'center');
 const band=({boarding:'Boarding now',final:'Final call',soon:'Preboarding soon',ontime:'Preboarding soon',closed:'Boarding closed',canceled:'This flight is canceled',delayed:'This flight is delayed'})[d.state]||d.e;
 if(['delayed','canceled'].includes(d.state))rect(color,0,305,W,75);
 type(band,600,344,40,1130,550,d.state==='delayed'?black:white,'center');
 rect(navy,0,381,W,248);
 if(d.state==='boarding'){
  const label=d.custom?d.title:'Group '+d.group;
  const next=d.custom?d.queue:+d.group<6?'Group '+(+d.group+1):'';
  if(next){
   rect('#63d798',600,381,600,248);
   unitedLanes(label,next,36,636,478,73,528,[white,black]);
   unitedLanes('Boarding now','Line up now',36,636,548,36,528,[white,black]);
   if(!d.custom){
    const reminder=+d.group===5?'Please have your boarding pass ready':(+d.group===4?'Group 6':'Groups '+(+d.group+2)+'–6')+' • Watch for your number';
    light(reminder,636,592,24,530,black)
   }
  }else{
   light(label,600,475,81,1100,white,'center');
   light('Please have your boarding pass ready',600,567,34,1050,white,'center')
  }
 }else if(d.state==='final'){
  rect('#ddf8eb',0,381,820,248);rect('#63d798',820,381,230,248);rect('#284c39',1050,381,150,248);
  type('All groups',38,466,75,760,550,black);light('Final boarding',38,556,37,700,black)
 }else{
  light(['soon','ontime'].includes(d.state)?'Your flight will board by group':d.e,600,473,59,1083,white,'center');
  light(['soon','ontime'].includes(d.state)?'Please remain seated until your group is called':'Please see a United representative for assistance',600,556,37,1060,white,'center')
 }
 symbolText(d.next?'✈  Next departure: '+d.next:'✈  Thank you for flying with us!',28,652,23,1144)
}
// Both current AS layouts share the same wordmark and bottom rail.
function alaskaDot(x,y,r,open,outline=false){
 const color=open?(outline?'#1979b5':'#00a77e'):'#cd1850';
 ctx.save();ctx.translate(x,y);ctx.scale(r,r);
 ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);
 if(outline){ctx.strokeStyle=color;ctx.lineWidth=.18;ctx.stroke()}
 else{ctx.fillStyle=color;ctx.fill()}
 ctx.strokeStyle=outline?color:white;ctx.lineWidth=.235;
 ctx.beginPath();
 if(open){ctx.moveTo(-.49,-.03);ctx.lineTo(-.1,.39);ctx.lineTo(.51,-.4)}
 else{ctx.moveTo(-.54,0);ctx.lineTo(.54,0)}
 ctx.stroke();ctx.restore()
}
function alaskaList(d,index,names){
 const closed=d.state==='closed',ink='#101c38';
 block(33,225,248,357,10,'#ecf0f9');
 type(closed?'Door Closed':d.custom?d.title:d.state==='final'?'Final Call':'Now Boarding',60,263,26,206,550,ink);
 ['Priority','A','B','C','D','E','F'].forEach((group,i)=>{
  const y=305+42*i;
  alaskaDot(71,y,13.5,i<=index);type(group,108,y,29,160,500,ink)
 });
 if(closed){
  type('Boarding door closed.',443,357,58,716,600,ink);
  type('Please see us for reaccommodation.',443,416,36,725,450,'#084e94');
  return
 }
 type('Upgrade Requests',331,252,32,812,550,ink);
 const rows=names.split('\n');
 for(let i=0;i<15;i++){
  const row=i%5,x=332+Math.floor(i/5)*281,y=310+row*45;
  if(row%2===0)rect('#eef4fa',x,y-21,276,42);
  const match=/^(.+?)\s+(\d{1,2}[A-Z])$/i.exec(rows[i]||'');
  if(match){
   alaskaDot(x+23,y,11,true,true);
   type(match[2].toUpperCase(),x+218,y,29,53,550,ink,'right')
  }else type(String(i+31),x+41,y,29,40,600,'#7598bc','right');
  type(match?match[1]:rows[i],x+55,y,30,match?96:199,500,ink)
 }
 for(const [x,copy,outline] of [[348,'First Class seat assigned',false],[826,'Premium Class seat assigned',true]]){
  alaskaDot(x,539,8,true,outline);type(copy,x+27,539,18,299,600,ink)
 }
 type('When you receive a seat, please see a customer service agent for your boarding pass.',335,570,16,815,500,ink)
}
function alaska(d,val){
 const old=d.style==='legacy',dark='#14283b',green='#428710',board=d.state==='boarding',final=d.state==='final';
 rect('#fcfcff',0,0,1200,675);rect(old?'#004659':'#073c91',0,0,1200,199);
 if(old){
  signTitle(d.en,52,83,83,759,56,650);type('Nonstop service',52,163,27,600,600);
  type('Flight',1148,36,27,215,550,white,'right');type(d.number,1148,97,82,275,650,white,'right');type(d.share,1148,164,28,325,550,white,'right')
 }else{
  const x=d.share?30:62;
  signTitle(d.en,x,d.share?53:71,d.share?81:73,767,42,650);
  type('Flight '+d.number,x,d.share?134:135,d.share?66:46,741,600);
  type(d.share,x,185,20,735,500);
  const mark=images.asGate;
  if(mark)ctx.drawImage(mark,1200-x-332,d.share?52:60,332,332*mark.height/mark.width);
  else type('Alaska',1200-x,104,78,332,650,white,'right')
 }
 const pri=d.group==='Priority',groups=old?['First Class','A','B','C','D','E']:['PRI','A','B','C','D','E','F'];
 const index=final?groups.length:board?(pri?0:groups.indexOf(d.group)):-1;
 if(!old){
  rect('#ecf0fa',0,604,W,71);
  if(images.markOneworld)ctx.drawImage(images.markOneworld,54,626,25,25);
  type('Current Time: '+d.now,244,640,22,292,500,dark,'center');
  type('Aircraft: '+d.aircraft,641,640,22,442,500,dark,'center');
  type('Gate: '+d.gate,1010,640,22,225,500,dark);
  if(d.state==='closed'||d.style==='upgrades'&&(board||final))return alaskaList(d,index,val('names'))
 }
 rule(444,271,2,275,'#a0a6ae');
 type(board?'Now boarding':d.e,52,327,40,365,550,['canceled','delayed'].includes(d.state)?'#b83723':old?green:'#007663');
 type(board?(d.custom?d.title:pri?'Priority':'Group '+d.group):final?'All groups':d.departure.toUpperCase(),52,420,78,365,550,dark);
 if(pri&&board&&!d.custom)type(old?'First Class & 100K':val('seats'),52,514,33,372,500,dark);
 const gap=(old?640:671)/groups.length;
 groups.forEach((g,i)=>{
  const cx=485+gap*(i+.5),cy=365,yes=i<=index,r=old?39:33;
  alaskaDot(cx,cy,r,yes);
  if(g==='First Class'){type('First',cx,439,34,88,550,dark,'center');type('Class',cx,477,34,94,550,dark,'center')}
  else type(g,cx,454,42,gap-6,550,dark,'center')
 });
 if(old){
  rect('#ebeff5',0,617,W,58);
  light('Current Time: '+d.now.toUpperCase(),51,646,23,332,dark);light('Aircraft: '+d.aircraft,610,646,24,444,dark,'center');light('Gate: '+d.gate,1146,646,24,231,dark,'right')
 }
}
function deltaCorner(){
 ctx.save();ctx.translate(1049,109);ctx.scale(1,-1);ctx.drawImage(images.dlIcon,0,0,114,91);ctx.restore()
}
function deltaAir(d){
 const group=Number(d.group),board=d.state==='boarding',final=d.state==='final',flight=d.flight.replace(/\s/g,''),ok=!['delayed','canceled','closed'].includes(d.state);
 if(d.style==='destination'){
  rect(grad(0,0,1110,675,[[0,'#112c73'],[.45,'#10205b'],[1,'#0a102b']]),0,0,W,675);
  // B31, Newark. Align the widget's point with the upper bezel.
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,675);ctx.clip();
  ctx.translate(1170,-1);ctx.scale(-1,1);ctx.rotate(-Math.PI/3);ctx.drawImage(images.dlIcon,-65,0,130,104);ctx.restore();
  type(d.flight,119,74,82,850,550);type(d.share,119,135,28,800,650);
  signTitle(d.en,119,268,266,904,118,700);
  type($('regionName').value.toUpperCase(),119,418,39,978,650);
  for(const [x,label,time] of [[119,'SCHEDULED',d.departure],[591,'ACTUAL',clock12($('actual').value)]]){
   type(label,x,481,26,410,700);type(time,x,548,83,444,650)
  }
  rect(grad(0,599,W,675,[[0,'#1e62ff'],[1,'#0049df']]),0,600,W,75);
  type(board?'Now Boarding: '+(d.custom?d.title:'ZONE '+group):d.e,1154,639,32,1110,500,white,'right');return
 }
 if(d.style==='zoneNow'){
  rect(grad(110,0,1098,612,[[0,'#781127'],[.52,'#a20d28'],[1,'#c30922']]),0,0,W,675);
  if(board){
   const label=d.custom?d.title:'ZONE '+group,parts=label.match(/^(.+?)\s+(\S{1,3})$/);
   light('Boarding',92,218,55,640);
   if(parts){
    type(parts[1],92,346,123,564,550);type(parts[2],907,305,392,403,500,white,'center')
   }else type(label,92,372,148,1016,600)
  }else type(d.e,90,315,146,1023,550);
  rect('#5b101e',0,610,W,65);light(d.now,58,641,30,920);return
 }
 if(d.style==='dark'){
  rect(grad(0,0,W,675,[[0,'#1c2028'],[1,'#090c14']]),0,0,W,675);
  light(d.now,33,37,30,500);deltaCorner();
  type(d.flight,36,125,46,875,500);signTitle(d.en,36,211,74,1127,51,650);
  type('STATUS',36,317,31,460,500);type(board?(d.custom?'Boarding  '+d.title:'Boarding'):d.e,36,387,71,1108,550);
  type('DEPARTS',35,493,30,466,550);type(d.departure,34,559,66,403,550);
  if(d.share){type('PARTNER',492,493,30,357,550);type(d.share,492,559,66,657,500)}
  if(d.next)light('Next flight departing this gate is '+d.next,34,641,29,1130);return
 }
 rect('#0f2b60',0,0,W,675);
 for(let i=-650;i<1200;i+=184)path([[i,675],[i+91,675],[i+601,165],[i+510,165]],'#112f6d');
 rect('#050d1e',0,0,W,44);ctx.drawImage(images.dlMono,29,11,128,20);light(d.now.toUpperCase(),1178,22,23,432,white,'right');
 const c=ok?'#007604':'#ae0a30',c2=ok?'#009d04':'#d11843';
 rect(c,0,44,W,125);rect(c2,21,62,141,88);rect(c2,675,62,503,88);
 light(d.gate,92,106,64,125,white,'center');light(flight,178,86,33,469);
 type(route(d).toUpperCase(),178,122,34,476,600);
 type('DEPARTS  '+d.departure.toUpperCase(),927,106,36,474,500,white,'center');
 light(board?'Boarding':d.e,600,282,63,1090,white,'center');
 type(board?(d.custom?d.title:'ZONE '+group):final?'ALL ZONES':d.departure.toUpperCase(),600,412,169,1106,650,white,'center');
 const slots=['BusinessElite®','Sky Priority®','Zone 1','Zone 2','Zone 3'];
 const w=950/slots.length;
 slots.forEach((s,i)=>{
  const n=i-1,active=board&&n<=group||final;
  type(d.custom&&board&&n===group?d.title:s,125+(i+.5)*w,569,24,w-13,500,white,'center');
  rect(active?(n===group?'#00a006':'#006807'):'#0052a9',125+i*w,active?595:611,w-1,active?31:15)
 })
}
function american(d){
 const dark='#082b5a',board=d.state==='boarding',final=d.state==='final',[tag,col]=statusTag(d);
 rect(grad(0,675,1080,0,[[0,'#0635b4'],[.55,'#045fd1'],[1,'#007dc8']]),0,0,W,675);
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(1080,0);ctx.bezierCurveTo(1032,0,994,143,925,143);ctx.lineTo(0,143);ctx.fillStyle='#f4f8ff';ctx.fill();
 ctx.drawImage(images.aaIcon,24,30,88,80);
 type('Flight '+d.flight,138,38,31,606,500,dark);signTitle(d.en,138,96,55,608,38,600,dark);
 path([[780,72],[962,72],[929,116],[780,116]],col);type(tag.toUpperCase(),857,95,25,133,600,tag==='Delayed'?dark:white,'center');
 light('Gate',1166,35,25,150,white,'right');type(d.gate,1166,94,61,139,500,white,'right');
 if(d.style==='info'){
  if(board&&d.custom){light(d.title,48,226,68,632)}else if(board){
   light('Boarding group',47,225,53,389);block(457,181,74,88,6,'#08378a');light(d.group,494,225,62,57,white,'center');light('of 9',554,225,38,135)
  }else light(d.e,46,225,53,620);
  type('Departs',47,323,31,551,500);light(d.departure.toUpperCase(),47,385,54,553);
  type('Now arrives',47,468,31,551,500);light(d.arrive.toUpperCase(),47,533,55,554);
  block(735,174,421,399,9,'#f4f7ff');light(d.share?'Codeshare partners':'Destination',762,221,37,367,dark);rule(762,260,367,2,'#cedbec');
  if(d.share)type(d.share,762,310,42,368,550,dark);
  else{
   type(d.airport,762,351,95,361,650,dark);
   signTitle(d.en,762,d.airport?461:382,45,365,39,500,dark)
  }
 }else{
  light(board?'Now boarding':d.e,47,213,56,1084);
  if(board&&d.custom){light(d.title,47,414,181,1106)}else if(board){
   light('Group',47,404,204,595);block(677,274,223,260,6,'#073781');
   light(d.group,789,404,204,191,white,'center');light('of 9',942,444,81,211)
  }else light(final?'All groups':d.departure.toUpperCase(),37,410,170,1116)
 }
 path([[0,596],[936,596],[1007,675],[0,675]],'#052782');
 ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(66,635,24,0,Math.PI*2);ctx.stroke();light('oneworld',66,635,9,42,white,'center');
 light('Departs '+d.departure.toUpperCase()+'     •     Arrives '+d.arrive.toUpperCase()+(d.airport?'     •     '+d.airport:''),135,638,30,778);light(d.now.toUpperCase(),1167,639,28,194,white,'right')
}

// Original departure display for airports without a dedicated gate design.
// The photograph belongs to the screen. Only the framing pass draws the terminal.
function generalDisplay(d,v){
 const tall=d.style==='vertical',H=tall?1200*16/9:675;
 const navy='#07172e',muted='#b4cbe0',accent='#ffdb53';
 const top=tall?328:137,bottom=tall?1450:501,pad=tall?72:47;
 const from=v('origin').toUpperCase(),to=d.airport,group=v('localGroup');

 rect(navy,0,0,1200,H);
 picture(top,bottom,'#102b4b',tall);
 const code=d.air==='other'?'':d.air.toUpperCase();
 const name=carriers[code]?.en||d.airname;
 const mark=tall?132:76,markY=tall?122:69;
 const hasMark=code&&airlineMark(code+'001',pad,markY,mark);
 const tx=pad+(hasMark?mark+(tall?36:22):0);
 type(d.flight,tx,markY-(tall?30:15),tall?90:51,(tall?724:573)-tx,670);
 type(name,tx,markY+(tall?59:35),tall?39:23,(tall?724:573)-tx,500,muted);
 if(d.share)type(d.share,tall?tx:774,tall?258:68,tall?46:32,tall?510:180,500,muted,tall?'left':'right');
 rule(tall?779:804,tall?58:32,2,tall?214:73,'#a7c5ec57');
 const right=1200-pad;
 type(d.gateLabel,tall?949:839,tall?73:68,tall?41:26,tall?302:120,500,muted,tall?'center':'left');
 type(d.gate,tall?949:right,tall?204:68,tall?148:85,tall?307:177,680,accent,tall?'center':'right');
 // Route strip and bilingual destination share one optical margin.
 const routeY=tall?501:208;
 if(from||to){
  const size=tall?53:31;
  if(from&&to){
   const len=type(from,pad,routeY,size,size*2.5,600);
   const x=pad+len+size*.62;
   rule(x,routeY-1,size*1.62,2,'#dae8faaf');
   symbolText('✈',x+size*1.88,routeY,size*.94,size*1.18);
   type(to,x+size*3.41,routeY,size,size*2.5,600)
  }else type(to||from,pad,routeY,size,size*2.5,600)
 }
 const dual=!!(d.cn&&d.en),span=tall?1056:823;
 const titleY=tall?(dual?723:793):(dual?312:351);
 signTitle(d.en||d.cn,pad,titleY,tall?188:115,span,tall?151:dual?73:97,700);
 if(dual)type(d.cn,pad,tall?975:431,tall?104:56,span,500);
 const timeBlock=(x,y,w,caption,time)=>{
  type(caption,x,y,tall?41:25,w,500,muted);
  type(time||'—',x,y+(tall?135:75),tall?115:62,w,600)
 };
 const y=bottom+(tall?86:47);
 timeBlock(pad,y,tall?455:292,d.timeLabel,d.time);
 timeBlock(tall?672:378,y,tall?458:297,d.boardingLabel,v('boarding'));
 rule(tall?600:334,y-5,2,tall?185:107,'#bad5ef55');
 const sx=tall?0:717,sy=tall?1773:bottom;
 const statusColor=d.state==='boarding'?'#007756':d.color;
 rect(statusColor,sx,sy,1200-sx,H-sy);
 const x=sx+pad,avail=1200-x-pad;
 const state=[d.z,d.e].filter(Boolean).join('  ');
 if(d.state==='boarding'&&group){
  type(state,x,sy+(tall?98:47),tall?55:31,avail,500);
  type(group,x,sy+(tall?237:121),tall?121:59,avail,650)
 }else{
  const center=(H+sy)/2,both=d.z&&d.e;
  type(d.z||d.e,x,center-(both?(tall?61:33):0),tall?101:50,avail,650);
  if(both)type(d.e,x,center+(tall?71:36),tall?72:41,avail,550)
 }
}
