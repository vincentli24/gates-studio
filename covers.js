// The editor keeps only normalized transforms and text in history. Local
// photographs, terminal plates and gate canvases never enter session storage.
const covers=(()=>{
 const dialog=$('coverDialog'),preview=$('coverPreview'),file=$('coverFile');
 const sizes={'3:4':[1800,2400],'2:3':[1600,2400],'9:16':[1350,2400],'4:5':[1920,2400],'1:1':[2160,2160],'16:9':[2560,1440]};
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const canvas=(w,h)=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el};
 const parts=['photo','model','sign','title','detail'];
 const defaults=key=>({visible:true,x:null,y:null,scale:100,alpha:key==='model'?82:key==='photo'?97:100,ink:'white'});
 const fresh=()=>Object.fromEntries(parts.map(k=>[k,defaults(k)]));
 const order=look=>look==='fade'?[...parts]:['model','photo','sign','title','detail'];
 let design={ratio:'3:4',look:'fade',layers:fresh(),stack:null,title:'',route:'',flight:''};
 let pinned=false,layer,plate,wire,example,photo,sourceText,selected='layout',hit,drag,scheduled,session=0,selection=0,loading=false;
 const mask=canvas(1,1),pointers=new Map(),history=[],future=[];
 const active=()=>design.layers[selected],stack=()=>design.stack||order(design.look);
 const controls=dialog.querySelector('.coverControls');
 const textFields={coverTitle:'title',coverRoute:'route',coverFlight:'flight'};
 // A native scene may already include a terminal. Repaint the actual foreground
 // with the same data so the cover has only one set of perspective lines.
 function isolate(style,shot){
  if(!hasScene(style,shot))return board;
  const stand=isTriptychStand(style),column=isPillar(style);
  const [w,h]=column?[540,2700]:stand?[2040,2170]:screenSize(style);
  const surface=canvas(w,h),original=ctx;
  ctx=surface.getContext('2d');
  try{
   ctx.imageSmoothingQuality='high';
   ctx.scale(w/W,w/W);
   const read=id=>$(id).value.trim();
   if(column||stand)composeFrame(displayedFlight,style,read,w,h,{...shot,gateOnly:true,mount:'auto',pick:'3:4',coverage:100,posX:.5,posY:.5});
   else screen(displayedFlight,style,read)
  }finally{ctx=original}
  return surface
 }
 function wash(c,w,h,stops){
  const g=c.createLinearGradient(0,0,0,h);
  for(const [stop,color] of stops)g.addColorStop(stop,color);
  c.fillStyle=g;c.fillRect(0,0,w,h)
 }

 // The same geometry feeds the preview, gesture hit testing and PNG export.
 // A photo can pan inside its crop. Once it reaches the edge, the crop moves
 // with it, so the image can also be positioned anywhere as a smaller print.
 function mediaRect(img,box,p,w,h){
  const [x,y,bw,bh]=box,z=p.scale/100,zoom=Math.max(bw/img.width,bh/img.height)*z;
  const dw=img.width*zoom,dh=img.height*zoom;
  const width=Math.min(bw*z,w),height=Math.min(bh*z,h);
  const cx=p.x==null?x+bw/2:clamp(p.x*w,.06*w-dw/2,.94*w+dw/2);
  const cy=p.y==null?y+bh/2:clamp(p.y*h,.06*h-dh/2,.94*h+dh/2);
  const left=cx-dw/2,top=cy-dh/2;
  return {cx,cy,raw:[left,top,dw,dh],
   x:clamp(x+(bw-width)/2,left,left+dw-width),
   y:clamp(y+(bh-height)/2,top,top+dh-height),width,height}
 }
 function place(p,w,h,width,height,x,y){
  const cx=clamp(p.x==null?x:p.x*w,width/2,w-width/2);
  const cy=clamp(p.y==null?y:p.y*h,height/2,h-height/2);
  return {cx,cy,x:cx-width/2,y:cy-height/2,width,height}
 }
 function draw(target,full=false){
  const {ratio,look,layers}=design;
  const [ow,oh]=sizes[ratio],scale=full?1:Math.min(1,1110/Math.max(ow,oh));
  const w=Math.round(ow*scale),h=Math.round(oh*scale),u=Math.min(w,h),margin=u*.059;
  if(target.width!==w||target.height!==h){target.width=w;target.height=h}
  const c=target.getContext('2d'),aspect=layer.width/layer.height;
  const portrait=aspect<.8,wide=w/h>1.2,frame=[0,0,w,h];
  const strip=look==='strip',windowed=look==='window',blend=look==='fade';
  const img=photo||example,band=blend&&img.width/img.height>Math.max(1,1.28*w/h);
  const overlay=blend&&layers.photo.visible&&!layers.model.full;
  const details=layers.detail.visible&&(design.route.trim()||design.flight.trim());
  const title=layers.title.visible&&design.title.trim();
  const rects={};
  c.imageSmoothingQuality=full?'high':'medium';
  c.fillStyle='#0a0d12';c.fillRect(0,0,w,h);
  if(mask.width!==w||mask.height!==h){mask.width=w;mask.height=h}
  const m=mask.getContext('2d');
  function startMask(r,rounded=false){
   m.clearRect(0,0,w,h);m.save();m.imageSmoothingQuality=c.imageSmoothingQuality;
   m.beginPath();m.roundRect(r.x,r.y,r.width,r.height,rounded?r.width*.39:0);m.clip()
  }
  function finishMask(alpha){
   m.restore();c.globalAlpha=alpha;c.drawImage(mask,0,0)
  }
  // Only feather an exposed edge. A flush edge must stay fully opaque.
  function feather(r,vertical=true){
   const edge=Math.min(r.width,r.height)*.16;
   function fade(x,y,dx,dy){
    const g=m.createLinearGradient(x,y,x+dx,y+dy);
    g.addColorStop(0,'#0000');g.addColorStop(1,'#000');
    m.globalAlpha=1;m.globalCompositeOperation='destination-in';
    // destination-in clears outside the source too. Cover the entire mask
    // with the gradient, which stays opaque beyond the short transition.
    m.fillStyle=g;m.fillRect(0,0,w,h)
   }
   if(r.x>1)fade(r.x,r.y,edge,0);
   if(r.x+r.width<w-1)fade(r.x+r.width,r.y,-edge,0);
   if(vertical&&r.y>1)fade(r.x,r.y,0,edge);
   if(vertical&&r.y+r.height<h-1)fade(r.x,r.y+r.height,0,-Math.min(edge,2*(h-r.y-r.height)))
  }
  function drawPhoto(p){
   let box=frame;
   if(band){
    const height=clamp(1.32*w*img.height/img.width,.47*h,.64*h);
    box=[0,.44*h-height/2,w,height]
   }
   if(strip)box=wide?[w*.39,0,w*.61,h]:[0,.235*h,w,h*.515];
   if(windowed){
    const ph=Math.min(h*.70,w*1.09),pw=Math.min(ph*.81,w*(portrait?.68:.79));
    box=[(portrait?.39:wide?.69:.5)*w-pw/2,h*.51-ph/2,pw,ph]
   }
   const r=mediaRect(img,box,p,w,h);
   startMask(r,windowed);
   m.drawImage(img,...r.raw);
   if(band){
    const fade=m.createLinearGradient(0,r.y,0,r.y+r.height);
    for(const [k,v] of [[0,'#0000'],[.23,'#000'],[.70,'#000'],[1,'#0000']])fade.addColorStop(k,v);
    m.globalCompositeOperation='destination-in';m.fillStyle=fade;m.fillRect(0,0,w,h)
   }
   if(blend)feather(r,!band);
   if(windowed){
    c.save();c.beginPath();c.roundRect(r.x,r.y,r.width,r.height,r.width*.39);
    c.lineWidth=u*.022;c.strokeStyle='#111317';c.shadowColor='#000a';c.shadowBlur=.027*u;c.stroke();
    c.shadowBlur=0;c.lineWidth=u*.0025;c.strokeStyle='#ffffff9c';c.stroke();c.restore()
   }
   if((title&&layers.title.ink==='white')||(details&&layers.detail.ink==='white')){
    m.globalCompositeOperation='source-atop';
    wash(m,w,h,[[0,'#04070de0'],[.135,'#06091280'],[.34,'#01040b00']])
   }
   finishMask(p.alpha/100);
   return r
  }
  function drawModel(p){
   const mix=p.alpha/100;
   if(!mix)return;
   const box=overlay&&!wide?[0,h*.38,w,h*.62]:frame;
   const r=mediaRect(plate,box,p,w,h);
   startMask(r);
   m.drawImage(plate,...r.raw);
   m.globalCompositeOperation='screen';
   m.globalAlpha=overlay?.98:.72;m.drawImage(wire,...r.raw);
   if(overlay){
    const reach=Math.max(0,mix-.82),{x,y,width,height}=r;
    const fade=wide?m.createLinearGradient(x+width*.20,y+height*.35,x+width*(.90-reach),y+height*.77):
     m.createLinearGradient(0,y,0,y+height*(.37-.72*reach)/.62);
    fade.addColorStop(0,'#0000');fade.addColorStop(.25,'#0002');fade.addColorStop(.69,'#000e');fade.addColorStop(1,'#000');
    m.globalAlpha=1;m.globalCompositeOperation='destination-in';m.fillStyle=fade;m.fillRect(0,0,w,h)
   }
   if(blend)feather(r);
   finishMask(overlay?1-(1-mix)**1.7:mix);
   return r
  }
  function drawSign(p){
   const maxW=(portrait?.42:wide?.50:.86)*w,maxH=(portrait?.665:wide?.49:strip&&aspect<1.6?.32:.37)*h;
   const base=Math.min(maxW,maxH*aspect),maxScale=Math.floor(98.6*Math.min(w,h*aspect)/base);
   const sw=base*Math.min(p.scale,maxScale)/100;
   const r=place(p,w,h,sw,sw/aspect,portrait?.94*w-sw/2:w*(wide?.34:.5),h*(portrait?.593:wide?.63:strip?.782:.741));
   c.shadowColor='#010207b8';c.shadowBlur=u*.034;c.shadowOffsetY=u*.014;
   c.drawImage(layer,r.x,r.y,r.width,r.height);
   return {...r,maxScale}
  }
  const headerY=margin+u*.016;
  function drawTitle(p){
   if(!title)return;
   const ty=Math.min(h*.205,headerY+u*.163),base=Math.min(u*.164,(ty-headerY)*1.02);
   const setFont=size=>{
    c.font='700 '+size+'px "Helvetica Neue",Arial,"PingFang SC",sans-serif';
    if('letterSpacing' in c)c.letterSpacing=(-size*.022)+'px'
   };
   setFont(base);
   const natural=Math.max(1,c.measureText(title).width);
   const fit=Math.min(1,(w-2*margin)/natural),maxScale=Math.min(300,Math.floor(98*w/(natural*fit)));
   const size=base*fit*Math.min(p.scale,maxScale)/100;
   setFont(size);
   const metrics=c.measureText(title),width=Math.min(w*.98,metrics.width);
   const asc=metrics.actualBoundingBoxAscent,desc=Math.max(0,metrics.actualBoundingBoxDescent);
   const height=Math.max(asc+desc,size*.7);
   const r=place(p,w,h,width,height,margin-.006*u+width/2,(details?ty:ty-.046*u)-asc+height/2);
   c.shadowColor=p.ink==='white'?'#0004':'#fff3';c.shadowBlur=.008*u;
   c.fillText(title,r.x,r.y+asc,r.width);
   return {...r,maxScale}
  }
  function drawDetails(p){
   if(!details)return;
   const width=Math.min(w*.98,(w-2*margin)*p.scale/100),size=u*.032*p.scale/100;
   const r=place(p,w,h,width,1.6*size,w/2,headerY-.2*size);
   const y=r.y+size;
   c.font='600 '+size+'px "SFMono-Regular",Consolas,"Liberation Mono",monospace';
   const a=design.route.trim(),b=design.flight.trim();
   const left=b?Math.min(width*.52,c.measureText(a).width):width;
   if(a)c.fillText(a,r.x,y,left);
   c.textAlign='right';
   if(b)c.fillText(b,r.x+width,y,width-left-(a?width*.04:0));
   c.globalAlpha*=.68;c.fillRect(r.x,y+.55*size,width,Math.max(1,u*.0014));
   return r
  }
  const drawPart={photo:drawPhoto,model:drawModel,sign:drawSign,title:drawTitle,detail:drawDetails};
  for(const key of stack()){
   const p=layers[key];
   if(!p.visible)continue;
   c.save();c.globalAlpha=p.alpha/100;c.fillStyle=p.ink;
   rects[key]=drawPart[key](p);
   c.restore()
  }
  if(!full){
   hit={w,h,rects,wide,blend:overlay};
   if(drag&&rects[drag.key])guides(c,w,h,rects[drag.key])
  }
 }
 function repaint(){
  if(!dialog.open||!plate||!layer||!(photo||example))return;
  draw(preview);scaleControl();$('saveCover').disabled=loading
 }
 function queue(){
  cancelAnimationFrame(scheduled);scheduled=requestAnimationFrame(repaint)
 }
 function updateHistory(){
  $('coverUndo').disabled=history.length<2;$('coverRedo').disabled=!future.length
 }
 function record(clear=false){
  if(clear){history.length=future.length=0}
  const data=JSON.stringify(design);
  if(data!==history.at(-1)){
   history.push(data);future.length=0;
   if(history.length>50)history.shift()
  }
  updateHistory()
 }
 function travel(redo){
  if(drag)return;
  if(redo&&future.length)history.push(future.pop());
  else if(!redo&&history.length>1)future.push(history.pop());
  else return;
  design=JSON.parse(history.at(-1));sync();updateHistory();queue()
 }
 function change(edit){
  edit();record();sync();queue()
 }
 function scaleControl(){
  if(!active())return;
  const input=$('layerScale');
  input.max=hit?.rects[selected]?.maxScale??300;
  input.value=active().scale;
  $('scaleValue').textContent=input.value+'%'
 }
 function outputs(){
  const p=active();
  $('mixValue').textContent=design.layers.model.alpha+'%';
  if(!p)return;
  scaleControl();
  $('alphaValue').textContent=p.alpha+'%'
 }
 function pressed(id,prop,value){
  for(const b of $(id).children)b.setAttribute('aria-pressed',b.dataset[prop]===value)
 }
 function sync(){
  const [w,h]=sizes[design.ratio],p=active(),layout=selected==='layout';
  preview.style.setProperty('--ratio',w/h);$('coverSize').textContent=w+' × '+h;
  pressed('coverRatio','ratio',design.ratio);pressed('coverLooks','look',design.look);
  pressed('coverTabs','part',selected);
  for(const b of $('coverTabs').children){
   const item=design.layers[b.dataset.part];
   b.classList.toggle('muted',!!item&&(!item.visible||item.alpha===0))
  }
  $('photoChoice').hidden=!layout&&selected!=='photo';
  $('coverLooks').hidden=$('resetCover').hidden=!layout;
  $('titleEdit').hidden=selected!=='title';$('detailEdit').hidden=selected!=='detail';
  $('layerTop').hidden=$('layerSettings').hidden=layout;
  $('mixRow').hidden=!layout&&selected!=='model';
  $('modelMode').hidden=selected!=='model'||design.look!=='fade'||!design.layers.photo.visible;
  $('fullModel').checked=!!design.layers.model.full;
  $('terminalMix').value=design.layers.model.alpha;
  for(const [id,k] of Object.entries(textFields))if($(id).value!==design[k])$(id).value=design[k];
  if(p){
   $('layerUp').disabled=stack().at(-1)===selected;
   $('layerDown').disabled=stack()[0]===selected;
   $('coverVisible').checked=p.visible;
   $('layerAlpha').value=p.alpha;
   $('alphaRow').hidden=selected==='model';
   $('inkRow').hidden=selected!=='detail'&&selected!=='title';
   pressed('layerInk','ink',p.ink)
  }
  outputs()
 }
 function choose(key,lock=false){
  pinned=lock;selected=key;sync();controls.scrollTop=0
 }
 const ratioGroup=$('coverRatio');
 for(const ratio of Object.keys(sizes)){
  const b=document.createElement('button'),span=document.createElement('span');
  span.textContent=ratio;b.dataset.ratio=ratio;b.append(span);
  b.onclick=()=>change(()=>design.ratio=ratio);ratioGroup.append(b)
 }
 for(const b of $('coverTabs').children)b.onclick=()=>choose(b.dataset.part,true);
 for(const b of $('coverLooks').children)b.onclick=()=>change(()=>{
  design.look=b.dataset.look
 });
 for(const b of $('layerInk').children)b.onclick=()=>change(()=>active().ink=b.dataset.ink);
 $('coverVisible').onchange=e=>change(()=>{
  const p=active();p.visible=e.target.checked;
  if(p.visible&&!p.alpha)p.alpha=defaults(selected).alpha
 });
 $('resetLayer').onclick=()=>change(()=>design.layers[selected]=defaults(selected));
 $('fullModel').onchange=e=>change(()=>design.layers.model.full=e.target.checked);
 $('resetCover').onclick=()=>change(()=>{design.layers=fresh();design.stack=null});
 $('layerCenter').onclick=()=>change(()=>active().x=active().y=.5);
 function reorder(step){
  const list=[...stack()],i=list.indexOf(selected);
  if(!list[i+step])return;
  list.splice(i,1);list.splice(i+step,0,selected);
  change(()=>design.stack=list)
 }
 $('layerUp').onclick=()=>reorder(1);
 $('layerDown').onclick=()=>reorder(-1);
 $('coverUndo').onclick=()=>travel(false);
 $('coverRedo').onclick=()=>travel(true);
 for(const [id,k] of Object.entries(textFields)){
  $(id).oninput=e=>{design[k]=e.target.value;queue()};
  $(id).onchange=()=>record()
 }
 for(const id of ['layerScale','layerAlpha','terminalMix']){
  $(id).oninput=e=>{
   const p=id==='terminalMix'?design.layers.model:active();
   p[id==='layerScale'?'scale':'alpha']=Number(e.target.value);
   if(id==='terminalMix'&&p.alpha){p.visible=true;$('coverVisible').checked=true}
   outputs();queue()
  };
  $(id).onchange=()=>{record();sync()}
 }
 function updatePhotoLabel(){
  $('choosePhoto').querySelector('span').textContent=t(photo?'更换照片':'上传照片');
  $('removePhoto').hidden=!photo;
  $('photoHint').textContent=t(photo?'照片仅在本机处理':'示例照片 · 你的照片只在本机处理')
 }
 async function open(){
  const request=++session,style=$('variant').value,shot=frameFor(style);
  const scene=heroAsset(style,shot),lines=wireKey(scene);
  const airport=theme==='std'?$('origin').value.trim().toUpperCase():byCode[theme].airline?'':codeOf(theme);
  const dest=$('airport').value.trim().toUpperCase()||codeFor(displayedFlight.en||''),gate=$('gateField').hidden?'':displayedFlight.gate;
  const flight=$('mainFlight').hidden?'':displayedFlight.flight;
  const title=(!$('english').hidden&&$('en').value.trim())||(!$('chinese').hidden&&$('cn').value.trim())||dest;
  const route=airport?[airport,(/^[A-Z]{3}$/.test(dest)&&dest!==airport)?dest:''].filter(Boolean).join(' → '):byCode[theme].english.toUpperCase();
  const meta=[flight,gate?'GATE '+gate:'',$('timeField').hidden?'':displayedFlight.time].filter(Boolean).join('  /  ');
  // A flight edit should not undo a manually composed cover. Refresh only
  // text that still follows the template, preserving any custom captions.
  const next={theme,style,title:title.toUpperCase(),route,flight:meta};
  if(!sourceText||theme!==sourceText.theme||style!==sourceText.style){
   design={...design,layers:fresh(),stack:null,title:next.title,route,flight:meta};
   record(true)
  }else if(Object.values(textFields).some(key=>sourceText[key]!==next[key])){
   for(const key of Object.values(textFields))if(design[key]===sourceText[key])design[key]=next[key];
   record(true)
  }
  sourceText=next;
  choose('layout');
  $('saveCover').disabled=true;$('coverMessage').textContent=t('正在载入预览…');
  updatePhotoLabel();dialog.showModal();dialog.querySelector('.coverControls').scrollTop=0;
  try{
   const needed=[scene,lines,'sky'];
   await Promise.all(needed.filter(k=>!images[k]).map(fetchSceneAsset));
   if(request!==session||!dialog.open)return;
   plate=images[scene];wire=images[lines];example=images.sky;layer=isolate(style,shot);
   repaint();if(!loading)$('coverMessage').textContent=''
  }catch(error){
   if(request===session)$('coverMessage').textContent=t('载入失败');
   console.error(error)
  }
 }
 $('openCover').onclick=open;
 $('closeCover').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{
  session++;selection++;loading=false;cancelAnimationFrame(scheduled);drag=hit=null;pointers.clear();
  if(layer&&layer!==board)layer.width=layer.height=0;
  plate=wire=layer=null;preview.width=mask.width=1
 });
 $('choosePhoto').onclick=()=>file.click();
 file.onchange=async()=>{
  const input=file.files[0];file.value='';if(!input)return;
  const id=++selection,url=URL.createObjectURL(input);
  loading=true;$('coverMessage').textContent=t('正在载入预览…');$('saveCover').disabled=true;
  try{
   const image=await loadImage(url);
   if(id!==selection||!dialog.open)return;
   const factor=Math.min(1,3200/Math.max(image.naturalWidth,image.naturalHeight));
   const next=canvas(Math.max(1,Math.round(image.naturalWidth*factor)),Math.max(1,Math.round(image.naturalHeight*factor)));
   const pen=next.getContext('2d');pen.imageSmoothingQuality='high';pen.drawImage(image,0,0,next.width,next.height);
   if(photo)photo.width=photo.height=0;
   photo=next;design.layers.photo=defaults('photo');record(true);sync();
   updatePhotoLabel();$('coverMessage').textContent=''
  }catch{
   if(id===selection)$('coverMessage').textContent=t('图片无法打开，请选择 JPG、PNG 或 WebP 文件')
  }finally{URL.revokeObjectURL(url);if(id===selection){loading=false;repaint()}}
 };
 $('removePhoto').onclick=()=>{
  selection++;loading=false;if(photo)photo.width=photo.height=0;photo=null;
  design.layers.photo=defaults('photo');record(true);sync();$('coverMessage').textContent='';
  updatePhotoLabel();repaint()
 };

 // Tabs can target a covered layer. On the canvas, prefer the frontmost
 // visible element, allowing for the transparent part of the blended roof.
 function pick(x,y){
  const {rects}=hit;
  const inside=r=>r&&x>=r.x&&x<=r.x+r.width&&y>=r.y&&y<=r.y+r.height;
  if(pinned&&inside(rects[selected]))return selected;
  const pad=8*hit.w/preview.getBoundingClientRect().width;
  for(const key of stack().slice().reverse()){
   const r=rects[key];if(!r)continue;
   if(key==='title'||key==='detail'){
    if(inside({...r,y:r.y-pad*.45,height:r.height+pad}))return key;
   }else if(inside(r)){
    if(key==='model'&&hit.blend&&rects.photo){
     const px=(x-r.x)/r.width,py=(y-r.y)/r.height;
     if(hit.wide?px+.55*py<.88:py<.32)continue
    }
    if(key==='photo'&&design.look==='window'){
     const radius=Math.min(r.width*.39,r.height/2);
     const dx=x-clamp(x,r.x+radius,r.x+r.width-radius);
     const dy=y-clamp(y,r.y+radius,r.y+r.height-radius);
     if(Math.hypot(dx,dy)>radius)continue
    }
    return key
   }
  }
  return null
 }
 function guides(c,w,h,r){
  const unit=w/preview.getBoundingClientRect().width;
  c.save();c.lineWidth=unit;c.strokeStyle='#ffffffc0';
  c.setLineDash([4*unit,3*unit]);c.strokeRect(r.x,r.y,r.width,r.height);
  c.setLineDash([]);c.strokeStyle='#83e4ff';
  c.fillStyle=c.strokeStyle;
  if(drag.gx)c.fillRect(drag.gx*w,0,unit,h);
  if(drag.gy)c.fillRect(0,drag.gy*h,w,unit);
  c.restore()
 }
 function pos(e){
  const r=preview.getBoundingClientRect();
  return {x:e.clientX-r.left,y:e.clientY-r.top}
 }
 function gesture(){
  const [a,b]=pointers.values();
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}:a
 }
 function begin(key){
  const r=hit.rects[key],box=preview.getBoundingClientRect();
  drag={key,start:gesture(),w:box.width,h:box.height,x:r.cx/hit.w,y:r.cy/hit.h,
   scale:Number($('layerScale').value),before:drag?.before||{...active()}}
 }
 preview.onpointerdown=e=>{
  if(!hit||e.button!==0||pointers.size>=2)return;
  if(!drag){
   const {x,y}=pos(e),b=preview.getBoundingClientRect();
   const key=pick(x/b.width*hit.w,y/b.height*hit.h);
   if(!key)return;
   choose(key);
   preview.focus({preventScroll:true})
  }
  preview.setPointerCapture(e.pointerId);pointers.set(e.pointerId,pos(e));
  begin(selected);queue()
 };
 function move(e){
  if(!drag||!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,pos(e));
  const p=design.layers[drag.key],g=gesture(),s=drag.start;
  const dx=g.x-s.x,dy=g.y-s.y;
  if(g.d&&s.d){
   p.scale=clamp(Math.round(drag.scale*g.d/s.d),25,Number($('layerScale').max));
   outputs()
  }
  if(!drag.moved&&Math.hypot(dx,dy)<2){if(g.d)queue();return}
  drag.moved=true;
  const r=hit.rects[drag.key];
  const bg=!!r.raw;
  const axis=(start,delta,size,extent,guide)=>{
   const raw=start+delta/size;
   const limit=bg?Math.max(-2,.06-extent/2):extent/2;
   // When panning a large photo, stop at its crop boundary before an
   // almost coincident thirds guide can reveal a thin strip of canvas.
   if(bg&&!e.altKey&&extent>=1&&delta!==0){
    const edge=[extent/2,1-extent/2].find(n=>Math.abs(n-raw)*size<5);
    if(edge!=null)return {value:edge}
   }
   const target=!e.altKey&&delta!==0&&[.5,1/3,2/3].find(n=>n>=limit&&n<=1-limit&&
    Math.abs(n-raw)*size<(n===guide?7:4));
   return {value:target||clamp(raw,limit,1-limit),guide:target}
  };
  const a=axis(drag.x,dx,drag.w,bg?r.raw[2]/hit.w:r.width/hit.w,drag.gx);
  const b=axis(drag.y,dy,drag.h,bg?r.raw[3]/hit.h:r.height/hit.h,drag.gy);
  p.x=a.value;p.y=b.value;drag.gx=a.guide;drag.gy=b.guide;queue()
 }
 function end(e){
  if(!drag||!pointers.has(e.pointerId))return;
  if(e.type==='pointerup')move(e);
  pointers.delete(e.pointerId);
  if(e.type==='pointercancel'){
   design.layers[drag.key]=drag.before;pointers.clear();sync()
  }
  if(pointers.size){repaint();begin(drag.key);return}
  drag=null;record();queue()
 }
 preview.onpointermove=move;
 preview.onpointerup=preview.onlostpointercapture=preview.onpointercancel=end;
 dialog.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea')||e.isComposing||drag)return;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();travel(e.shiftKey);return}
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  const r=hit?.rects[selected];
  if(!r||!dir)return;
  e.preventDefault();
  const [w,h]=sizes[design.ratio],step=e.shiftKey?10:1;
  change(()=>{
   const p=active(),lx=r.raw?.[2]?Math.min(0,.06-r.raw[2]/hit.w/2):r.width/hit.w/2;
   const ly=r.raw?.[3]?Math.min(0,.06-r.raw[3]/hit.h/2):r.height/hit.h/2;
   p.x=clamp((p.x??r.cx/hit.w)+dir[0]*step/w,lx,1-lx);
   p.y=clamp((p.y??r.cy/hit.h)+dir[1]*step/h,ly,1-ly)
  })
 });
 $('saveCover').onclick=()=>{
  const out=canvas(...sizes[design.ratio]);
  try{
   draw(out,true);mask.width=1;
   showExport('GatesStudio-'+codeOf(theme)+'-cover-',out)
  }finally{out.width=out.height=0}
 };
 return {open}
})();
