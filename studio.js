// The preview remains a plain canvas. All motion belongs to the editor.
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const motion=()=>reduce.matches?'instant':'smooth';
function animatePart(el,frames,ms,delay=0){
 if(reduce.matches||!el.animate)return;
 el.getAnimations().forEach(a=>a.cancel());
 el.animate(frames,{duration:ms,easing:'cubic-bezier(.18,.78,.18,1)',delay,fill:'backwards'})
}
function flipCode(value){
 const el=$('tiles');
 if(el.dataset.value===value)return;
 el.dataset.value=value;
 const old=Array.from(el.children,b=>b.firstChild.textContent);
 el.replaceChildren();
 Array.from(value).forEach((letter,i)=>{
  const tile=document.createElement('b'),label=document.createElement('span');
  label.textContent=letter;tile.append(label);el.append(tile);
  if(old[i]===letter||reduce.matches)return;
  const flap=document.createElement('em');
  flap.textContent=old[i]||'';tile.append(flap);
  animatePart(flap,[{transform:'rotateX(0deg)'},{transform:'rotateX(-94deg)',filter:'brightness(.44)'}],175,48*i);
  animatePart(label,[{transform:'rotateX(90deg)',filter:'brightness(.4)'},{transform:'rotateX(0deg)'}],235,120+48*i)
 })
}
function tick(){
 const now=new Date(),stamp=[now.getHours(),now.getMinutes(),now.getSeconds()].map(x=>String(x).padStart(2,'0'));
 const clock=$('localTime');
 if(!clock.children.length)clock.innerHTML='<b></b>:<b></b>:<b></b>';
 stamp.forEach((digits,i)=>{
  const node=clock.children[i];
  if(node.textContent===digits)return;
  node.textContent=digits;
  animatePart(node,[{opacity:.2,transform:'translateY(-2px)'},{opacity:1,transform:'none'}],235)
 });
 setTimeout(tick,1010-now.getMilliseconds())
}
tick();
$('useTime').onclick=()=>{
 const d=new Date();
 $('now').value=[d.getHours(),d.getMinutes()].map(x=>String(x).padStart(2,'0')).join(':');
 $('now').dispatchEvent(new Event('input',{bubbles:true}))
};
const strip=$('strip'),quickList=['std','ua','dl','aa','as','hk','PEK','PVG','TFU','SZX','YNJ','WN','B6','LHR','CDG','HND','NRT','ICN','BKK','SIN','JFK'];
const railButtons=new Map(),lastVariant=new Map();
for(const key of new Set([...quickList,...hubs.map(h=>h.code)])){
 const b=document.createElement('button'),img=new Image(),text=document.createElement('span');
 img.alt='';img.loading='lazy';img.src=media['thumb'+key];
 text.textContent=key==='std'?'通用':codeOf(key);
 b.classList.toggle('hasStyles',Object.keys(variants[key]).length>1);
 b.append(img,text);strip.append(b);railButtons.set(key,b);
 b.onclick=()=>{
  if(theme!==key)return pickTemplate(key,lastVariant.get(key));
  openLibrary(b.classList.contains('hasStyles')?codeOf(key):'')
 }
}
function railEnds(){
 $('prevSet').disabled=strip.scrollLeft<2;
 $('nextSet').disabled=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-2
}
function bringIntoView(el){
 const view=strip.getBoundingClientRect(),b=el.getBoundingClientRect();
 if(!view.width)return;
 const offset=b.left<view.left+4||b.right>view.right-4?(b.left+b.right-view.left-view.right)/2:0;
 if(offset)strip.scrollBy({left:offset,behavior:motion()})
}
strip.onscroll=railEnds;new ResizeObserver(()=>{
 railEnds();const current=railButtons.get(theme);
 if(live&&current)bringIntoView(current)
}).observe(strip);
for(const [id,dir] of [['prevSet',-1],['nextSet',1]]){
 $(id).onclick=()=>strip.scrollBy({left:dir*strip.clientWidth*.88,behavior:motion()})
}
strip.onkeydown=e=>{
 const delta=({ArrowLeft:-1,ArrowRight:1})[e.key];if(!delta)return;
 e.preventDefault();const next=delta>0?e.target.nextElementSibling:e.target.previousElementSibling;
 if(next){next.focus({preventScroll:true});bringIntoView(next)}
};
$('findAirport').onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('airports').querySelector('button')?.click()}
};
const scheduleIds=['timeField','boardingField','arrivalField','actualField','nowField','dateField','durationField'];
for(const key of scheduleIds)$('detailHeading').before($(key));
$('schedule').before($('regionField'));
$('groupField').before($('customZh'),$('customEn'));
$('fields').append($('nextField'));
function showGroups(){
 if($('groupField').hidden)return;
 const keys=$('groupKeys'),options=[...$('group').options].filter(o=>!o.disabled);
 const tag=locale+theme+options.map(o=>o.value).join('/');
 if(keys.dataset.list!==tag){
  keys.dataset.list=tag;keys.replaceChildren();
  const name=theme==='dl'?'Zone':'Group';
  for(const opt of options){
   const b=document.createElement('button');b.type='button';b.value=opt.value;
   b.title=opt.text;b.setAttribute('aria-label',opt.text);
   b.textContent=opt.value==='custom'?t('自定义'):opt.value==='Priority'?opt.text:opt.value;
   b.onclick=()=>{
    $('group').value=opt.value;$('group').dispatchEvent(new Event('input',{bubbles:true}));
    if(opt.value==='custom'&&!$('groupNameField').hidden){$('groupName').focus();$('groupName').select()}
   };
   keys.append(b)
  }
  $('groupField').firstElementChild.textContent=locale==='en'?name:t('登机组别')+' · '+name;
 }
 for(const b of keys.children)b.setAttribute('aria-pressed',b.value===$('group').value)
}
let lastScene='',lastBoard='',highlight='',queueDraft=false;
const mobile=matchMedia('(max-width:980px)');
const historyTools=document.querySelector('.history');
function pinEditTools(){
 const end=mobile.matches?$('reset'):$('export');
 end.before(historyTools,$('help'));
 // Move the actual controls so the desktop and phone views share their state.
 const mode=document.querySelector('.mobileMode'),lang=document.querySelector('.localeMenu');
 if(mobile.matches){
  $('mobileSettings').append(mode,lang);
  document.querySelector('.toolbar').prepend($('hubArea'),$('themes'))
 }else{
  $('mode').after(mode);
  document.querySelector('.actions').prepend(lang);
  document.querySelector('.workhead').append($('hubArea'),$('themes'))
 }
}
mobile.addEventListener('change',pinEditTools);
pinEditTools();
// Tapping the cell padding should work like tapping its input.
$('fields').addEventListener('click',e=>{
 if(!mobile.matches||e.target.closest('button,input,textarea,select,label'))return;
 const control=e.target.closest('.flightInput,.timeNow')?.querySelector('input');
 if(control)control.focus()
});
$('mobileMode').onchange=e=>{const next=e.target.value==='live';if(live!==next)pickMode(next)};
function refreshStudio(){
 $('mobileMode').value=live?'live':'poster';
 const modeIcon=$('mobileMode').previousElementSibling,modeKey=live?'screen':'image';
 if(modeIcon.dataset.i!==modeKey){modeIcon.dataset.i=modeKey;modeIcon.innerHTML=icon(modeKey)}
 const style=$('variant').value,key=(live?'screen':'poster')+theme+style;
 $('deck').hidden=!live;article.classList.toggle('poster',!live);$('hero').classList.toggle('poster',!live);
 $('schedule').hidden=scheduleIds.every(id=>$(id).hidden);
 $('enLabel').textContent=t($('chinese').hidden?'目的地':style==='cana165'?'目的地（第二语言）':'目的地（英文）');
 const pair=theme!=='std'&&!$('airportField').hidden&&!$('english').hidden&&$('chinese').hidden;
 $('english').classList.toggle('full',!pair&&$('chinese').hidden);
 $('fields').classList.toggle('paired',pair);
 const mark=$('flightLogo'),code=flightCode($('flight').value);
 mark.hidden=!$('carrier').hidden||!$('findFlight').hidden||!badgeSrc(code);
 if(!mark.hidden&&mark.dataset.value!==code){mark.src=badgeSrc(code);mark.dataset.value=code}
 showGroups();
 if(theme==='std')flipCode($('origin').value.toUpperCase()||'—');
 if(lastScene!==key){
  if(lastScene&&mobile.matches)requestAnimationFrame(()=>focusPreview(false));
  lastScene=key;
  if(theme!=='std')flipCode(codeOf(theme));
  if(live){
   try{sessionStorage.setItem(lastTemplateKey,theme)}catch{}
   lastVariant.set(theme,style);
   for(const [k,b] of railButtons)b.setAttribute('aria-pressed',k===theme);
   const active=railButtons.get(theme);
   active.querySelector('img').src=media['thumb'+theme+'-'+style]||media['thumb'+theme];
   requestAnimationFrame(()=>{bringIntoView(active);railEnds()})
  }
  animatePart($('screenName'),[{opacity:.1,transform:'translateY(5px)'},{opacity:1,transform:'none'}],330);
  animatePart($('attribution'),[{opacity:.1},{opacity:1}],330,55);
  animatePart($('fields'),[{opacity:.55,transform:'translateY(3px)'},{opacity:1,transform:'none'}],245)
 }
 const signal=$('status').value+'-'+$('group').value;
 if(signal!==highlight){
  highlight=signal;animatePart($('indicator'),[{boxShadow:'0 0 0 0 #ffffff42'},{boxShadow:'0 0 0 7px #ffffff00'}],405)
 }
 if(!queueDraft){
  queueDraft=true;
  queueMicrotask(()=>{queueDraft=false;if(!frameDialog.open)recordDraft()})
 }
}
// Downsample once per edit at the actual display density. At zoom use the original.
const proofSteps=[];
function updateProof(){
 const proof=$('proof'),box=$('drawing');
 const scale=Math.min(1,parseFloat(box.style.width)*devicePixelRatio/board.width);
 if(!(scale>0))return;
 proof.width=Math.max(1,Math.round(board.width*scale));proof.height=Math.max(1,Math.round(board.height*scale));
 // Direct GPU minification can skip entire strokes. Halve in exact
 // two-pixel increments before the final resampling pass.
 let source=board,step=0;
 while(source.width>=proof.width*2&&source.height>=proof.height*2){
  const buffer=proofSteps[step++]??=document.createElement('canvas');
  const w=Math.round(source.width/2),h=Math.round(source.height/2);
  if(buffer.width!==w||buffer.height!==h){buffer.width=w;buffer.height=h}
  const pass=buffer.getContext('2d');
  pass.globalCompositeOperation='copy';pass.drawImage(source,0,0,w,h);source=buffer
 }
 const pen=proof.getContext('2d');pen.imageSmoothingQuality='high';pen.drawImage(source,0,0,proof.width,proof.height)
}
new ResizeObserver(updateProof).observe($('drawing'));
function boardReady(){
 updateProof();
 if(lastBoard===lastScene)return;
 lastBoard=lastScene;
 animatePart($('drawing'),[{opacity:.28,transform:'scale(.99) translateY(4px)'},{opacity:1,transform:'none'}],340)
}
// Keep a separate undo chain for each editor. A burst of typing is one edit.
const groupDrafts=new Map();
const groupFields=['group','groupProgress','groupName','lineUp','localGroup'];
function rememberGroups(){
 if(!live||!groupFields.some(id=>changed.has(id)))return;
 groupDrafts.set(theme,groupFields.map(id=>[id,$(id).value,changed.has(id)]))
}
function recallGroups(){
 const saved=groupDrafts.get(theme);
 if(!saved||!live)return;
 for(const [id,value,edited] of saved){
  $(id).value=value;
  if(edited)changed.add(id)
 }
}
const journeys=[{items:[],pos:-1},{items:[],pos:-1}];
const draftFields=all('#fields input,#fields textarea,#fields select,#lang,#ratio,#displayLang,#variant');
let editBurst='',lastKey='',lastChange=0,modeBefore;
$('fields').addEventListener('input',e=>{
 editBurst=e.target.matches('input,textarea')?e.target.id:''
});
$('fields').addEventListener('focusout',()=>lastKey='');
function historyUI(j){
 $('undo').disabled=j.pos<=0;
 $('redo').disabled=j.pos>=j.items.length-1
}
function snapshotDraft(){
 return {theme,bg,autoPhoto,manualFlight,changed:[...changed],shots:live?[...shots]:[],groups:live?[...groupDrafts]:[],values:draftFields.map(el=>el.value)}
}
function recordDraft(){
 const chain=journeys[+live],id=editBurst;editBurst='';
 const state=JSON.stringify(snapshotDraft());
 if(modeBefore!==live){modeBefore=live;lastKey='';historyUI(chain)}
 if(chain.items[chain.pos]===state)return;
 const now=performance.now();
 if(id&&id===lastKey&&now-lastChange<950&&chain.pos===chain.items.length-1&&chain.pos>0)chain.items[chain.pos]=state;
 else{
  chain.items.splice(chain.pos+1);chain.items.push(state);
  if(chain.items.length>50)chain.items.shift();
  chain.pos=chain.items.length-1
 }
 lastKey=id;lastChange=now;historyUI(chain)
}
function travel(dir){
 const j=journeys[+live],state=j.items[j.pos+dir];if(!state)return;
 j.pos+=dir;lastKey='';restoreDraft(JSON.parse(state));historyUI(j)
}
function restoreDraft(draft){
 const prev=theme;theme=draft.theme;
 if(live){
  lastLive=theme;
  const mounts=new Set([...$('mount').options].map(o=>o.value));
  shots.clear();
  for(const [k,v] of draft.shots)shots.set(k,mounts.has(v.mount)?v:{...v,mount:'auto'});
  groupDrafts.clear();for(const [k,v] of draft.groups)groupDrafts.set(k,v)
 }
 changed=new Set(draft.changed);manualFlight=draft.manualFlight;bg=draft.bg;autoPhoto=draft.autoPhoto;
 fillVariants(theme);groupSetup(theme);
 draftFields.forEach((el,i)=>el.value=draft.values[i]);
 $('timeHint').hidden=true;
 if(theme!==prev){zoom=1;document.querySelector('aside').scrollTop=0}
 render()
}
// Keep an edited display through a reload of this tab. Never restore a draft
// on a new visit, and don't serialize uploaded photos or the undo history.
const reloadKey='gates-studio.reload:'+location.pathname;
addEventListener('pagehide',e=>{
 if(e.persisted||!live||!(changed.size||shots.size||groupDrafts.size||!autoPhoto))return;
 try{
  sessionStorage.setItem(reloadKey,JSON.stringify({fields:draftFields.map(el=>el.id),draft:snapshotDraft()}))
 }catch{}
});
function resumeDisplay(){
 try{
  const raw=sessionStorage.getItem(reloadKey);
  if(!raw)return false;
  sessionStorage.removeItem(reloadKey);
  if(performance.getEntriesByType('navigation')[0]?.type!=='reload')return false;
  const {fields,draft}=JSON.parse(raw);
  if(fields.length!==draftFields.length||draftFields.some((el,i)=>el.id!==fields[i]))return false;
  const style=draft.values[fields.indexOf('variant')];
  if(!designs.some(d=>d.h.code===draft.theme&&d.style===style))return false;
  if(draft.bg==='upload')draft.bg='sky';
  restoreDraft(draft);
  return true
 }catch{return false}
}
$('undo').onclick=()=>travel(-1);$('redo').onclick=()=>travel(1);
document.addEventListener('keydown',e=>{
 if(e.isComposing||document.querySelector('dialog[open]')||article.classList.contains('big'))return;
 const editing=e.target.matches('input,textarea,select');
 if(!editing&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){
  e.preventDefault();travel(e.shiftKey?1:-1)
 }
});
function focusPreview(force=true){
 if(article.classList.contains('big'))return;
 const top=mobile.matches?Math.max(0,$('workspace').getBoundingClientRect().top+scrollY):0;
 // Keep the preview in view while trying templates, without replaying the masthead.
 if(force||scrollY>top||stage.getBoundingClientRect().bottom>innerHeight-12){
  window.scrollTo({top,behavior:motion()})
 }
}
const dock=$('previewDock'),viewport=window.visualViewport,root=document.documentElement;
new ResizeObserver(()=>{
 if(mobile.matches&&!article.classList.contains('big')){
  $('workspace').style.setProperty('--preview-height',dock.offsetHeight+'px')
 }
}).observe(dock);
// A software keyboard can move the visual viewport independently of document scroll.
function activeField(){
 const field=document.activeElement;
 return mobile.matches&&field?.matches('aside input,aside textarea,aside select')?field:null
}
function revealField(){
 const field=activeField();
 if(!field||article.classList.contains('big')||document.querySelector('dialog[open]'))return;
 const top=dock.getBoundingClientRect().bottom+12;
 const bottom=(viewport?viewport.offsetTop+viewport.height:innerHeight)-16;
 const r=field.getBoundingClientRect();
 if(r.top<top||r.bottom>bottom){
  window.scrollBy({top:r.top-top-Math.max(0,(bottom-top-r.height)/2),behavior:'instant'})
 }
}
function fitKeyboard(){
 const open=!!(activeField()&&viewport&&viewport.scale===1&&innerHeight-viewport.height>100);
 root.classList.toggle('keyboard',open);
 if(open){
  root.style.setProperty('--keyboard-top',Math.max(0,viewport.offsetTop)+'px');
  root.style.setProperty('--keyboard-limit',Math.round(viewport.height*.29)+'px');
  root.style.setProperty('--keyboard-inset',Math.ceil(innerHeight-viewport.height)+'px')
 }
}
function adjustEditor(){
 fitKeyboard();requestAnimationFrame(revealField)
}
document.addEventListener('focusin',adjustEditor);
document.addEventListener('focusout',()=>requestAnimationFrame(fitKeyboard));
viewport?.addEventListener('resize',()=>{
 // Don't pull a user back to an old input as the browser's toolbars slide away.
 const wasOpen=root.classList.contains('keyboard');
 fitKeyboard();
 if(wasOpen||root.classList.contains('keyboard'))requestAnimationFrame(revealField)
});
viewport?.addEventListener('scroll',fitKeyboard);

$('enterStudio').onclick=()=>{
 $('workspace').focus({preventScroll:true});
 focusPreview()
};
$('jump').onclick=()=>focusPreview();
$('inspect').onclick=big;
