// Flight designators use the two-character IATA prefix. A number alone is not a carrier.
function flightCode(text){
 return text.trim().toUpperCase().match(/^([A-Z][A-Z0-9]|[0-9][A-Z])(?=[\s-]*\d|[\s-]*$)/)?.[1]||''
}
function withCarrier(text,code){
 const raw=text.trim().toUpperCase(),old=flightCode(raw),rest=(old?raw.slice(2):raw).replace(/^[\s-]+/,'');
 return code+(old&&raw.length>2&&!/[\s-]/.test(raw[2])?'':' ')+rest
}
function badgeSrc(code){
 return media['badge'+code]||media['wide'+code]||''
}
// Prefer the airline emblem when the source also includes a small wordmark.
const emblemCrop={
 GJ:[36,18,56,56],GY:[0,26,103,47],
 LT:[31,10,70,68],KN:[2,37,124,91]
};
function airlineMark(flight,x,y,size){
 const code=flightCode(flight);
 if(!code)return false;
 const badge=images['badge'+code]||images['wide'+code];
 ctx.save();ctx.beginPath();ctx.arc(x+size/2,y,size/2,0,Math.PI*2);ctx.clip();
 rect('#fff',x,y-size/2,size,size);
 if(badge){
  const vector=carriers[code]?.vector;
  const crop=(!vector&&emblemCrop[code])||[0,0,badge.width,badge.height];
  const [u,v,w,h]=crop;
  const inset=vector||emblemCrop[code]||!images['badge'+code]||['TW','TR','MH','7C','PG','TG','OZ','CA','OM','AI','ZE'].includes(code);
  const factor=size*(inset ? .82 : 1)/Math.max(w,h);
  const left=x+(size-w*factor)/2,top=y-h*factor/2;
  ctx.beginPath();ctx.rect(left,top,w*factor,h*factor);ctx.clip();
  ctx.drawImage(badge,u,v,w,h,left,top,w*factor,h*factor)
 }else type(code,x+size/2,y,size*.47,size*.88,700,'#062455','center');
 ctx.restore();return true
}
function drawCarrier(code,x,y,w,h,onDark=false,align='center'){
 const image=images['mark'+code]||images['wide'+code]||images['badge'+code];
 if(!image)return false;
 const scale=Math.min(w/image.width,h/image.height),width=image.width*scale,height=image.height*scale;
 const left=align==='left'?x:align==='right'?x-width:x-width/2;
 if(onDark)block(left-height*.06,y-height*.55,width+height*.12,height*1.1,height*.08,white);
 ctx.drawImage(image,left,y-height/2,width,height);return true
}
