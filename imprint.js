// Export works on a frozen copy, including the current phase of an animated sign.
const imprint={mode:'off',credit:'',fit:false};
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
function printImprint(src,route,meta){
 if(imprint.mode==='off')return src;
 const out=document.createElement('canvas'),c=out.getContext('2d');
 const {width:w,height:h}=src,black=imprint.mode==='black',fit=imprint.fit;
 const bar=Math.round(Math.min(w*.126,h*.22)),pad=fit?Math.round(bar*.22):0;
 out.width=w;out.height=fit?h:h+bar;
 const ink=black?'#fbfbfb':'#141518',muted=black?'#b5b9c0':'#666970';
 c.fillStyle=black?'#101113':'#fff';c.fillRect(0,0,w,out.height);
 const scale=Math.min((w-2*pad)/w,(out.height-pad-bar)/h);
 c.imageSmoothingQuality='high';c.drawImage(src,(w-w*scale)/2,pad,w*scale,h*scale);
 const unit=bar/128;
 c.translate(0,out.height-bar);c.scale(unit,unit);
 const width=w/unit,margin=fit?Math.max(pad/unit,(width-w*scale/unit)/2):Math.max(35,width*.036);
 const left=margin+162,right=width-margin;
 c.save();c.translate(margin,24);c.scale(.4,.4);c.fillStyle=ink;
 for(const path of document.querySelectorAll('.brand svg:first-child path')){
  const m=path.transform.baseVal.consolidate()?.matrix;
  c.save();const parent=path.parentNode.transform.baseVal.consolidate()?.matrix;
  if(parent)c.transform(parent.a,parent.b,parent.c,parent.d,parent.e,parent.f);
  if(m)c.transform(m.a,m.b,m.c,m.d,m.e,m.f);
  c.fill(new Path2D(path.getAttribute('d')),'evenodd');c.restore()
 }
 c.restore();c.fillStyle='#e53934';c.fillRect(margin+145,26,3,76);
 function label(value,x,y,size,max,strong,color=ink,align='left'){
  if(!value)return;
  c.fillStyle=color;c.textAlign=align;
  c.font=(strong?650:450)+' '+size+'px "Helvetica Neue",Arial,sans-serif';
  const m=c.measureText(value),f=Math.min(1,max/Math.max(1,m.width));
  c.save();c.translate(x,y);c.scale(f,f);c.fillText(value,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);c.restore()
 }
 const credit=imprint.credit.trim();
 const space=right-left,reserve=credit?Math.min(space*.35,440):0;
 label(route||meta,left,meta&&route?45:64,39,space-reserve,true);
 if(route&&meta)label(meta,left,88,24,space-reserve,false,muted);
 label(credit,right,64,30,reserve-14,false,ink,'right');
 return out
}
function showExport(prefix){
 const src=document.createElement('canvas');
 src.width=board.width;src.height=board.height;src.getContext('2d').drawImage(board,0,0);
 const touch=navigator.maxTouchPoints||/MicroMessenger/i.test(navigator.userAgent);
 modal('保存图片','<div id="exportProof"><img alt="导出预览"><div id="exportProofSize" aria-live="polite"></div></div>'+
 '<div class="stampHead"><b>相机水印</b><div id="stampButtons" role="group" aria-label="水印样式"><button data-mode="off">无</button><button data-mode="white">白底</button><button data-mode="black">黑底</button></div></div>'+
 '<div id="stampDetails"><input id="stampRoute" aria-label="水印航线" maxlength="56" placeholder="航线或标题"><input id="stampMeta" aria-label="水印航班信息" maxlength="70" placeholder="航班信息"><input id="stampCredit" aria-label="署名" maxlength="24" placeholder="署名（选填）"><label><input type="checkbox" id="stampFit">留边保持原比例</label></div>'+
 '<a class="primary" id="save">下载 PNG</a><small class="saveNote">'+(touch?'也可以长按预览图保存到相册':'也可右键点击预览图另存为')+'</small>');
 const {route,meta}=imprintDefaults(),save=$('save');
 $('stampRoute').value=route;$('stampMeta').value=meta;
 $('stampCredit').value=imprint.credit;$('stampFit').checked=imprint.fit;
 const buttons=all('#stampButtons button');
 let pending;
 function draw(){
  clearTimeout(pending);
  try{
   const out=printImprint(src,$('stampRoute').value.trim(),$('stampMeta').value.trim());
   const url=out.toDataURL('image/png');if(url==='data:,')throw Error('invalid size');
   const format=out.width+'x'+out.height;
   $('exportProofSize').textContent=out.width+' × '+out.height+' px   ·   PNG';
   $('exportProof').querySelector('img').src=url;
   save.download=prefix+(imprint.mode==='off'?'':'frame-')+format+'.png';
   save.href=url;save.removeAttribute('aria-disabled')
  }catch(error){console.error(error);save.removeAttribute('href');notice('导出失败，请缩小画幅后重试')}
 }
 function update(){
  for(const b of buttons)b.setAttribute('aria-pressed',imprint.mode===b.dataset.mode);
  $('stampDetails').hidden=imprint.mode==='off';draw()
 }
 for(const b of buttons)b.onclick=()=>{imprint.mode=b.dataset.mode;update()};
 $('stampDetails').oninput=e=>{
  imprint.credit=$('stampCredit').value;imprint.fit=$('stampFit').checked;
  if(e.target.type==='checkbox')return draw();
  save.removeAttribute('href');save.setAttribute('aria-disabled','true');
  clearTimeout(pending);pending=setTimeout(draw,180)
 };
 dialog.addEventListener('close',()=>{clearTimeout(pending);src.width=src.height=0},{once:true});
 update()
}
