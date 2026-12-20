// Export works on a frozen copy, including the current phase of an animated sign.
const imprint={mode:'off',credit:'',fit:false,opacity:86};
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
 lightInk:['透明白字',null],darkInk:['透明黑字',null],
 minimal:['极简','#f3f2ee'],
 ticket:['登机牌','#fffcf2'],film:['胶片','#181614'],blueprint:['蓝图','#103b9c']
};
// Reserve room for the current carrier on transparent overlays.
function stampAirline(c,mode,right,credit,ink){
 if(!isOverlay(mode))return 0;
 const code=flightCode($('flight').value);
 if(!carriers[code]?.mark)return 0;
 const source=images['wide'+code];
 if(!source||source.width<1)return 0;
 const ratio=source.width/source.height;
 if(ratio<1.25)return 0;
 const width=Math.min(209,ratio*57),height=width/ratio;
 const art=document.createElement('canvas');
 art.width=Math.ceil(width*4);art.height=Math.ceil(height*4);
 const pen=art.getContext('2d');
 pen.drawImage(source,0,0,art.width,art.height);
 if(code==='UA'){
  const data=pen.getImageData(0,0,art.width,art.height);
  for(let i=0;i<data.data.length;i+=4)data.data[i+3]*=Math.min(1,(255-data.data[i])/235);
  pen.putImageData(data,0,0)
 }
 // Opaque rectangular marks stay on the flight display only.
 if([0,art.width-1].every(x=>[0,art.height-1].every(y=>pen.getImageData(x,y,1,1).data[3]>225)))return 0;
 pen.globalCompositeOperation='source-in';pen.fillStyle=ink;pen.fillRect(0,0,art.width,art.height);
 const space=credit?Math.max(148,Math.min(310,credit.length*17+36)):0;
 const end=right-space;
 c.drawImage(art,end-width,64-height/2,width,height);
 if(credit){
  c.fillStyle=ink;c.globalAlpha*=.5;c.fillRect(end+21,40,1.5,48);c.globalAlpha*=2
 }
 return width+space+(credit?26:16)
}

function drawStamp(c,mode,width,margin,route,meta,credit){
 const black=mode==='black'||mode==='lightInk',ink=black?'#fbfbfb':'#141518',muted=mode==='lightInk'?'#eef0f4':mode==='darkInk'?'#232427':black?'#b5b9c0':'#666970';
 const right=width-margin,center=width/2;
 const sans='"Helvetica Neue",Arial,sans-serif',mono='"SFMono-Regular",Consolas,"Liberation Mono",monospace';
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function circle(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function label(value,x,y,size,max,weight=500,color=ink,align='left',font=sans){
  if(!value||max<=0)return;
  c.fillStyle=color;c.textAlign=align;c.font=weight+' '+size+'px '+font;
  const m=c.measureText(value),f=Math.min(1,max/Math.max(1,m.width));
  c.save();c.translate(x,y);c.scale(f,Math.min(1,Math.pow(f,.65)));
  c.fillText(value,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);c.restore()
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
 // Keep long destinations at least as prominent as the photographer's name.
 const crowded=title.length>24||sub.length>35;
 const creditSpace=credit?Math.min(width*(crowded ? .19 : .28),Math.max(155,credit.length*17+30)):0;
 if(mode==='minimal'){
  // An unbranded, centered caption with a single flight path.
  const secondary=[sub,credit].filter(Boolean).join('    /    ');
  const y=title&&secondary?43:64;
  const parts=title.split(/\s*→\s*/);
  if(parts.length===2&&parts.every(v=>/^[A-Z]{3}$/.test(v))){
   label(parts[0],center-99,y,46,170,600,ink,'right');
   label(parts[1],center+99,y,46,170,600);
   for(const x of [center-74,center+74])circle(x,y,4,'#c65c3b');
   for(const x of [center-64,center+24])rect(x,y-1,40,2,'#a2a19d');
   plane(center,y,31,ink)
  }else label(title,center,y,43,width-2*margin,550,ink,'center');
  label(secondary,center,title?93:64,24,width-2*margin,450,'#535451','center');
  return
 }
 if(mode==='ticket'){
  // A tear-off stub. The bars are decorative, never an encoded passenger record.
  const navy='#102550',blue='#145ab5',stub=right-185,tx=margin+108;
  rect(0,0,width,6,blue);
  rect(margin,24,84,84,navy);plane(margin+42,66,53,'#fff');
  const end=stub-24;
  label(title||'GATES STUDIO',tx,sub?45:66,47,end-tx-creditSpace,740,navy);
  label(sub,tx,95,24,end-tx-creditSpace,600,blue,'left',mono);
  label(credit,end,65,25,creditSpace-18,500,navy,'right');
  for(let y=13;y<120;y+=12)rect(stub,y,2,6,'#aaa89d');
  for(const y of [0,128])circle(stub,y,9,navy);
  const bars=[2,1,3,1,1,4,2,1,2,1,1,2,3,1,1,1,4,2,1,2,3,2,1,1,1,3,2,2,4,1,2,1,1,2,3,1,2,3,1,1,2,1,2,1,4];
  const unit=158/bars.reduce((a,b)=>a+b,0);
  let x=right-158;
  bars.forEach((n,i)=>{if(i%2===0)rect(x,27,n*unit,51,navy);x+=n*unit});
  label('GATES STUDIO',right-79,97,21,160,700,navy,'center',mono);
  return
 }
 if(mode==='film'){
  const amber='#ff9a40',paper='#ffdbad',x=margin+133;
  const step=width/Math.round(width/47);
  for(let i=step/2;i<width;i+=step){
   for(const y of [6,110]){
    c.fillStyle='#453b31';c.beginPath();c.roundRect(i-12,y,24,12,3);c.fill()
   }
  }
  mark(margin,30,68,amber);
  const end=right-(credit?creditSpace:0);
  label(title,x,sub?47:64,37,end-x,650,paper,'left',mono);
  label(sub,x,88,23,end-x,500,amber,'left',mono);
  if(credit)label(credit,right,64,25,creditSpace-18,550,amber,'right',mono);
  else if(!title)plane(right-28,64,46,amber);
  return
 }
 if(mode==='blueprint'){
  const faint='#ffffff17',aqua='#86e8ff',x=margin+122;
  for(let i=center%32;i<width;i+=32)rect(i,0,1,128,faint);
  for(let i=0;i<128;i+=32)rect(0,i,width,1,faint);
  c.save();c.translate(margin+44,64);c.rotate(-.36);
  c.strokeStyle=aqua;c.lineWidth=2;
  for(const [rx,ry] of [[42,42],[21,42],[42,16]]){
   c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);c.stroke()
  }
  rect(-42,-1,84,2,aqua);rect(-1,-42,2,84,aqua);
  c.strokeStyle='white';c.beginPath();c.moveTo(-51,20);c.quadraticCurveTo(-8,-36,43,-23);c.stroke();
  plane(43,-23,23,'white');c.restore();
  const edge=right-123;
  label(title,x,sub?44:64,42,edge-x-creditSpace,620,'white');
  label(sub,x,91,23,edge-x-creditSpace,500,aqua,'left',mono);
  label(credit,edge,64,25,creditSpace-15,500,'white','right');
  rect(right-100,26,1.5,76,'#85caff');mark(right-82,39,50,'white');
  return
 }
 const brand=stampAirline(c,mode,right,credit,ink);
 const left=margin+162,space=right-left,reserve=brand||(credit?Math.min(space*(crowded ? .24 : .35),440):0);
 mark(margin,24,80,ink);rect(margin+145,26,3,76,'#e53934');
 label(title,left,sub?45:64,39,space-reserve,650);
 label(sub,left,88,24,space-reserve,450,muted);
 label(credit,right,64,30,brand?Math.max(107,Math.min(269,credit.length*17-5)):reserve-14,450,ink,'right')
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
  c.translate(0,h-bar);c.scale(unit,unit);
  c.globalAlpha=imprint.opacity/100;
  c.shadowColor=mode==='lightInk'?'#000000a0':'#ffffff80';
  c.shadowBlur=3*unit;c.shadowOffsetY=unit;
  drawStamp(c,mode,w/unit,w*.04/unit,route,meta,imprint.credit.trim());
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
 for(const sample of all('#stampButtons canvas')){
  const pen=sample.getContext('2d'),mode=sample.parentNode.dataset.mode;
  pen.scale(.625,.625);
  if(isOverlay(mode)){
   // Checkerboard only appears in the picker.
   const tones=mode==='lightInk'?['#44505d','#566272']:['#e3e6e9','#c7ced4'];
   for(let i=0;i<15;i++)for(let j=0;j<2;j++){
    pen.fillStyle=tones[(i+j)%2];pen.fillRect(i*64,j*64,64,64)
   }
  }else{pen.fillStyle=stampStyles[mode][1];pen.fillRect(0,0,960,128)}
  drawStamp(pen,mode,960,32,'HKG  →  LHR','CX 251   ·   GATE 33','')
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
   save.download=prefix+(imprint.mode==='off'?'':imprint.mode+'-')+format+'.png';
   save.href=url;save.removeAttribute('aria-disabled');
   if(out!==src)out.width=out.height=0
  }catch(error){console.error(error);save.removeAttribute('href');notice('导出失败，请缩小画幅后重试')}
 }
 function update(){
  for(const b of buttons)b.setAttribute('aria-pressed',imprint.mode===b.dataset.mode);
  $('fitLabel').hidden=isOverlay(imprint.mode);$('inkControls').hidden=!isOverlay(imprint.mode);
  $('stampDetails').hidden=imprint.mode==='off';draw()
 }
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
