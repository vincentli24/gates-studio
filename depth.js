// Blender stores 1.5 / Z as a grey byte. The focus plane is measured along
// the optical axis, not the distance to a sphere around the camera.
const cameras=/*CAMERAS*/;
const depthKey=key=>'depth-'+key.slice('terminal-'.length);
const wireKey=key=>'wire-'+key.slice('terminal-'.length);
// Composite before defocus so the same lens and crop affect both layers.
function drawWire(pen,draw,key,wire){
 if(!wire)return;
 pen.save();pen.globalCompositeOperation='screen';pen.globalAlpha=wire/100;
 draw(images[wireKey(key)]);
 pen.restore()
}
function focusDistance(key,foot,shot){
 const [horizon,k]=cameras[key];
 // A suspended sign has no floor intersection. Estimate its distance from
 // its apparent size, and keep that distance stable when moving it sideways.
 if(foot==null)return 3.1*85/shot.coverage;
 return Math.min(12,Math.max(1.5,k/Math.max(.01,foot-horizon)))
}

// Progressively wider tent kernels. Reduce the contribution of a nearer
// object on the far side of its silhouette, e.g. a post against the apron.
// Alpha carries the original inverse depth through each pass.
function defocusPass(src,dst,w,h,step,vertical){
 const stride=vertical?w:1,count=vertical?h:w,span=4*step*stride;
 for(let y=0,i=0;y<h;y++){
  for(let x=0;x<w;x++,i+=4){
   const u=vertical?y:x;
   const a=u>=step?i-span:i-4*u*stride;
   const b=u+step<count?i+span:i+4*(count-u-1)*stride;
   const z=src[i+3];
   const left=1/(1+Math.max(0,src[a+3]-z-8)*.06);
   const right=1/(1+Math.max(0,src[b+3]-z-8)*.06);
   const norm=1/(2+left+right);
   for(let c=0;c<3;c++)dst[i+c]=(src[a+c]*left+2*src[i+c]+src[b+c]*right)*norm;
   dst[i+3]=z
  }
 }
}
// Only one active camera needs a stack. Moving the slider reuses its levels.
let lensCache;
function depthStack(key,photo,depth,wire){
 const {width:w,height:h}=depth;
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 const c=canvas.getContext('2d',{willReadFrequently:true});
 c.imageSmoothingQuality='high';
 c.drawImage(depth,0,0);
 const frame=c.getImageData(0,0,w,h);
 c.drawImage(photo,0,0,w,h);
 drawWire(c,img=>c.drawImage(img,0,0,w,h),key,wire);
 const pixels=c.getImageData(0,0,w,h).data;
 for(let i=0;i<pixels.length;i+=4)pixels[i+3]=frame.data[i];
 return {canvas,c,photo,wire,frame,levels:[pixels]}
}
function depthOverlay(key,amount,focus,wire=0){
 const img=images[key];
 if(lensCache?.photo!==img||lensCache.wire!==wire)lensCache=depthStack(key,img,images[depthKey(key)],wire);
 const {canvas,c,frame,levels}=lensCache;
 focus=Math.round(focus*100)/100;
 if(lensCache.amount===amount&&lensCache.focus===focus)return canvas;
 const {width:w,height:h}=canvas;
 // Thin-lens circle of confusion, scaled by the virtual aperture at infinity.
 // Six successive passes have sigma sqrt((4^n-1)/6). Interpolate between
 // the two surrounding levels, including the unfiltered original at focus.
 const sigma=h*.032*Math.pow(amount/100,2.15);
 const layer=new Uint8Array(256),mix=new Float32Array(256);
 let last=0;
 for(let z=0;z<256;z++){
  const radius=sigma*Math.abs(1-focus*z/(255*1.5));
  const n=Math.max(1,Math.min(6,Math.ceil(Math.log2(1+6*radius*radius)/2)));
  const low=Math.sqrt((4**(n-1)-1)/6),high=Math.sqrt((4**n-1)/6);
  layer[z]=n;mix[z]=Math.min(1,(radius-low)/(high-low))
 }
 const original=levels[0],out=frame.data;
 for(let i=3;i<original.length;i+=4)last=Math.max(last,layer[original[i]]);
 for(let n=levels.length;n<=last;n++){
  const result=new Uint8ClampedArray(out.length),step=2**(n-1);
  defocusPass(levels[n-1],out,w,h,step,false);
  defocusPass(out,result,w,h,step,true);
  levels.push(result)
 }
 for(let i=0;i<out.length;i+=4){
  const z=original[i+3],n=layer[z],a=levels[n-1],b=levels[n],t=mix[z];
  // The alpha ramp keeps the original full-resolution render at the focus plane.
  if(n===1){
   out[i]=b[i];out[i+1]=b[i+1];out[i+2]=b[i+2];out[i+3]=255*t
  }else{
   for(let j=i;j<i+3;j++)out[j]=a[j]+(b[j]-a[j])*t;
   out[i+3]=255
  }
 }
 c.putImageData(frame,0,0);
 lensCache.amount=amount;lensCache.focus=focus;
 return canvas
}
