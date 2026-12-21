// The native face, themed scenes and custom frames all use the same display geometry.
const shots=new Map(),isPillar=style=>['pillar','face','tower'].includes(style);
function usesBalloons(){return !['leaves','plain'].includes($('balloons').value)}
function shotId(style){return theme+'-'+style}
function isTriptychStand(style){return style==='triple'&&$('tripleView').value==='stand'}
function hasFloorPost(style=$('variant').value){return theme==='PEK'&&style==='t3'||theme==='std'}
function frameDefaults(style=$('variant').value){
 // Large square signs can hide the entire room, especially in portrait.
 const view=preferredView(style);
 const coverage=style==='triple'?92:style==='t3'?68:style==='vertical'?78:
  ({ua:76,aa:76,dl:75,as:76,BKK:style==='sat1'?86:78,LHR:style==='lhr2'?86:73,SIN:style==='sin3'||style==='sin4'?71:81,
    PKX:69,CAN:86,HGH:82,DXB:70,FRA:71,KUL:74,MAD:72,CDG:77,PEK:style==='t2'?72:80,PVG:$('pvgView').value==='pair'?70:82,TFU:view==='hall'?62:73,LAX:69,TPE:70,PHX:77,DEN:85,DEL:73,DOH:79,
    SZX:shenzhenStand(style)?83:74,YNJ:72,ICN:86,JFK:78,NRT:85,BCN:83,FCO:82})[theme]||90;
 return {model:'auto',coverage,posX:null,posY:null,brightness:63,wire:60,blur:0,view,solid:'#16181c',mount:'auto'}
}
function frameFor(style){
 return shots.get(shotId(style))||{pick:'native',ratio:[4,5],...frameDefaults(style)}
}
function gcd(a,b){return b?gcd(b,a%b):a}
function ratioString(w,h){const n=gcd(w,h);return w/n+':'+h/n}
function outputSize(style,shot){
 if(shot.pick==='native')return screenSize(style);
 const [a,b]=shot.ratio,n=gcd(a,b),w=a/n,h=b/n;
 const length=Math.max(w,h),factor=length>4096?4096/length:Math.max(1,Math.floor(2880/length));
 return [Math.round(w*factor),Math.round(h*factor)]
}
// Letter center lines. Each strand follows the tangent in three dimensions.
function arc(cx,cy,a,b,start=-90,end=270){
 const count=Math.ceil(Math.abs(end-start)/9);
 return Array.from({length:count+1},(_,i)=>{
  const r=(start+(end-start)*i/count)*Math.PI/180;
  return [cx+Math.cos(r)*a,cy+Math.sin(r)*b]
 })
}
const loop=arc(50,50,45,49);
const glyphs={
 A:[[[3,100],[47,1],[53,1],[97,100]],[[21,64],[79,64]]],
 B:[[[10,100],[10,0],...arc(52,24,35,24,-90,90),[10,48]],[[10,48],...arc(53,74,40,26,-90,90),[10,100]]],
 C:[arc(52,50,46,49,39,321)],
 D:[[[10,100],[10,0],...arc(42,50,50,50,-90,90),[10,100]]],
 E:[[[91,0],[11,0],[11,100],[91,100]],[[11,48],[80,48]]],
 F:[[[14,100],[14,0],[91,0]],[[14,48],[77,48]]],
 G:[[...arc(50,50,46,49,38,316)],[[95,91],[95,54],[58,54]]],
 H:[[[7,0],[7,100]],[[93,0],[93,100]],[[8,48],[92,48]]],
 I:[[[50,0],[50,100]]],
 J:[[[81,0],[81,66],...arc(48,66,33,34,0,165)]],
 K:[[[9,0],[9,100]],[[94,0],[10,59]],[[45,34],[95,100]]],
 L:[[[16,0],[16,100],[91,100]]],
 M:[[[0,100],[0,0],[50,69],[100,0],[100,100]]],
 N:[[[7,100],[7,0],[93,100],[93,0]]],O:[loop],
 P:[[[12,100],[12,0],...arc(51,28,41,28,-90,90),[12,56]]],
 Q:[loop,[[60,67],[98,103]]],
 R:[[[10,100],[10,0],...arc(51,26,39,26,-90,90),[10,52]],[[51,52],[94,100]]],
 S:[[[88,16],[74,5],[58,0],[39,0],[22,6],[11,16],[10,29],[17,38],[35,45],[65,53],[82,60],[91,72],[88,85],[74,96],[57,100],[36,99],[18,92],[7,80]]],
 T:[[[6,0],[94,0]],[[50,0],[50,100]]],
 U:[[[8,0],...arc(50,60,42,40,180,0),[92,0]]],
 V:[[[4,0],[49,100],[96,0]]],
 W:[[[-8,0],[16,100],[50,17],[84,100],[108,0]]],
 X:[[[6,0],[94,100]],[[6,100],[94,0]]],Y:[[[3,0],[50,54],[97,0]],[[50,54],[50,100]]],
 Z:[[[9,0],[91,0],[9,100],[91,100]]]
};
const colors={
 lilac:[['#ffad8d','#ff412b','#e72120','#920c35'],['#ffe8fc','#ed98ff','#b14aff','#6020c2']],
 ocean:[['#ffb9ac','#ff5538','#ef2516','#ae1534'],['#b0f5ff','#00afff','#0270ee','#0b31a0']],
 rose:[['#ffe3ac','#ff7358','#f04b32','#ae1826'],['#fff3fa','#ffbad8','#ff8bd9','#b044ad']]
};
const sprites=new Map();
function sphere(palette,idx){
 const key=palette+idx;
 if(sprites.has(key))return sprites.get(key);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
 const c=canvas.getContext('2d'),tones=colors[palette][idx];
 const fill=c.createRadialGradient(33,23,0,46,46,40);
 [0,.35,.75,1].forEach((v,i)=>fill.addColorStop(v,tones[i]));
 c.fillStyle=fill;c.shadowBlur=6;c.shadowColor='#12032d91';c.shadowOffsetY=3;
 c.beginPath();c.ellipse(47,46,38,40,0,0,Math.PI*2);c.fill();c.shadowBlur=0;c.shadowColor='transparent';
 c.fillStyle='#ffffffc0';c.beginPath();c.ellipse(30,21,8,4,-.65,0,Math.PI*2);c.fill();
 c.fillStyle='#ffffff73';c.beginPath();c.arc(43,15,3,0,7);c.fill();
 c.beginPath();c.ellipse(48,49,31,32,0,.44,1.48);c.strokeStyle='#ffecff49';c.lineWidth=3;c.stroke();
 sprites.set(key,canvas);return canvas
}
function balloonLetter(symbol,cy,palette,seed){
 const curves=glyphs[symbol];if(!curves)return;
 let state=seed+symbol.charCodeAt(0)*311;
 const rand=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
 const beads=[];
 for(const points of curves){
  let lengths=[0];
  for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  const len=lengths.at(-1),rings=Math.max(2,Math.round(len/6.3));
  let side=1;
  for(let j=0;j<=rings;j++){
   const at=j*len/rings;
   while(side<lengths.length-1&&lengths[side]<at)side++;
   const a=points[side-1],b=points[side],delta=lengths[side]-lengths[side-1],t=(at-lengths[side-1])/delta;
   const dx=b[0]-a[0],dy=b[1]-a[1],x=a[0]+dx*t,y=a[1]+dy*t;
   for(let k=0;k<4;k++){
    const angle=k*Math.PI*.5+j*.765+rand()*.35,offset=Math.cos(angle)*(6+rand()*1.8);
    const z=Math.sin(angle)*7+rand()*3;
    const r=(14.8+rand()*5.6)*(1+z*.008);
    beads.push([300+(x-50-dy*offset/delta)*2.82+rand()*6-3,cy+(y-50+dx*offset/delta)*2.82+rand()*6-3,z,r,rand()<.5?1:0])
   }
  }
 }
 beads.sort((a,b)=>a[2]-b[2]);
 for(const [x,y,z,r,i] of beads){ctx.globalAlpha=z<0?.89:1;ctx.drawImage(sphere(palette,i),x-r,y-r,2*r,2*r)}
 ctx.globalAlpha=1
}
function balloonPanel(code,mode){
 const y=1600;
 ctx.save();ctx.translate(0,y);
 rect(grad(0,0,600,1090,[[0,'#101756'],[.38,'#102182'],[1,'#060d49']]),0,0,600,1090);
 path([[0,1090],[300,1006],[600,1090]],grad(0,1010,0,1090,[[0,'#101758'],[1,'#142397']]));
 rect(grad(0,0,600,0,[[0,'#0006304a'],[.45,'#14115540'],[.5,'#11124665'],[.55,'#121c6922'],[1,'#223cd71e']]),0,0,600,1090);
 if(mode==='leaves'){ctx.drawImage(images.leaves,0,0,600,1090)}
 else if(mode!=='plain'){
  ctx.save();ctx.translate(300,545);ctx.scale(.875,.875);ctx.translate(-300,-545);
  for(let n=0;n<3;n++)balloonLetter(code[n],185+n*360,mode,7103+n*463);
  ctx.restore()
 }
 ctx.restore()
}
// Dimensions are expressed on one flat 600 × 3300 face. Nothing overhangs the edges.
function towerFace(d){
 const accent=$('balloons').value;
 rect(grad(0,0,600,0,[[0,'#0c1243'],[.5,'#12194b'],[1,'#1b204d']]),0,0,600,3300);
 rect(grad(0,600,600,1600,[[0,'#191f55'],[.7,'#091666'],[1,'#0628a1']]),0,610,600,990);
 if(accent==='leaves')ctx.drawImage(images.leaves,0,0,images.leaves.width,images.leaves.width*.28,0,607,600,171);
 light(d.gate,300,303,430,505,'#fff123','center');
 rect(grad(0,0,600,160,[[0,'#c2e0ff'],[1,'#a9d2ff']]),0,780,600,246);
 narrow(d.flight,20,d.share?853:895,84,348,'#0c1435');
 narrow(d.time,580,d.share?853:895,84,193,'#0c1435','right');
 narrow(d.share,20,959,68,560,'#0c1435');
 rect(grad(0,1026,600,1460,[[0,'#721223'],[.6,'#871829'],[1,'#630917']]),0,1026,600,458);
 const dual=d.cn&&d.en;
 narrow(d.destLabel,20,1087,51,560,'#e1eeff');
 narrow(d.cn||d.en,20,1183,78,560,'#ffec78','left',d.cn?1:.86);
 if(dual)narrow(d.en,20,1278,66,560,'#ffec78');
 if(d.state!=='ontime'){
  const lines=[d.z,d.e].filter(Boolean);
  lines.forEach((s,i)=>narrow(s,580,lines.length===1?1399:1351+i*77,lines.length===1?67:61,560,'#eaf7ff','right'))
 }
 balloonPanel(d.airport,accent);
 for(const y of [606,1596,2689])rule(0,y,600,6,'#02061b');
 rect(grad(0,3108,0,3300,[[0,'#9a9c9c'],[.05,'#43464a'],[.09,'#82868a'],[.22,'#676a70'],[1,'#3b4145']]),0,3108,600,192);
 rule(0,3287,600,13,'#0b1016');
 rect(grad(0,0,600,0,[[0,'#777eab45'],[.03,'#ffffff08'],[.64,'#ffffff02'],[.985,'#05092610'],[1,'#dce5ff40']]),0,0,600,3109);
}
function drawTower(d,close){
 if(!close){ctx.save();ctx.scale(2,2);towerFace(d);ctx.restore();return}
 ctx.save();ctx.scale(4/3,4/3);ctx.translate(-150,0);
 ctx.drawImage(images.hkgate,0,0,1200,1200);
 ctx.translate(343,101);ctx.scale(.849,.849);
 ctx.save();ctx.shadowColor='#000414ae';ctx.shadowBlur=ctx.canvas.width*.025;
 ctx.shadowOffsetX=-ctx.canvas.width*.009;rect('#10194b',0,0,600,1360);ctx.restore();
 light(d.gate,300,262,413,502,'#fff123','center');
 rule(0,531,600,4,'#000522');
 rect('#19256a',0,535,600,83);
 ctx.save();ctx.beginPath();ctx.rect(0,618,600,705);ctx.clip();ctx.translate(0,-162);towerFace(d);ctx.restore();
 ctx.restore()
}
// Ground plates have a clear foreground with no desks, window ledges or
// queue barriers under the footprint. Suspended signs retain the high views.
function floorScene(shot,style=$('variant').value){
 return isPillar(style)||isTriptychStand(style)||shenzhenStand(style)||theme==='PVG'&&$('pvgView').value==='pair'||
  shot.mount==='floor'||shot.mount==='twin'||
  ((!shot.mount||shot.mount==='auto')&&(style==='sat1'||theme==='DEN'&&style==='local'||theme==='TPE'||hasFloorPost(style)))
}
// Match the departure terminal only. A destination code cannot identify
// the building someone is departing from. Explicit choices belong to a shot.
const terminalModels=/*TERMINAL_MODELS*/;
// A carrier pairing suggests a setting only. It never changes a flight's
// origin, the template artwork or a manually selected location.
const carrierScenes=Object.fromEntries(Object.entries(terminalModels)
 .filter(([,entry])=>entry[3]?.theme).map(([id,entry])=>[entry[3].theme,id]));
function matchedModel(style=$('variant').value){
 if(carrierScenes[theme])return carrierScenes[theme];
 const home=theme==='std'?$('origin').value.trim().toUpperCase():theme==='hk'?'HKG':theme;
 // A single panel has no visible gate. Its example is C11, and the
 // animation cycles through colours without changing the building.
 if(home==='PEK'){
  if(theme==='PEK'&&style==='t2')return 'PEK2';
  if(theme==='PEK'&&style==='t3')return 'PEK3C';
  const gate=$('gate').value.trim().toUpperCase();
  if(/^C/.test(gate))return 'PEK3C';
  if(/^E/.test(gate))return 'PEK3'
 }
 // The same face is used across Tianfu. The gate picks the departure
 // concourse for both the airport template and the universal display.
 if(home==='TFU'){
  const gate=Number($('gate').value.trim().match(/^(\d{2,3})[A-Z]?$/i)?.[1]);
  if(gate>=101&&gate<=118)return 'TFU114';
  if(gate>=119&&gate<=145)return 'TFU127';
  if(gate>=201&&gate<=252)return 'TFU216'
 }
 return Object.keys(terminalModels).find(id=>{
  const [code,,styles]=terminalModels[id];
  return code===home&&(theme==='std'||styles.includes(style))
 })
}
function autoModel(style=$('variant').value){
 return matchedModel(style)||'HKG1'
}
function preferredView(style){
 if(theme==='PEK')return style==='triple'?'apron':'hall';
 if(theme==='TFU'&&['TFU127','TFU216'].includes(matchedModel(style)))return 'hall';
 if(['frab28','cana165','kulh'].includes(style))return 'gallery';
 if(style==='icn2')return 'hall';
 if(['HND','FCO','TPE','ICN','JFK','PHX','YNJ','TFU'].includes(theme))return 'gallery';
 if(theme==='DEN')return 'apron';
 return 'hall'
}
function hasScene(style,shot){
 return shot.pick!=='native'||style==='pillar'||isTriptychStand(style)
}
function sceneModelId(shot,style){
 return Object.hasOwn(terminalModels,shot.model)?shot.model:autoModel(style)
}
function loungeAsset(shot,style=$('variant').value){
 const view=['apron','gallery'].includes(shot.view)?shot.view:'hall';
 const model=sceneModelId(shot,style);
 if(model!=='HKG1')return 'terminal-'+model+'-'+view;
 return (floorScene(shot,style)?'terminal-floor-':'terminal-')+view
}
// Native faces and solid backgrounds have no visible camera selection.
// The masthead can still show the departure concourse in those cases.
function heroAsset(style,shot){
 if(!live)return 'terminal-hall';
 if(hasScene(style,shot)&&shot.view!=='solid'){
  const view=loungeAsset(shot,style);
  return view==='terminal-floor-hall'?'terminal-hall':view
 }
 const model=autoModel(style);
 return model==='HKG1'?'terminal-hall':'terminal-'+model+'-hall'
}
// Keep the usual center alignment until shrinking a sign would place its
// base behind the clear portion of the floor. This also covers narrow crops.
function floorTop(h,height,shot){
 return shot.view==='solid'?(h-height)/2:Math.max((h-height)/2,h*.826-height)
}
// Store the center in frame coordinates. Keep the unedited floor alignment
// until the user moves vertically. Always fit the visible rim or plinth.
let sampleBounds;
function subjectPosition(shot,w,h,sw,sh,grounded=false,padX=0,padY=0){
 const limitX=Math.min(.5,(sw/2+padX)/w),limitY=Math.min(.5,(sh/2+padY)/h);
 const homeY=grounded?(floorTop(h,sh,shot)+sh/2)/h:.5;
 const x=Math.max(limitX,Math.min(1-limitX,shot.posX??.5));
 const y=Math.max(limitY,Math.min(1-limitY,shot.posY??homeY));
 if(ctx.canvas===$('frameSample'))sampleBounds={x,y,limitX,limitY};
 return {x:w*x-sw/2,y:h*y-sh/2}
}
/*DEPTH_RENDERER*/
function lounge(w,h,shot,base){
 if(shot.gateOnly)return;
 if(shot.view==='solid'){rect(shot.solid||'#16181c',0,0,w,h);return}
 const key=loungeAsset(shot),img=images[key];
 // Preserve the level perspective and only shift within the spare image area.
 // Crop extra height around the floor or ceiling on panoramic canvases.
 // Portrait crops keep the taller sensor so we see the ceiling around
 // the sign. Wider frames shift the crop towards the floor or ceiling.
 const floor=floorScene(shot);
 const crop=Math.min(img.height,img.width/Math.min(16/9,w/h));
 const side=Math.max(w,h*img.width/crop),height=side*crop/img.width;
 const top=(h-height)*(floor?.743:.32);
 // In portrait, the Hong Kong pillar otherwise cuts across the flight deck.
 const shift=key==='terminal-floor-apron'?Math.min((side-w)/2,side*.034):0;
 // A high view from the T2 mezzanine needs the seats in the foreground.
 // The Pudong cabinet continues below the image. Keep more roof above
 // it in landscape crops without changing floor contact for other stands.
 const pudongCabinet=theme==='PVG'&&$('pvgView').value==='pair'&&key.startsWith('terminal-PVG1-');
 const down=pudongCabinet ? 0.27 : floor ? 1 : key==='terminal-TFU216-hall' ? 0.86 : 0;
 const span=crop/img.height,offset=(1-span)*down;
 const draw=source=>ctx.drawImage(source,0,offset*source.height,source.width,span*source.height,
  (w-side)/2+shift,top,side,height);
 draw(img);
 drawWire(ctx,draw,key,shot.wire);
 if(shot.blur>0){
  const foot=floor?offset+span*((base??h*.94)-top)/height:null;
  draw(depthOverlay(key,shot.blur,focusDistance(key,foot,shot),shot.wire))
 }
 const shade=ctx.createRadialGradient(w*.42,h*.51,Math.min(w,h)*.10,w*.5,h*.5,Math.hypot(w,h)*.55);
 shade.addColorStop(0,'#05102304');shade.addColorStop(.68,'#050c171e');shade.addColorStop(1,'#0306126b');
 rect(shade,0,0,w,h);
 rect('rgba(1,3,8,'+(1-(shot.brightness??63)/100)+')',0,0,w,h)
}
// Single front face with a short contact shadow directly beneath the bezel.
function floorPost(cx,y,span,h){
 const left=Math.round(cx-span*.16),right=Math.round(cx+span*.16);
 rect('#373c45',left,y,right-left,h-y);
 const depth=Math.min(span*.085,h-y);
 if(depth>0)rect(grad(0,y,0,y+depth,[[0,'#000414a6'],[1,'#00041400']]),left,y,right-left,depth)
}
// Dimensions are in output pixels, including when drawing a low-resolution proof.
// Matte contact line, ambient occlusion and a shallow cast from the window wall.
function contactShadow(x,y,width,depth,shot){
 ctx.save();ctx.translate(x,y);
 function pool(cx,cy,rx,ry,alpha){
  ctx.save();ctx.translate(cx,cy);ctx.scale(rx,ry);
  const shade=ctx.createRadialGradient(0,0,0,0,0,1);
  shade.addColorStop(0,'rgba(0,2,7,'+alpha+')');
  shade.addColorStop(.52,'rgba(0,2,7,'+alpha*.55+')');shade.addColorStop(1,'rgba(0,2,7,0)');
  rect(shade,-1,-1,2,2);ctx.restore()
 }
 if(shot.view!=='solid'){
  pool(0,depth*.12,width*.55+depth*.86,depth*.42,.42)
 }
 pool(0,0,width*.63+depth*.4,depth*.34,.77);
 pool(0,0,width*.59,depth*.105,.91);
 rect(grad(0,0,0,depth*.09,[[0,'#01030ada'],[1,'#01030a00']]),-width*.49,-1,width*.98,depth*.09+1);
 ctx.restore()
}
// Reflect only the lower part of the rendered object. A small intermediate
// canvas softens detail on rough granite without relying on CSS filters.
let reflectionBuffer;
function floorReflection(x,base,width,depth,shot){
 const h=Math.min(ctx.canvas.height-base,depth);
 if(h<2||width<2||shot.view==='solid')return;
 const canvas=reflectionBuffer??=document.createElement('canvas');
 canvas.width=Math.max(2,Math.round(width*.26));canvas.height=Math.max(2,Math.round(h*.15));
 const p=canvas.getContext('2d');
 p.drawImage(ctx.canvas,x,base-h,width,h,0,0,canvas.width,canvas.height);
 const fade=p.createLinearGradient(0,0,0,canvas.height);
 fade.addColorStop(0,'#0000');fade.addColorStop(.64,'#0001');fade.addColorStop(1,'#0005');
 p.globalCompositeOperation='destination-in';p.fillStyle=fade;p.fillRect(0,0,canvas.width,canvas.height);
 ctx.save();ctx.translate(x,base);ctx.scale(1,-1);ctx.drawImage(canvas,0,-h,width,h);ctx.restore()
}
function framedTower(d,w,h,shot){
 const f=Math.min(w/675,h/3370*shot.coverage/100),sw=f*600,sh=f*3300;
 const ledge=sw*.035;
 const {x,y}=subjectPosition(shot,w,h,sw,sh,true,ledge,3*f),base=y+sh;
 lounge(w,h,shot,base);
 contactShadow(x+sw/2,base,sw+2*ledge,sw*.56,shot);
 ctx.save();ctx.translate(x,y);ctx.scale(f,f);
 rect('#070912',-3,-3,606,3303);
 towerFace(d);
 // The pillar stays flat. Its projecting metal shoe ends on the floor.
 rect(grad(0,3261,0,3300,[[0,'#979b9f'],[.12,'#696f75'],[.23,'#343a40'],[.84,'#24282d'],[1,'#090b0e']]),-21,3261,642,39);
 ctx.restore();
 floorReflection(x-ledge,base,sw+2*ledge,sw*.96,shot)
}
function composeFrame(d,style,val,w,h,shot){
 const pillar=isPillar(style);
 if(!hasScene(style,shot)){
  if(shenzhenStand(style))ctx.clearRect(0,0,W,W*h/w);
  screen(d,style,val);return
 }
 ctx.save();ctx.setTransform(1,0,0,1,0,0);
 const mount=shot.mount==='auto'||!shot.mount?(hasFloorPost(style)?'floor':'hanging'):shot.mount;
 const cabinet=theme==='PVG'&&val('pvgView')==='pair';
 if(shenzhenStand(style)){
  const [nw,nh]=screenSize(style),sw=Math.min(w,h*nw/nh)*shot.coverage/100,sh=sw*nh/nw;
  const {x,y}=subjectPosition(shot,w,h,sw,sh,true),base=y+sh;
  lounge(w,h,shot,base);
  contactShadow(x+sw/2,base,sw,sw*.38,shot);
  ctx.save();ctx.translate(x,y);ctx.scale(sw/W,sw/W);screen(d,style,val);ctx.restore();
  floorReflection(x,base,sw,sw*.5,shot)
 }else if(cabinet){
  lounge(w,h,shot);
  const width=Math.min(w,h*16/9)*shot.coverage/100;
  const {x,y}=subjectPosition(shot,w,h,width,width*9/16);
  ctx.translate(x,y);ctx.scale(width/1200,width/1200);
  pudongDisplay({...d,share:val('share')},val,(h-y)*1200/width)
 }else if(isTriptychStand(style)){
  capitalStand(d,val,w,h,shot)
 }else if(pillar){
  framedTower({...d,style,state:val('status'),share:val('share').toUpperCase(),airport:val('airport').toUpperCase()},w,h,shot);
 }else{
  const [nw,nh]=screenSize(style),side=mount==='side';
  const rim=Math.min(nw,nh)*.013;
  const f=Math.min(Math.min(w/nw,h/nh)*(side?.67:1)*shot.coverage/100,w/(nw+2.8*rim),h/(nh+3*rim));
  const sw=nw*f,sh=nh*f;
  const freestanding=style==='sat1'&&(!shot.mount||shot.mount==='auto');
  const line=Math.min(sw,sh)*.013;
  const {x,y}=subjectPosition(shot,w,h,sw,sh,freestanding,1.4*line,1.5*line);
  // Size the post by the shorter edge so it stays proportional in both orientations.
  const base=y+sh+line*1.5;
  lounge(w,h,shot,freestanding?base:undefined);
  if(freestanding)contactShadow(x+sw/2,base,sw+line*2.8,sw*.42,shot);
  else if(mount==='side'||mount==='twin')standModel(mount,x,y,sw,sh,w,h,shot);
  else if(mount==='floor')floorPost(x+sw/2,y+sh,Math.min(sw,sh),h);
  else if(shot.mount!=='auto'||!airportFitting(style,x,y,sw,sh,w,h,line,shot))for(const center of [x+sw*.22,x+sw*.78]){
   rect(grad(center-line,0,center+line,0,[[0,'#121821'],[.26,'#59606b'],[.6,'#292e36'],[1,'#0d1015']]),center-line,-1,line*2,y+2);
   rect('#16191d',center-1.6*line,y-3*line,line*3.2,line*3)
  }
  if(shot.mount==='auto'&&isFacade(style)){
   ctx.save();ctx.beginPath();ctx.rect(x,y,sw,sh);ctx.clip();
   ctx.translate(x,y);ctx.scale(sw/W,sw/W);screen(d,style,val);ctx.restore()
  }else monitor(d,style,val,x,y,sw,sh,line);
  if(freestanding)floorReflection(x-line,base,sw+line*2,sw*.59,shot)
 }
 ctx.restore()
}
