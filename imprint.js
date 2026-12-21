// Export works on a frozen copy, including the current phase of an animated sign.
const imprint={mode:'off',layout:'classic',credit:'',fit:false,opacity:86};
function imprintDefaults(){
 const read=id=>$(id).value.trim();
 const city=!$('english').hidden&&read('en')||!$('chinese').hidden&&read('cn')||!$('jpCityField').hidden&&read('jpCity')||'';
 const origin=live?(theme==='std'?read('origin'):byCode[theme].airline?'':codeOf(theme)):'';
 const code=!$('airportField').hidden&&read('airport');
 const dest=code||city||'';
 const route=[origin,dest].filter(Boolean).join('  →  ');
 const meta=[$('mainFlight').hidden?'':read('flight'),$('gateField').hidden?'':read('gate')?'GATE '+read('gate'):'',$('timeField').hidden?'':read('time')].filter(Boolean).join('   ·   ');
 return {route:route.toUpperCase(),meta:meta.toUpperCase()}
}
const stampStyles={
 white:['白底','#ffffff'],black:['黑底','#101113'],
 lightInk:['透明白字',null],darkInk:['透明黑字',null]
};
// Both layouts use the same monochrome airline artwork. Never substitute a
// branded placeholder for an unverified airline.
const imprintMarks=new WeakMap();
function stampAirline(ink){
 const code=flightCode($('flight').value);
 if(!carriers[code]?.mark)return null;
 const source=images['wide'+code];
 if(!source||source.width<1)return null;
 if(!imprintMarks.has(source))imprintMarks.set(source,new Map());
 const cache=imprintMarks.get(source);
 if(cache.has(ink))return cache.get(ink);
 const logo=prepareStampLogo(source,code,ink);
 cache.set(ink,logo);
 return logo
}
function prepareStampLogo(source,code,ink){
 const ratio=source.width/source.height;
 if(ratio<1.25)return null;
 const art=document.createElement('canvas');
 art.width=Math.ceil(4*Math.min(246,ratio*86));art.height=Math.ceil(art.width/ratio);
 const pen=art.getContext('2d');
 pen.drawImage(source,0,0,art.width,art.height);
 const data=pen.getImageData(0,0,art.width,art.height),pixels=data.data;
 if(code==='UA'){
  for(let i=0;i<pixels.length;i+=4)pixels[i+3]*=Math.min(1,(255-pixels[i])/235);
  pen.putImageData(data,0,0)
 }
 // Opaque rectangular marks stay on the flight display only.
 if([0,art.width-1].every(x=>[0,art.height-1].every(y=>pixels[4*(y*art.width+x)+3]>225)))return null;
 // Discard unequal transparent margins. Bias the optical centre slightly
 // towards the ink for asymmetric marks with a tall fin or a low baseline.
 let l=art.width,t=art.height,r=-1,b=-1,mass=0,moment=0;
 for(let y=0,i=3;y<art.height;y++)for(let x=0;x<art.width;x++,i+=4){
  if(pixels[i]<20)continue;
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
  mass+=pixels[i];moment+=pixels[i]*(y+.5)
 }
 if(!mass)return null;
 const sw=r-l+1,sh=b-t+1,scale=Math.min(205/sw,55/sh);
 if(ink){
  pen.globalCompositeOperation='source-in';pen.fillStyle=ink;pen.fillRect(0,0,art.width,art.height)
 }
 let correction=Math.max(-4,Math.min(4,(t+sh/2-moment/mass)*scale*.62));
 // The Cathay brushwing rises well above the capitals. Align the word
 // itself to the credit line, independent of the logo's source resolution.
 if(code==='CX'){
  let top=b,bottom=t;
  for(let y=t;y<=b;y++){
   for(let x=l+Math.floor(sw*.33);x<=r;x++){
    if(pixels[4*(y*art.width+x)+3]<80)continue;
    top=Math.min(top,y);bottom=Math.max(bottom,y);break
   }
  }
  if(top<bottom)correction=(t+b-top-bottom)*scale/2
 }
 return {art,l,t,sw,sh,width:sw*scale,height:sh*scale,correction}
}

function drawStamp(c,mode,width,margin,route,meta,credit,layout=imprint.layout){
 const black=mode==='black'||mode==='lightInk',ink=black?'#fbfbfb':'#141518',muted=mode==='lightInk'?'#eef0f4':mode==='darkInk'?'#232427':black?'#b5b9c0':'#666970';
 const right=width-margin;
 const sans='"Helvetica Neue",Arial,sans-serif';
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function label(value,x,y,size,max,weight=500,color=ink,align='left',font=sans){
  if(!value||max<=0)return;
  c.fillStyle=color;c.textAlign='left';c.textBaseline='alphabetic';c.font=weight+' '+size+'px '+font;
  const m=c.measureText(value),visible=m.actualBoundingBoxLeft+m.actualBoundingBoxRight;
  const span=Math.abs(m.width-visible)>size*.5?m.width:visible;
  const offset=m.actualBoundingBoxLeft-(align==='right'?span:0);
  const f=Math.min(1,max/Math.max(1,span));
  c.save();c.translate(x,y);c.scale(f,Math.pow(f,.65));
  c.fillText(value,offset,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);c.restore()
 }
 function mark(x,y,h,color){
  c.save();c.translate(x,y);c.scale(h/200,h/200);c.fillStyle=color;
  for(const path of document.querySelectorAll('.brand svg:first-child path')){
   c.save();
   for(const el of [path.parentNode,path]){
    const m=el.transform.baseVal.consolidate()?.matrix;
    if(m)c.transform(m.a,m.b,m.c,m.d,m.e,m.f)
   }
   c.fill(new Path2D(path.getAttribute('d')),'evenodd');c.restore()
  }
  c.restore()
 }
 function plane(x,y,size,color){
  c.save();c.translate(x,y);c.scale(size/28,size/28);c.fillStyle=color;
  c.fill(new Path2D('M14 0Q14-1.8 9-1.8H4L-4-13H-6.5L-3.6-1.8L-10-1.35L-12.5-5H-14L-13 0L-14 5H-12.5L-10 1.35L-3.6 1.8L-6.5 13H-4L4 1.8H9Q14 1.8 14 0Z'));
  c.restore()
 }
 const title=route||meta,sub=route&&meta?meta:'';
 const logo=stampAirline(ink);
 const extent=(value,size,weight)=>{
  c.font=weight+' '+size+'px '+sans;
  return c.measureText(value).width
 };
 function divider(x,h){
  c.save();c.globalAlpha*=.38;rect(x,64-h/2,1.5,h,ink);c.restore()
 }
 // Reserve one right-hand rail in both layouts. Its order never changes
 // when a credit is added, when the airline is absent, or when the route wraps.
 let edge=right;
 if(credit){
  const room=right-margin-(!title&&layout==='route'?0:162)-(logo?logo.width+48:0);
  const creditWidth=Math.min(Math.max(0,room*(title ? .36 : .8)),extent(credit,29,550));
  label(credit,right,64,29,creditWidth,550,ink,'right');
  edge-=creditWidth+24;
  if(logo||title||layout==='classic'){divider(edge,48);edge-=24}
 }
 if(logo){
  const {art,l,t,sw,sh,width:w,height:h,correction}=logo;
  c.drawImage(art,l,t,sw,sh,edge-w,64-h/2+correction,w,h);
  edge-=w+28
 }
 if(layout==='route'&&(title||credit||logo)){
  if(sub&&logo){divider(edge,48);edge-=28}
  const span=edge-margin;
  const details=sub?Math.min(span*.49,extent(sub,26,550)):0;
  const max=span-(details?details+32:0);
  const pair=/^([A-Z]{3})\s*→\s*([A-Z]{3})$/.exec(title);
  if(pair){
   const a=extent(pair[1],58,650),b=extent(pair[2],58,650);
   const scale=Math.min(1,max/(a+b+78));
   c.save();c.translate(margin,64);c.scale(scale,scale);
   label(pair[1],0,0,58,a,650);
   plane(a+39,0,38,ink);
   label(pair[2],a+78,0,58,b,650);
   c.restore()
  }else label(title,margin,64,50,max,650);
  label(sub,edge,64,26,details,550,ink,'right');
  return
 }
 const left=margin+162;
 mark(margin,25,78,ink);rect(margin+142,26,3,76,'#e53934');
 label(title,left,sub?42:64,39,edge-left,650);
 label(sub,left,90,24,edge-left,500,muted);
}
const stampHeight=(w,h)=>Math.max(1,Math.round(Math.min(w*.126,h*.22)));
const isOverlay=mode=>mode==='lightInk'||mode==='darkInk';
const overlayHeight=(w,h)=>Math.max(1,Math.round(Math.min(w*.112,h*.16)));
function printImprint(src,route,meta,fit=imprint.fit){
 const {mode}=imprint;
 if(mode==='off')return src;
 const out=document.createElement('canvas'),c=out.getContext('2d');
 const {width:w,height:h}=src;
 // Ink goes directly over the original, with no background layer or resampling.
 if(isOverlay(mode)){
  out.width=w;out.height=h;c.drawImage(src,0,0);
  const bar=overlayHeight(w,h),unit=bar/128;
  // Apply opacity to the complete mark so overlapping shadows and letters
  // fade together. Keep all drawing confined to the bottom strip.
  const strip=document.createElement('canvas');
  strip.width=w;strip.height=bar;
  const pen=strip.getContext('2d');
  pen.scale(unit,unit);
  pen.shadowColor=mode==='lightInk'?'#000000a0':'#ffffff80';
  pen.shadowBlur=3*unit;pen.shadowOffsetY=unit;
  drawStamp(pen,mode,w/unit,w*.04/unit,route,meta,imprint.credit.trim());
  c.globalAlpha=imprint.opacity/100;
  c.drawImage(strip,0,h-bar);
  strip.width=strip.height=0;
  return out
 }
 const bar=stampHeight(w,h),pad=fit?Math.round(bar*.22):0;
 out.width=w;out.height=fit?h:h+bar;
 c.fillStyle=stampStyles[mode][1];c.fillRect(0,0,w,out.height);
 const scale=Math.min((w-2*pad)/w,(out.height-pad-bar)/h);
 c.imageSmoothingQuality='high';c.drawImage(src,(w-w*scale)/2,pad,w*scale,h*scale);
 const unit=bar/128;
 c.translate(0,out.height-bar);c.scale(unit,unit);
 const width=w/unit,margin=fit?Math.max(pad/unit,(width-w*scale/unit)/2):Math.max(35,width*.036);
 c.beginPath();c.rect(0,0,width,128);c.clip();
 drawStamp(c,mode,width,margin,route,meta,imprint.credit.trim());
 return out
}
function showExport(prefix,source=board){
 const src=document.createElement('canvas');
 src.width=source.width;src.height=source.height;src.getContext('2d').drawImage(source,0,0);
 const touch=navigator.maxTouchPoints||/MicroMessenger/i.test(navigator.userAgent);
 const swatches=Object.entries(stampStyles).map(([key,[label]])=>
  '<button data-mode="'+key+'"><canvas width="600" height="80" aria-hidden="true"></canvas><span>'+label+'</span></button>').join('');
 modal('保存图片','<div id="exportProof"><img alt="导出预览"><div id="exportProofSize" aria-live="polite"></div></div>'+
 '<div class="stampPanel"><div class="stampSettings"><div class="stampHead"><b>相机水印</b><button data-mode="off">无水印</button></div>'+
 '<div id="stampLayouts" role="group" aria-label="水印排版"><button data-layout="classic">经典</button><button data-layout="route">航线</button></div>'+
 '<div id="stampButtons" role="group" aria-label="水印样式">'+swatches+'</div>'+
 '<div id="stampDetails"><span class="rowLabel" aria-hidden="true">航线或标题</span><input id="stampRoute" aria-label="水印航线" maxlength="56" placeholder="航线或标题"><span class="rowLabel" aria-hidden="true">航班信息</span><input id="stampMeta" aria-label="水印航班信息" maxlength="70" placeholder="航班信息"><span class="rowLabel" aria-hidden="true">署名</span><input id="stampCredit" aria-label="署名" maxlength="24" placeholder="署名（选填）"><label id="fitLabel"><input type="checkbox" id="stampFit">留边保持原比例</label>'+
 '<label id="inkControls" hidden><span class="rowLabel" aria-hidden="true">水印不透明度</span><input id="inkOpacity" type="range" min="20" max="100" step="1" aria-label="水印不透明度"><output for="inkOpacity" id="inkValue"></output></label></div>'+
 '<canvas id="stampZoom" role="img" aria-label="水印细节预览" hidden></canvas>'+
 '</div><a class="primary" id="save">下载 PNG</a><small class="saveNote">'+(touch?'也可以长按预览图保存到相册':'也可右键点击预览图另存为')+'</small></div>');
 const {route,meta}=imprintDefaults(),save=$('save');
 $('stampRoute').value=route;$('stampMeta').value=meta;
 $('stampCredit').value=imprint.credit;$('stampFit').checked=source!==board||imprint.fit;
 $('inkOpacity').value=imprint.opacity;$('inkValue').textContent=imprint.opacity+'%';
 const buttons=all('.stampPanel [data-mode]');
 function previews(){
  for(const sample of all('#stampButtons canvas')){
   const pen=sample.getContext('2d'),mode=sample.parentNode.dataset.mode;
   pen.setTransform(.625,0,0,.625,0,0);
   if(isOverlay(mode)){
    // Checkerboard only appears in the picker.
    const tones=mode==='lightInk'?['#44505d','#566272']:['#e3e6e9','#c7ced4'];
    for(let i=0;i<15;i++)for(let j=0;j<2;j++){
     pen.fillStyle=tones[(i+j)%2];pen.fillRect(i*64,j*64,64,64)
    }
   }else{pen.fillStyle=stampStyles[mode][1];pen.fillRect(0,0,960,128)}
   drawStamp(pen,mode,960,32,$('stampRoute').value,$('stampMeta').value,imprint.credit)
  }
  for(const button of all('#stampLayouts button'))button.setAttribute('aria-pressed',imprint.layout===button.dataset.layout)
 }
 let pending;
 function draw(){
  clearTimeout(pending);
  try{
   const out=printImprint(src,$('stampRoute').value.trim(),$('stampMeta').value.trim(),$('stampFit').checked);
   const url=out.toDataURL('image/png');if(url==='data:,')throw Error('invalid size');
   const format=out.width+'x'+out.height;
   $('exportProofSize').textContent=out.width+' × '+out.height+' px   ·   PNG';
   $('exportProof').querySelector('img').src=url;
   // Magnify the actual strip when a portrait image would reduce it to a few pixels.
   const detail=$('stampZoom');
   detail.hidden=imprint.mode==='off'||out.height<=out.width;
   if(!detail.hidden){
    const h=(isOverlay(imprint.mode)?overlayHeight:stampHeight)(src.width,src.height);
    detail.width=Math.min(1280,out.width);detail.height=Math.round(detail.width*h/out.width);
    const crop=detail.getContext('2d');crop.imageSmoothingQuality='high';
    crop.drawImage(out,0,out.height-h,out.width,h,0,0,detail.width,detail.height)
   }
   const layoutName=imprint.layout==='route'&&imprint.mode!=='off'?'route-':'';
   save.download=prefix+layoutName+(imprint.mode==='off'?'':imprint.mode+'-')+format+'.png';
   save.href=url;save.removeAttribute('aria-disabled');
   if(out!==src)out.width=out.height=0
  }catch(error){console.error(error);save.removeAttribute('href');notice('导出失败，请缩小画幅后重试')}
 }
 function update(){
  for(const b of buttons)b.setAttribute('aria-pressed',imprint.mode===b.dataset.mode);
  $('fitLabel').hidden=isOverlay(imprint.mode);$('inkControls').hidden=!isOverlay(imprint.mode);
  $('stampDetails').hidden=imprint.mode==='off';draw()
 }
 for(const b of all('#stampLayouts button'))b.onclick=()=>{
  imprint.layout=b.dataset.layout;
  if(imprint.mode==='off')imprint.mode='white';
  previews();update()
 };
 previews();
 for(const b of buttons)b.onclick=()=>{imprint.mode=b.dataset.mode;update()};
 $('stampDetails').oninput=e=>{
  imprint.credit=$('stampCredit').value;if(source===board)imprint.fit=$('stampFit').checked;
  if(e.target.type==='checkbox')return draw();
  if(e.target.id==='inkOpacity'){
   imprint.opacity=Number(e.target.value);$('inkValue').textContent=imprint.opacity+'%'
  }
  save.removeAttribute('href');save.setAttribute('aria-disabled','true');
  clearTimeout(pending);pending=setTimeout(draw,e.target.type==='range'?85:180)
 };
 dialog.addEventListener('close',()=>{clearTimeout(pending);src.width=src.height=0},{once:true});
 update()
}
