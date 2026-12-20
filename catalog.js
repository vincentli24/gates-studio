const hubs=[
 {code:'std',name:'通用航显',english:'Gate Display',style:'目的地横屏',airline:false,size:'16:9',group:'Group 1',url:''},
 {"code":"ua","name":"美联航","english":"United","style":"分组登机屏","airline":true,"size":"","gate":"","flight":"","time":"","en":"","iata":"","group":"","url":""},
{"code":"dl","name":"达美航空","english":"Delta","style":"目的地大字屏","airline":true,"size":"","gate":"","flight":"","time":"","en":"","iata":"","group":"","url":""},
{"code":"aa","name":"美国航空","english":"American","style":"分组登机屏","airline":true,"size":"","gate":"","flight":"","time":"","en":"","iata":"","group":"","url":""},
{"code":"as","name":"阿拉斯加航空","english":"Alaska","style":"分组登机屏","airline":true,"size":"","gate":"","flight":"","time":"","en":"","iata":"","group":"","url":""},
{"code":"WN","name":"西南航空","english":"Southwest","style":"数字分组","airline":true,"size":"16:9","gate":"C62","flight":"WN240","time":"09:30","en":"Phoenix, AZ","iata":"PHX","group":"Group 5","url":"https://thewindowflyer.com/posts/southwest-assigned-seating-boarding-process"},
{"code":"B6","name":"捷蓝航空","english":"JetBlue","style":"箭头进度","airline":true,"size":"16:9","gate":"25","flight":"B6355","time":"18:35","en":"Ontario, CA","iata":"ONT","group":"Group A","url":"https://www.flyertalk.com/forum/jetblue-trueblue/1929182-sneak-peek-jetblue-s-new-gate-monitor-screens.html"},
{"code":"F9","name":"边疆航空","english":"Frontier","style":"分区指示","airline":true,"size":"16:9","gate":"D14","flight":"F91024","time":"13:40","en":"Denver, CO","iata":"DEN","group":"Zone 1","url":"https://readyjetroam.com/is-frontier-airlines-stretch-seating-worth-the-cost-extra-legroom-upgrade/"},
{"code":"HA","name":"夏威夷航空","english":"Hawaiian","style":"深色航显","airline":true,"size":"16:9","gate":"47","flight":"HA51","time":"10:00","en":"Honolulu","iata":"HNL","group":"Zone 2","url":"https://community.infiniteflight.com/t/flight-report-hawaiian-51-from-new-york-jfk-to-honolulu-hnl/230626"},
{"code":"NK","name":"精神航空","english":"Spirit","style":"黄色经典屏","airline":true,"size":"16:9","gate":"C42","flight":"NK779","time":"13:30","en":"Fort Lauderdale","iata":"FLL","group":"Zone 1","url":"https://thepointsguy.com/airline/reviews/spirit-airlines-a320neo-lga-fll/"},
{"code":"G4","name":"忠实航空","english":"Allegiant","style":"蓝色门牌","airline":true,"size":"4:3","gate":"4","flight":"G41099","time":"18:30","en":"Belleville","iata":"BLV","group":"Zone 2","url":"https://wheelchairtravel.org/review-my-first-ever-flight-on-allegiant-air/"},
{"code":"SY","name":"Sun Country","english":"Sun Country","style":"双联航显","airline":true,"size":"3:1","gate":"H4","flight":"SY251","time":"08:00","en":"Boston","iata":"BOS","group":"Zone 1","url":"https://community.infiniteflight.com/t/msp-bos-with-hilarious-crew/821543"},
{"code":"PVG","name":"上海浦东","english":"Shanghai Pudong","style":"T1 · 18 号口双屏","airline":false,"size":"16:9","gate":"18","flight":"KE888","time":"14:00","en":"Seoul/Incheon","iata":"ICN","group":"","url":"https://www.jfdaily.com/sgh/detail?id=1677026"},
{"code":"TFU","name":"成都天府","english":"Chengdu Tianfu","style":"登机口横屏","airline":false,"size":"7:3","gate":"38","flight":"3U6821","time":"10:15","en":"Dalian","iata":"DLC","group":"","url":""},
{"code":"YNJ","name":"延吉朝阳川","english":"Yanji Chaoyangchuan","style":"7 号口 · 横屏","airline":false,"size":"11:4","gate":"7","flight":"OZ352","time":"17:30","en":"Seoul Incheon","iata":"ICN","group":"","url":"https://note.com/jakuemon_onoe/n/nc5321655d762"},
{"code":"PEK","name":"北京首都","english":"Beijing Capital","style":"左屏 · 航班信息","airline":false,"size":"9:16","gate":"C11","flight":"GJ8888","time":"10:40","en":"Hangzhou","iata":"HGH","group":"","url":""},
{"code":"hk","name":"香港国际","english":"Hong Kong","style":"一体立柱","airline":false,"size":"","gate":"","flight":"","time":"","en":"","iata":"","group":"","url":""},
{"code":"DEN","name":"丹佛","english":"Denver","style":"美联航竖屏","airline":false,"size":"1:3","gate":"B7","flight":"UA1264","time":"09:10","en":"Grand Junction","iata":"GJT","group":"Group 1","url":"https://www.pcl.com/us/en/our-work/denver-international-airport-united-airlines-concourse-b-improvements"},
{"code":"PHX","name":"菲尼克斯天港","english":"Phoenix","style":"城市竖屏","airline":false,"size":"9:16","gate":"F3","flight":"F92076","time":"15:45","en":"Saint Louis","iata":"STL","group":"","url":"https://www.skyharbor.com/about-phx/news-media/phx-check-in/2024/april-2024/new-routes-with-frontier-airlines/"},
{"code":"JFK","name":"纽约肯尼迪","english":"New York","style":"T1·黄条航显","airline":false,"size":"16:9","gate":"6","flight":"AF009","time":"23:15","en":"Paris","iata":"CDG","group":"","url":"https://flight-report.com/en/report/70839/air-france-af9-new-york-jfk-paris-cdg/"},
{"code":"MAD","name":"马德里","english":"Madrid","style":"T4S·绿牌","airline":false,"size":"4:3","gate":"S19","flight":"BA457","time":"10:30","en":"Londres","iata":"LHR","group":"","url":"https://flight-report.com/en/report/64085/british-airways-ba457-madrid-mad-london-lhr/"},
{"code":"BCN","name":"巴塞罗那","english":"Barcelona","style":"T1·横屏","airline":false,"size":"3:1","gate":"B26","flight":"UX6073","time":"14:20","en":"Palma de Mallorca","iata":"PMI","group":"","url":"https://toulouseflyer.blog/flight-review/barcelone-palma-majorque-air-europa-boeing-737-800-oct-2022/"},
{"code":"FCO","name":"罗马菲乌米奇诺","english":"Rome Fiumicino","style":"E区·分流牌","airline":false,"size":"2:1","gate":"E23","flight":"DL183","time":"09:45","en":"New York","iata":"JFK","group":"","url":"https://flight-report.com/en/report/58199/delta-air-lines-dl183-rome-fco-new-york-jfk/"},
{"code":"BOM","name":"孟买","english":"Mumbai","style":"T2·点阵门牌","airline":false,"size":"5:1","gate":"85","flight":"6E1011","time":"01:50","en":"Singapore","iata":"SIN","group":"","url":"https://www.streetsigns.co.il/signDetails.asp?lng=1&s=1296"},
{"code":"DOH","name":"多哈哈马德","english":"Doha Hamad","style":"卡航竖屏","airline":false,"size":"1:2","gate":"C13","flight":"QR900","time":"02:00","en":"Perth","iata":"PER","group":"Group 1","url":"https://boardinggroup.one/travel/10-things-to-consider-before-booking-a-coronavirus-travel-deal/"},
{"code":"DEL","name":"德里","english":"Delhi","style":"琥珀色灯箱","airline":false,"size":"1:1","gate":"28B","flight":"AI803","time":"06:10","en":"Bengaluru","iata":"BLR","group":"","url":"https://twitter.com/LiveFromALounge/status/1487272500233117701"},
{"code":"TPE","name":"台北桃园","english":"Taipei Taoyuan","style":"直式登机信息","airline":false,"size":"2:3","gate":"A6","flight":"JX840","time":"14:45","en":"Fukuoka","iata":"FUK","group":"","url":"https://note.com/tamamushi666/n/n04746fd3d0c9"}];
hubs.push(.../*AIRPORT_LIST*/);
const byCode=Object.fromEntries(hubs.map(h=>[h.code,h]));
const isGlobal=k=>Boolean(byCode[k]?.size);
const variantRefs={"queue":"https://www.linkedin.com/posts/sitecordial_congratulations-united-airlines-digital-signage-activity-7164292417603526657-Waz3","older":"https://flight-report.com/en/report/35050/American-Airlines-AA2587-Chicago-ORD-Dallas-Fort-Worth-DFW/","navy":"https://flight-report.com/en/report/46403/delta-air-lines-dl2441-atlanta-atl-memphis-mem/","rows":"https://www.resetera.com/threads/southwest-airlines-preboarding-process-sparks-complaints-from-fliers-boarding-later-wall-street-journal.866016/","msplit":"https://www.theinteriorreview.com/story/2022/5/9/flight-review-allegiant-air-flight-g467-mcallen-tx-mfe-to-las-vegas-nv-las-in-economy-class-april-2022","legacy":"https://www.flyertalk.com/forum/alaska-airlines-mileage-plan/2103279-new-boarding-process-group-pri-ority-f-100k-2.html","atl":"https://flight-report.com/en/report/46403/delta-air-lines-dl2441-atlanta-atl-memphis-mem/","hback":"https://www.flyertalk.com/forum/jetblue-trueblue/1929182-sneak-peek-jetblue-s-new-gate-monitor-screens.html","sky":"https://thepointsguy.com/news/southwest-gate-innovations/","counters":"https://www.denver7.com/news/front-range/denver/united-airlines-announces-expansion-plans-at-denver-international-airport"};
function adjustTime(time,minutes){
 if(!time)return '';
 const [hh,mm]=time.split(':').map(Number),n=(hh*60+mm+minutes+1440)%1440;
 return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
}
function example(h){
 if(h.code==='PVG')return ['other',h.flight,h.gate,h.time,'首尔/仁川',h.en,h.iata,'MU8935','','','',''];
 if(h.code==='TFU')return ['other','3U6821','38','10:15','大连','Dalian','DLC','MF4711  MU3319','','09:36','',''];
 if(h.code==='std')return ['cx','CX 548','23','08:10','东京','Tokyo','HND','','07:35','07:20','',''];
 return ['other',h.flight,h.gate,h.time,({HND:'富山',TPE:'福岡',YNJ:'首尔仁川'})[h.code]||'',h.en,h.iata,({B6:'EY 8374',ICN:'HA 6009',BKK:'QR 4483'})[h.code]||'',adjustTime(h.time,-35),h.code==='ICN'?'05:57':adjustTime(h.time,-24),'Airbus A320',({ICN:'08:00   KE131    ZHENGZHOU',PHX:'G4 604    Minneapolis     5:30 PM    On Time',SIN:'SQ 318    London',DEN:'Phoenix    12:20 PM'})[h.code]||'']
}
function localSize(style,key=theme){
 const preset={triple:'1:1',t2:'16:9',vertical:'9:16',rows:'3:1',sky:'9:16',msplit:'3:1',counters:'4:1',navy:'4:3'};
 const size=terminalSets[key]?.[style]?.[1]||preset[style]||byCode[key]?.size;if(!size)return null;
 if(size==='7:3')return [2800,1200];
 const [a,b]=size.split(':').map(Number),unit=Math.floor((a/b>2.5?3240:Math.max(a,b)===16?2560:2400)/Math.max(a,b));
 return [unit*a,unit*b]
}

const deltaB31='https://www.royalcaribbeanblog.com/sites/default/files/styles/wide_1200_/public/2025-02/newark-gate.jpg.webp?itok=5Ov_5-5s';
const deltaB2='https://thepointsguy.com/news/delta-air-lines-ai-flight-pricing/';
Object.assign(variantRefs,{t2:'https://www.sohu.com/a/882184223_115865',destination:deltaB31,dark:deltaB2,zoneNow:deltaB2});
const eras={original:'原创模板',recent:'现行参考',history:'历史样式',unknown:'年代待核'};
function eraFor(k,style){
 if(k==='std')return 'original';
 if(terminalSets[k])return terminalSets[k][style]?.[4]==='historical'||['sin3','lhr3','lhr2'].includes(style)?'history':'unknown';
 if(['zone','navy','older','legacy','rows','msplit','sky'].includes(style)||['B6','HA','NK'].includes(k))return 'history';
 if(['zoneNow','dark','queue'].includes(style)||['WN','PHX','ICN','JFK'].includes(k)||['PEK','YNJ','PVG'].includes(k))return 'recent';
 return 'unknown'
}
