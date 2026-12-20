let lastLive='std',section='airlines';
const library=$('library');
function pickTemplate(k,style=Object.keys(variants[k])[0]){
 lastLive=k;changeTheme(k);document.querySelector('aside').scrollTop=0;
 if($('variant').value!==style){$('variant').value=style;$('variant').onchange()}
}
function refreshHub(){
 $('hubArea').hidden=!live;$('themes').hidden=live;
 const h=byCode[theme],style=$('variant').value;
 const title=theme==='YNJ'?'Yanji':h.airline?carriers[theme.toUpperCase()]?.en||h.english:h.english;
 $('screenName').textContent=live?title:'Travel Poster';
 $('screenName').classList.toggle('tianfu',live&&(['TFU','PVG'].includes(theme)||!!terminalSets[theme]));
 $('detailHeading').hidden=$('statusField').hidden||$('mainFlight').hidden;
 $('detailName').textContent=t(live?'登机信息':'状态与文案');
 $('detailEn').textContent=live?'BOARDING':'STATUS';
 refreshStudio();
 const form=$('fields');
 // Pair visible fields row by row. A lone field gets the full row.
 const shown=Array.from(form.children).filter(field=>!field.hidden);
 let pending=null;
 const rows=[];
 for(const field of shown){
  field.classList.remove('wideRow','firstRow','lastRow','leftCell','rightCell');
  if(pending&&!field.classList.contains('full')){
   pending.classList.add('leftCell');field.classList.add('rightCell');
   rows[rows.length-1].push(field);pending=null
  }else{
   pending?.classList.add('wideRow');
   rows.push([field]);
   pending=field.classList.contains('full')?null:field
  }
 }
 pending?.classList.add('wideRow');
 rows.forEach((row,i)=>{
  if(row[0].classList.contains('subhead'))return;
  const boundary=j=>!rows[j]||rows[j][0].classList.contains('subhead');
  for(const cell of row){
   if(boundary(i-1))cell.classList.add('firstRow');
   if(boundary(i+1))cell.classList.add('lastRow')
  }
 });
 if(!live){
  $('currentCode').textContent=theme==='hk'?'HKG':theme.toUpperCase();
  $('currentName').textContent=t(templates[theme]);$('basis').textContent=t('旅行海报');$('viewRef').hidden=true;
  return
 }
 $('currentCode').textContent=theme==='hk'?'HKG':theme.toUpperCase();
 $('currentName').textContent=t(h.name);
 const terminal=theme==='std'?'':terminalModels[matchedModel(style)]?.[1];
 if(terminal)$('currentName').dataset.terminal=terminal;
 else delete $('currentName').dataset.terminal;
 const original={hk:'香港机场立柱',ua:'美联航',aa:'美国航空',dl:'达美 2016',as:'阿拉斯加航空'};
 const t2Weather=theme==='PEK'&&style==='t2'&&$('t2Panel').value==='weather';
 $('viewRef').firstChild.textContent=t(isHanedaIntl(style)?'楼层图':style==='szx05'?'编号公告':'参考来源')+' ';
 const url=t2Weather?'https://www.jfdaily.com/sgh/detail?id=1620711':variantRefs[style]||h.url||designSources.find(a=>a[0]===original[theme])?.[1];
 const note=terminalSets[theme]?.[style]?.[0]||(theme==='std'?'适用任意机场':theme==='PVG'?'T1 · 18 号口':theme==='TFU'?terminal:theme==='PEK'?(style==='triple'?($('tripleLayout').value==='guide'?'T3 · 无线网络指南':'T3 · 三连屏'):style==='t3'?'T3 · 左屏':t2Weather?'T2 · 21 号口':'T2 · 08 号口'):theme==='YNJ'?'7 号口 · 实拍':theme==='dl'?({destination:'B31 · 实拍',dark:'B2 · 2025',zoneNow:'B2 · 2025',zone:'2016',navy:'ATL · 旧版'})[style]:theme==='DEN'?'B 廊 · 布局示意':theme==='hk'?'香港机场 · 来图参考':h.airline?h.english:h.code);
 const era=eraFor(theme,style);
 $('basis').textContent=note===theme&&terminal?terminal:t(h.airline?eras[era]:note);
 $('basis').classList.toggle('terminalLabel',$('basis').textContent===terminal);
 $('basis').title=t(eras[era])+' · '+t(note);
 $('viewRef').hidden=!url;if(url)$('viewRef').href=url;
}
function showHubs(){
 const q=$('findAirport').value.toLowerCase().trim(),list=$('airports');
 list.replaceChildren();
 const selected=$('eraFilter').value;
 const flight=q.toUpperCase().match(/^([A-Z][A-Z0-9]|\d[A-Z])[ -]?(\d{1,5}[A-Z]?)$/);
 function choose(key,style){
  library.close();pickTemplate(key,style);
  if(flight){
   $('flight').value=flight[1]+' '+flight[2];
   $('flight').dispatchEvent(new Event('input',{bubbles:true}))
  }
  $('pickHub').focus({preventScroll:true})
 }
 for(const h of hubs){
  if(!q&&(section==='airlines')!==h.airline)continue;
  const op=h.airline?carriers[h.code.toUpperCase()]:null;
  const common=[op?.icao,op?.aliases,op?.zh,h.code,h.name,h.english,carriers[h.code.toUpperCase()]?.en,h.code==='std'?'通用 机场 默认 自定义 default generic travel poster':h.code==='hk'?'hkg 香港机场':'',h.code==='LAX'?'Tom Bradley International Terminal Terminal B 汤姆布拉德利 洛杉矶国际机场 B航站楼':'',h.code==='TPE'?'臺北桃園 台北桃園':'',h.code==='WN'?'西南航空 Southwest':''].join(' ');
  for(const [style,title] of Object.entries(variants[h.code])){
   const era=eraFor(h.code,style),label=eras[era];
   if(selected&&selected!==era)continue;
   const terms=[common,title,label,messages.en[title],messages['zh-Hant'][title],messages['zh-Hant'][h.name],terminalSets[h.code]?.[style]?.[3]?.gate,style==='triple'?'E06 E13 E30 三联屏 三连屏 三号航站楼 3屏 无线网络指南 WiFi 飘带':h.code==='PVG'?'上海浦东国际机场 一号航站楼 T1 18号登机口 双联屏 KE888 MU8935':h.code==='TFU'?'天府机场 成都天府国际机场 四川航空 38 118':style==='t3'?'c11 c13 e28 三号航站楼 橙蓝 红蓝 深蓝':style==='t2'?'二号航站楼 08 18 21':h.code==='YNJ'?'延吉机场 延边 연길':'' ].join(' ').toLowerCase();
   if(flight){
    if(!h.airline||h.code.toUpperCase()!==flight[1])continue
   }else if(q&&!q.split(/\s+/).every(t=>terms.includes(t))&&!compact(terms).includes(compact(q)))continue;
   const el=document.createElement('button');el.type='button';
   const ratio=ratioString(...screenSize(style,h.code));
   el.setAttribute('aria-pressed',theme===h.code&&$('variant').value===style);
   el.innerHTML='<div class="mini"></div><div class="caption"><strong>'+(h.code==='std'?'ALL':h.code==='hk'?'HKG':h.code.toUpperCase())+'</strong> '+t(h.name)+'<em>'+ratio+'</em></div><small>'+t(title)+' · '+t(label)+'</small>';
   const src=media['thumb'+h.code+'-'+style]||media['thumb'+h.code];
   if(src){const im=new Image();im.alt='';im.loading='lazy';im.src=src;el.firstChild.append(im)}
   el.onclick=()=>choose(h.code,style);
   list.append(el)
  }
 }
 $('count').textContent=list.childElementCount+' '+t('款');
 $('quick').hidden=!!q||!!selected;
 all('#regions button').forEach((btn,i)=>btn.setAttribute('aria-pressed',!q&&i===(section==='airlines'?0:1)));
 if(!list.childElementCount){
  const code=/^[a-z]{3}$/.test(q)?q.toUpperCase():'';
  const b=document.createElement('button');b.type='button';b.className='fallback';
  b.textContent=t('使用通用航显')+(flight?' · '+flight[1]+' '+flight[2]:code?' · '+t('出发地')+' '+code:'')+'  →';
  b.onclick=()=>{
   choose('std');
   if(code){$('origin').value=code;$('origin').dispatchEvent(new Event('input',{bubbles:true}))}
   $('pickHub').focus({preventScroll:true})
  };
  list.append(b)
 }
 list.scrollTop=0
}
for(const [key,name] of [['airlines','美国航司'],['ports','机场航显']]){
 const b=document.createElement('button');b.dataset.section=key;b.textContent=name+' · '+hubs.filter(h=>h.airline===(key==='airlines')).reduce((n,h)=>n+Object.keys(variants[h.code]).length,0);
 b.onclick=()=>{section=key;$('findAirport').value='';all('#regions button').forEach(a=>a.setAttribute('aria-pressed',a===b));showHubs()};
 $('regions').append(b)
}
$('findAirport').oninput=$('eraFilter').onchange=showHubs;
$('pickHub').onclick=()=>{$('eraFilter').value='';$('regions').children[byCode[theme].airline?0:1].click();library.showModal();
 const active=$('airports').querySelector('[aria-pressed=true]');
 if(active)active.scrollIntoView({block:'nearest'});
 library.scrollTop=0;
 if(!mobile.matches)$('findAirport').focus()};
$('closeLibrary').onclick=()=>library.close();
library.onclick=e=>{if(e.target===library){const r=library.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)library.close()}};
for(const k of ['std','ua','dl','aa','as','hk','PEK','WN','B6']){
 const btn=document.createElement('button');btn.dataset.theme=k;btn.textContent=byCode[k].name;
 if(k==='std'){
  const glyph=document.createElement('i');glyph.innerHTML=icon('screen');btn.prepend(glyph)
 }else if(k==='PEK'){
  const code=document.createElement('strong');code.textContent='PEK';btn.prepend(code)
 }else{
  const im=new Image();im.alt='';im.src=media[['WN','B6'].includes(k)?'mark'+k:k+'Icon'];btn.prepend(im)
 }
 btn.onclick=()=>{library.close();pickTemplate(k);$('pickHub').focus({preventScroll:true})};$('quick').append(btn)
}

document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.target.matches('input,textarea,select')||document.querySelector('dialog[open]'))return;
 if(live&&e.key.toLowerCase()==='t'&&!article.classList.contains('big')){
  e.preventDefault();$('pickHub').click()
 }
});
