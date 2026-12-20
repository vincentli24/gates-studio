'use strict';
const $=id=>document.getElementById(id), all=q=>[...document.querySelectorAll(q)];
/*LOCALE*/
const icons={
 terminal:'M2 21h20M4 21V9l8-5 8 5v12M8 21V11h8v10M12 11v10',
 type:'M4 8V4h16v4M12 4v16M8 20h8',
 above:'M12 16V3m-5 5 5-5 5 5M4 20h16',
 below:'M12 8v13m-5-5 5 5 5-5M4 4h16',
 move:'M12 2v20M2 12h20M8 6l4-4 4 4M6 8l-4 4 4 4M18 8l4 4-4 4M8 18l4 4 4-4',
 center:'M12 2v5m0 10v5M2 12h5m10 0h5M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 12h.01',
 magnet:'M4 4h5v9a3 3 0 1 0 6 0V4h5v9a8 8 0 0 1-16 0ZM4 8h5m6 0h5',
 undo:'M9 4 3 10l6 6M4 10h9q8 0 8 9',redo:'M15 4l6 6-6 6m5-6h-9q-8 0-8 9',
 ticket:'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4zM15 5v3m0 3v2m0 3v3',
 prev:'M15 5l-7 7 7 7',forward:'M9 5l7 7-7 7',
 external:'M6 18 18 6M6 6h12v12',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 shuffle:'M3 6h2.5c4.5 0 8.5 12 13 12H21m-3-3 3 3-3 3M3 18h2.5c1.75 0 3.25-1.7 4.6-3.45M14 9.5C15.5 7.5 17 6 18.5 6H21m-3-3 3 3-3 3',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4.6 2.5Q12 12.4 12 14 M12 17h.01',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 layers:'M2 7 12 2l10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 plane:'M22 2q-2-1-5 2l-4 4L4 6 2 8l8 4-4 5-3-.5L2 18l4 1 1 4 1.5-1.5L8 18l5-4 4 8 2-2-2-9 4-4q3-3 1-5z',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M21 15l-5-5-11 11M10 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 screen:'M4 3h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V5q0-2 2-2M12 17v4M8 21h8',
 ratio:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2',
 expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 fit:'M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4M8 9h8v6H8z',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M5 5l14 14M5 19 19 5'
};
function icon(key){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>'}
all('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i));
const templates={hk:'香港机场',ua:'美联航',dl:'达美航空',aa:'美国航空',as:'阿拉斯加航空'};
const defaults={hk:['cx','CX 548','23','08:10'],ua:['ua','UA 837','G6','11:05'],dl:['dl','DL 295','A38','13:20'],aa:['aa','AA 169','D23','11:30'],as:['as','AS 1022','D11','08:30']};
const states={
 arriving:['前方起飞','前方起飛','Arriving','#db9c38'],
 boarding:['正在登机','正在登機','Now Boarding','#079869'],
 soon:['即将登机','即將登機','Boarding Soon','#1760bf'],
 final:['最后召集','最後召集','Final Call','#c54611'],
 delayed:['延误','延誤','Delayed','#af5607'],
 closed:['登机结束','閘口已關閉','Gate Closed','#46556e'],
 ontime:['准时','準時','On Time','#067b70'],
 canceled:['已取消','已取消','Cancelled','#b31e37'],
 custom:['自定义','優先登機','Priority Boarding','#2e56aa']
};
/*CATALOG*/
const formats={'16:9':[1920,1080,'横屏'],'1:1':[1600,1600,'方形'],'3:4':[1440,1920,'竖图'],'9:16':[1080,1920,'竖屏'],'4:1':[2560,640,'横幅'],'1:3':[1080,3240,'立牌']};
function options(id,list){for(const [value,name] of Object.entries(list))$(id).add(new Option(name,value))}
for(const [code,a] of Object.entries(carriers))$('air').add(new Option(code+' · '+a.zh+'  '+a.en,code.toLowerCase()));
$('air').add(new Option('自定义航空公司','other'));
options('status',Object.fromEntries(Object.entries(states).map(([k,v])=>[k,v[0]])));
options('ratio',Object.fromEntries(Object.entries(formats).map(([k,v])=>[k,k+'  '+v[2]])));
for(const [k,label] of Object.entries(templates)){
 const button=document.createElement('button');button.dataset.theme=k;
 button.innerHTML='<img alt="" src="'+media[k+'Icon']+'">'+label;
 button.setAttribute('aria-label',label);button.title=label;button.onclick=()=>changeTheme(k);$('themes').append(button);
}
const photos=all('[data-bg]');
for(const el of photos){
 const k=el.dataset.bg;
 if(media[k])el.firstElementChild.style.backgroundImage='url("'+media[k]+'")';
 el.onclick=()=>{if(k==='upload')return $('file').click();autoPhoto=false;bg=k;render()};
}
let theme='std',bg='tokyo',autoPhoto=true,ready=false,images={},changed=new Set(),manualFlight='',timer,displayedFlight;
const uploads=[null,null];
const liveDefaults={
 hk:['cx','CX 261','33','00:05','巴黎','Paris','CDG','','23:25','23:12','Airbus A330-300',''],
 ua:['ua','UA 112','C17','10:00','圣巴巴拉','Santa Barbara, CA','SBA','','09:30','09:40','Boeing 737-800','New York/LaGuardia, NY (LGA)      UA144    1:00 pm'],
 dl:['dl','DL 2325','B31','07:10','纽瓦克','Newark','EWR','LY 4524','06:30','06:40','Airbus A321',''],
 aa:['aa','AA 217','D31','10:45','波士顿','Boston, MA','BOS','IB 4419','10:05','10:18','Boeing 737-800',''],
 as:['as','AS 1022','D11','08:30','纽约','New York Kennedy','JFK','SQ 1626','07:50','08:02','Airbus A321','']
};
const variants={hk:{pillar:'一体式立柱',face:'整柱正面',balloon:'气球三字码',tower:'闸口特写',bare:'独立屏幕',counter:'柜台横屏'},ua:{group:'分组登机屏',back:'登机口背屏'},dl:{destination:'目的地大字屏',dark:'航班信息屏',zoneNow:'红色分区屏',zone:'绿色分区 · 2016'},aa:{standard:'分组登机屏',info:'航班详情屏'},as:{standard:'分组登机屏',upgrades:'升舱名单屏',legacy:'经典登机屏'}};
const liveKeys=['air','flight','gate','time','cn','en','airport','share','boarding','now','aircraft','next'];
let live=true;
variants.ua.queue='分栏候补屏';variants.aa.older='经典候补屏';variants.dl.navy='蓝色门牌屏';
for(const h of hubs.filter(h=>h.size)){
 liveDefaults[h.code]=example(h);
 variants[h.code]={local:h.style,...({WN:{sky:'竖版登机屏',rows:'旧版排队屏'},G4:{msplit:'双联屏'},B6:{hback:'双栏信息屏'},DEN:{counters:'横版门牌'}}[h.code]||{})}
}
variants.PEK=pekStyles;
for(const [key,set] of Object.entries(terminalSets))variants[key]=Object.fromEntries(Object.entries(set).map(([style,entry])=>[style,entry[0]]));
variants.std.vertical='目的地竖屏';
function fillVariants(k){
 const select=$('variant'),list=variants[k];
 select.replaceChildren();
 const first=Object.keys(list)[0];
 const order=[...new Set([eraFor(k,first),'recent','unknown','history'])];
 for(const era of order){
  const g=document.createElement('optgroup');g.label=t(eras[era]);
  for(const [v,name] of Object.entries(list))if(eraFor(k,v)===era)g.append(new Option(t(name),v));
  if(g.childElementCount)select.append(g)
 }
 select.value=first
}
function deltaExample(style){
 const city=style==='destination',b2=['dark','zoneNow'].includes(style);
 const initial=city?liveDefaults.dl:b2?['dl','DL 553','B2','17:10','盐湖城','Salt Lake City, UT','SLC','','16:30','16:13','','DL5836 to Boston, MA']:['dl','DL 2441','A17','09:30','孟菲斯','Memphis, TN','MEM','','08:40','08:41','',''];
 const values=Object.fromEntries(liveKeys.map((k,i)=>[k,initial[i]]));
 if(changed.has('en')||changed.has('cn'))values.airport=codeFor($('en').value);
 return {...values,group:city?'5':b2?'4':'2',actual:changed.has('time')?'':'07:05',regionName:changed.has('en')?'':'New Jersey'}
}
function configureFields(reset=false){
 const h=byCode[theme],style=$('variant').value;
 const data={date:'2025-09-05',duration:'6 HR 24 MIN',seats:({HND:'Middle seats   中央席',LHR:'Please have your boarding pass and passport ready',WN:'Please have your boarding pass ready.',HA:'Please be ready to board when your group is called.'})[theme]||'',names:theme==='PHX'?'G4 604    Minneapolis       5:30 PM    On Time\nF9 2656   Salt Lake City     6:00 PM    On Time\nF9 1055   Orlando            6:12 PM    On Time\nG4 802    Des Moines         6:30 PM    On Time':'KIM, A.\nLEE, S.\nNG, J.\nPAT, M.',lineUp:style==='rows'?'B  1 – 30':'',localGroup:style==='rows'?'A   31 – 60':h.group||''};
 const info=live&&terminalSets[theme]?.[style]?.[3];
 if(info){
  if(isHanedaIntl(style)&&style!=='hnd72'&&$('hanedaView').value==='weather')$('hanedaView').value='sign';
  Object.assign(data,{status:'boarding',cn:'',en:'',airport:'',actual:'',now:'',next:'',share:'',gate:'',localGroup:'',seats:''},info);
  if(changed.has('en')&&!changed.has('airport'))data.airport=codeFor($('en').value);
  if(changed.has('en')&&!changed.has('cn')&&'en' in info)data.cn='';
  if(mainlandSign()&&changed.has('cn')&&!changed.has('en'))data.en='';
  if(changed.has('time'))data.actual='';
  if(style==='dxbb23'&&changed.has('en'))data.arCity='';
  if(isHanedaIntl(style)&&changed.has('en')){data.jpCity='';data.krCity=''}
 }
 if(live&&theme==='std')data.origin='HKG';
 if(live&&theme==='PEK')Object.assign(data,pekExample(style));
 if(live&&theme==='PVG')Object.assign(data,{pvgViaZh:'',pvgViaEn:'',pvgLater:'',pvgProgress:'35'});
 if(live&&theme==='TFU')Object.assign(data,{closeMins:'15',tfuNotice:'Please check your carry-on baggage before boarding. Additional baggage may require another security check.'});
 if(live&&theme==='YNJ')Object.assign(data,{status:changed.has('status')?$('status').value:'custom',zhstatus:'在此候机',enstatus:'Board Here'});
 if(live&&theme==='as'){
  const upgrades=style==='upgrades';
  const example=upgrades?['as','AS 109','N18','19:00','安克雷奇','Anchorage','ANC','FI 7601','18:25','18:28','Boeing 737-900','']:liveDefaults.as;
  liveKeys.forEach((id,i)=>{if(id!=='air')data[id]=example[i]});
  data.seats='First Class & Titanium';
  if(upgrades)data.names='Lin/A\nKim/H\nWu/L\nMor/T\nFox/J\nTan/M 9C\nLee/P\nBak/D\nCho/E'
 }
 if(live&&theme==='dl')Object.assign(data,deltaExample(style));
 for(const [id,val] of Object.entries(data))if(reset||!changed.has(id))$(id).value=val;
 if(!reset&&changed.has('flight')&&!changed.has('share'))$('share').value='';
 if(!changed.has('arrive'))$('arrive').value=theme==='B6'?'21:20':theme==='HA'?'14:22':'13:58';
}

// Preserve independent drafts in memory when switching between the two editors.
const modeDrafts=new Map();
let switchingMode=false;
function pickMode(v){
 const fields=all('#fields input,#fields textarea,#fields select,#lang,#ratio,#displayLang,#variant');
 modeDrafts.set(live,{theme,bg,autoPhoto,manualFlight,changed:new Set(changed),values:fields.map(el=>[el.id,el.value])});
 const restore=modeDrafts.get(v);
 switchingMode=true;live=v;showUpload();changed.delete('air');
 $('real').setAttribute('aria-pressed',v);$('poster').setAttribute('aria-pressed',!v);
 changeTheme(restore?.theme||(v?lastLive:(templates[theme]?theme:'hk')));
 if(restore){
  changed=restore.changed;manualFlight=restore.manualFlight;bg=restore.bg;autoPhoto=restore.autoPhoto;
  for(const [id,value] of restore.values)$(id).value=value;
  render()
 }
 switchingMode=false;document.querySelector('aside').scrollTop=0;

}
$('real').onclick=()=>{if(!live)pickMode(true)};
$('poster').onclick=()=>{if(live)pickMode(false)};
$('variant').onchange=$('displayLang').onchange=()=>{if(theme==='WN'){changed.delete('localGroup');changed.delete('lineUp')}configureFields();if($('variant').value==='balloon'&&!usesBalloons())$('balloons').value='lilac';zoom=1;render()};
const airportCodes={'tokyo haneda':'HND','东京羽田':'HND','東京羽田':'HND','tokyo narita':'NRT','东京成田':'NRT','東京成田':'NRT','shanghai hongqiao':'SHA','上海虹桥':'SHA','上海虹橋':'SHA','shanghai pudong':'PVG','上海浦东':'PVG','上海浦東':'PVG','lanzhou':'LHW','兰州':'LHW','蘭州':'LHW','frankfurt':'FRA','法兰克福':'FRA','法蘭克福':'FRA','chicago':'ORD','芝加哥':'ORD','newark':'EWR','纽瓦克':'EWR','new york kennedy':'JFK','santa barbara, ca':'SBA',paris:'CDG','巴黎':'CDG',london:'LHR','伦敦':'LHR','倫敦':'LHR',tokyo:'NRT','東京':'NRT','东京':'NRT',bangkok:'BKK','曼谷':'BKK','hong kong':'HKG','香港':'HKG','seoul':'ICN','首尔':'ICN','首爾':'ICN',seattle:'SEA','西雅图':'SEA','西雅圖':'SEA',shanghai:'PVG','上海':'PVG',beijing:'PEK','北京':'PEK',singapore:'SIN','新加坡':'SIN','new york':'JFK','紐約':'JFK','纽约':'JFK',taipei:'TPE','台北':'TPE','臺北':'TPE',osaka:'KIX','大阪':'KIX','san francisco':'SFO','舊金山':'SFO','旧金山':'SFO','旧金山湾区':'SFO','los angeles':'LAX','洛杉矶':'LAX','洛杉磯':'LAX',vancouver:'YVR','溫哥華':'YVR','温哥华':'YVR',sydney:'SYD','悉尼':'SYD','雪梨':'SYD',dubai:'DXB','迪拜':'DXB','杜拜':'DXB',shijiazhuang:'SJW','石家庄':'SJW','石家莊':'SJW',hangzhou:'HGH','杭州':'HGH','ho chi minh city':'SGN','胡志明市':'SGN',incheon:'ICN','仁川':'ICN'};
function codeFor(value){const t=value.trim();return airportCodes[t.toLowerCase()]||t.match(/(?:^|\()([a-z]{3})(?:$|\))/i)?.[1].toUpperCase()||''}
function groupSetup(k){
 const groups=k==='as'?['Priority','A','B','C','D','E','F']:Array.from({length:k==='dl'?8:k==='aa'?9:6},(_,i)=>String(i+1));
 const items=Object.fromEntries(groups.map(v=>[v,v==='Priority'?'PRI': (k==='dl'?'Zone ':'Group ')+v]));
 $('group').replaceChildren();options('group',{...items,custom:t('自定义…')});
 const def=({ua:'1',dl:'2',aa:'4',as:'Priority'})[k]||'1';
 $('group').value=def;
 $('groupProgress').replaceChildren();
 options('groupProgress',k==='as'?Object.fromEntries(groups.map((v,i)=>[v,t('开放至')+' '+items[v]])):items);
 $('groupProgress').value=def;
 $('groupName').value='';$('lineUp').value='';
}
function changeTheme(k,reset=false,style){
 const old=theme;
 if(old!==k&&live&&!switchingMode)rememberGroups();
 if(reset&&live)groupDrafts.delete(k);
 theme=k;zoom=1;
 if(old!==k&&live){
  for(const id of ['group','groupProgress','groupName','localGroup','names','seats','lineUp','duration','next'])changed.delete(id);
 }
 if(reset){
  $('arStatus').value='';
  changed.clear();manualFlight='';autoPhoto=true;bg='tokyo';
  Object.entries({airname:'',zhstatus:'優先登機',enstatus:'Priority Boarding',lang:'both',displayLang:'en'}).forEach(([id,v])=>$(id).value=v);
  $('timeHint').hidden=true;
 }
 if(old!==k||!$('variant').value){
  fillVariants(k);
  groupSetup(k)
 }else if(reset)groupSetup(k);
 if(style)$('variant').value=style;
 if(reset){
  $('szxView').value='stand';
  $('balloons').value='lilac';$('phase').value=matchMedia('(prefers-reduced-motion: reduce)').matches?'c11':'auto';
  $('t2Lang').value='cn';$('t2Panel').value='time';$('tripleView').value='stand';$('tripleSky').value='auto';$('tripleLayout').value='status';$('tfuView').value='gate';$('pvgView').value='pair';$('laxView').value='wall';$('hanedaView').value='sign';$('hanedaLang').value='ec';$('following').value=''
 }
 if(old==='YNJ'&&old!==k&&!changed.has('status')){
  if(!changed.has('zhstatus'))$('zhstatus').value='優先登機';
  if(!changed.has('enstatus'))$('enstatus').value='Priority Boarding'
 }

 if(k!=='PVG'&&$('status').value==='arriving')changed.delete('status');
 if(!changed.has('status'))$('status').value=k==='PVG'?'arriving':live&&['hk','ICN'].includes(k)?'soon':'boarding';
 const values=live?liveDefaults[k]:[...defaults[k],'東京','Tokyo'];
 liveKeys.slice(0,values.length).forEach((id,i)=>{
  if(!changed.has(id)||live&&!['hk','std'].includes(k)&&id==='air'||id==='airport'&&!changed.has('airport')&&changed.has('en'))$(id).value=id==='airport'&&changed.has('en')&&!changed.has('airport')?codeFor($('en').value):values[i];
 });
 if(autoPhoto)bg=['tokyo',''].includes($('en').value.toLowerCase())&&['東京','东京',''].includes($('cn').value)?'tokyo':'sky';

 if(changed.has('flight')){
  const fixed=live&&(k==='DEN'?'UA':byCode[k].airline?k.toUpperCase():'');
  $('flight').value=fixed?withCarrier(manualFlight,fixed):manualFlight
 }
 configureFields(reset);
 if(old!==k&&live&&!switchingMode)recallGroups();
 if((!live||k==='hk'||k==='std')&&changed.has('flight')&&(!changed.has('air')||old!==k&&live)){
  const code=flightCode($('flight').value);
  if(code){
   $('air').value=carriers[code]?code.toLowerCase():'other';
   if(theme==='std'&&!carriers[code]&&!changed.has('airname'))$('airname').value=code
  }
 }
 render();
}
const notice=str=>{clearTimeout(timer);$('msg').textContent=t(str);timer=setTimeout(()=>$('msg').textContent='',2600)};
const loadImage=src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src});
function showUpload(){
 const photo=uploads[+live],el=document.querySelector('[data-bg=upload] span');
 images.upload=photo?.img;
 el.style.backgroundImage=photo?'url("'+photo.url+'")':'';
 el.innerHTML=photo?'':icon('plus')
}
$('file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 const url=URL.createObjectURL(f),mode=+live;
 try{
  const img=await loadImage(url);
  if(uploads[mode]){
   URL.revokeObjectURL(uploads[mode].url);
   // Do not restore a revoked photo from this editor's undo stack.
   journeys[mode]={items:[],pos:-1}
  }
  uploads[mode]={url,img};
  if(+live===mode){
   showUpload();autoPhoto=false;bg='upload';render()
  }else if(modeDrafts.has(!!mode)){
   Object.assign(modeDrafts.get(!!mode),{bg:'upload',autoPhoto:false})
  }
 }catch{URL.revokeObjectURL(url);notice('图片无法打开，请选择 JPG、PNG 或 WebP 文件')}
};
function validTime(v){return /^([01]?\d|2[0-3]):[0-5]\d$/.test(v)}
$('time').onblur=()=>{let v=$('time').value.trim().replace('：',':').replace(/^(\d{1,2})(\d{2})$/,'$1:$2');$('time').value=validTime(v)?v.padStart(5,'0'):v;$('timeHint').hidden=validTime(v);render()};
$('fields').onsubmit=e=>e.preventDefault();
$('fields').oninput=e=>{
 const {id,value}=e.target;changed.add(id);
 if(id==='flight'&&live&&theme==='PVG'&&!changed.has('share'))$('share').value=value.trim().toUpperCase().replace(/\s/g,'')==='KE888'?'MU8935':'';
 if(['laxView','hanedaView','tripleView','tfuView','pvgView','szxView'].includes(id))zoom=1;
 if(id==='closeMins')$('closeMins').value=value.replace(/\D/g,'');
 if(id==='localGroup'&&$('status').value!=='boarding'){$('status').value='boarding';changed.add('status')}
 if(id==='next'&&value.includes('\n'))$('next').value=value.replace(/\n/g,' ');
 if(id==='origin')$('origin').value=value.toUpperCase().replace(/[^A-Z]/g,'');
 if(id==='airport'){$('airport').value=value.toUpperCase().replace(/[^A-Z]/g,'');if(!$('airport').value)changed.delete('airport')}
 if((id==='en'||id==='cn')&&!changed.has('airport')){
  const other=$(id==='cn'?'en':'cn').value;
  $('airport').value=codeFor(value)||(!value.trim()?codeFor(other):'')
 }
 if(id==='groupName'&&theme==='dl'){const match=value.trim().match(/^(?:zone\s*)?([1-8])$/i);if(match)$('groupProgress').value=match[1]}
 if(id==='group'){
  if(value!=='custom')$('groupProgress').value=value;
  if(value==='custom'&&!$('groupName').value){$('groupName').value=({dl:'Zone 0',aa:'Group 2A',as:'Priority',ua:'Group 2A'})[theme];if(theme==='as')$('groupProgress').value='Priority';if(theme==='dl')$('groupProgress').value='1'}
  if($('status').value!=='boarding'){$('status').value='boarding';changed.add('status')}
 }
 if((id==='flight'||id==='en'||id==='cn')&&!changed.has('share')){$('share').value='';changed.add('share')}
 if(id==='time')$('timeHint').hidden=true;
 if(theme==='dl'&&id==='en'&&!changed.has('regionName'))$('regionName').value='';
 if(theme==='dl'&&id==='time'&&!changed.has('actual'))$('actual').value='';
 if(id==='air'&&value!=='other'){
  $('flight').value=withCarrier($('flight').value,value.toUpperCase());changed.add('flight')
 }
 if(id==='flight'&&live&&(byCode[theme].airline||theme==='DEN')){
  const code=theme==='DEN'?'UA':theme.toUpperCase();
  if(flightCode(value)&&flightCode(value)!==code&&/\d/.test(value.slice(2))){
   $('flight').value=withCarrier(value,code);notice(t('当前模板使用 {code}，可在通用航显切换航司').replace('{code}',code))
  }
 }
 if(id==='flight'||id==='air')manualFlight=$('flight').value;
 if(id==='air'&&!changed.has('share')){$('share').value='';changed.add('share')}
 if(id==='flight'&&(!live||theme==='hk'||theme==='std')){
  const code=flightCode(value);
  if(code){
   $('air').value=carriers[code]?code.toLowerCase():'other';changed.add('air');
   if(!carriers[code]&&!changed.has('airname'))$('airname').value=code
  }
 }
 if(live&&terminalSets[theme]){
  if(id==='time'&&!changed.has('actual'))$('actual').value='';
  if(id==='en'&&!changed.has('cn'))$('cn').value='';
  if(id==='en'&&theme==='DXB'&&!changed.has('arCity'))$('arCity').value='';
  if(id==='cn'&&mainlandSign()&&!changed.has('en'))$('en').value='';
  if(['en','cn'].includes(id)&&isHanedaIntl($('variant').value))for(const field of ['jpCity','krCity'])if(!changed.has(field))$(field).value=''
 }
 if(id==='cn'||id==='en'){
  const tokyo=['东京','東京','tokyo',''].includes(value.trim().toLowerCase());
  if(autoPhoto||(!tokyo&&bg==='tokyo'&&theme!=='std')){autoPhoto=true;bg=tokyo&&['东京','東京',''].includes($('cn').value.trim())&&['tokyo',''].includes($('en').value.trim().toLowerCase())?'tokyo':'sky'}
 }
 render();
};
$('ratio').onchange=()=>{zoom=1;render()};
$('lang').onchange=render;
const board=$('board'),stage=document.querySelector('.stage'),article=document.querySelector('article');
let ctx=board.getContext('2d');
let zoom=1,panX=0,panY=0,drag=null;
function layout(){
 const a=board.width/board.height,w=Math.min(stage.clientWidth,stage.clientHeight*a,article.classList.contains('big')?Infinity:1540),h=w/a;
 const d=$('drawing');stage.dataset.zoom=zoom>1?'yes':'no';
 d.style.width=w+'px';d.style.height=h+'px';
 const limit=(x,m)=>Math.sign(x)*Math.min(Math.abs(x),Math.max(0,m));
 panX=limit(panX,(w*zoom-stage.clientWidth)/2);panY=limit(panY,(h*zoom-stage.clientHeight)/2);
 d.style.transform='translate('+panX+'px,'+panY+'px) scale('+zoom+')';
 d.style.cursor=zoom>1?'grab':'default';d.style.touchAction=zoom>1||article.classList.contains('big')?'none':'auto';

 $('scale').textContent=Math.round(zoom*100)+'%';$('in').disabled=zoom>=4;$('out').disabled=zoom<=.5;
}
const fingers=new Map();
let tap,returnFocus,returnScroll;
function focalZoom(value,x=0,y=0){
 const ratio=Math.min(4,Math.max(.5,value))/zoom;
 panX=x-(x-panX)*ratio;panY=y-(y-panY)*ratio;zoom*=ratio;layout()
}
function point(e){
 const b=stage.getBoundingClientRect();
 return [e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2]
}
function grip(){
 const [[x,y],[a,b]=[x,y]]=fingers.values();
 return {x:(x+a)/2,y:(y+b)/2,span:Math.hypot(x-a,y-b)}
}
board.onpointerdown=e=>{
 if(e.button!==0||fingers.size>=2)return;
 board.setPointerCapture(e.pointerId);fingers.set(e.pointerId,point(e));drag=grip();
 if(fingers.size>1)tap=null;
 else tap={x:drag.x,y:drag.y,time:performance.now(),previous:tap?.done?tap:null}
};
board.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return;
 fingers.set(e.pointerId,point(e));const next=grip();
 if(tap&&Math.hypot(next.x-tap.x,next.y-tap.y)>8)tap=null;
 if(zoom>1||article.classList.contains('big')){
  panX+=next.x-drag.x;panY+=next.y-drag.y;
  if(drag.span>4&&next.span)focalZoom(Math.max(1,zoom*next.span/drag.span),next.x,next.y);
  else layout()
 }
 drag=next
};
board.onpointerup=board.onpointercancel=board.onlostpointercapture=e=>{
 if(!fingers.delete(e.pointerId))return;
 if(fingers.size)drag=grip();
 if(!tap||e.type!=='pointerup'||performance.now()-tap.time>360){tap=null;return}
 const prev=tap.previous;
 if(prev&&tap.time-prev.time<340&&Math.hypot(tap.x-prev.x,tap.y-prev.y)<30){
  if(!article.classList.contains('big'))big();else focalZoom(zoom>1?1:2,tap.x,tap.y);
  tap=null
 }else{tap.done=true;tap.previous=null}
};
$('in').onclick=()=>focalZoom(+(zoom+.25).toFixed(2));
$('out').onclick=()=>focalZoom(+(zoom-.25).toFixed(2));
$('scale').onclick=$('fit').onclick=()=>{zoom=1;layout()};
new ResizeObserver(layout).observe(stage);
function big(){
 const entering=!article.classList.contains('big');
 if(entering){
  returnScroll=window.scrollY;returnFocus=document.activeElement;
 }
 const active=article.classList.toggle('big');
 $('expand').innerHTML=icon(active?'close':'expand');
 $('expand').title=t(active?'退出全屏':'全屏预览');$('expand').setAttribute('aria-label',$('expand').title);
 document.body.style.overflow=active?'hidden':'';
 document.querySelector('aside').inert=active;document.querySelector('header').inert=active;$('hero').inert=active;zoom=1;layout();
 if(!active)window.scrollTo({top:returnScroll,behavior:'instant'});
 (active?$('expand'):returnFocus||$('expand')).focus({preventScroll:true});
}
$('expand').onclick=big;
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||!article.classList.contains('big')||e.metaKey||e.ctrlKey||e.target.matches('select,input'))return;
 const action={Escape:'expand','+':'in','=':'in','-':'out','0':'fit'}[e.key];
 if(action){e.preventDefault();$(action).click()}
});
const W=1200,white='#fff',yellow='#ffdc23';
function rect(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function type(str,x,y,size,max=1200,weight=500,color=white,align='left'){
 if(!str)return 0;
 if(live&&(['PEK','YNJ','TFU','PVG'].includes(theme)||mainlandSign())){
  ctx.font=weight+' '+size+'px "PEK Sans","PingFang SC","Microsoft YaHei",sans-serif'
 }else ctx.font=weight+' '+size+'px "Helvetica Neue",Arial,"PingFang TC","Apple SD Gothic Neo","Malgun Gothic","Microsoft JhengHei","Microsoft YaHei",sans-serif';
 if(!live){
  const m=ctx.measureText(str),scale=Math.min(1,max/m.width);
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.fillStyle=color;ctx.textAlign=align;
  ctx.fillText(str,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);ctx.restore();
  return m.width*scale
 }
 ctx.save();
 ctx.textAlign='left';
 const m=ctx.measureText(str);
 // Align the visible edges of signs, even for faces with wide side bearings.
 const l=m.actualBoundingBoxLeft,r=m.actualBoundingBoxRight;
 // Some canvas engines only report ink bounds for the first fallback font run.
 const ink=Math.abs(l+r-m.width)>size*.35?m.width:l+r;
 const sx=Math.min(1,max/Math.max(1,ink)),sy=Math.min(1,sx/.92);
 const origin=l-(align==='right'?ink:align==='center'?ink/2:0);
 const center=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
 // Keep paired rows level when only one value has descenders.
 const ref=ctx.measureText(/[一-鿿ぁ-ヿ가-힣]/.test(str)?'田':'H0');
 const cap=(ref.actualBoundingBoxAscent-ref.actualBoundingBoxDescent)/2;
 const adjust=Math.max(-size*.05,Math.min(size*.05,cap-center));
 ctx.translate(x,y);ctx.scale(sx,sy);ctx.fillStyle=color;
 ctx.fillText(str,origin,center+adjust);ctx.restore();
 return ink*sx
}
function grad(x,y,x2,y2,colors){
 let fill=ctx.createLinearGradient(x,y,x2,y2);
 colors.forEach(([n,c])=>fill.addColorStop(n,c));return fill
}
function picture(top,bottom,base,tall=false){
 const h=bottom-top,img=images[bg];
 rect(base,0,top,W,h);
 if(!img)return;
 ctx.save();ctx.beginPath();ctx.rect(0,top,W,h);ctx.clip();
 const aspect=img.width/img.height;
 const width=Math.max(h*aspect,bg==='upload'||tall?W:W*.68);
 const height=width/aspect;
 const offset=bg==='tokyo'?.83:bg==='sky'?.6:.5;
 const x=width<W?W-width:(W-width)*offset;
 ctx.drawImage(img,x,top+(h-height)*(bg==='tokyo'?.16:.5),width,height);
 if(tall){
  rect(grad(0,top,0,bottom,[[0,base+'ed'],[.5,base+'6b'],[1,base+'0d']]),0,top,W,h);
 }else{
  const a=Math.max(0,x/W);
  rect(grad(0,0,W,0,[[0,base],[a+.015,base],[.49,base+'ab'],[.74,base+'20'],[1,base+'00']]),0,top,W,h);
 }
 ctx.restore();
}
function logo(data,x,y,w,align='left',light=true){
 const {air,airname}=data;
 if(air==='other'){type(airname,x,y,46,w,600,light?white:'#244064',align);return}
 if(!images[air]){
  drawCarrier(air.toUpperCase(),x,y,w,Math.min(122,w*.244),light,align);return
 }
 const img=images[air+(light?'White':'')],h=w*img.height/img.width;
 ctx.drawImage(img,align==='right'?x-w:align==='center'?x-w/2:x,y-h/2,w,h)
}
function drawStatus(d,x,y,w,h,diagonal=false){
 ctx.fillStyle=d.color;ctx.beginPath();ctx.moveTo(x+(diagonal?50:0),y);ctx.lineTo(x+w,y);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);ctx.fill();
 const mid=x+w/2+(diagonal?13:0),both=d.z&&d.e;
 const size=Math.min(h*.37,w*(h>w?.168:.122));
 type(d.z,mid,y+h/2-(both?Math.min(h*.14,size*.65):0),size,w-60,600,white,'center');
 type(d.e,mid,y+h/2+(both?Math.min(h*.235,size*.65):0),both?size*.69:size,w-62,550,white,'center');
}
function city(d,x,y,width,size,englishFirst=false,align='left'){
 let first=englishFirst?d.en:d.cn,second=englishFirst?d.cn:d.en;
 const both=first&&second;
 type(first,x,y-(both?size*.34:0),size,width,650,white,align);
 type(second,x,y+(both?size*.625:0),both?size*(englishFirst?.55:.74):size,width,englishFirst?500:550,white,align);
}
function pair(d,x,y,w,label,content,size,color=white,tint='#c4d1ef',center=false){
 const side=center?'center':'left';
 type(label,x,y-size*.59,size*.408,w,450,tint,side);type(content,x,y+size*.32,size,w,600,color,side)
}
function landscape(d){
 const navy='#091952',t=154,u=506;
 rect(navy,0,0,W,675);picture(t,u,'#0b225e');
 if(theme==='hk'){
  type(d.gate,54,76,144,252,600,yellow);
  const off=Math.min(252,ctx.measureText(d.gate).width)+81;
  type(d.gateCN,off,d.both?54:77,30,200,500,yellow);
  type(d.gateEN,off,d.both?102:77,39,194,500,yellow);
  logo(d,1141,77,405,'right');
  city(d,57,330,702,135);
  pair(d,57,590,327,d.flightLabel,d.flight,72);
  rect('#53618d',410,540,1.6,100);
  pair(d,471,590,300,d.timeLabel,d.time,72);
  drawStatus(d,770,u,430,675-u,true);
 }else if(theme==='ua'){
  rect('#10109c',0,0,W,t);logo(d,53,77,348);
  type(d.gateLabel,913,78,33,243,450,white,'right');type(d.gate,1140,77,85,195,600,white,'right');
  city(d,56,328,782,123,true);
  rect('#fff',0,u,W,169);pair(d,55,590,310,d.flightLabel,d.flight,69,'#10106a','#495888');
  pair(d,420,590,320,d.timeLabel,d.time,69,'#10106a','#495888');drawStatus(d,790,u,410,169);
 }else if(theme==='dl'){
  rect('#071c3e',0,0,W,675);logo(d,52,66,324);type(d.flight,1144,66,66,510,550,white,'right');
  picture(130,487,'#091f43');rect('#cf1538',0,130,14,357);
  city(d,57,309,734,118,true);
  pair(d,58,578,258,d.gateLabel,d.gate,74);pair(d,386,578,346,d.timeLabel,d.time,74);
  rect('#465577',326,520,1.5,120);drawStatus(d,786,487,414,188,true);
 }else{
  rect('#ffffff',0,0,W,t);logo(d,47,77,473,'left',false);
  type(d.flight,1144,74,68,493,400,'#274262','right');picture(t,u,'#064a77');
  city(d,57,330,712,124,true);
  rect('#075783',0,u,W,169);
  pair(d,55,590,280,d.timeLabel,d.time,70);pair(d,419,590,285,d.gateLabel,d.gate,70);
  drawStatus(d,775,u,425,169);
 }
}
function portrait(d,h){
 const hk=theme==='hk',aa=theme==='aa',dl=theme==='dl',t=h>1900?564:h>1400?352:260;
 const base={hk:'#091952',dl:'#071c3e',aa:'#075783',ua:'#11118b',as:'#004660'}[theme];
 const u=h-(h>1400?525:440),bottom=h-(h>1400?260:206);
 rect(base,0,0,W,h);
 if(aa)rect('#fff',0,0,W,t);
 if(dl)rect('#cc1538',0,t-15,W,15);
 if(hk&&h>1900){
  type(d.gate,600,216,465,1070,550,yellow,'center');logo(d,600,481,577,'center');
 }else{
  const ink=hk?yellow:aa?'#204365':white;
  type(d.gateLabel,56,t*.22,46,442,500,ink);
  type(d.gate,49,t*.626,t*.62,487,600,ink);
  logo(d,1142,t/2,525,'right',!aa);
 }
 picture(t,u,aa?'#064973':base,true);
 city(d,600,t+(u-t)*(bg==='plain'?.5:.35),1060,Math.min(205,(u-t)*.36),!hk,'center');
 const sz=bottom-u,ink=theme==='ua'?'#10106a':white,muted=theme==='ua'?'#495888':'#d2dcff';
 if(theme==='ua')rect('#fff',0,u,W,sz);
 pair(d,300,u+sz/2,525,d.flightLabel,d.flight,sz*.438,ink,muted,true);
 pair(d,900,u+sz/2,515,d.timeLabel,d.time,sz*.438,ink,muted,true);
 rect('#8895bd',600,u+sz*.2,2,sz*.6);drawStatus(d,0,bottom,W,h-bottom)
}
function wide(d){
 const base={hk:'#091952',dl:'#071c3e',aa:'#075783',ua:'#111198',as:'#004660'}[theme];
 rect(base,0,0,W,300);
 ctx.save();ctx.beginPath();ctx.rect(239,0,710,300);ctx.clip();picture(0,300,base);ctx.restore();
 type(d.gateLabel,119,61,27,211,450,theme==='hk'?yellow:white,'center');
 type(d.gate,119,178,149,203,600,theme==='hk'?yellow:white,'center');
 rect('#a9b4de',238,44,1,212);
 logo(d,277,49,240);city(d,277,181,397,84,theme!=='hk');
 rect(base+'c9',684,0,233,300);
 pair(d,703,85,197,d.flightLabel,d.flight,47);pair(d,703,215,197,d.timeLabel,d.time,47);
 drawStatus(d,917,0,283,300);
}
function pillar(d){
 const hk=theme==='hk',base={hk:'#080e4d',dl:'#071c3e',aa:'#075783',ua:'#11118b',as:'#004660'}[theme];
 const accent={cx:'#00665e',dl:'#072249',aa:'#00568c',ua:'#151590',as:'#01426a',other:base}[d.air]||base;
 rect(base,0,0,W,3600);
 type(d.gate,600,551,878,1068,500,hk?yellow:white,'center');
 rect('#fafcff',0,1102,W,718);
 logo(d,600,1280,690,'center',false);
 type(d.flight,62,1584,179,590,500,base);
 type(d.time,1138,1584,166,407,500,base,'right');
 picture(1820,3190,accent,true);
 if(bg!=='plain')rect(grad(0,1820,0,3190,[[0,accent],[.47,accent+'bd'],[1,accent+'00']]),0,1820,W,1370);
 type(d.destLabel,62,1990,80,1076,500,'#e6efff');
 type(d.cn,54,2280,226,1080,600,hk?yellow:white);
 type(d.en,59,d.cn?2555:2300,170,1080,550,hk?yellow:white);
 drawStatus(d,0,3190,W,410);
}
/*SCREENS*/
function displayLanguage(style){
 if(!live||theme==='std')return ({tw:'cn',twBoth:'both'})[$('lang').value]||$('lang').value;
 if(terminalSets[theme]?.[style]?.[3]?.cn)return style==='hnd1'?'cn':'both';
 if(theme==='PEK'&&style==='t2')return $('t2Lang').value;
 if(['PEK','YNJ','TFU','PVG'].includes(theme))return 'both';
 return theme==='hk'?$('displayLang').value:'en'
}
function render(candidate){
 const sample=candidate?.pick?$('frameSample'):null;
 const val=id=>$(id).value.trim();

 const style=val('variant'),langMode=displayLanguage(style);
 if(!sample){updateFields(style,langMode);updateCarrierButtons()}
 const air=val('air'),st=val('status'),lang=langMode,s=states[st];
 if(!sample){
 const codeOnly=live&&style==='balloon';
 $('other').hidden=$('carrier').hidden||air!=='other';$('airicon').hidden=air==='other';
 if(air!=='other'&&$('airicon').dataset.code!==air){$('airicon').src=media[air+'Icon']||badgeSrc(air.toUpperCase());$('airicon').dataset.code=air}
 const noStatus=codeOnly||$('statusField').hidden;
 $('customZh').hidden=noStatus||st!=='custom'||lang==='en'||!!terminalSets[theme]&&!mainlandSign();
 $('customAr').hidden=noStatus||st!=='custom'||style!=='dxbb23';
 $('customEn').hidden=noStatus||st!=='custom'||lang==='cn'&&!terminalSets[theme];
 $('indicator').style.background=s[3];
 if(live&&theme==='as')for(const id of ['group','groupProgress']){
  const end=$(id).querySelector('[value="F"]');end.disabled=style==='legacy';if(end.disabled&&$(id).value==='F')$(id).value='E'
 }
 all('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.theme===theme));
 photos.forEach(b=>b.setAttribute('aria-pressed',b.dataset.bg===bg));
 refreshHub();
 }
 if(!ready)return;
 const shot=sample?candidate:frameFor(style),[w,h]=live?outputSize(style,shot):formats[val('ratio')],cn=lang!=='en',en=lang!=='cn';
 if(!sample){
 syncHero(heroAsset(style,shot),shot.wire);
 article.dataset.tall=h>=w?'yes':'no';
 article.style.setProperty('--aspect',w/h);
 $('openRatio').hidden=!live;
 if(live)$('ratioText').textContent=(shot.pick==='native'?t('原生')+' ':'')+ratioString(...(shot.pick==='native'?[w,h]:shot.ratio));
 if(board.width!==w||board.height!==h){board.width=w;board.height=h}
 $('size').textContent=w+' × '+h+' px';
 }
 if(typeof ensureScene==='function'&&!ensureScene(style,shot,w,h))return;
 const label=(a,b)=>[cn?a:'',en?b:''].filter(Boolean).join('  ');
 const hk=theme==='hk',traditional=live&&hk||(!live||theme==='std')&&val('lang').startsWith('tw');
 const g=traditional?(hk?'登機閘口':'登機門'):'登机口';
 const d={air,airname:val('airname'),flight:val('flight').toUpperCase(),gate:val('gate').toUpperCase(),
 time:val('time'),cn:cn&&val('cn'),en:en&&val('en'),both:en&&cn,
 z:cn&&(st==='custom'?val('zhstatus'):traditional?s[1]:s[0]),e:en&&(st==='custom'?val('enstatus'):s[2]),color:s[3],
 boardingLabel:label(traditional?'登機時間':'登机时间','Boarding'),destLabel:label(hk?"香港至":"目的地",hk?"Hong Kong to":"Destination"),gateCN:cn&&g,gateEN:en&&'Gate',gateLabel:label(g,'Gate'),timeLabel:label(traditional?'起飛時間':'出发时间','Departure'),flightLabel:label('航班','Flight')};
 const main=ctx;
 if(sample){
  const scale=Math.min(1120/w,600/h);
  const pw=Math.max(1,Math.round(w*scale)),ph=Math.max(1,Math.round(h*scale));
  if(sample.width!==pw||sample.height!==ph){sample.width=pw;sample.height=ph}
  ctx=sample.getContext('2d');
  ctx.clearRect(0,0,pw,ph);
  ctx.imageSmoothingQuality='high';
  ctx.save();
  // Compose at the proof's pixel dimensions. Keep the export bitmap intact.
  try{
   ctx.setTransform(sample.width/W,0,0,sample.width/W,0,0);
   composeFrame(d,style,val,sample.width,sample.height,shot)
  }finally{ctx.restore();ctx=main}
  return
 }
 ctx.setTransform(w/W,0,0,w/W,0,0);ctx.imageSmoothingQuality='high';ctx.textBaseline='alphabetic';
 if(live){composeFrame(d,style,val,w,h,shot);displayedFlight=d}
 else if(h===w*3)pillar(d);else if(w===h*4)wide(d);else if(w>h)landscape(d);else portrait(d,W*h/w);
 layout();boardReady();
 clearTimeout(phaseTimer);
 if(live&&theme==='PEK'&&style==='t3'&&val('phase')==='auto')phaseTimer=setTimeout(cycleT3,6000)
}
/*FRAME_EVENTS*/
/*LIBRARY*/
const designSources=[
 ['PVG T1 · 18 号口双屏','https://news.carnoc.com/list/639/639472.html'],
 ['PVG T1 · 登机进度与经停','https://www.aerotime.aero/articles/china-eastern-launches-worlds-longest-intercontinental-flight'],
 ['T3 云层照片 · CC0','https://commons.wikimedia.org/wiki/File:The_sky_is_beautiful_with_cumulus_clouds.jpg'],
 ['首都 T2 · 08 号口',variantRefs.t2],['首都 T2 · 18 号口','https://i.carnoc.com/detail/603659'],['首都 T2 · 21 号口','https://www.jfdaily.com/sgh/detail?id=1620711'],['延吉 · 7 号口',byCode.YNJ.url],
 ['香港机场 26 号口与步道','https://www.flyertalk.com/forum/united-airlines-mileageplus/1767613-united-club-hkg-closed-21.html?styleid=22'],
 ['A350 灰模 · Flightradar24 · GPLv2','https://github.com/Flightradar24/fr24-3d-models/tree/dd53267690c6a4ecbb290a3acf0284333a5d68a9/source/a350'],
 ['香港机场 49 号口','https://commons.wikimedia.org/wiki/File:Hong_Kong_International_Airport_boarding_gate_49_12-05-2024(4).jpg'],
 ['香港机场中央长廊','https://flight-report.com/en/report/25299/United-UA895-Hong-Kong-HKG-Singapore-SIN/'],
 ['达美目的地屏',deltaB31],['达美 B2 双屏',deltaB2],
 ['香港机场立柱','https://momentfactory.com/products/hong-kong-international-airport'],
 ['香港机场一体屏','https://www.globalphotos.org/ac8-2023.htm'],
 ['香港机场柜台','https://www.hongkongairport.com/iwov-resources/html/hkairportnews/2021issue163/hkairportnews2021issue163.pdf#page=12'],
 ['美联航','https://www.joannimal.com/work/united-airlines'],
 ['达美 2016','https://news.delta.com/media/image/1026'],
 ['美国航空','https://www.thepointymiles.com/posts/american-airlines-boeing-737-800-first-class-review-from-miami-to-boston'],
 ['阿拉斯加航空','https://www.flyertalk.com/forum/alaska-airlines-atmos-rewards/2103279-new-boarding-process-group-pri-ority-f-100k.html']];
const links=arr=>arr.map(([k,url])=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+k+'</a>').join(' · ');
const dialog=$('dialog');
function modal(title,content){
 $('title').textContent=t(title);$('content').innerHTML=content;bindCopy($('content'))();dialog.showModal()
}
$('close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target!==dialog)return;const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()};
$('help').onclick=()=>modal('使用说明',
 '<p><b>机场航显</b><br>点「换模板」或按 T，按机场、航司或航班号搜索，点缩略图直接使用。找不到专用模板时，可输入出发机场三字码，选择通用航显。点「随机」试试其他模板。</p>'+
 '<p><b>界面语言</b><br>顶部菜单切换编辑器语言。屏幕语言单独设置，部分机场模板固定使用当地文字。航班、天气和时间均为手动填写的示例。</p>'+
 '<p><b>航空公司</b><br>点航司名称可按代码、简称或全名搜索。航司专用模板固定品牌。首都机场下一航班可填「13:05 CA1533 上海虹桥」。</p>'+
 '<p><b>导出</b><br>选择画幅可调整背景、支架和位置。水印可选经典或航线排版。透明黑白字可调整不透明度，黑白底栏可留边保持原尺寸。手机上可长按图片保存。</p>'+
 '<p><b>投稿与纠错</b><br>'+links([['GitHub','https://github.com/vincentli24/gates-studio'],['登机口参考','https://github.com/vincentli24/gates-studio/issues/new?template=gate.yml'],['报告问题','https://github.com/vincentli24/gates-studio/issues/new?template=correction.md']])+'</p>'+
 '<p><b>版式参考</b><br>'+links(designSources)+'</p><p><b>开源版</b><br>图片在本机生成。候机厅用 Blender 建模，部分背景由 AI 生成。航司标志仅供识别，权利归各自所有者。素材来源包括 Soaring Symbols、Kiwi.com 和 Aviasales。A350 模型来自 Flightradar24（GPLv2）。本工具与机场及航司无隶属关系。</p>');
$('reset').onclick=()=>{
 modal('重置当前模板？','<p>航班信息、背景和屏幕语言将恢复为示例，画幅保持不变。</p><button class="primary" id="confirm">确认重置</button>');
 $('confirm').onclick=()=>{changeTheme(theme,true);dialog.close();notice('已恢复示例')};
};
$('quickExport').onclick=$('export').onclick=()=>{
 const onlyCode=live&&$('variant').value==='balloon';
 const fields=$('mainFlight').hidden?[]:['flight'];if(!$('timeField').hidden)fields.push('time');if(!$('gateField').hidden)fields.push('gate');if(!$('carrier').hidden&&$('air').value==='other')fields.push('airname');
 function warn(id,str){notice(str);$(id).focus()}
 if(!$('groupNameField').hidden&&!$('groupName').value.trim())return warn('groupName','请填写自定义组名');
 if(live&&theme==='hk'&&!$('airportField').hidden&&usesBalloons()&&!/^[A-Z]{3}$/.test($('airport').value))return warn('airport','请输入三位英文字母的机场代码');
 for(const key of fields)if(!$(key).value.trim())return warn(key,'请补全航班信息');
 for(const id of ['flight','share']){
  if($(id==='flight'?'mainFlight':'sharing').hidden)continue;
  if(flightCode($(id).value)&&!/[0-9]/.test($(id).value.trim().slice(2)))return warn(id,'请在航司代码后补全航班号')
 }
 if(!$('timeField').hidden&&!validTime($('time').value))return warn('time','请输入有效时间，例如 08:10');
 const lang=displayLanguage($('variant').value);
 if(live&&isHanedaIntl($('variant').value)&&$('hanedaLang').value==='jk'&&!$('jpCity').value.trim()&&!$('krCity').value.trim())return warn('jpCity','请填写日文或韩文目的地');
 if(live&&theme==='std')for(const id of ['origin','airport']){
  if($(id).value&&!/^[A-Z]{3}$/.test($(id).value))return warn(id,'机场代码请填三个英文字母，或留空')
 }
 if(!onlyCode)for(const [a,b,title] of [['cn','en','目的地'],...(!$('statusField').hidden&&$('status').value==='custom'?[['zhstatus','enstatus','自定义状态']]:[])]){
  if(a==='zhstatus'&&terminalSets[theme]&&!mainlandSign()){if(!$('enstatus').value.trim())return warn('enstatus','请填写状态文字');continue}
  if(a==='cn'&&$('english').hidden&&$('chinese').hidden)continue;
  if(a==='cn'&&theme==='YNJ'&&!$('cn').value.trim())return warn('cn','请填写目的地');
  if(!(lang!=='en'&&$(a).value.trim()||lang!=='cn'&&$(b).value.trim()))return warn(lang==='en'?b:a,'请填写当前语言的'+title)
 }
 const name='GatesStudio-'+(live?theme.toUpperCase()+'-'+$('variant').value+'-':'')+(onlyCode?$('airport').value:$('flight').value).replace(/[^a-z0-9]/ig,'').toUpperCase()+'-';
 const prepare=()=>showExport(name);
 try{prepare()}catch(error){console.error(error);notice('导出失败，请尝试更换背景后重试')}
};

/*ASSET_LOADER*/
ready=true;

const refreshCopy=bindCopy(document);
startLanguage();
startTemplate();
recordDraft();
