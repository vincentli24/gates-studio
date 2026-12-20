// Run from the project root after python3 pack.py GatesStudio.html. --thumbs regenerates
// the library previews directly from this build without external logos.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_CHANNEL?{channel:process.env.CHROME_CHANNEL}:{})});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const errors=[];
  page.setDefaultTimeout(10000);
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,130))}});
  await page.route(/^https?:/,route=>{errors.push(route.request().url());return route.abort()});
  await page.goto(pathToFileURL('GatesStudio.html').href);
  await page.waitForFunction(()=>typeof ready!=='undefined'&&ready&&!$('export').disabled);
  // Editor language is a preference. Changing it must preserve artwork and draft data.
  await page.fill('#flight','CX 812');
  await page.fill('#cn','紐約');
  await page.selectOption('#lang','twBoth');
  await page.waitForFunction(()=>!$('export').disabled);
  await page.evaluate(()=>window.original=board.toDataURL());
  for(const [language,label,save] of [['zh-Hans','导出','下载 PNG'],['zh-Hant','匯出','下載 PNG'],['en','Export','Download PNG']]){
   await page.selectOption('#uiLocale',language);
   assert.equal(await page.getAttribute('html','lang'),language);
   assert((await page.textContent('#export')).includes(label));
   assert.equal(await page.inputValue('#flight'),'CX 812');
   assert.equal(await page.inputValue('#cn'),'紐約');
   assert.equal(await page.inputValue('#lang'),'twBoth');
   assert(await page.evaluate(()=>board.toDataURL()===window.original),language);
   await page.click('#export');await page.waitForSelector('#save[href]');
   assert.equal(await page.textContent('#save'),save);
   await page.keyboard.press('Escape');
   await page.click('#pickHub');await page.fill('#findAirport','上海浦東');
   assert((await page.textContent('#airports')).includes('PVG'));
   await page.click('#closeLibrary');
   await page.click('#chooseAir');await page.fill('#findCode','國泰航空');
   assert((await page.textContent('#carrierResults')).includes('CX'));
   await page.click('#closeCarriers');
  }
  await page.reload();await page.waitForFunction(()=>typeof ready!=='undefined'&&ready&&!$('export').disabled);
  assert.equal(await page.inputValue('#uiLocale'),'en');
  assert.deepEqual(await page.evaluate(()=>Object.values(variants).flatMap(Object.values).filter(s=>!messages.en[s]||!messages['zh-Hant'][s])),[]);
  const table=await page.evaluate(()=>hubs.flatMap(h=>Object.keys(variants[h.code]).map((id,i)=>[h.code,id,i])));
  assert(table.length>=73);
  for(const [k,s,index] of table){
   const jpg=await page.evaluate(async([k,s])=>{
    changeTheme(k,true);$('variant').value=s;configureFields(true);render();
    const until=performance.now()+7000;
    while($('export').disabled){
     if(performance.now()>until)throw Error(k+' '+s+' '+$('wait').textContent);
     await new Promise(resolve=>setTimeout(resolve,35))
    }
    await document.fonts.ready;render();
    if($('variant').value!==s||board.width<1||board.height<1)throw Error(k+' '+s);
    const canvas=document.createElement('canvas'),ratio=Math.min(412/board.width,240/board.height);
    canvas.width=Math.round(board.width*ratio);canvas.height=Math.round(board.height*ratio);
    const c=canvas.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(board,0,0,canvas.width,canvas.height);
    const pixels=c.getImageData(0,0,canvas.width,canvas.height).data;
    if(!pixels.some((v,i)=>i%4!==3&&v>120))throw Error('Blank '+k+' '+s);
    if(document.documentElement.scrollWidth>innerWidth+2)throw Error('Mobile overflow '+k+' '+s);
    return canvas.toDataURL('image/jpeg',.93).split(',')[1]
   },[k,s]);
   if(process.argv.includes('--thumbs'))fs.writeFileSync('assets/thumbs/'+k+(index?'-'+s:'')+'.jpg',Buffer.from(jpg,'base64'));
  }
  for(const width of [320,393,1280]){
   await page.setViewportSize({width,height:780});
   await page.evaluate(()=>changeTheme('hk',true));
   await page.waitForFunction(()=>!$('export').disabled);
   await page.click('#export');await page.waitForSelector('#save[href]');
   assert(await page.evaluate(()=>$('save').href===board.toDataURL()));
   await page.click('[data-mode=white]');await page.fill('#stampCredit','@Studio');
   await page.waitForSelector('#save[href]');
   assert(await page.evaluate(async()=>{const img=$('exportProof').querySelector('img');await img.decode();return img.naturalHeight>board.height}));
   await page.click('[data-mode=black]');await page.check('#stampFit');
   assert(await page.evaluate(async()=>{const img=$('exportProof').querySelector('img');await img.decode();return img.naturalHeight===board.height&&img.naturalWidth===board.width}));
   await page.uncheck('#stampFit');await page.click('[data-mode=off]');await page.keyboard.press('Escape')
  }
  assert.deepEqual(errors,[]);console.log(table.length+' templates, offline assets and PNG exports passed')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
