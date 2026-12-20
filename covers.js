// Photo covers use an isolated sign, a terminal plate with its registered wire
// pass, and a local image. Only the final save allocates a full-size composite.
const covers=(()=>{
 const dialog=$('coverDialog'),preview=$('coverPreview'),file=$('coverFile');
 const sizes={'3:4':[1800,2400],'4:5':[1920,2400],'1:1':[2160,2160],'9:16':[1350,2400],'16:9':[2560,1440]};
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const canvas=(w,h)=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el};
 let layer,plate,wire,example,photo,caption='',tag='',meta='',layout='fade';
 let signX,signY,panX=.5,panY=.5,hit,drag,scheduled,session=0,selection=0,loading=false;
 const mask=canvas(1,1);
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
 function fit(c,img,rect,scale=1,px=.5,py=.5){
  const [x,y,w,h]=rect,zoom=Math.max(w/img.width,h/img.height)*scale;
  const dw=img.width*zoom,dh=img.height*zoom;
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  c.drawImage(img,x-(dw-w)*px,y-(dh-h)*py,dw,dh);c.restore();
  return [dw-w,dh-h]
 }
 function wash(c,w,h,stops){
  const g=c.createLinearGradient(0,0,0,h);
  for(const [stop,color] of stops)g.addColorStop(stop,color);
  c.fillStyle=g;c.fillRect(0,0,w,h)
 }
 function text(c,label,x,y,space,size,weight,align='left',mono=false){
  if(!label)return;
  const family=mono?'"SFMono-Regular",Consolas,"Liberation Mono",monospace':'"Helvetica Neue",Arial,"PingFang SC",sans-serif';
  c.save();c.fillStyle='#fff';c.textAlign=align;c.textBaseline='alphabetic';
  c.font=weight+' '+size+'px '+family;
  size=Math.min(size,size*space/Math.max(1,c.measureText(label).width));
  c.font=weight+' '+size+'px '+family;
  if(!mono&&'letterSpacing' in c)c.letterSpacing=(-size*.022)+'px';
  c.fillText(label,x,y,space);c.restore()
 }
 function draw(target,full=false){
  const [ow,oh]=sizes[$('coverRatio').value],scale=full?1:Math.min(1,1110/Math.max(ow,oh));
  const w=Math.round(ow*scale),h=Math.round(oh*scale),u=Math.min(w,h),margin=u*.059;
  if(target.width!==w||target.height!==h){target.width=w;target.height=h}
  const c=target.getContext('2d'),signAspect=layer.width/layer.height;
  const portrait=signAspect<.8,wide=w/h>1.2;
  const ribbon=layout==='strip',windowed=layout==='window',blend=layout==='fade';
  const img=photo||example,alpha=Number($('photoStrength').value)/100;
  const frame=[0,0,w,h];
  c.imageSmoothingQuality=full?'high':'medium';
  c.fillStyle='#0a0d12';c.fillRect(0,0,w,h);
  const mix=+$('terminalMix').value/100;
  // Place the vanishing point beside the sign. Mask the registered pair
  // together, so wire lines never spill across the photo's main subject.
  if(mask.width!==w||mask.height!==h){mask.width=w;mask.height=h}
  const m=mask.getContext('2d');
  m.clearRect(0,0,w,h);m.imageSmoothingQuality=c.imageSmoothingQuality;
  const terminal=blend&&!wide?[0,h*.38,w,h*.62]:frame;
  function architecture(){
   if(!mix)return;
   m.save();fit(m,plate,terminal);
   m.globalCompositeOperation='screen';
   m.globalAlpha=blend?.98:.72;fit(m,wire,terminal);
   if(blend){
    // At high strength reveal more of the roof, without shifting the view.
    const reach=Math.max(0,mix-.82);
    const fade=wide?m.createLinearGradient(w*.20,h*.35,w*(.90-reach),h*.77):m.createLinearGradient(0,h*.38,0,h*(.75-.72*reach));
    fade.addColorStop(0,'#0000');fade.addColorStop(.25,'#0002');fade.addColorStop(.69,'#000e');fade.addColorStop(1,'#000');
    m.globalAlpha=1;m.globalCompositeOperation='destination-in';m.fillStyle=fade;m.fillRect(0,0,w,h)
   }
   m.restore();
   c.save();c.globalAlpha=blend?1-(1-mix)**1.7:mix*.82;c.drawImage(mask,0,0);c.restore();
   m.clearRect(0,0,w,h)
  }
  if(!blend)architecture();
  // A cropped photo band, a round-cornered aircraft window or an exposure
  // that gradually gives way to the dark departures hall.
  let box=frame;
  // A landscape cabin photo would lose both outboard seats on a tall canvas.
  // Let it meet the title and the terminal through feathered edges.
  const band=blend&&img.width/img.height>1.28*w/h;
  if(band)box=[0,.12*h,w,.64*h];
  if(ribbon)box=wide?[w*.39,0,w*.61,h]:[0,.235*h,w,h*.515];
  if(windowed){
   const ph=Math.min(h*.70,w*1.09),pw=Math.min(ph*.81,w*(portrait?.68:.79));
   box=[(portrait?.39:wide?.69:.5)*w-pw/2,h*.51-ph/2,pw,ph]
  }
  c.save();
  if(windowed){
   const [x,y,bw,bh]=box;
   const edge=new Path2D();edge.roundRect(x,y,bw,bh,bw*.39);
   c.save();c.lineWidth=u*.022;c.strokeStyle='#111317';c.shadowColor='#000a';c.shadowBlur=.027*u;c.stroke(edge);
   c.shadowBlur=0;c.lineWidth=u*.0025;c.strokeStyle='#ffffff9c';c.stroke(edge);c.restore();
   c.clip(edge)
  }
  c.globalAlpha=alpha;
  const [dx,dy]=fit(c,img,box,+$('photoScale').value/100,panX,panY);
  c.restore();
  if(band)wash(c,w,h,[[0,'#0a0d12'],[.12,'#0a0d12'],[.265,'#0a0d1200'],[.57,'#0a0d1200'],[.76,'#0a0d12'],[1,'#0a0d12']]);
  if(blend)architecture();
  const label=$('coverTitle').value.trim(),details=$('coverDetail').checked;
  if(!ribbon&&!windowed&&(label||details)){
   wash(c,w,h,[[0,'#04070de0'],[.135,'#06091280'],[.34,'#01040b00']])
  }
  if(windowed)wash(c,w,h,[[0,'#090b10ac'],[.285,'#06090e00']]);
  if(wide&&ribbon)wash(c,w,h,[[0,'#0103099e'],[.34,'#01040900']]);
  const factor=Number($('signScale').value)/100;
  const maxW=(portrait?.42:wide?.50:.86)*w,maxH=(portrait?.665:wide?.49:ribbon&&signAspect<1.6?.32:.37)*h;
  const sw=Math.min(maxW*factor,maxH*factor*signAspect,w*.948,h*.92*signAspect),sh=sw/signAspect;
  const cx=clamp((signX??(portrait?.94-sw/w/2:wide?.34:.5))*w,sw/2,w-sw/2);
  const cy=clamp((signY??(portrait?.593:wide?.63:ribbon?.782:.741))*h,sh/2,h-sh/2);
  const x=cx-sw/2,y=cy-sh/2;
  c.save();c.shadowColor='#010207b8';c.shadowBlur=u*.034;c.shadowOffsetY=u*.014;
  c.drawImage(layer,x,y,sw,sh);c.restore();
  // A single baseline for the route and flight, and an editable tightly set title.
  const headerY=margin+u*.016,ty=Math.min(h*.205,headerY+u*.163);
  if(details){
   text(c,caption,margin,headerY,w*.42,.032*u,600,'left',true);
   text(c,meta,w-margin,headerY,w*.45,.032*u,600,'right',true);
   c.fillStyle='#ffffffad';c.fillRect(margin,headerY+.018*u,w-2*margin,Math.max(1,u*.0014))
  }
  text(c,label,margin-.006*u,details?ty:ty-.046*u,w-2*margin,Math.min(u*.164,(ty-headerY)*1.02),700);
  if(!full)hit={x,y,sw,sh,w,h,dx,dy}
 }
 function repaint(){
  if(!dialog.open||!plate||!layer||!(photo||example))return;
  const [w,h]=sizes[$('coverRatio').value];
  preview.style.setProperty('--ratio',w/h);$('coverSize').textContent=w+' × '+h;
  $('mixValue').textContent=$('terminalMix').value+'%';
  draw(preview);$('saveCover').disabled=loading
 }
 function queue(){
  cancelAnimationFrame(scheduled);scheduled=requestAnimationFrame(repaint)
 }
 function resetPosition(){
  signX=signY=undefined;panX=panY=.5;drag=null;
  $('photoScale').value=$('signScale').value='100';queue()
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
  const signature=[theme,style,flight,title].join('/');
  if(tag!==signature){
   tag=signature;$('coverTitle').value=title.toUpperCase();
   resetPosition()
  }
  caption=[airport,(/^[A-Z]{3}$/.test(dest)&&dest!==airport)?dest:''].filter(Boolean).join(' → ');
  if(!airport)caption=byCode[theme].english.toUpperCase();
  meta=[flight,gate?'GATE '+gate:'',$('timeField').hidden?'':displayedFlight.time].filter(Boolean).join('  /  ');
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
  session++;selection++;loading=false;cancelAnimationFrame(scheduled);drag=hit=null;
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
   photo=next;panX=panY=.5;$('photoScale').value='100';
   updatePhotoLabel();$('coverMessage').textContent=''
  }catch{
   if(id===selection)$('coverMessage').textContent=t('图片无法打开，请选择 JPG、PNG 或 WebP 文件')
  }finally{URL.revokeObjectURL(url);if(id===selection){loading=false;repaint()}}
 };
 $('removePhoto').onclick=()=>{
  selection++;loading=false;if(photo)photo.width=photo.height=0;photo=null;
  panX=panY=.5;$('photoScale').value='100';$('coverMessage').textContent='';
  updatePhotoLabel();repaint()
 };
 $('coverRatio').onchange=resetPosition;
 for(const b of $('coverLooks').children)b.onclick=()=>{
  layout=b.dataset.look;
  for(const item of $('coverLooks').children)item.setAttribute('aria-pressed',item===b);
  signX=signY=undefined;queue()
 };
 for(const id of ['coverTitle','coverDetail','terminalMix','photoStrength','photoScale','signScale'])$(id).oninput=queue;
 $('resetCover').onclick=()=>{$('photoStrength').value='97';$('terminalMix').value='82';resetPosition()};
 function point(e){
  const r=preview.getBoundingClientRect();
  return [(e.clientX-r.left)/r.width*hit.w,(e.clientY-r.top)/r.height*hit.h]
 }
 preview.onpointerdown=e=>{
  if(!hit||!e.isPrimary||e.button!==0)return;
  const [x,y]=point(e),b=hit;
  const sign=x>=b.x&&x<=b.x+b.sw&&y>=b.y&&y<=b.y+b.sh;
  drag={id:e.pointerId,x,y,sign,b,panX,panY};preview.setPointerCapture(e.pointerId)
 };
 preview.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const [x,y]=point(e),{b}=drag,dx=x-drag.x,dy=y-drag.y;
  if(drag.sign){
   signX=clamp((b.x+b.sw/2+dx)/b.w,0,1);signY=clamp((b.y+b.sh/2+dy)/b.h,0,1)
  }else{
   if(b.dx>1)panX=clamp(drag.panX-dx/b.dx,0,1);
   if(b.dy>1)panY=clamp(drag.panY-dy/b.dy,0,1)
  }
  queue()
 };
 preview.onlostpointercapture=()=>drag=null;
 $('saveCover').onclick=()=>{
  const out=canvas(...sizes[$('coverRatio').value]);
  try{
   draw(out,true);mask.width=1;
   showExport('GatesStudio-'+codeOf(theme)+'-cover-',out)
  }finally{out.width=out.height=0}
 };
 return {open}
})();
