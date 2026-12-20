// Native faces use a 1200-unit grid. Terminal presets, ratios and evidence
// live in terminals.js. Keep sign artwork independent of the scene mounts.
const lightMarks=new WeakMap();
function signLogo(code,x,y,w,h,reverse=false){
 const img=images['wide'+code]||images['mark'+code]||images['badge'+code];
 if(!img){type(carriers[code]?.en||code,x,y,h*.63,w,650,reverse?white:'#0d2154','center');return}
 let art=img;
 if(reverse){
  if(!lightMarks.has(img)){
   const mask=document.createElement('canvas');mask.width=img.width;mask.height=img.height;
   const c=mask.getContext('2d');c.drawImage(img,0,0);c.globalCompositeOperation='source-in';
   c.fillStyle='#fff';c.fillRect(0,0,img.width,img.height);lightMarks.set(img,mask)
  }
  art=lightMarks.get(img)
 }
 const scale=Math.min(w/art.width,h/art.height);
 ctx.drawImage(art,x-art.width*scale/2,y-art.height*scale/2,art.width*scale,art.height*scale)
}
function airportSign(d,v){
 const [w,h]=screenSize(d.style),H=1200*h/w;
 const {style:s,gate,share,time,now,state,cn}=d;
 const f=d.flight.replace(/[\s-]+/g,''),code=flightCode(f),dest=d.en||cn,upper=dest.toUpperCase();
 const board=state==='boarding',grp=board?v('localGroup'):'',msg=v('seats'),next=d.next;
 const status=state==='custom'?v('enstatus'):board?'Boarding':states[state][2];
 const open=state==='soon'?'Gate Open':status;
 const colour=board||state==='soon'?'#67ef73':state==='final'||state==='delayed'?'#ffb436':'#f4f5fa';
 const [year,month,day]=v('date').split('-'),date=month?(+day)+' '+'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[+month-1]:'';
 const ink='#101116',navy='#08194b',blue='#0036a1',gold='#ffc131',gray='#b7becf',snow='#edf4ff';
 const t=(a,x,y,z,m,c=white,b=500,align='left')=>type(a,x,y,z,m,b,c,align);
 const mid=(a,x,y,z,m,c=white,b=500)=>t(a,x,y,z,m,c,b,'center');
 const end=(a,x,y,z,m,c=white,b=500)=>t(a,x,y,z,m,c,b,'right');
 const fade=(a,b,y=0,ht=H)=>grad(0,y,0,y+ht,[[0,a],[1,b]]);
 const line=(x,y,width,color='#ffffff70',thickness=1.8)=>rect(color,x,y,width,thickness);
 const logo=(x,y,width,height,rev=false)=>signLogo(code,x,y,width,height,rev);
 const tag=(fc,x,y,width,height)=>{
  const c=flightCode(fc);
  if(!c)return;
  rect('#fff',x,y-height/2,width,height);signLogo(c,x+width/2,y,width*.9,height*.76)
 };
 const star=(x,y,z)=>{rect('#0b0d13',x,y,z,z);if(images.markAlliance)ctx.drawImage(images.markAlliance,x+z*.11,y+z*.055,z*.78,z*.75);mid('STAR ALLIANCE',x+z/2,y+z*.90,z*.092,z*.9)};
 const plane=(x,y,r)=>{
  ctx.save();ctx.translate(x,y);ctx.scale(r/50,r/50);
  ctx.beginPath();ctx.arc(0,0,50,0,Math.PI*2);ctx.fillStyle='#191818';ctx.fill();
  ctx.fillStyle=white;ctx.fill(new Path2D('M-38 -5L-34 -7L-24 0L-9 -4L-25 -24L-17 -26L4 -9L27 -15Q39 -16 38 -9L-26 11H-32Z M-33 19H33V24H-33Z'));ctx.restore()
 };
 if(!shenzhenStand(s))rect('#080a0f',0,0,1200,H);
 /*AIRPORT_ART*/
}
