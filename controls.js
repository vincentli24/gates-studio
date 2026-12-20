const frameDialog=$('frameDialog');
const ratios=['native','1:1','3:4','4:5','9:16','16:9','2:1','other'];
let lastShot,working,activeStyle,applied=false,sampleRequest=0;
function syncFrame(){
 const native=working.pick==='native',exact=working.pick==='other';
 const column=isPillar(activeStyle);
 $('exact').hidden=!exact;
 $('sceneControls').hidden=native&&activeStyle!=='pillar'&&!isTriptychStand(activeStyle);
 const fixed=isTriptychStand(activeStyle)||column;
 const cabinet=theme==='PVG'&&$('pvgView').value==='pair';
 $('mountField').hidden=fixed;
 document.querySelector('.sceneNote span').textContent=t($('sceneControls').hidden?
  (fixed?'选择其他画幅可调整机场背景':'选择其他画幅可调整支架与背景'):'自定义画幅保留航显原比例');
 for(const opt of $('mount').options)opt.hidden=cabinet&&!['auto','desk'].includes(opt.value);
 $('mount').value=cabinet&&working.mount!=='desk'?'auto':working.mount||'auto';
 $('sceneView').value=working.view||'hall';
 $('sceneSolid').value=working.solid||'#16181c';
 $('sceneSolid').hidden=working.view!=='solid';
 $('sceneLight').parentElement.hidden=$('sceneBlur').parentElement.hidden=working.view==='solid';
 $('sceneBlur').value=working.blur||0;
 $('blurValue').textContent=working.blur?working.blur+'%':(locale==='en'?'Off':t('关闭'));
 $('sceneLight').value=working.brightness;
 $('lightValue').textContent=working.brightness+'%';
 $('resetScene').hidden=$('sceneControls').hidden;
 $('coverage').max=column?100:hasFloorPost()||isTriptychStand(activeStyle)?92:98;
 $('coverage').value=working.coverage;
 $('placement').value=working.placement;
 $('scaleValue').textContent=working.coverage+'%';
 const ratio=exact?[$('frameX').value.trim(),$('frameY').value.trim()].map(Number):working.ratio;
 const valid=ratio.every(v=>Number.isInteger(v)&&v>=1&&v<=9999)&&Math.max(...ratio)<=20*Math.min(...ratio);
 $('ratioError').hidden=valid;$('frameApply').disabled=!valid;
 all('#frameOptions button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===working.pick));
 if(!valid)return;
 working.ratio=ratio;
 const [w,h]=outputSize(activeStyle,working);
 $('frameSize').textContent=w+' × '+h+' px';
 if(!sampleRequest)sampleRequest=requestAnimationFrame(()=>{
  sampleRequest=0;
  if(frameDialog.open&&!$('frameApply').disabled)render(working)
 });
}
for(const option of ratios){
 const b=document.createElement('button');b.dataset.value=option;
 b.textContent=option==='native'?'原生比例':option==='other'?'自定义':option;
 b.onclick=()=>{
  working.pick=option;
  if(option!=='native'&&option!=='other')working.ratio=option.split(':').map(Number);
  if(option==='native')Object.assign(working,frameDefaults())
  syncFrame()
 };
 $('frameOptions').append(b)
}
$('openRatio').onclick=()=>{
 activeStyle=$('variant').value;lastShot=frameFor(activeStyle);working={...lastShot};applied=false;
 $('frameX').value=working.ratio[0];$('frameY').value=working.ratio[1];
 $('frameOptions').firstElementChild.textContent=t('原生')+' '+ratioString(...screenSize(activeStyle));
 syncFrame();frameDialog.showModal();
};
$('frameX').oninput=$('frameY').oninput=syncFrame;
$('mount').onchange=()=>{working.mount=$('mount').value;syncFrame()};
$('sceneView').onchange=()=>{working.view=$('sceneView').value;syncFrame()};
$('sceneSolid').oninput=()=>{working.solid=$('sceneSolid').value;syncFrame()};
$('sceneBlur').oninput=()=>{working.blur=+$('sceneBlur').value;syncFrame()};
$('sceneLight').oninput=()=>{working.brightness=+$('sceneLight').value;syncFrame()};
$('resetScene').onclick=()=>{Object.assign(working,frameDefaults());syncFrame()};
$('coverage').oninput=()=>{working.coverage=Number($('coverage').value);syncFrame()};
$('placement').onchange=()=>{working.placement=Number($('placement').value);syncFrame()};
$('frameApply').onclick=()=>{applied=true;frameDialog.close()};
$('frameCancel').onclick=()=>frameDialog.close();
frameDialog.onclose=()=>{
 cancelAnimationFrame(sampleRequest);sampleRequest=0;
 if(applied&&JSON.stringify(lastShot)!==JSON.stringify(working)){
  zoom=1;shots.set(shotId(activeStyle),working)
 }
 render()
};
frameDialog.onclick=e=>{
 if(e.target!==frameDialog)return;
 const b=frameDialog.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)frameDialog.close()
};
