// The native face, themed scenes and custom frames all use the same display geometry.
const shots=new Map(),isPillar=style=>['pillar','face','tower'].includes(style);
function usesBalloons(){return !['leaves','plain'].includes($('balloons').value)}
function shotId(style){return theme+'-'+style}
function isTriptychStand(style){return style==='triple'&&$('tripleView').value==='stand'}
function hasFloorPost(style=$('variant').value){return theme==='PEK'&&style==='t3'||theme==='std'}
function frameDefaults(style=$('variant').value){
 return {coverage:style==='t3'||style==='vertical'?78:style==='triple'?92:90,placement:0,brightness:63,blur:0,view:'hall',solid:'#16181c',mount:'auto'}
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
function loungeAsset(shot){
 return 'terminal-'+(['apron','gallery'].includes(shot.view)?shot.view:'hall')
}
// Cache a softened copy of the terminal only. Three box passes on each
// axis work in WebKit as well as browsers with Canvas2D filter support.
let softTerminal;
function terminalImage(img,amount){
 if(!amount)return img;
 if(softTerminal?.img===img&&softTerminal.amount===amount)return softTerminal.canvas;
 const scale=Math.min(1,880/Math.max(img.width,img.height));
 const w=Math.round(img.width*scale),h=Math.round(img.height*scale);
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 const c=canvas.getContext('2d',{willReadFrequently:true});
 c.imageSmoothingQuality='high';c.drawImage(img,0,0,w,h);
 const frame=c.getImageData(0,0,w,h),pixels=frame.data,scratch=new Uint8ClampedArray(pixels.length);
 const radius=Math.max(1,Math.round(.00145*amount*amount+.025*amount));
 // Replicate edge pixels, so the blur has no transparent fringe.
 function sweep(src,out,lines,n,step,stride,r){
  const div=2*r+1;
  for(let line=0;line<lines;line++){
   const start=line*stride;
   for(let channel=0;channel<3;channel++){
    const base=start+channel;
    let sum=(r+1)*src[base];
    for(let i=1;i<=r;i++)sum+=src[base+i*step];
    for(let i=0;i<n;i++){
     out[base+i*step]=sum/div;
     sum+=src[base+Math.min(n-1,i+r+1)*step]-src[base+Math.max(0,i-r)*step]
    }
   }
  }
 }
 for(let j=0;j<3;j++){
  sweep(pixels,scratch,h,w,4,4*w,radius);
  sweep(scratch,pixels,w,h,4*w,4,radius)
 }
 c.putImageData(frame,0,0);softTerminal={img,amount,canvas};return canvas
}
function lounge(w,h,shot){
 if(shot.view==='solid'){rect(shot.solid||'#16181c',0,0,w,h);return}
 const img=images[loungeAsset(shot)];
 // Lens shift fixes the vanishing line in each square plate. Recompose
 // around a standing traveller, without pitching the sign or stretching it.
 const [axis,horizon]=({hall:[.316,.638],apron:[.655,.558],gallery:[.398,.594]})[shot.view]||[.316,.638];
 const style=$('variant').value;
 const grounded=isPillar(style)||isTriptychStand(style)||style==='sat1';
 const desk=shot.mount==='desk';
 const targetY=desk?.495:grounded?.606:hasFloorPost(style)?.62:.73;
 const zoom=shot.view==='apron'&&hasFloorPost(style)&&!desk?1.17:1;
 const side=Math.max(w*zoom,h,targetY*h/horizon,(1-targetY)*h/(1-horizon));
 const targetX=shot.placement===0?(axis>.5?(grounded?.768:.742):.19):.18;
 const x=Math.max(w-side,Math.min(0,w*targetX-side*axis));
 const y=Math.max(h-side,Math.min(0,h*targetY-side*horizon));
 ctx.save();
 if(shot.placement<0){ctx.translate(w,0);ctx.scale(-1,1)}
 ctx.drawImage(terminalImage(img,shot.blur),x,y,side,side);
 ctx.restore();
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
// Keep the sign orthographic against the angled wireframe terminal.
function towerShadow(x,base,sw,direction){
 // Cast away from the apron windows, with a sharper core under the plinth.
 ctx.save();ctx.translate(x,base);ctx.scale(sw*direction,sw);
 function pool(x,y,w,h,density){
  ctx.save();ctx.translate(x,y);ctx.scale(w,h);
  const falloff=ctx.createRadialGradient(0,0,0,0,0,1);
  for(const [at,alpha] of [[0,1],[.38,.82],[.72,.29],[1,0]])
   falloff.addColorStop(at,'rgba(0,1,5,'+(density*alpha)+')');
  rect(falloff,-1,-1,2,2);ctx.restore()
 }
 ctx.save();ctx.transform(1,-.115,0,1,0,0);
 pool(-.98,.01,1.8,.21,.56);pool(-.53,.01,1.2,.12,.46);ctx.restore();
 pool(0,.015,.93,.118,.93);pool(0,.006,.76,.04,1);
 // A restrained, diffuse blue bounce on the polished floor.
 ctx.save();ctx.translate(0,.115);ctx.scale(.64,.28);
 const bounce=ctx.createRadialGradient(0,0,0,0,0,1);
 bounce.addColorStop(0,'#18246036');bounce.addColorStop(1,'#13215000');
 rect(bounce,-1,-1,2,2);ctx.restore();
 ctx.restore()
}
function framedTower(d,w,h,shot){
 const f=Math.min(w/675,h/3370*shot.coverage/100),sw=f*600,sh=f*3300;
 const x=(w-sw)*(.5+.29*shot.placement),y=(h-sh)*.5;
 // Contact at the metal foot, with a short floor reflection and no surrounding halo.
 const base=y+sh;
 ctx.save();ctx.translate(x+sw/2,base);ctx.scale(sw,sw);
 const depth=Math.min(.46,(h-base)/sw);
 if(depth>0){
  const falloff=grad(0,0,0,depth,[[0,'#81879433'],[.21,'#53596817'],[1,'#4c516200']]);
  path([[-.5,0],[.5,0],[.52,depth],[-.52,depth]],falloff)
 }
 ctx.scale(.88,.062);
 const contact=ctx.createRadialGradient(0,0,.12,0,0,1);
 contact.addColorStop(0,'#000107eb');contact.addColorStop(.55,'#000106a6');contact.addColorStop(1,'#00010600');
 rect(contact,-1,-1,2,2);ctx.restore();
 ctx.save();ctx.translate(x,y);ctx.scale(f,f);
 rect('#070912',-3,-3,606,3306);
 towerFace(d);ctx.restore()
}
function composeFrame(d,style,val,w,h,shot){
 const pillar=isPillar(style);
 if(shot.pick==='native'&&style!=='pillar'&&!isTriptychStand(style)){screen(d,style,val);return}
 ctx.save();ctx.setTransform(1,0,0,1,0,0);
 lounge(w,h,shot);
 const mount=shot.mount==='auto'||!shot.mount?(hasFloorPost(style)?'floor':'hanging'):shot.mount;
 const cabinet=theme==='PVG'&&val('pvgView')==='pair';
 if(mount==='desk'&&!pillar&&!isTriptychStand(style)){
  boardingDesk(d,style,val,w,h,shot,cabinet)
 }else if(cabinet){
  const width=Math.min(w,h*16/9)*shot.coverage/100;
  const x=(w-width)*(.5+.40*shot.placement),y=(h-width*9/16)*.5;
  ctx.translate(x,y);ctx.scale(width/1200,width/1200);
  pudongDisplay({...d,share:val('share')},val,(h-y)*1200/width)
 }else if(isTriptychStand(style)){
  capitalStand(d,val,w,h,shot)
 }else if(pillar){
  framedTower({...d,style,state:val('status'),share:val('share').toUpperCase(),airport:val('airport').toUpperCase()},w,h,shot);
 }else{
  const [nw,nh]=screenSize(style),side=mount==='side';
  const f=Math.min(w/nw,h/nh)*(side?.67:1)*shot.coverage/100;
  // On portrait signs, let the walkway recede beside the sign. For broad
  // panels reserve more of the frame for the floor and boarding lanes.
  const sw=nw*f,sh=nh*f,offset=nw<nh?(w<h?.31:.21):.15;
  const x=(w-sw)*(.5+(side?.29:offset)*shot.placement);
  const y=(h-sh)/2;
  const line=Math.max(1,Math.min(sw,sh)*.013);
  // Size the post by the shorter edge so it stays proportional in both orientations.
  if(style==='sat1'&&(!shot.mount||shot.mount==='auto'))towerShadow(x+sw/2,y+sh,sw,shot.placement<0?-1:1);
  else if(mount==='side'||mount==='twin')standModel(mount,x,y,sw,sh,w,h,shot);
  else if(mount==='floor')floorPost(x+sw/2,y+sh,Math.min(sw,sh),h);
  else for(const center of [x+sw*.22,x+sw*.78]){
   rect(grad(center-line,0,center+line,0,[[0,'#121821'],[.26,'#59606b'],[.6,'#292e36'],[1,'#0d1015']]),center-line,-1,line*2,y+2);
   rect('#16191d',center-1.6*line,y-3*line,line*3.2,line*3)
  }
  monitor(d,style,val,x,y,sw,sh,line)
 }
 ctx.restore()
}
