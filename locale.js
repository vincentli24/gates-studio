// Localize the editor only. Never translate form values, artwork or flight data.
const messages=/*MESSAGES*/, airlineTW=/*AIRLINE_TW*/;
const languageKey='gates-studio.locale';
function initialLocale(){
 let preferred;
 try{preferred=localStorage.getItem(languageKey)}catch{}
 if(['zh-Hans','zh-Hant','en'].includes(preferred))return preferred;
 for(const lang of navigator.languages||[navigator.language]){
  if(/^zh/i.test(lang))return /Hant|TW|HK|MO/i.test(lang)?'zh-Hant':'zh-Hans';
  if(/^en/i.test(lang))return 'en'
 }
 return 'zh-Hans'
}
let locale=initialLocale();
const t=s=>messages[locale]?.[s]??s;
const airlineName=(code,a)=>locale==='en'?a.en:locale==='zh-Hant'?airlineTW[code]||a.zh:a.zh;
function bindCopy(root){
 const updates=[];
 function bind(source,write){
  const key=source.trim();
  if(Object.hasOwn(messages.en,key))updates.push(()=>write(source.replace(key,t(key))))
 }
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 for(let node;node=walker.nextNode();){
  if(node.parentElement.closest('script,style,svg,textarea,#uiLocale'))continue;
  const target=node;
  bind(node.data,v=>target.data=v)
 }
 for(const el of root.querySelectorAll('[aria-label],[title],[placeholder],[alt],meta[name=description]')){
  for(const attr of ['aria-label','placeholder','title','alt','content']){
   if(el.hasAttribute(attr))bind(el.getAttribute(attr),v=>el.setAttribute(attr,v))
  }
 }
 return ()=>updates.forEach(update=>update())
}
function applyLanguage(){
 document.documentElement.lang=locale;
 $('uiLocale').value=locale;
 $('languageName').textContent=$('uiLocale').selectedOptions[0].text;
 $('languageCode').textContent=({'zh-Hans':'简','zh-Hant':'繁',en:'EN'})[locale];
 refreshCopy();
 for(const opt of $('air').options){
  const code=opt.value.toUpperCase(),a=carriers[code];
  if(a)opt.text=code+' · '+airlineName(code,a)+(locale==='en'?'':'  '+a.en)
 }
 for(const opt of $('ratio').options)opt.text=opt.value+'  '+t(formats[opt.value][2]);
 for(const b of all('#regions button')){
  const name=b.dataset.section==='ports'?'机场航显':'美国航司';
  b.textContent=t(name)+' · '+b.textContent.split(' · ').pop()
 }
 for(const [key,b] of railButtons){
  const h=byCode[key];
  b.title=t(h.name)+(locale==='en'?'':' · '+h.english)+(Object.keys(variants[key]).length>1?' · '+t('再点切换款式'):'');
  b.setAttribute('aria-label',codeOf(key)+' '+t(h.name))
 }
}
function startLanguage(){
 applyLanguage();
 $('uiLocale').onchange=e=>{
  locale=e.target.value;
  try{localStorage.setItem(languageKey,locale)}catch{}
  applyLanguage();
  for(const id of ['findFlight','findShare'])delete $(id).dataset.code;
  delete $('groupKeys').dataset.list;
  for(const g of $('variant').children){
   g.label=t(eras[eraFor(theme,g.firstElementChild.value)]);
   for(const o of g.children)o.text=t(variants[theme][o.value])
  }
  for(const o of $('group').options)if(o.value==='custom')o.text=t('自定义…');
  if(theme==='as')for(const o of $('groupProgress').options)o.text=t('开放至')+' '+$('group').options[o.index].text;
  $('msg').textContent='';
  // Leave the current bitmap and any running animation timer untouched.
  const style=$('variant').value;
  updateFields(style,displayLanguage(style));
  updateCarrierButtons();
  refreshHub();
  if(live){
   const frame=frameFor(style);
   $('ratioText').textContent=(frame.pick==='native'?t('原生')+' ':'')+ratioString(...(frame.pick==='native'?[board.width,board.height]:frame.ratio))
  }
  layout()
 }
}
