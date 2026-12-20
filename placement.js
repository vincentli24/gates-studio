// Only the proof receives gestures and alignment guides. A frame becomes
// part of the undo history when the user applies the entire composition.
const proofCanvas=$('frameSample'),guideLayer=$('frameGuides'),snapToggle=$('snapPosition');
let positionDrag=null;
function setupPosition(enabled){
 endPositionDrag();
 sampleBounds=null;
 $('positionTools').hidden=$('moveHint').hidden=!enabled;
 proofCanvas.classList.toggle('movable',enabled);
 proofCanvas.tabIndex=enabled?0:-1;
 proofCanvas.setAttribute('aria-label',t(enabled?'拖动调整位置，也可用方向键微调':'画幅与背景'))
}
snapToggle.onclick=()=>{
 snapToggle.setAttribute('aria-pressed',snapToggle.getAttribute('aria-pressed')!=='true')
};
function centerSubject(){
 endPositionDrag();
 working.posX=working.posY=.5;
 requestSample()
}
$('centerPosition').onclick=centerSubject;
// object-fit:contain leaves letterboxing on either axis. Measure the visible
// image once per drag so touch deltas and guides refer to the same pixels.
function proofSize(){
 const {width,height}=proofCanvas.getBoundingClientRect();
 const scale=Math.min(width/proofCanvas.width,height/proofCanvas.height);
 return {w:proofCanvas.width*scale,h:proofCanvas.height*scale}
}
proofCanvas.onpointerdown=e=>{
 if(positionDrag||!e.isPrimary||e.button!==0||!sampleBounds)return;
 const {w,h}=proofSize();
 if(!w||!h)return;
 proofCanvas.setPointerCapture(e.pointerId);
 proofCanvas.focus({preventScroll:true});
 positionDrag={id:e.pointerId,left:e.clientX,top:e.clientY,w,h,bounds:sampleBounds,
  initialX:working.posX,initialY:working.posY};
 guideLayer.style.width=w+'px';guideLayer.style.height=h+'px';
 proofCanvas.classList.add('dragging')
};
function fitAxis(v,limit){return Math.max(limit,Math.min(1-limit,v))}
function dragAxis(start,delta,size,limit,guide,snap){
 const raw=start+delta/size;
 // Let go a little farther out than we engage. Reduce the magnetic radius
 // when the subject already fills most of this dimension.
 const radius=Math.min(7/size,.035,(1-limit*2)*.14);
 // A purely horizontal move must preserve even a one-pixel vertical nudge.
 const target=snap?[.5,1/3,2/3].find(n=>(delta!==0||n===start)&&n>=limit&&n<=1-limit&&
  Math.abs(raw-n)<=radius*(guide===n?1.6:1)):undefined;
 return {value:target??fitAxis(raw,limit),target}
}
function positionMove(e){
 const drag=positionDrag;
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.left,dy=e.clientY-drag.top;
 if(!drag.moved&&Math.hypot(dx,dy)<2)return;
 drag.moved=true;
 const snap=!e.altKey&&snapToggle.getAttribute('aria-pressed')==='true';
 const {x,y,limitX,limitY}=drag.bounds;
 const a=dragAxis(x,dx,drag.w,limitX,drag.snapX,snap);
 const b=dragAxis(y,dy,drag.h,limitY,drag.snapY,snap);
 drag.snapX=a.target;drag.snapY=b.target;
 working.posX=a.value===x?drag.initialX:a.value;
 working.posY=b.value===y?drag.initialY:b.value;
 $('moveHint').hidden=true;
 $('positionReadout').hidden=false;
 $('positionReadout').textContent='X '+Math.round(a.value*100)+'%  Y '+Math.round(b.value*100)+'%';
 guideLayer.hidden=false;
 const gx=$('guideX'),gy=$('guideY');
 gx.hidden=!a.target;gy.hidden=!b.target;
 if(a.target)gx.style.left=a.target*100+'%';
 if(b.target)gy.style.top=b.target*100+'%';
 requestSample()
}
function endPositionDrag(){
 if(!positionDrag)return;
 const {id}=positionDrag;
 positionDrag=null;
 $('moveHint').hidden=false;
 $('positionReadout').hidden=true;
 guideLayer.hidden=true;
 proofCanvas.classList.remove('dragging');
 if(proofCanvas.hasPointerCapture(id))proofCanvas.releasePointerCapture(id)
}
proofCanvas.onpointermove=positionMove;
proofCanvas.onpointerup=e=>{
 if(e.pointerId!==positionDrag?.id)return;
 positionMove(e);endPositionDrag()
};
proofCanvas.onpointercancel=proofCanvas.onlostpointercapture=e=>{
 if(e.pointerId!==positionDrag?.id)return;
 working.posX=positionDrag.initialX;working.posY=positionDrag.initialY;
 endPositionDrag();requestSample()
};
proofCanvas.onkeydown=e=>{
 if(!sampleBounds||positionDrag||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='Home'){e.preventDefault();centerSubject();return}
 const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(!dir)return;
 e.preventDefault();
 const [w,h]=outputSize(activeStyle,working),step=e.shiftKey?10:1;
 const {x,y,limitX,limitY}=sampleBounds;
 if(dir[0])working.posX=fitAxis(fitAxis(working.posX??x,limitX)+dir[0]*step/w,limitX);
 if(dir[1])working.posY=fitAxis(fitAxis(working.posY??y,limitY)+dir[1]*step/h,limitY);
 requestSample()
};
