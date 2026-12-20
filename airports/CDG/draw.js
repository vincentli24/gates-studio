 if(s==='cdg2f'){
  rect(fade('#2855be','#051f77'),0,0,1200,H);rect('#fff',0,0,1200,167);
  logo(600,84,870,122);rect('#d3e6ff',0,167,1200,78);
  t(dest,30,205,56,619,navy,650);t(time,670,205,52,161,navy,650);end(f,1160,205,51,280,navy,650);
  end(share,1160,275,36,283);
  const arrow=grp.match(/^(?:zone|group)?\s*([1-5])$/i),n=Number(arrow?.[1]||0);
  mid(board?(arrow?'EMBARQUEMENT':grp||'EMBARQUEMENT'):status,600,321,48,1080,'#ff4c50',750);
  mid('VEUILLEZ PATIENTER JUSQU’À L’APPEL DE VOTRE ZONE',600,398,28,1116);
  mid('PLEASE WAIT FOR YOUR ZONE TO BE CALLED',600,432,28,1116);
  rect('#e5ecf6',20,466,296,134);mid('EMBARQUEMENT',162,499,24,257,navy,750);
  mid('PAR ZONE',162,528,24,246,navy,750);mid('BOARDING BY ZONE',162,571,19,258,navy);
  for(let i=0;i<5;i++){
   const x=283+i*170,c=i<n?'#df0b2a':'#e5ecf6';
   path([[x,466],[x+161,466],[x+201,533],[x+161,600],[x,600],[x+40,533]],c);
   mid(String(i+1),x+106,533,83,110,i<n?white:navy,700)
  }
  if(n)mid('EN COURS   /   NOW BOARDING',389+170*(n-1),631,20,268);return
 }
 if(s==='cdg2e'){
  rect(fade('#5b5960','#38373f'),0,0,1200,H);
  for(const x of [27,628])rect('#080913',x,18,553,992);
  rect(fade('#0a2185','#0831ba'),36,27,535,973);
  rect('#ededf3',36,27,535,60);logo(155,56,186,39);end(gate,545,55,44,185,ink,700);
  t(f,55,128,27,152);t(dest,222,128,27,329);line(53,164,501);
  t('Heure locale',55,214,23,255);end(now,546,214,30,172);
  t(msg,55,280,24,473);line(53,320,501);
  t('Température',55,369,23,290);end(v('temperature')?v('temperature').replace(/°?C$/i,'')+'°C':'',549,369,30,155);
  rect('#d9dce6',637,27,535,973);rect('#111934',637,70,535,340);logo(905,245,458,85,true);
  rect('#101932',637,554,535,408);t(f,682,615,37,421);
  t('Départ',682,689,33,188);t(time,913,689,37,201);signTitle(dest,682,805,68,449,54,650);return
 }
