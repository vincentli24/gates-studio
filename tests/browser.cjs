// Run from the project root after python3 pack.py GatesStudio.html. --thumbs regenerates
// the source thumbnails. Identifying artwork is only written to the build cache.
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
  const site=process.argv.includes('--site-thumbs');
  // A missing fallback font draws identical boxes even when image export succeeds.
  if(site||process.argv.includes('--thumbs')){
   const missing=await page.evaluate(()=>{
    const canvas=document.createElement('canvas');canvas.width=canvas.height=72;
    const pen=canvas.getContext('2d');pen.font='44px sans-serif';pen.textAlign='center';
    function glyph(c){
     pen.clearRect(0,0,72,72);pen.fillText(c,36,52);
     return canvas.toDataURL()
    }
    return ['航班','東京','あい','서울','กข','دب'].filter(([a,b])=>glyph(a)===glyph(b))
   });
   assert.deepEqual(missing,[],'Missing thumbnail glyphs for '+missing.join(', ')+'. Install Noto CJK and Noto Core.');
  }
  if(site){
   fs.mkdirSync('.marks-cache/thumbs',{recursive:true});
   const marks=await page.evaluate(async()=>{
    const missing=[];
    for(const [code,entry] of Object.entries(carriers)){
     if(!entry.mark)missing.push(code);
     else for(const prefix of ['wide','badge']){
      const im=new Image();im.src=media[prefix+code];await im.decode();
      if(!im.naturalWidth||!im.naturalHeight)throw Error('Broken '+prefix+code)
     }
    }
    return missing
   });
   console.log('Missing carrier artwork:',marks);
   assert(!marks.length,'Check the mark sources before deploying');
   for(const code of ['LAX','PHX','TPE']){
    assert(await page.evaluate(code=>!!media['airport'+code],code),'Missing airport mark '+code)
   }
  }
  // A fresh start offers a different design, without pre-filtering the picker.
  const first=await page.evaluate(()=>theme);
  assert(await page.evaluate(()=>!!matchedModel()&&theme!=='std'&&(!byCode[theme].airline||carrierScenes[theme]===matchedModel())));
  assert(await page.evaluate(()=>startingAirports.length===new Set(Object.values(terminalModels).map(model=>model[0])).size));
  await page.reload();
  await page.waitForFunction(()=>typeof ready!=='undefined'&&ready&&!$('export').disabled);
  assert.notEqual(await page.evaluate(()=>theme),first);
  assert(await page.evaluate(()=>!!matchedModel()&&theme!=='std'&&(!byCode[theme].airline||carrierScenes[theme]===matchedModel())));
  await page.click('#heroPick');
  assert(await page.evaluate(()=>library.open&&$('airports').childElementCount===designs.length&&
   $('airports').firstElementChild.getAttribute('aria-pressed')==='true'&&
   $('airports').scrollTop===0&&document.activeElement!==$('findAirport')));
  await page.click('[data-section="airlines"]');
  assert(await page.evaluate(()=>[...$('airports').children].every(el=>byCode[el.dataset.template.split('-')[0]].airline)));
  for(const [term,carrier] of [['ORD','ua'],['DFW','aa'],['ATL','dl'],['SEA','as'],['西雅图','as'],['芝加哥','ua'],['達拉斯','aa'],['Atlanta','dl']]){
   await page.fill('#findAirport',term);
   const ids=await page.locator('#airports [data-template]').evaluateAll(cards=>cards.map(el=>el.dataset.template.split('-')[0]));
   assert(ids.length&&ids.every(id=>id===carrier),term+' airline pairing')
  }
  await page.fill('#findAirport','PEK');
  await page.click('#airports .fallback');
  assert.equal(await page.locator('#airports button').count(),3);
  await page.click('[data-template="PEK-triple"]');
  await page.waitForFunction(()=>!$('export').disabled&&Math.abs($('workspace').getBoundingClientRect().top)<2);
  assert.equal(await page.inputValue('#variant'),'triple');
  // A cover gets its own layers. The editor must retain the native PEK stand.
  await page.evaluate(()=>window.beforeCover=$('proof').toDataURL());
  await page.click('#openCover');await page.waitForFunction(()=>!$('saveCover').disabled);
  const sample=await page.evaluate(()=>$('coverPreview').toDataURL('image/jpeg',.45));
  await page.setInputFiles('#coverFile','assets/tokyo.jpg');
  await page.waitForFunction(()=>!$('removePhoto').hidden&&!$('saveCover').disabled);
  const looks=new Set([sample]);
  for(const id of ['fade','strip','window']){
   await page.click('[data-look="'+id+'"]');
   await page.waitForFunction(()=>new Promise(done=>requestAnimationFrame(()=>done(true))));
   looks.add(await page.evaluate(()=>$('coverPreview').toDataURL('image/jpeg',.45)));
  }
  assert.equal(looks.size,4);
  await page.click('[data-look=fade]');
  const noTerminal=await page.evaluate(async()=>{
   $('terminalMix').value='0';$('terminalMix').dispatchEvent(new Event('input'));
   await new Promise(requestAnimationFrame);
   return $('coverPreview').toDataURL('image/jpeg',.45)
  });
  assert.equal(await page.textContent('#mixValue'),'0%');
  assert(!looks.has(noTerminal));
  await page.click('#resetCover');
  assert.equal(await page.inputValue('#terminalMix'),'82');
  const coverTab=key=>page.click('#coverTabs [data-part="'+key+'"]');
  const coverPixels=()=>page.evaluate(async()=>{
   await new Promise(requestAnimationFrame);
   return $('coverPreview').toDataURL('image/jpeg',.45)
  });
  const originalCover=await coverPixels();
  for(const part of ['sign','photo','model','detail','title']){
   await coverTab(part);await page.uncheck('#coverVisible');
   assert.notEqual(await coverPixels(),originalCover,part);
   await page.click('#coverUndo');assert.equal(await coverPixels(),originalCover,part);
  }
  await page.click('#coverRedo');assert(!await page.isChecked('#coverVisible'));
  await page.click('#coverUndo');
  await coverTab('model');await page.check('#fullModel');
  assert.notEqual(await coverPixels(),originalCover);
  await page.click('#layerUp');const raised=await coverPixels();
  await page.click('#layerDown');assert.notEqual(await coverPixels(),raised);
  await coverTab('layout');await page.click('#resetCover');
  await page.click('[data-look=window]');
  await coverTab('title');
  await page.fill('#coverTitle','测试航班');
  await page.focus('#layerScale');await page.keyboard.press('ArrowLeft');
  for(const [ratio,w,h] of [['9:16',1350,2400],['2:3',1600,2400],['3:4',1800,2400],['1:1',2160,2160],['4:5',1920,2400],['16:9',2560,1440]]){
   await page.click('#coverRatio [data-ratio="'+ratio+'"]');
   assert.equal(await page.inputValue('#coverTitle'),'测试航班');
   assert.equal(await page.inputValue('#layerScale'),'99');
   await page.click('#saveCover');await page.waitForSelector('#save[href]');
   assert((await page.getAttribute('#save','download')).endsWith('PEK-cover-'+w+'x'+h+'.png'));
   if(ratio==='2:3'){
    await page.click('[data-mode=white]');
    assert(await page.isChecked('#stampFit'));
   }
   assert.deepEqual(await page.evaluate(async()=>{
    const img=$('exportProof').querySelector('img');await img.decode();
    return [img.naturalWidth,img.naturalHeight]
   }),[w,h],ratio);
   if(ratio==='2:3')await page.click('[data-mode=off]');
   await page.click('#close')
  }
  await coverTab('layout');
  await page.click('#removePhoto');await page.click('#closeCover');
  assert(await page.evaluate(()=>$('proof').toDataURL()===window.beforeCover));
  await page.click('#strip [aria-pressed=true]');
  assert.equal(await page.locator('#airports button').count(),3);
  await page.click('[data-template="PEK-t2"]');
  assert.equal(await page.inputValue('#variant'),'t2');
  await page.fill('#time','06:47');
  await page.click('#shuffle');
  assert.notEqual(await page.evaluate(()=>theme),'PEK');
  assert.equal(await page.inputValue('#time'),'06:47');
  await page.click('#undo');
  assert.equal(await page.inputValue('#variant'),'t2');
  await page.click('#pickHub');
  await page.fill('#findAirport','UA 812');
  await page.press('#findAirport','Enter');
  assert.equal(await page.inputValue('#flight'),'UA 812');
  await page.click('#pickHub');
  await page.click('[data-template="std-local"]');
  assert.equal(await page.inputValue('#flight'),'UA 812');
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
   assert.equal(await page.getAttribute('#quickExport','aria-label'),label);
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
  assert.equal(await page.inputValue('#variant'),'local');
  assert.equal(await page.inputValue('#flight'),'CX 812');
  assert.equal(await page.inputValue('#cn'),'紐約');
  assert.deepEqual(await page.evaluate(()=>Object.values(variants).flatMap(Object.values).filter(s=>!messages.en[s]||!messages['zh-Hant'][s])),[]);
  const table=await page.evaluate(()=>hubs.flatMap(h=>Object.keys(variants[h.code]).map((id,i)=>[h.code,id,i])));
  assert(table.length>=81);
  assert(table.some(([k,s])=>k==='as'&&s==='upgrades'));
  for(const [k,s,index] of table){
   const jpg=await page.evaluate(async([k,s])=>{
    changeTheme(k,true,s);
    const until=performance.now()+7000;
    while($('export').disabled){
     if(performance.now()>until)throw Error(k+' '+s+' '+$('wait').textContent);
     await new Promise(resolve=>setTimeout(resolve,35))
    }
    await document.fonts.ready;render();
    if($('variant').value!==s||board.width<1||board.height<1)throw Error(k+' '+s);
    const terminal=Object.entries(terminalModels).find(([,e])=>e[3]?.theme===k||e[0]===(k==='hk'?'HKG':k)&&e[2].includes(s));
    if(terminal){
     const [model,[,label]]=terminal;
     const key=model==='HKG1'?'terminal-hall':'terminal-'+model+'-'+(s==='triple'?'apron':'hall');
     while($('hero').dataset.scene!==key){
      if(performance.now()>until)throw Error('Hero '+s+' expected '+key);
      await new Promise(resolve=>setTimeout(resolve,25))
     }
     if(label&&$('currentName').dataset.terminal!==label)throw Error('Wrong terminal label '+s);
     if(model!=='HKG1'&&!getComputedStyle($('hero'),'::before').backgroundImage.includes(media[key].slice(-80)))throw Error('Hero image '+key)
    }
    if(k==='aa'&&s==='standard'&&$('group').value!=='4')throw Error('Default AA group');
    if(k==='as'&&s==='standard'&&$('groupKeys').querySelector('[aria-pressed=true]')?.textContent!=='PRI')throw Error('Default AS group');
    if(k==='SZX'){
     const p=(x,y)=>board.getContext('2d').getImageData(x,y,1,1).data;
     if($('gate').value!=='05'||eraFor(k,s)!=='history'||p(10,10)[3]||p(1460,355)[3]||p(1460,640)[3]!==255)throw Error('SZX stepped sign');
     if(p(312,804)[0]<230||p(1305,804)[0]>20)throw Error('SZX yellow and black panel');
     if(carriers.ZH.mark&&!(images.wideZH&&images.markAlliance))throw Error('SZX airline or alliance missing');
     if(!floorScene(frameDefaults(s),s)||$('szxLaterField').hidden)throw Error('SZX floor sign');
     $('szxView').value='face';render();
     if(board.width!==2560||board.height!==1440||!$('gateField').hidden||!$('szxLaterField').hidden)throw Error('SZX 16:9');
     $('szxView').value='stand';render();
     if(board.width!==1500||board.height!==2400||p(10,10)[3])throw Error('SZX native export')
    }
    if(k==='PHX'&&media.airportPHX){
     const pixel=(x,y)=>board.getContext('2d').getImageData(Math.round(x*board.width/1200),Math.round(y*board.width/1200),1,1).data[0];
     if(!images.airportPHX||pixel(75,118)<235||pixel(335,75)<235||pixel(335,141)>80)throw Error('PHX F3 wordmark')
    }
    if(k==='LAX'&&media.airportLAX){
     // Blue LA and black X sit only on gate number tiles, above the flight information.
     const sample=(x,y)=>board.getContext('2d').getImageData(Math.round(x*board.width/1200),Math.round(y*board.width/1200),1,1).data;
     for(const x of s==='lax148'?[0,600]:[0]){
      const [r,g,b]=sample(x+21,33);
      if(r>10||g<150||b<190||sample(x+96,33)[2]>45)throw Error('LAX header '+s+' '+x)
     }
    }
    const canvas=document.createElement('canvas'),ratio=Math.min(412/board.width,240/board.height);
    canvas.width=Math.round(board.width*ratio);canvas.height=Math.round(board.height*ratio);
    const c=canvas.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(board,0,0,canvas.width,canvas.height);
    const pixels=c.getImageData(0,0,canvas.width,canvas.height).data;
    if(!pixels.some((v,i)=>i%4!==3&&v>120))throw Error('Blank '+k+' '+s);
    if(document.documentElement.scrollWidth>innerWidth+2)throw Error('Mobile overflow '+k+' '+s);
    return canvas.toDataURL('image/jpeg',.93).split(',')[1]
   },[k,s]);
   if(site||process.argv.includes('--thumbs')){
    const folder=site?'.marks-cache/thumbs/':'assets/thumbs/';
    assert(site||!await page.evaluate(()=>carriers.CA.mark),'Do not write carrier marks into source thumbnails');
    fs.writeFileSync(folder+k+(index?'-'+s:'')+'.jpg',Buffer.from(jpg,'base64'))
   }
  }
  assert.deepEqual(await page.locator('#mount option').evaluateAll(opts=>opts.map(o=>o.value)),['auto','side','twin','floor','hanging']);
  await page.evaluate(async()=>{
   changeTheme('as',true,'standard');
   const deadline=performance.now()+7000;
   while($('export').disabled){
    if(performance.now()>deadline)throw Error('AS asset timeout');
    await new Promise(resolve=>setTimeout(resolve,35))
   }
   const c=board.getContext('2d'),draw=c.fillText;
   const words=()=>{
    const labels=[];
    try{
     c.fillText=function(value,...args){labels.push(value);return draw.call(this,value,...args)};
     render()
    }finally{c.fillText=draw}
    return labels
   };
   const text=words();
   if(!['Priority','PRI','First Class & Titanium'].every(t=>text.includes(t))||$('seatsField').hidden)throw Error('Default AS priority');
   if(carriers.AS.mark&&!(images.asGate?.width>3*images.asGate?.height&&images.markOneworld))throw Error('Missing AS single line wordmark');
   $('seats').value='Priority guests';
   if(!words().includes('Priority guests'))throw Error('AS priority caption');
   $('status').value='closed';
   if(!words().includes('Boarding door closed.')||!$('groupField').hidden||!$('seatsField').hidden)throw Error('AS gate closed');
   changeTheme('as',true,'upgrades');
   $('names').value='Yu/A 9C\nKim/H';
   const list=words();
   if(!['Upgrade Requests','Yu/A','9C','Kim/H'].every(t=>list.includes(t))||$('listField').hidden)throw Error('AS upgrade list');
   const draft=snapshotDraft(),key=shotId('upgrades');
   draft.shots=[[key,{...frameFor('upgrades'),pick:'4:5',view:'solid',mount:'desk',coverage:82}]];
   restoreDraft(draft);
   if(shots.get(key).mount!=='auto'||shots.get(key).coverage!==82)throw Error('Former mount lost framing');
   shots.delete(key);
   // Both imprint variants must keep the same position for the credit and rule.
   const test=document.createElement('canvas');test.width=1140;test.height=128;
   const pen=test.getContext('2d',{willReadFrequently:true});
   const strip=layout=>{
    pen.clearRect(0,0,1140,128);
    drawStamp(pen,'black',1140,46,'SEA → ANC','AS 109   ·   N18','14  /  18',layout);
    // Compare the ink bounds, independent of subpixel antialiasing.
    const data=pen.getImageData(949,0,191,128).data;
    return [[0,25],[25,191]].map(([first,last])=>{
     let left=last,right=0,top=128,bottom=0;
     for(let x=first;x<last;x++)for(let y=0;y<128;y++){
      if(data[4*(191*y+x)+3]<32)continue;
      left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom)
     }
     if(left>right||Math.abs(top+bottom-127)>2)throw Error('Empty or off-center credit rail');
     return [left,right,top,bottom]
    }).flat()
   };
   const a=strip('classic'),b=strip('route');
   if(a.some((v,i)=>Math.abs(v-b[i])>1))throw Error('Misaligned credit')
  });
  // The Taoyuan symbol belongs to the automatic A6 cabinet only.
  if(site){
   await page.evaluate(()=>{changeTheme('TPE',true);render()});
   await page.waitForFunction(()=>!$('export').disabled);
   assert(!await page.evaluate(()=>!!images.airportTPE));
   for(const mount of ['auto','hanging']){
    await page.evaluate(mount=>{
     const id=$('variant').value;
     shots.set(shotId(id),{...frameDefaults(id),view:'solid',mount,pick:'4:5',ratio:[4,5]});render()
    },mount);
    await page.waitForFunction(()=>!$('export').disabled);
    assert.equal(await page.evaluate(()=>{
     const c=board.getContext('2d'),w=board.width,h=board.height;
     const data=c.getImageData(w*.5,h*.86,w*.32,h*.07).data;
     return data.some((v,i)=>i%4===0&&v>210&&data[i+1]>70&&data[i+2]<50)
    }),mount==='auto','TPE logo '+mount)
   }
   await page.evaluate(()=>shots.delete(shotId($('variant').value)))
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
  if(site)await page.evaluate(async()=>{
   await fetchSceneAsset('wideCX');
   const mark=prepareStampLogo(images.wideCX,'CX','#fff');
   if(!mark)throw Error('Missing Cathay wordmark');
   const {art,l,t,sw,sh,height,correction}=mark;
   const {data}=art.getContext('2d').getImageData(l,t,sw,sh);
   let first=sh,last=-1;
   // Measure only the capitals to the right of the tall brushwing.
   for(let y=0;y<sh;y++)for(let x=Math.ceil(sw*.4);x<sw;x++){
    if(data[(y*sw+x)*4+3]>127){first=Math.min(first,y);last=y;break}
   }
   const middle=((first+last+1)/sh-1)*height/2+correction;
   if(last<=first||Math.abs(middle)>1)throw Error('Cathay credit alignment '+middle)
  });
  // Check every style against both a wide display and a portrait pillar.
  for(const [key,width,language] of [['std',1280,'en'],['hk',320,'zh-Hant']]){
   await page.setViewportSize({width,height:760});
   await page.selectOption('#uiLocale',language);
   await page.evaluate(k=>changeTheme(k,true),key);
   await page.waitForFunction(()=>!$('export').disabled);
   await page.click('#export');
   const styles=await page.locator('#stampButtons button').evaluateAll(buttons=>buttons.map(b=>b.dataset.mode));
   assert.deepEqual(styles,['white','black','lightInk','darkInk']);
   const fingerprints=new Set();
   const layouts=await page.locator('#stampLayouts button').evaluateAll(buttons=>buttons.map(b=>b.dataset.layout));
   assert.deepEqual(layouts,['classic','route']);
   for(const layout of layouts){
    await page.click('[data-layout='+layout+']');
    assert.equal(await page.getAttribute('[data-layout='+layout+']','aria-pressed'),'true');
    if(layout==='route'){
     assert.equal(await page.inputValue('#stampRoute'),'HKG → HND');
     assert.equal(await page.inputValue('#stampCredit'),'@Studio');
    }
    for(const mode of styles.filter(m=>!m.endsWith("Ink"))){
     await page.click('[data-mode='+mode+']');
     if(mode==='white'){
      await page.fill('#stampRoute','HKG → HND');
      await page.fill('#stampCredit','@Studio');
     }
     for(const fit of [false,true]){
      await page.setChecked('#stampFit',fit);
      await page.waitForSelector('#save[href]');
      const signature=await page.evaluate(async({mode,fit})=>{
       const img=$('exportProof').querySelector('img');await img.decode();
       const w=board.width,h=board.height,bar=stampHeight(w,h);
       if(img.naturalWidth!==w||img.naturalHeight!==(fit?h:h+bar))throw Error('Wrong size '+mode);
       if($('stampRoute').value!=='HKG → HND'||$('stampCredit').value!=='@Studio')throw Error('Lost edits');
       if(!$('save').download.includes('-'+mode+'-'))throw Error('Incorrect filename');
       if(dialog.scrollWidth>dialog.clientWidth+1)throw Error('Export overflow');
       if($('stampZoom').hidden!==(img.naturalHeight<=w))throw Error('Wrong detail state');
       const crop=document.createElement('canvas');crop.width=180;crop.height=24;
       crop.getContext('2d').drawImage(img,0,img.naturalHeight-bar,w,bar,0,0,180,24);
       return crop.toDataURL()
      },{mode,fit});
      if(!fit)fingerprints.add(signature)
     }
    }
    for(const mode of ['lightInk','darkInk']){
     await page.click('[data-mode='+mode+']');
     assert(await page.locator('#inkOpacity').isVisible());
     assert(await page.locator('#stampFit').isHidden());
     const samples=[];
     for(const pct of [20,100]){
      await page.fill('#inkOpacity',String(pct));
      await page.waitForSelector('#save[href]');
      assert.equal(await page.innerText('#inkValue'),pct+'%');
      samples.push(await page.evaluate(async()=>{
       const img=$('exportProof').querySelector('img');await img.decode();
       const w=board.width,h=board.height;
       if(img.naturalWidth!==w||img.naturalHeight!==h)throw Error('Overlay changed dimensions');
       if(dialog.scrollWidth>dialog.clientWidth+1)throw Error('Overlay overflow');
       const bar=overlayHeight(w,h),can=document.createElement('canvas');
       can.width=w;can.height=h;
       const pen=can.getContext('2d',{willReadFrequently:true});
       pen.drawImage(board,0,0);
       const before=pen.getImageData(0,0,w,h).data;
       pen.drawImage(img,0,0);
       const after=pen.getImageData(0,0,w,h).data;
       let pixels=0,contrast=0;
       for(let i=0;i<after.length;i+=4){
        const delta=Math.abs(after[i]-before[i]);
        if(!delta)continue;
        if(i<4*w*(h-bar))throw Error('Changed image above overlay');
        pixels++;contrast+=delta
       }
       if(!pixels||pixels>w*bar*.45)throw Error('Expected ink on a transparent background');
       return contrast
      }))
     }
     assert(samples[1]>samples[0]*2);
    }
   }
   assert.equal(fingerprints.size,4);
   await page.click('[data-layout=classic]');
   await page.click('[data-mode=white]');
   assert(await page.isChecked('#stampFit'));

   await page.uncheck('#stampFit');await page.click('[data-mode=off]');
   assert(await page.evaluate(()=>$('save').href===board.toDataURL()&&$('stampZoom').hidden));
   await page.keyboard.press('Escape')
  }
  // Each view has a level, floor-visible render and a higher framing.
  await page.evaluate(async()=>{
   for(const {code,airline} of hubs){
    if(airline||code==='std')continue;
    const expected=Object.keys(variants[code]).sort();
    const entries=Object.values(terminalModels).filter(e=>e[0]===(code==='hk'?'HKG':code));
    const actual=entries.flatMap(e=>e[2]).sort();
    if(actual.join()!==expected.join())throw Error(code+' models '+actual+' vs '+expected)
   }
   for(const [key,id,mount,ground,model] of [['hk','pillar','auto',true,'HKG1'],['PEK','triple','auto',true,'PEK3'],
    ['BKK','sat1','auto',true,'BKKS1'],['HND','hnd72','hanging',false,'HND2'],
    ['PEK','t3','auto',true,'PEK3C'],['ua','group','auto',false,'ORD1C'],
    ['aa','standard','auto',false,'DFWD'],['as','standard','auto',false,'SEAN'],['dl','destination','auto',false,'ATLB'],
    ['PVG','local','auto',true,'PVG1'],['PEK','t2','auto',false,'PEK2']]){
    changeTheme(key,true);$('variant').value=id;configureFields(true);
    if(id==='t2'&&(preferredView(id)!=='hall'||heroAsset(id,{pick:'native'})!=='terminal-PEK2-hall'))
     throw Error('T2 must open on the perforated beam concourse');
    for(const view of ['hall','apron','gallery']){
     const shot={...frameDefaults(id),view,mount,pick:'1:1',ratio:[1,1],coverage:78};
     shots.set(shotId(id),shot);render();
     const until=performance.now()+8000;
     while($('export').disabled){
      if(performance.now()>until)throw Error(key+' '+view+' timed out');
      await new Promise(resolve=>setTimeout(resolve,35))
     }
     const expected=(model==='HKG1'?(ground?'terminal-floor-':'terminal-'):'terminal-'+model+'-')+view;
     const img=images[expected];
     if(loungeAsset(shot)!==expected||!img||img.width*(model==='HKG1'?9:11)!==img.height*16)throw Error(expected);
     if(ground&&floorTop(1000,370,shot)+370<826)throw Error('Footprint above floor');
    }
    shots.delete(shotId(id))
   }
  });
  // C & E refer to the gate, never to a rotating panel colour or destination.
  await page.evaluate(()=>{
   changeTheme('PEK',true,'triple');
   for(const [gate,model] of [['E30','PEK3'],['c13','PEK3C'],['','PEK3']]){
    $('gate').value=gate;
    if(autoModel()!==model)throw Error('T3 gate '+gate);
    if(loungeAsset({...frameDefaults(),model:'PEK2',view:'hall'})!=='terminal-PEK2-hall')throw Error('Manual override')
   }
   changeTheme('PEK',true,'t3');$('phase').value='e28';
   if(autoModel()!=='PEK3C')throw Error('The background must be stable during colour changes');
   changeTheme('PEK',true,'t2');$('gate').value='C11';
   if(autoModel()!=='PEK2')throw Error('T2 should ignore a hidden gate')
  });
  // Match the TFU face by departure gate across T1 and T2.
  await page.evaluate(()=>{
   changeTheme('TFU',true);
   const s=$('variant').value,shot={...frameDefaults(s),pick:'4:5',ratio:[4,5]};
   if(shot.view!=='gallery'||$('gate').value!=='38')throw Error('TFU initial frame');
   for(const [gate,model] of [['38','TFU'],['101','TFU114'],['114','TFU114'],['118A','TFU114'],['119','TFU127'],['127','TFU127'],['145b','TFU127'],
                             ['201','TFU216'],['216','TFU216'],['252','TFU216'],['253','TFU'],['','TFU']]){
    $('gate').value=gate;
    if(autoModel()!==model||heroAsset(s,{pick:'native'})!=='terminal-'+model+'-hall')throw Error('TFU gate '+gate);
    if(['TFU127','TFU216'].includes(model)&&frameDefaults(s).view!=='hall')throw Error('TFU pier framing '+gate);
    for(const view of ['hall','gallery','apron']){
     const key='terminal-'+model+'-'+view;
     if(loungeAsset({...shot,view})!==key||!media[key]||!media[depthKey(key)])throw Error('TFU camera '+key)
    }
   }
   if(loungeAsset({...shot,model:'TFU114'})!=='terminal-TFU114-gallery')throw Error('TFU manual selection');
   changeTheme('std',true);
   $('origin').value='tfu';$('gate').value='216';
   if(autoModel()!=='TFU216')throw Error('TFU universal departure');
   $('origin').value='HKG';$('airport').value='TFU';
   if(autoModel()!=='HKG1')throw Error('TFU must not match destination');
   changeTheme('TFU',true);render()
  });
  // Each native face and its automatic background must agree on the origin.
  await page.evaluate(async()=>{
   for(const [airport,model,ratio] of [['SZX','SZX3',5/8],['PKX','PKXA',16/9],['CAN','CAN2',4],
     ['HGH','HGH4',3.5],['FRA','FRA1B',16/9],['KUL','KULH',16/9],['DXB','DXBB',6/5]]){
    changeTheme(airport,true);
    const style=$('variant').value;
    if(autoModel()!==model||screenSize(style)[0]/screenSize(style)[1]!==ratio)throw Error(airport+' frame');
    if(['PKX','CAN','HGH','SZX'].includes(airport)&&$('cnLabel').textContent!==t('目的地（中文）'))throw Error(airport+' language');
    for(const view of ['hall','gallery','apron']){
     const shot={...frameDefaults(style),pick:'4:5',ratio:[4,5],view};
     const key='terminal-'+model+'-'+view;
     if(loungeAsset(shot)!==key||!media[key]||!media[depthKey(key)])throw Error(key)
    }
   }
  });
  await page.fill('#en','San Francisco');
  assert.equal(await page.inputValue('#arCity'),'');
  await page.fill('#arCity','سان فرانسيسكو');
  await page.selectOption('#status','custom');
  assert(await page.isVisible('#arStatus'));
  await page.fill('#arStatus','الصعود إلى الطائرة');
  await page.evaluate(()=>changeTheme('HGH',true));
  await page.waitForFunction(()=>!$('export').disabled&&images.hghBridge?.naturalWidth);
  assert(!await page.isVisible('#arCity'));
  assert(!await page.isVisible('#arStatus'));
  await page.fill('#cn','成都');
  await page.evaluate(()=>changeTheme('CAN'));
  assert.equal(await page.inputValue('#cn'),'成都');
  assert.equal(await page.inputValue('#en'),'');
  // A synthetic resolution chart with equal texture on three planes. Moving
  // the focus should reverse which of the two far planes retains detail.
  assert(await page.evaluate(()=>{
   const photo=document.createElement('canvas'),map=document.createElement('canvas');
   photo.width=map.width=480;photo.height=map.height=300;
   const pen=photo.getContext('2d'),z=map.getContext('2d');
   for(let x=0;x<480;x++){
    pen.fillStyle=x%4<2?'#111':'#eee';pen.fillRect(x,0,1,300)
   }
   for(const [i,byte] of [255,128,32].entries()){
    z.fillStyle='rgb('+[byte,byte,byte].join(',')+')';z.fillRect(i*160,0,160,300)
   }
   images['terminal-chart']=photo;images['depth-chart']=map;
   const contrast=focus=>{
    const output=document.createElement('canvas');output.width=480;output.height=300;
    const g=output.getContext('2d');
    g.drawImage(photo,0,0);g.drawImage(depthOverlay('terminal-chart',65,focus),0,0);
    const row=g.getImageData(0,150,480,1).data;
    return [80,240,400].map(x=>Math.abs(row[4*x]-row[4*x+8]))
   };
   const a=contrast(3),b=contrast(12);
   delete images['terminal-chart'];delete images['depth-chart'];lensCache=null;
   return a[0]<40&&a[1]>200&&a[2]<40&&b[1]<40&&b[2]>200
  }),'Depth-dependent foreground, focal plane and distance');
  // No destination match. Manually selected terminals belong to a shot
  // and cancelling the editor must not overwrite it.
  await page.evaluate(()=>{
   changeTheme('std',true);$('origin').value='PVG';$('airport').value='HND';
   if(autoModel()!=='PVG1'||heroAsset('local',{pick:'native'})!=='terminal-PVG1-hall')throw Error('Match the origin only');
   for(const [code,id] of Object.entries({ATL:'ATLB',DFW:'DFWD',ORD:'ORD1C',SEA:'SEAN'})){
    $('origin').value=code.toLowerCase();
    if(autoModel()!==id)throw Error('Missing universal scene '+code);
    if(loungeAsset({...frameDefaults(),model:'HKG1',view:'hall'})!=='terminal-floor-hall')throw Error('Manual scene lost')
   }
   $('origin').value='PEK';$('gate').value='C11';
   if(autoModel()!=='PEK3C')throw Error('C pier');
   $('gate').value='e30';
   if(autoModel()!=='PEK3')throw Error('E pier');
   $('origin').value='XXX';
   if(matchedModel())throw Error('Unexpected airport');
   changeTheme('HND',true);$('variant').value='hnd72';configureFields(true);render()
  });
  await page.waitForFunction(()=>!$('export').disabled);
  await page.click('#openRatio');
  assert(await page.isHidden('#positionTools'));
  await page.click('#addTerminal');
  assert.equal(await page.inputValue('#sceneModel'),'auto');
  assert.equal(await page.locator('#sceneModel option').count(),await page.evaluate(()=>Object.keys(terminalModels).length+1));
  await page.selectOption('#sceneModel','PEK2');
  await page.selectOption('#sceneView','solid');
  assert(await page.isHidden('#sceneModel'));
  assert(await page.isHidden('#sceneBlur'));
  assert(await page.isHidden('#sceneWire'));
  await page.selectOption('#sceneView','hall');
  await page.waitForFunction(()=>!!images['wire-PEK2-hall']&&!$('export').disabled&&!sampleRequest);
  assert.equal(await page.inputValue('#sceneWire'),'60');
  const meshProof=()=>page.evaluate(()=>$('frameSample').toDataURL());
  const withMesh=await meshProof();
  await page.fill('#sceneWire','0');
  await page.waitForFunction(()=>!sampleRequest);
  assert(withMesh!==await meshProof(),'Line opacity must affect the background');
  assert.equal(await page.inputValue('#sceneBlur'),'0');
  assert(await page.evaluate(()=>!images['depth-PEK2-hall']));
  await page.fill('#sceneBlur','55');
  await page.waitForFunction(()=>lensCache?.amount===55&&!$('export').disabled);
  const plainBlur=await meshProof();
  await page.fill('#sceneWire','90');
  await page.waitForFunction(()=>lensCache?.wire===90&&!sampleRequest);
  assert(plainBlur!==await meshProof(),'The depth stack must reflect the mesh setting');
  assert.equal(await page.getAttribute('#sceneWire','aria-valuetext'),'90%');
  assert.equal(await page.getAttribute('#sceneBlur','aria-valuetext'),'55%');
  assert.equal(await page.getAttribute('#hero','data-scene'),'terminal-HND2-hall');
  // Move relative to the proof, including when it is letterboxed. The
  // full-size export must remain untouched until Apply.
  await page.fill('#coverage','60');
  const settled=()=>page.waitForFunction(()=>sampleBounds&&!sampleRequest&&!$('export').disabled);
  await settled();
  const beforeDrag=await page.evaluate(()=>board.toDataURL().slice(-300));
  const dragProof=async(x,y)=>{
   const r=await page.locator('#frameSample').boundingBox();
   const [w,h,cx,cy]=await page.evaluate(()=>{
    const {width,height}=$('frameSample').getBoundingClientRect(),h=Math.min(height,width*5/4);
    return [h*4/5,h,sampleBounds.x,sampleBounds.y]
   });
   const u=r.x+r.width/2,v=r.y+r.height/2;
   await page.mouse.move(u,v);await page.mouse.down();
   await page.mouse.move(u+(x-cx)*w,v+(y-cy)*h,{steps:6});await settled();
   const result=await page.evaluate(()=>[sampleBounds.x,sampleBounds.y,!$('guideX').hidden,!$('guideY').hidden]);
   await page.mouse.up();await settled();
   assert(await page.isHidden('#frameGuides'));
   return result
  };
  assert.deepEqual(await dragProof(.34,.66),[1/3,2/3,true,true]);
  await page.click('#snapPosition');
  const free=await dragProof(.515,.345);
  assert(Math.abs(free[0]-.515)<.008&&Math.abs(free[1]-.345)<.008&&!free[2]&&!free[3]);
  await page.click('#centerPosition');await settled();
  assert.deepEqual(await page.evaluate(()=>[sampleBounds.x,sampleBounds.y]),[.5,.5]);
  await page.locator('#frameSample').press('ArrowUp');await settled();
  assert.equal(await page.evaluate(()=>working.posY),.5-1/2880);
  await page.click('#snapPosition');
  assert.deepEqual(await dragProof(.664,.501),[2/3,.5,true,true]);
  assert.equal(await page.evaluate(()=>board.toDataURL().slice(-300)),beforeDrag);
  await page.click('#frameApply');
  await page.waitForFunction(()=>!frameDialog.open&&!$('export').disabled&&board.width===2304);
  assert.equal(await page.evaluate(()=>frameFor('hnd72').blur),55);
  assert.equal(await page.evaluate(()=>frameFor('hnd72').wire),90);
  assert.equal(await page.evaluate(()=>getComputedStyle($('hero'),'::after').opacity),'0.9');
  assert.equal(await page.evaluate(()=>frameFor('hnd72').posX),2/3);
  await page.click('#undo');
  await page.waitForFunction(()=>frameFor('hnd72').pick==='native'&&!$('export').disabled);
  await page.click('#redo');
  await page.waitForFunction(()=>frameFor('hnd72').posX===2/3&&!$('export').disabled);
  assert.equal(await page.getAttribute('#hero','data-scene'),'terminal-PEK2-hall');
  await page.click('#openRatio');
  assert.equal(await page.inputValue('#sceneModel'),'PEK2');
  await page.click('#resetScene');
  await settled();
  assert.equal(await page.evaluate(()=>sampleBounds.x),.5);
  assert.equal(await page.inputValue('#sceneModel'),'auto');
  assert.equal(await page.inputValue('#sceneBlur'),'0');
  assert.equal(await page.inputValue('#sceneWire'),'60');
  await page.click('#frameCancel');
  await page.waitForFunction(()=>!frameDialog.open&&!$('export').disabled);
  assert.equal(await page.evaluate(()=>loungeAsset(frameFor('hnd72'))),'terminal-PEK2-hall');
  assert.equal(await page.evaluate(()=>frameFor('hnd72').wire),90);
  assert.equal(await page.evaluate(()=>frameFor('hnd72').posX),2/3);
  assert.equal(await page.evaluate(()=>frameFor('hnd72').blur),55);
  assert.equal(await page.getAttribute('#hero','data-scene'),'terminal-PEK2-hall');
  await page.evaluate(()=>shots.delete(shotId('hnd72')));
  // The phone header, display settings and form should never share a crowded row.
  await page.evaluate(()=>changeTheme('ua',true));
  await page.waitForFunction(()=>!$('export').disabled);
  const flight=await page.inputValue('#flight');
  await page.click('#sceneLink');
  assert.equal(await page.inputValue('#sceneModel'),'auto');
  assert.match(await page.locator('#sceneModel option:checked').textContent(),/ORD/);
  assert(await page.isVisible('#sceneControls'));
  await page.click('#frameCancel');
  await page.waitForFunction(()=>!frameDialog.open&&!$('export').disabled);
  assert(await page.evaluate(()=>frameFor('group').pick==='native'));
  for(const [width,height,language] of [[320,568,'en'],[393,680,'en'],[393,852,'zh-Hans'],[430,932,'zh-Hant'],[844,390,'en'],[932,430,'zh-Hant']]){
   await page.setViewportSize({width,height});
   await page.selectOption('#uiLocale',language);
   // Let the responsive toolbar move and the scheduled template scroll finish
   // before navigating back to the masthead for this viewport.
   await page.waitForFunction(()=>$('mobileSettings').contains($('uiLocale')));
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
    window.scrollTo({top:0,behavior:'instant'});resolve()
   }))));
   await page.waitForFunction(()=>scrollY===0);
   assert(await page.evaluate(()=>{
    const box=selector=>document.querySelector(selector).getBoundingClientRect();
    const fields=Array.from($('fields').children).map(el=>el.getBoundingClientRect()).filter(r=>r.height);
    return document.documentElement.scrollWidth<=innerWidth
     &&!document.querySelector('#flightPath,#routeLine')
     &&getComputedStyle($('hero'),'::before').backgroundImage.includes('url(')
     &&box('#hero').bottom>=innerHeight-1&&box('#hero').bottom<=box('#workspace').top+1
     &&box('#workspace').top<box('.stage').top&&box('#gateField').height<65
     &&box('#mobileSettings').top>=box('header').bottom-1
     &&box('#screenName').top>=box('#tiles').bottom+10
     &&getComputedStyle($('screenName')).textAlign==='center'
     &&box('#heroPick').height>=44&&box('#heroPick').right<box('#enterStudio').left
     &&box('#heroPick').bottom<=innerHeight
     &&box('#pickHub').top>box('.stage').bottom
     &&box('.geometry').top>=box('#layoutSwitch').bottom-1
     &&fields.length>5&&fields.every((r,i)=>r.width>innerWidth*.8&&(!i||r.top>=fields[i-1].bottom-1))
   }),language+' at '+width);
   await page.click('#enterStudio');
   await page.waitForFunction(()=>Math.abs($('workspace').getBoundingClientRect().top)<2);
   assert(await page.evaluate(()=>{
    const box=id=>$(id).getBoundingClientRect();
    const dock=box('previewDock'),r=box('drawing');
    return document.querySelector('header').getBoundingClientRect().bottom<=0
     &&Math.abs(dock.top)<2&&dock.height<=innerHeight*.32
     &&['quickExport','inspect'].every(id=>{
      const b=box(id);
      return b.left>r.right&&b.right<=innerWidth&&b.top>=0&&b.bottom<=dock.bottom+1&&b.width>=44&&b.height>=44
     })
   }), 'Unobstructed editor at '+width+' × '+height);
   await page.click('#pickHub');
   assert(await page.evaluate(()=>{
    const [a,b]=$('airports').querySelectorAll('button');
    const close=$('closeLibrary').getBoundingClientRect();
    return close.top>=0&&close.bottom<innerHeight&&$('library').scrollWidth<=$('library').clientWidth+1
     &&a.getBoundingClientRect().right<b.getBoundingClientRect().left
     &&a.getBoundingClientRect().top===b.getBoundingClientRect().top
     &&a.getBoundingClientRect().top<innerHeight
   }), 'Library at '+width);
   await page.click('#closeLibrary')
  }
  // Keep the actual edited canvas visible, even at the end of a long form.
  await page.setViewportSize({width:393,height:852});
  await page.evaluate(()=>{window.scrollTo(0,document.documentElement.scrollHeight)});
  await page.waitForFunction(()=>Math.abs($('previewDock').getBoundingClientRect().top)<2);
  const position=await page.evaluate(()=>scrollY);
  await page.click('#inspect');
  await page.waitForSelector('article.big');
  await page.click('#expand');
  await page.waitForFunction(y=>Math.abs(scrollY-y)<2,position);
  const before=await page.evaluate(()=>$('proof').toDataURL());
  await page.fill('#gate','Z99');
  await page.waitForFunction(prev=>!$('export').disabled&&$('proof').toDataURL()!==prev,before);
  const pinned=()=>{
   const r=$('drawing').getBoundingClientRect(),bar=$('previewDock').getBoundingClientRect();
   return r.top>=0&&r.bottom<=bar.bottom&&bar.height<=innerHeight*.30&&Math.abs(bar.top)<2&&r.width>300
  };
  await page.waitForFunction(pinned);
  await page.evaluate(()=>{
   const v=window.visualViewport;
   Object.defineProperty(v,'height',{configurable:true,value:400});
   Object.defineProperty(v,'offsetTop',{configurable:true,value:24});
   v.dispatchEvent(new Event('resize'))
  });
  await page.waitForFunction(()=>{
   const r=$('drawing').getBoundingClientRect(),g=$('gate').getBoundingClientRect();
   return r.top>=24&&r.bottom<g.top&&g.bottom<=424&&r.height>100&&r.height<=120&&!$('previewActions').offsetHeight
  });
  await page.evaluate(()=>{
   const v=window.visualViewport;
   delete v.height;delete v.offsetTop;v.dispatchEvent(new Event('resize'));
   $('gate').blur();window.scrollTo(0,document.documentElement.scrollHeight)
  });
  await page.waitForFunction(pinned);
  const atEnd=await page.evaluate(()=>scrollY);
  await page.click('#quickExport');
  await page.waitForSelector('#save[href]');
  assert(await page.evaluate(()=>$('save').href.startsWith('data:image/png')));
  await page.click('#close');
  await page.waitForFunction(y=>Math.abs(scrollY-y)<2,atEnd);
  await page.click('#jump');
  await page.waitForFunction(()=>Math.abs($('workspace').getBoundingClientRect().top)<2);
  // Changing the canvas's aspect ratio must not pull the hero back into the editor.
  await page.selectOption('#mobileMode','poster');
  await page.waitForFunction(()=>!live&&!$('export').disabled&&Math.abs($('workspace').getBoundingClientRect().top)<2);
  assert(await page.evaluate(()=>document.querySelector('.toolbar').contains($('themes'))));
  for(const ratio of ['4:1','9:16']){
   await page.selectOption('#ratio',ratio);
   await page.waitForFunction(()=>!$('quickExport').disabled);
   assert(await page.evaluate(()=>{
    const r=$('drawing').getBoundingClientRect(),dock=$('previewDock').getBoundingClientRect();
    return Math.abs(dock.top)<2&&r.top>=0&&r.right<$('inspect').getBoundingClientRect().left&&r.bottom<=dock.bottom
   }),ratio+' poster preview');
  }
  await page.selectOption('#mobileMode','live');
  await page.waitForFunction(()=>live&&!$('export').disabled);
  await page.setViewportSize({width:1280,height:850});
  await page.waitForFunction(()=>document.querySelector('header').contains($('uiLocale'))&&document.querySelector('.workhead').contains($('pickHub')));
  assert.equal(await page.inputValue('#flight'),flight);
  assert.deepEqual(errors,[]);console.log(table.length+' templates, terminal scene selection, offline assets, two watermark layouts in four finishes and PNG exports passed')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
