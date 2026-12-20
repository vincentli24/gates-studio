const carrierBrowser=$('carrierBrowser');
let carrierField='flight';
const compact=s=>s.toLowerCase().normalize('NFKD').replace(/[\s.\u0300-\u036f'-]/g,'');
const carrierIndex=Object.entries(carriers).map(([code,entry])=>({
 ...entry,code,terms:[code,entry.icao,airlineTW[code],entry.zh,entry.en,...entry.aliases.split(' ')].filter(Boolean).map(compact)
}));
for(const r of new Set(carrierIndex.map(a=>a.region)))$('carrierRegion').add(new Option(r,r));
function updateCarrierButtons(){
 const fixed=live&&(byCode[theme].airline||theme==='DEN');
 $('airLabel').textContent=$('air').selectedOptions[0]?.text||t('选择航空公司');
 for(const [target,id] of [['flight','findFlight'],['share','findShare']]){
  const btn=$(id);
  btn.hidden=target==='flight'&&(fixed||!$('carrier').hidden);
  if(btn.hidden)continue;
  const code=flightCode($(target).value),entry=carriers[code];
  if(btn.dataset.code===code)continue;
  btn.dataset.code=code;btn.replaceChildren();
  if(entry){
   const im=new Image();im.src=badgeSrc(code);im.alt='';btn.append(im)
  }
  const label=document.createElement('span');
  label.textContent=entry?airlineName(code,entry):(code?code+' · ':'')+t('选航司');
  btn.title=entry?[...new Set([code,airlineName(code,entry),entry.en])].join(' · '):t('按代码或名称选择航司');
  btn.append(label)
 }
}
function applyCarrier(code){
 carrierBrowser.close();
 const field=$(carrierField);
 field.value=withCarrier(field.value,code);
 field.dispatchEvent(new Event('input',{bubbles:true}));field.focus({preventScroll:true});
 field.setSelectionRange(field.value.length,field.value.length)
}
function showCarriers(){
 const q=compact($('findCode').value),region=$('carrierRegion').value,active=flightCode($(carrierField).value);
 const pool=carrierIndex.filter(a=>!region||a.region===region);
 const exact=q?pool.filter(a=>a.terms.includes(q)):[];
 const matches=exact.length?exact:pool.filter(a=>a.terms.some(t=>t.includes(q)));
 const rank=a=>q?(a.code.toLowerCase()===q?0:compact(a.en).startsWith(q)||a.zh.startsWith(q)?1:2):a.code===active?0:1;
 matches.sort((a,b)=>rank(a)-rank(b));
 const list=$('carrierResults');list.replaceChildren();
 $('carrierCount').textContent=matches.length?matches.length+' '+t('家航司 · 点选填入 IATA 二字码'):t('没有匹配的航司，试试二字码或其他地区。');
 const items=document.createDocumentFragment();
 for(const a of matches){
  const btn=document.createElement('button');btn.type='button';btn.setAttribute('aria-pressed',a.code===active);
  const img=new Image();img.alt='';img.loading='lazy';img.src=media['wide'+a.code]||badgeSrc(a.code);
  const text=document.createElement('span'),id=document.createElement('b'),en=document.createElement('small');
  id.textContent=a.code;en.textContent=locale==='en'?a.icao:(a.icao?a.icao+' · ':'')+a.en;text.append(id,airlineName(a.code,a),en);btn.append(img,text);
  btn.onclick=()=>applyCarrier(a.code);items.append(btn)
 }
 list.append(items);list.scrollTop=0
}
function openCarriers(field){
 $('customAir').hidden=field!=='flight'||$('carrier').hidden;
 carrierField=field;$('carrierTitle').textContent=t(field==='share'?'选择共享航司':'选择航司');
 $('findCode').value='';$('carrierRegion').value='';showCarriers();carrierBrowser.showModal();
 carrierBrowser.scrollTop=0;
 if(!mobile.matches)$('findCode').focus()
}
$('customAir').onclick=()=>{
 carrierBrowser.close();$('air').value='other';
 $('air').dispatchEvent(new Event('input',{bubbles:true}));
 $('airname').focus()
};
$('chooseAir').onclick=$('findFlight').onclick=()=>openCarriers('flight');
$('findShare').onclick=()=>openCarriers('share');
$('findCode').oninput=$('carrierRegion').onchange=showCarriers;
$('findCode').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('carrierResults').firstElementChild?.click()}};
$('closeCarriers').onclick=()=>carrierBrowser.close();
carrierBrowser.onclick=e=>{
 if(e.target!==carrierBrowser)return;
 const b=carrierBrowser.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)carrierBrowser.close()
};
