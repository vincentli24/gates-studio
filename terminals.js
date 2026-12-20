// Each entry describes a photographed gate, not an airport-wide standard.
// Optional keys also determine which editing controls are meaningful here.
const terminalSets=/*AIRPORT_PRESETS*/;
for(const [key,set] of Object.entries(terminalSets)){
 const [style,size,url,values]=Object.values(set)[0];
 Object.assign(byCode[key],{style,size,url,...values});
 for(const [id,item] of Object.entries(set))variantRefs[id]=item[2]
}
const isHanedaIntl=s=>['hnd72','hnd114','hnd110'].includes(s);
const mainlandSign=()=>['PKX','HGH','CAN','SZX'].includes(theme);
const shenzhenStand=style=>style==='szx05'&&$('szxView').value==='stand';
function terminalFields(style){
 $('arCityField').hidden=!(live&&style==='dxbb23');
 const info=live&&terminalSets[theme]?.[style]?.[3];
 const intl=live&&isHanedaIntl(style),local=intl&&$('hanedaLang').value==='jk',face=intl&&$('hanedaView').value==='face';
 $('laxViewField').hidden=!(live&&theme==='LAX');
 $('szxViewField').hidden=!(live&&style==='szx05');
 $('szxLaterField').hidden=!(live&&shenzhenStand(style));
 $('hanedaLangField').hidden=$('hanedaViewField').hidden=!intl;
 $('jpCityField').hidden=$('krCityField').hidden=!local;
 $('forecastField').hidden=!(intl&&style==='hnd72'&&$('hanedaView').value==='weather');
 $('hanedaView').querySelector('[value="weather"]').hidden=style!=='hnd72';
 $('tempLabel').textContent=t(['cdg2e','pkxa01'].includes(style)?'气温（°C）':'高低温（°C）');
 $('cnLabel').textContent=t(info&&('cn' in info)&&!intl&&!mainlandSign()?'目的地（日文）':'目的地（中文）');
 if(!info)return;
 const fields={cn:'chinese',en:'english',airport:'airportField',seats:'seatsField',share:'sharing',next:'nextField',now:'nowField',gate:'gateField',date:'dateField',actual:'actualField',boarding:'boardingField',temperature:'temperatureField',skyZh:'skyZhField'};
 for(const [k,id] of Object.entries(fields))$(id).hidden=!(k in info);
 if(style==='lax134'&&$('laxView').value==='face')$('dateField').hidden=$('nowField').hidden=true;
 if(style==='szx05')$('gateField').hidden=!shenzhenStand(style);
 if(intl){
  $('gateField').hidden=face;
  $('chinese').hidden=$('english').hidden=local
 }
 $('localGroupField').hidden=!('localGroup' in info)||face||(!intl&&$('status').value!=='boarding');
 $('mainFlight').classList.toggle('full',$('gateField').hidden);
 $('chinese').classList.toggle('full',!('en' in info));
 $('statusField').hidden=intl||['nrt2','nrt3','cdg2e'].includes(style);
 if(style==='sin3')$('nextTitle').textContent=t('更换登机口的航班（选填）')
}
