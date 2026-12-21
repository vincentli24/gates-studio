const frameDialog=$('frameDialog');
const ratios=['native','1:1','3:4','4:5','9:16','16:9','2:1','other'];
let lastShot,working,activeStyle,applied=false,sampleRequest=0;
function modelLabel(id){
 const [code,terminal,,pair]=terminalModels[id],airport=byCode[code==='HKG'?'hk':code];
 return [code,terminal].filter(Boolean).join(' ')+' · '+(pair?t(pair.name):locale==='en'?airport.english:t(airport.name))
}
function syncFrame(){
 const exact=working.pick==='other';
 const column=isPillar(activeStyle);
 $('exact').hidden=!exact;
 $('sceneControls').hidden=!hasScene(activeStyle,working);
 const fixed=isTriptychStand(activeStyle)||shenzhenStand(activeStyle)||column;
 const cabinet=theme==='PVG'&&$('pvgView').value==='pair';
 $('mountField').hidden=fixed||cabinet;
 $('modelField').hidden=working.view==='solid';
 $('sceneModel').value=working.model||'auto';
 $('addTerminal').hidden=!$('sceneControls').hidden;
 if(!$('addTerminal').hidden){
  const img=$('airportExample'),url=media[loungeAsset(working)];
  if(img.getAttribute('src')!==url)img.src=url;
  $('exampleName').textContent=modelLabel(autoModel(activeStyle))+' · 4:5'
 }
 document.querySelector('.sceneNote span').textContent=t(working.view==='solid'||$('sceneControls').hidden?
  '自定义画幅保留航显原比例':'场景基于建筑特征建模，实际登机口可能有差异。');
 $('mount').value=cabinet?'auto':working.mount||'auto';
 $('sceneView').value=working.view||'hall';
 $('sceneSolid').value=working.solid||'#16181c';
 $('sceneSolid').hidden=working.view!=='solid';
 $('sceneLight').parentElement.hidden=$('sceneBlur').parentElement.hidden=$('wireField').hidden=working.view==='solid';
 for(const [control,out,amount] of [['sceneBlur','blurValue',working.blur],['sceneWire','wireValue',working.wire]]){
  $(control).value=amount||0;
  $(out).textContent=amount?amount+'%':(locale==='en'?'Off':t('关闭'));
  $(control).setAttribute('aria-valuetext',$(out).textContent)
 }
 $('sceneLight').value=working.brightness;
 $('lightValue').textContent=working.brightness+'%';
 $('resetScene').hidden=$('sceneControls').hidden;
 $('coverage').max=column?100:hasFloorPost()||isTriptychStand(activeStyle)?92:98;
 $('coverage').value=working.coverage;
 $('scaleValue').textContent=working.coverage+'%';
 const ratio=exact?[$('frameX').value.trim(),$('frameY').value.trim()].map(Number):working.ratio;
 const valid=ratio.every(v=>Number.isInteger(v)&&v>=1&&v<=9999)&&Math.max(...ratio)<=20*Math.min(...ratio);
 $('ratioError').hidden=valid;$('frameApply').disabled=!valid;
 setupPosition(valid&&!$('sceneControls').hidden);
 all('#frameOptions button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===working.pick));
 if(!valid)return;
 working.ratio=ratio;
 const [w,h]=outputSize(activeStyle,working);
 $('frameSize').textContent=w+' × '+h+' px';
 requestSample()
}
function requestSample(){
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
 const [code,terminal]=terminalModels[autoModel(activeStyle)];
 $('sceneModel').replaceChildren(new Option(t(matchedModel(activeStyle)?'自动匹配':'默认场景')+' · '+[code,terminal].filter(Boolean).join(' '),'auto'),
  ...Object.keys(terminalModels).map(id=>new Option(modelLabel(id),id)));
 $('frameX').value=working.ratio[0];$('frameY').value=working.ratio[1];
 $('frameOptions').firstElementChild.textContent=t('原生')+' '+ratioString(...screenSize(activeStyle));
 syncFrame();frameDialog.showModal();
 document.querySelector('.frameSettings').scrollTop=0;
};
$('frameX').oninput=$('frameY').oninput=syncFrame;
$('addTerminal').onclick=()=>{
 working.pick='4:5';working.ratio=[4,5];syncFrame();
 $('sceneModel').focus({preventScroll:true});
 if(matchMedia('(max-width:980px)').matches)$('coverageField').scrollIntoView({block:'start'})
};
$('sceneLink').onclick=()=>{
 $('openRatio').click();
 if(!hasScene(activeStyle,working))$('addTerminal').click()
};
$('sceneModel').onchange=()=>{working.model=$('sceneModel').value;syncFrame()};
$('mount').onchange=()=>{working.mount=$('mount').value;syncFrame()};
$('sceneView').onchange=()=>{working.view=$('sceneView').value;syncFrame()};
$('sceneSolid').oninput=()=>{working.solid=$('sceneSolid').value;syncFrame()};
$('sceneBlur').oninput=()=>{working.blur=+$('sceneBlur').value;syncFrame()};
$('sceneWire').oninput=()=>{working.wire=+$('sceneWire').value;syncFrame()};
$('sceneLight').oninput=()=>{working.brightness=+$('sceneLight').value;syncFrame()};
$('resetScene').onclick=()=>{Object.assign(working,frameDefaults());syncFrame()};
$('coverage').oninput=()=>{working.coverage=Number($('coverage').value);syncFrame()};
$('frameApply').onclick=()=>{applied=true;frameDialog.close()};
$('frameCancel').onclick=()=>frameDialog.close();
frameDialog.onclose=()=>{
 endPositionDrag();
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
