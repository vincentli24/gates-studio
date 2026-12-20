// Load only resources that the current canvas needs. Neither the logo catalog
// nor the backgrounds should delay the first preview.
const loadingAssets=new Map();
// Avoid retaining a decoded 10 MB buffer for every concourse visited.
const recentTerminals=new Set();
function rememberTerminal(key){
 recentTerminals.delete(key);
 recentTerminals.add(key);
 if(recentTerminals.size>4){
  const oldest=recentTerminals.values().next().value;
  recentTerminals.delete(oldest);
  delete images[oldest];
  delete images[wireKey(oldest)];
  delete images[depthKey(oldest)]
 }
}
let pendingFrame=0,pekFont,pekReady=false;
function fetchSceneAsset(key){
 if(!loadingAssets.has(key)){
  const task=loadImage(media[key]).catch(()=>loadImage(media[key])).catch(()=>{throw new Error(key)}).then(img=>{
   images[key]=img;
   if(key.startsWith('terminal-'))rememberTerminal(key);
   if(key.startsWith('wire-'))rememberTerminal('terminal-'+key.slice(5));
   if(key.startsWith('depth-'))rememberTerminal('terminal-'+key.slice(6))
  }).finally(()=>loadingAssets.delete(key));
  loadingAssets.set(key,task)
 }
 return loadingAssets.get(key)
}
// Share pending loads with the canvas, but never block PNG export on decoration.
let heroTarget;
async function syncHero(key,wire){
 const hero=$('hero');
 hero.style.setProperty('--wire-opacity',wire/100);
 if(key===heroTarget)return;
 heroTarget=key;
 if(key!=='terminal-hall'&&!images[key]){
  try{await fetchSceneAsset(key)}
  catch{
   if(heroTarget===key){heroTarget=null;hero.style.removeProperty('--scene');hero.style.removeProperty('--wire');delete hero.dataset.scene}
   return
  }
 }
 if(key!==heroTarget)return;
 // Hong Kong's dedicated portrait is framed for narrow screens.
 if(key==='terminal-hall'){
  hero.style.removeProperty('--scene');hero.style.removeProperty('--wire')
 }else{
  hero.style.setProperty('--scene','url("'+media[key]+'")');
  hero.style.setProperty('--wire','url("'+media[wireKey(key)]+'")')
 }
 hero.dataset.scene=key
}
function ensureScene(style,shot,w,h){
 const serial=++pendingFrame,keys=new Set();
 if(!live||!hasScene(style,shot)||shot.view==='solid'||!shot.blur)lensCache=null;
 const identity=code=>{
  if(!code)return;
  const lower=code.toLowerCase();
  for(const key of [lower,lower+'White',lower+'Icon','mark'+code,'wide'+code,'badge'+code]){
   if(media[key])keys.add(key)
  }
 };
 if(!live||style==='counter'||theme==='std')identity($('air').value.toUpperCase());
 const currentCarrier=flightCode($('flight').value);
 if(carriers[currentCarrier]?.mark)identity(currentCarrier);
 if(live&&theme==='std'&&media[bg])keys.add(bg);
 if(live){
  if(byCode[theme].airline||theme==='hk')identity(theme.toUpperCase());
  if(theme==='dl')keys.add('dlMono');
  if(theme==='as'&&style!=='legacy'){
   if(media.asGate)keys.add('asGate');
   if(media.markOneworld)keys.add('markOneworld')
  }
  if(theme==='DEN')identity('UA');
  if(theme==='LAX'&&['lax134','lax148'].includes(style)&&$('laxView').value==='wall'&&media.airportLAX)keys.add('airportLAX');
  if(theme==='PHX'&&style==='local'&&media.airportPHX)keys.add('airportPHX');
  if(theme==='TPE'&&style==='local'&&shot.pick!=='native'&&shot.mount==='auto'&&media.airportTPE)keys.add('airportTPE');
  if(isGlobal(theme)&&!byCode[theme].airline)identity(currentCarrier);
  if(terminalSets[theme]){
   if(style==='hgh467')keys.add('hghBridge');
   if(style==='cana165'&&currentCarrier==='CZ'&&media.markSkyTeamWhite)keys.add('markSkyTeamWhite');
   if((style==='frab28'||style==='szx05'&&currentCarrier==='ZH')&&media.markAlliance)keys.add('markAlliance');
   if(style==='kulh'&&media.markOneworld)keys.add('markOneworld');
   if(['lhr2','sin1','sin2','sin3','bkk','sat1'].includes(style))keys.add('markAlliance');
   if(isHanedaIntl(style)||['nrt1','icn2','icn1','sat1','bkk','kulh'].includes(style))identity(flightCode($('share').value))
  }
  if(theme==='PVG'){
   const codes=new Set([flightCode($('flight').value),flightCode($('share').value)]);
   if($('pvgView').value!=='main')for(const row of pudongLater($('pvgLater').value)){
    codes.add(flightCode(row.flight));codes.add(flightCode(row.share))
   }
   for(const code of codes){
    identity(code);
    if(code==='MU')identity('FM');
    if(code==='KE'||code==='DL')keys.add('markSkyTeam')
   }
  }
  if(theme==='TFU'&&flightCode($('flight').value)==='CA')keys.add('markAlliance');
  if(style==='triple'){
   keys.add('pekClouds');
  }
  if(theme==='PEK'){
   identity(flightCode($('share').value));
   identity(flightCode($('next').value.trim().replace(/^\d\d?:\d\d\s+/,'')))
  }
  if(theme==='hk'){
   if(style==='counter')keys.add('sky');
   if(style==='tower'&&shot.pick==='native')keys.add('hkgate');
   if($('balloons').value==='leaves')keys.add('leaves')
  }
  if(shot.view!=='solid'&&hasScene(style,shot)){
   const scene=loungeAsset(shot,style);
   keys.add(scene);
   if(shot.wire)keys.add(wireKey(scene));
   if(shot.blur>0)keys.add(depthKey(scene))
  }
 }else if(media[bg])keys.add(bg);
 const tasks=[...keys].filter(k=>!images[k]).map(fetchSceneAsset);
 if(live&&(['PEK','YNJ','TFU','PVG'].includes(theme)||mainlandSign())&&!pekReady){
  pekFont??=document.fonts.load('700 64px "PEK Sans"','杭州兰州东京羽田').catch(()=>notice('已改用系统简体中文字体')).then(()=>{pekReady=true});
  tasks.push(pekFont)
 }
 const busy=tasks.length>0;
 $('frameSample').style.opacity=busy?'.25':'1';
 $('wait').hidden=!busy;$('drawing').setAttribute('aria-busy',busy);
 $('openCover').disabled=$('quickExport').disabled=$('export').disabled=busy;
 if(!busy)return true;
 $('wait').textContent=t('正在载入预览…');
 Promise.all(tasks).then(()=>{
  if(serial!==pendingFrame)return;
  if(frameDialog.open)syncFrame();else render()
 }).catch(error=>{
  console.error('Preview resource failed',error);
  if(serial!==pendingFrame)return;
  $('wait').textContent=t('载入失败')+' · '+error.message+' · '+t('点击重试');
  $('wait').onclick=render
 });
 return false
}
