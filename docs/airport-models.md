# 机场场景与参考

编辑器的「画幅与背景」可以调用 34 座机场的 51 组建筑场景。每组有主廊、登机口前、机坪方向三个机位。机场航显跟随所选款式，通用航显按出发地匹配。一个机场有多座航站楼时，通用航显先取登记表中的首项。未匹配到建筑的模板沿用香港 T1。天府机场另按登机口匹配。101 至 118 号选用 114 号口场景，119 至 145 号选用 127 号口场景，201 至 252 号选用 216 号口场景，其他输入回退到 37、38 号口场景。范围仅用于匹配相似构图，未逐个核对所有门号。在「画幅与背景」中可手动选择场景。

美联航、美国航空、达美和阿拉斯加航空的航显分别搭配 ORD、DFW、ATL 和 SEA。用机场代码或城市名可以搜到对应航司。点首页机场代码即可调整构图。配对只选背景，保留航班信息和用户指定的场景。四组建筑均为航司航显的可选背景，未新增机场专属屏幕款式。

北京首都 T3 的三连屏和从 PEK 出发的通用航显按登机口首字母匹配 C 区或 E 区。未指定时使用 E 区。单屏没有登机口字段，按 C11 示例选择 C 区，切换配色时建筑保持固定。首都 T2 航显沿用独立场景。

这些场景是为平面航显设计的深色建筑灰模。以下列出建模时选取的特征和对应的公开资料。建筑项目资料用于判断结构与空间，登机口照片用于判断局部的安装和排布。各机位的距离、高度、柜台数量、窗外景观和飞机停位均为构图推演。公开资料不保证覆盖该航站楼的所有机位，也不能据此推断登机口的实时样貌。

| 场景 | 模型编号 | 画面取舍 | 参考 |
|---|---|---|---|
| 香港 T1 | `HKG1` | 三角顶板、采光带、步道和整柱 | [登机口 33](https://www.flyertalk.com/forum/united-airlines-mileageplus/2204796-ua-inaugural-26-october-2025-lax-hkg-bkk-2.html) |
| 北京首都 T3 · C | `PEK3C` | 按 C11 窗边及 C 区远景重建通高格栅、上层三角采光口、外倾幕墙、夹层和步道 | [国内出发区](https://commons.wikimedia.org/wiki/File:Beijing_Capital_Airport_T3_domestic_departure_20230825.jpg) · [C 区步道](https://commons.wikimedia.org/wiki/File:Beijing_Capital_International_Airport_Terminal_3_domestic_departures_moving_walkway_20090818.jpg) |
| 北京首都 T3 · E | `PEK3` | 按 E06、E30 来图重做窗边双竖杆、人字撑和护栏。指廊用局部低顶、柱列与成排候机椅，机位相对距离为示意 | [前往 E36 的候机区](https://flight-report.com/en/report/72202/air-china-ca945-beijing-pek-islamabad-isb/) · [E03 登机口](https://4travel.jp/travelogue/12030136/) |
| 北京首都 T2 | `PEK2` | [主廊与窗边](../capital_t2.py)参考望向 19、20 号口的来图，左排座椅、单侧起弧的穿孔梁与两侧斜撑。登机口前另按 08 号口低顶区域建模。两处的相对位置仅为分开取景 | [08 口](https://www.sohu.com/a/882184223_115865) · [18 口](https://i.carnoc.com/detail/603659) · [bcia.com.cn](https://www.bcia.com.cn/kgxwxqy/10274/10274_dda41ae1dd2f41069c37dab7bc7fa46b.html) |
| 上海浦东 T1 | `PVG1` | [登机廊模型](../pudong.py)按 R4 剖面区分高窗侧的弧形吊顶和下垂的黑色钢索。对照 17、18 号口和 208–211 方向来图，从两端沿廊拍摄，第三个机位朝机坪 | [一期钢结构图 4](https://ptmc.tongji.edu.cn/yyljs/article/pdf/200403006#page=3) · [吊顶方孔](https://news.sina.cn/2020-04-18/detail-iircuyvh8479353.d.html) · [16 号口](https://www.jakartapotato.com/2024/01/10/review-china-eastern-business-class-a330-pvg-hnd/) · [18 号口](https://news.carnoc.com/list/639/639472.html) |
| 北京大兴 · A01 | `PKXA` | 采光井向两侧展开，候机区顶面压低，沿窗柱列逐渐收窄 | [首航登机口](https://finance.sina.com.cn/china/gncj/2019-09-25/doc-iicezzrq8360950.shtml) · [航站楼设计](https://www.zha.com/projects/architecture/beijing-daxing-international-airport) · [指廊照片](https://quirrow.wordpress.com/2025/05/26/beijing-daxing-pkx/) |
| 深圳宝安 T3 · 旧编号 05 | `SZX3` | [蜂窝曲面](../baoan.py)沿主廊连续起伏，配分叉送风柱和步道。候机区的斜边入口参考 22 号口，窗边独立取景，参考 05 号口来图的矩形窗格。| [Fuksas 建筑说明](https://fuksas.com/shenzen-airport/) · [22 号口实拍](https://commons.wikimedia.org/wiki/File:Shenzhen_Bao%27an_International_Airport_Terminal_Boarding_Gates_20141203.JPG) · [机场编号公告](https://www.szairport.com/szairport/zytz/202411/5d990801243d4b6aad640d7b1d674ca7.shtml) |
| 广州白云 T2 · A165 | `CAN2` | 弧形夹层下方的格栅、双层顶棚和登机桥前的金属门框 | [2018 年双屏](https://commons.wikimedia.org/wiki/File:Guangzhou_Baiyun_International_Airport_Terminal_2_Boarding_Gate.jpg) · [国际出发区](https://commons.wikimedia.org/wiki/File:CAN_T2_international_departure_01.jpg) |
| 杭州萧山 T4 · 467 | `HGH4` | 喇叭形柱顶接圆角三角天窗，候机区位于连廊下方。航显的廊桥画面使用单独渲染的固定机位 | [2024 年登机口](https://www.afpbb.com/articles/-/3528610) · [航站楼](https://hznews.hangzhou.com.cn/chengshi/content/2022-03/11/content_8195319.htm) · [机场导览](https://www.hzairport.cn/static/front/pdf/leave.pdf#page=2) |
| 法兰克福 T1 · B28 | `FRA1B` | 低矮的模块化吊顶，格栅和发光面板交替排列，连续灯带穿过候机室 | [B28 登机口](https://flightreviews.net/review/1951) · [B 区](https://flight-report.com/fr/report/51713/lufthansa-lh630-frankfurt-fra-dubai-dxb/) |
| 迪拜 T3 · B23 | `DXBB` | 交替的拱形屋面与侧高窗、拱内拉杆、弯臂托起的碟形灯 | [B23 登机口](https://www.sfo777.com/content/emirates-first-class-dubai-seattle) · [B 区](https://www.airport-technology.com/news/dubai-international-airport-traffic-above-2019/) |
| 吉隆坡 T1 · H 区 | `KULH` | 下层指廊，条形金属顶下悬挂屏幕，玻璃分隔候机室 | [2018 年登机屏](https://www.dangan-lucky.com/entry/MH730-KUL-BWN-ECONOMY) · [指廊位置](https://www.klia2.info/klia/klia-layout-plan/) |
| 成都天府 T1 · 29–45 | `TFU` | 按 37、38 号口实拍布置双门、两侧柜台、闸机和成对筒灯。门牌下方为单杆和半球摄像头 | [登机区域说明](https://www.thepaper.cn/newsDetail_forward_28263031) · [37、38 号口实拍](https://tpakira.hatenablog.com/entry/2026/01/21/232948) |
| 成都天府 T1 · 101–118 | `TFU114` | 114 号口附近的弧形店面、成对斜灯和窗边座椅，118 号口来图的玻璃单门和窗格 | [114 号口实拍](https://commons.wikimedia.org/wiki/File:TFU_T1_Airside.jpg) · [指廊施工说明](https://deco.cscec.com/xwzx/gsxx/202101/3260888.html) |
| 成都天府 T1 · 119–145 | `TFU127` | 依照来图的平视夜景，左侧电梯厅和高窗，右侧外倾幕墙、充电长桌，顶面折线灯带反射在玻璃与地面 | [127 号口周边](https://aerial.scol.com.cn/xy/202106/58193761.html) · [登机区域](https://finance.sina.com.cn/wm/2026-09-30/doc-initqzmf2569622.shtml) |
| 成都天府 T2 · 216 | `TFU216` | 依照来图从夹层看向 216 号口，左侧机坪与弧形座椅，右侧自动步道和服务区，门前另设低机位 | [216 号口实拍](https://www.wenweipo.com/a/202106/23/AP60d339d4e4b08d3407c85341.html) |
| 延吉 | `YNJ` | 7 号口方格侧窗、长条顶板和玻璃门。主廊与远山为推演 | [7 号口](https://note.com/jakuemon_onoe/n/nc5321655d762) |
| 羽田 T1 | `HND1` | 圆形顶灯、国内线柜台与方柱 | [kantantabi.com](https://kantantabi.com/airways/howtogetonair/jal-2209jl125/) |
| 羽田 T2 | `HND2` | 72 口的黑色吊架、浅弧顶和相邻工位 | [trafficnews.jp](https://trafficnews.jp/post/94883) |
| 羽田 T3 | `HND3` | 110、114 口的玻璃立面、读卡机与排队通道 | [tokyo-haneda.com](https://www.tokyo-haneda.com/site_resource/service/pdf/barrier-free_initiatives_hnd_airport_story_for_terminal3.pdf#page=91) |
| 成田 T1 | `NRT1` | 卫星厅的桁架、斜向玻璃骨架、候机座席 | [rikei-miler.com](https://rikei-miler.com/travel/analounge-saterite5-narita/) |
| 成田 T2 | `NRT2` | 分段梁、长灯槽与靠窗座席 | [panasonic.net](https://panasonic.net/electricworks/lighting/en_ph/case/narita/) |
| 成田 T3 | `NRT3` | 跑道引导线、裸露钢构和下挂条灯 | [architecturaldigest.com](https://www.architecturaldigest.com/story/narita-airport-terminal-3-running-track) |
| 仁川 T1 | `ICN1` | 曲面顶和带斜撑的窗前登机区 | [fentress-studios.com](https://fentress-studios.com/project/icn-passenger-terminal/) |
| 仁川 T2 | `ICN2` | 起伏的长条吊顶、中央采光带和绿岛 | [grimshaw.global](https://grimshaw.global/projects/aviation/incheon-airport/) |
| 桃园 T1 A 区 | `TPE1` | A6 候机室的方形凹灯、侧墙装饰带与端部柜台。三列灯井、卷帘、座椅和电梯参照相邻 A5。省略固定门号 | [A6 登机实拍](https://wind.suzukihiro.tw/jx862/) · [A5 全景](https://commons.wikimedia.org/wiki/File:Taoyuan_Airport_T1_Gate_A5_18-07-2026.jpg) |
| 樟宜 T1 | `SIN1` | 波形灯带和玻璃隔开的候机室 | [talearchitects.com.sg](https://talearchitects.com.sg/portfolio/changi-airport-terminal-1-transit-east/) |
| 樟宜 T2 | `SIN2` | 起伏的格栅顶、种植区和独立门廊 | [passengerterminaltoday.com](https://www.passengerterminaltoday.com/features/exclusive-feature-how-does-changi-airports-revamped-t2-redefine-the-airport-experience.html) |
| 樟宜 T3 | `SIN3` | 不同倾角的采光板、玻璃门厅和整面 B4 柱板 | [som.com](https://www.som.com/projects/changi-international-airport--terminal-3/) |
| 樟宜 T4 | `SIN4` | 花瓣吊顶、双层空间与自助闸机 | [changiairport.com](https://www.changiairport.com/en/corporate/our-media-hub/publications/changi-journeys/2022/five-fascinating-facts-that-you-may-not-know-about-terminal-4.html) |
| 曼谷 D 区 | `BKK` | 从中央通道侧缘望向下层候机席。上方楼板、玻璃栏杆和长坡道分开建模，弧形玻璃与膜面交替。另一侧按相同剖面简化 | [D 区楼层与坡道](https://www.brian-coffee-spot.com/2018/07/13/brians-travel-spot-flying-from-bangkok-with-a-bad-back/) · [D7 候机区](https://commons.wikimedia.org/wiki/File:Suvarnabhumi_Airport_Terminal_D_gate_area.jpg) · [拱架与膜材](https://studylib.net/doc/26276218/tensile-surface-structures-a-practical-g) |
| 曼谷 SAT-1 | `BKKS1` | 树状支柱、网架、倾斜玻璃和独立竖屏 | [airport-technology.com](https://www.airport-technology.com/projects/suvarnabhumi-international-airport-sat-1-thailand/) |
| 孟买 T2 | `BOM2` | 展开式柱首、菱形顶格与座席岛。柱首参考公共大厅 | [som.com](https://www.som.com/projects/chhatrapati-shivaji-international-airport--terminal-2/) |
| 德里 T3 | `DEL3` | 拱形桁架、铺地圆纹与步道 | [dicksonrothschild.com.au](https://dicksonrothschild.com.au/projects/project.php?id=170) |
| 多哈 C 区 | `DOH` | 波浪剖面、双步道与深色柱面 | [hok.com](https://www.hok.com/projects/view/hamad-international-airport-passenger-terminal-complex/) |
| 芝加哥奥黑尔 T1 · C | `ORD1C` | 穿孔钢拱、顶部采光带、菱形棋盘地面。候机厅的放射状灯盘取自指廊端部 | [C 廊](https://commons.wikimedia.org/wiki/File:O%27Hare_airport_Terminal_1_Concourse_C.jpg) · [C1–C3](https://commons.wikimedia.org/wiki/File:O%27Hare_International_Airport_Terminal_1_Gate_C1~C3.jpg) |
| 达拉斯沃思堡 D | `DFWD` | 取 D1–D4 扩建段的银灰吊顶、通高玻璃、悬挂横梁与面向窗户的休息区 | [D3、D4 实拍](https://thepointsguy.com/news/dfw-terminal-d-new-gates/) |
| 亚特兰大 B | `ATLB` | 沿 B 指廊的低吊顶、横向导向牌、斜置屏组和菱形地面。窗带及内侧柜台为示意 | [B18](https://www.businessinsider.com/tips-flying-less-stressful-2017-4) · [B1–B18 方向](https://www.aol.com/lifestyle/delta-air-lines-responds-security-105018259.html) · [外窗](https://commons.wikimedia.org/wiki/File:Concourse_B_at_Hartsfield-Jackson_Atlanta_International_Airport_-_panoramio.jpg) |
| 西雅图塔科马 N | `SEAN` | 连续条顶、侧高窗、圆角夹层、树枝式灯柱与玻璃升降梯，主廊和候机区分别取景 | [西雅图港 N 指廊项目图库](https://portseattle.org/projects/n-concourse-modernization) · [N 区建筑说明](https://www.portseattle.org/sites/default/files/2026-11/2026%20SEA%20Arch%20Guidelines%20and%20Standards.pdf#page=17) |
| 洛杉矶 TBIT | `LAX` | 侧向高窗、错层拱顶与墙上四联屏 | [archdaily.com](https://www.archdaily.com/445554/TOM-BRADLEY-INTERNATIONAL-TERMINAL-FENTRESS-ARCHITECTS) |
| 丹佛 B 区 | `DEN` | 西侧扩建段的通透端景、长桌与金属落地机柜 | [wsarchitect.com](https://wsarchitect.com/dia-concourse-b-west-expansion/) |
| 凤凰城 T3 F 区 | `PHX` | 平顶、短叉柱、窗前座席与内嵌竖屏 | [skyharbor.com](https://www.skyharbor.com/media/52vgt02n/terminal-3-north-concourse-media-kit.pdf#page=2) |
| 纽约肯尼迪 T1 | `JFK1` | 旧航站楼的低顶候机区与横梁。布局为历史情景推演 | [gettyimages.dk](https://www.gettyimages.dk/detail/news-photo/inside-the-gate-hall-area-of-terminal-1-waiting-rooms-gates-news-photo/1190471682) |
| 希思罗 T2 | `LHR2` | 连续起伏屋面、树状柱与步道 | [thedesignsolution.co.uk](https://thedesignsolution.co.uk/projects/heathrow-airport-t2/) |
| 希思罗 T3 | `LHR3` | 较低的分区吊顶和木饰面登机单元。门厅布局为推演 | [pharoscontrols.com](https://www.pharoscontrols.com/solutions/showcase/heathrow-airport-terminal-3/) |
| 希思罗 T5 | `LHR5` | 长跨斜撑、夹层步道与竖屏侧翼 | [yumpu.com](https://www.yumpu.com/en/document/view/10908414/terminal-5-london-heathrow-arup) |
| 戴高乐 2F | `CDG2F` | 玻璃指廊、连续弧肋、两侧扇形座椅 | [elioth.com](https://elioth.com/en/paris-charles-de-gaulle-airport/) |
| 戴高乐 2E L 区 | `CDG2E` | S3 卫星厅条栅顶、分区候机座席。按 L 区构图 | [parisaeroport.fr](https://www.parisaeroport.fr/docs/default-source/groupe-fichiers/finance/relations-investisseurs/r%C3%A9gulation/2011-2015/annexe-consultation-public-document-2011-2015-economic-regulation-agreement.pdf#page=6) |
| 马德里 T4S | `MAD4S` | 波浪格栅、圆形天窗与分叉柱 | [rshp.com](https://rshp.com/projects/transport/terminal-4-barajas-airport/) |
| 巴塞罗那 T1 | `BCN1` | 浅弧屋面、成对登机口、细圆柱与长窗带 | [archilovers.com](https://www.archilovers.com/projects/20770/terminal-1-at-barcelona-airport.html) |
| 罗马 E 区 | `FCOE` | 带状天窗、横向灯栅和分流闸机 | [ioroma.info](https://ioroma.info/wp-content/uploads/2024/07/Quaderno_3s-2022_ITA_web-rev2.pdf#page=93) |

## 主廊与景深

[纵向远景](../sightlines.py) 将 19 组主廊原有的屋架、侧窗和柱列延伸到下一个区段。浦东 T1 单独向两个方向连续建模。首都 T2 的长廊延伸到远处的连廊之后。另 13 组沿端部屋面设置透空窗框。室外有单独的机坪、灯杆、建筑及天际线。远处的通道长度、连桥、塔台和山形为构图推演，不能用于判断真实航站楼的布局。

「景深虚化」默认关闭。加入机场场景后可从 35% 至 50% 开始调整。纯色背景不使用景深，首页保留完整的建筑细节。

- [深度生成](../depth.py) 使用同一套 Blender 网格、镜头和移轴参数从每个像素发射一条射线，记录首个表面的相机轴向深度 Z，单位为米。灰度值为 255 × min(1, 1.5 / Z)。PNG 的 camera 文本块保存地平线和地面投影系数。香港的吊装与落地镜头使用不同移轴，各有三张图，其余 50 组各三张，共 156 张。
- [浏览器合成](../depth.js) 对地面支架按画幅反算焦平面，吊装屏按显示大小估计焦距对应的物距。每个像素的虚化半径随光圈强度及 |1 − 对焦距离 / Z| 变化。多级滤波近似离焦，屏幕和支架独立绘制。单层深度无法重建被遮挡的物体和镜面倒影中的距离。

## 窗外机坪

![从机坪看天府场景的 A350 左前舱门、折棚、升降柱与检修梯](boarding-bridge.jpg)

上图用近景展示成都天府场景里的接机结构。编辑器从航站楼内取景，在「画面背景」中选择「窗边 · 机坪方向」即可看到廊桥。

51 组场景中有 42 组停放 A350-900，9 组保留空机坪。机位与景观按航显构图设计。飞机与廊桥的位置、楼宇轮廓和塔台方位均为示意，不能据此判断某个登机口的实际停靠机型或操作条件。

- [机位表](../stands.py) 记录机头坐标、机身朝向和固定桥出口。局部纵轴从机头指向机尾，负横轴为飞机左侧。对面窗格的机位也使用同一套机身坐标。
- [登机桥](../boarding_bridge.py) 在固定桥末端布置转台，从转台向左前舱门伸展。接机口单独转向，伸缩通道下有升降柱和轮组。舱门纵向位置和门槛高度参考 [Airbus A350 机场规划资料](https://www.aircraft.airbus.com/sites/g/files/jlcbta126/files/2023-02/Airbus-Commercial-Aircraft-AC-A350-900-1000.pdf) 的 2-7-0 和 2-3-0 节，插画选取 6.82 米和 5.08 米。舱门高度会随载重变化。
- 折棚按 [A350 停靠实拍](https://www.sfo777.com/content/air-france-a350-business-class-paris-denver) 和 [TK Elevator 接机口侧面](https://airportsolutions.tkelevator.com/global-en/products/passenger-boarding-bridges/) 建模。密封边沿机身弧度伸展。玻璃桥的侧面桁架、悬挂空调和风管参考[天府机场实拍](https://www.sohu.com/a/574271170_355475)，检修梯和线缆参考[实桥侧视图](https://www.airmarrel.com/partners/)。玻璃与封闭式桥身、附属设备及梯侧按构图选配。景深和辅助线穿透透明玻璃，保留远侧斜撑。
- [机坪与远景](../apron.py) 用同一组坐标绘制引导线、机轮与发动机阴影。滑行道、远处机库和山脊分层布置，远景不加辅助线。更改机位后需重新生成受影响的三个视角、深度图与网格图。杭州另有航显内嵌的廊桥镜头。

在下方渲染命令末尾加上 `--check-stand`，可以用模型网格验证接机口的密封边是否接触机身。检查会拦截门区之外的碰撞，以及金属桥体、航站楼等硬质构件穿入飞机的情况。

## 模型辅助线

在「画幅与背景」中调整「模型辅助线」。默认强度为 60%，调到 0% 可关闭。首页跟随已应用的设置。纯色背景和原生裸屏没有辅助线。

[线框渲染脚本](../wireframe.py) 在 Blender 中沿可见三角面生成网格，随距离增加和构件变细降低亮度。156 个机场机位和香港首页的独立竖版机位各有一张配套的 WebP。浏览器在景深计算前合成建筑和线框，最后绘制支架与航显。更改几何或相机时需同步更新对应的线框和深度图。

## 复现与修改

[登记表](../models/terminals.json) 中每项依次为出发机场、航站楼或指廊名、适用航显款式。供航司模板搭配的场景另有第四项，记录航司模板和机场名称。首都 T3 的两套空间见 [capital_t3.py](../capital_t3.py)，美国四处航司场景见 [us_hubs.py](../us_hubs.py)。香港使用原有的 [terminal.py](../terminal.py)，多数场景由 [concourses.py](../concourses.py) 生成屋面、幕墙与结构，由 [floorplans.py](../floorplans.py) 布置人流空间、设备、外景与三个相机。天府的四组场景由 [tianfu.py](../tianfu.py) 和 [tianfu_piers.py](../tianfu_piers.py) 单独生成。天府各处导向牌仅保留未贴图的牌体、边框与支撑件。大兴、白云、萧山、法兰克福、迪拜和吉隆坡各自的屋面、候机区与相机定义见 [gate_rooms.py](../gate_rooms.py)。将下方命令中的 PEK3 改为 SZX3、TFU、TFU114、TFU127 或 TFU216 即可重建对应场景。单把座椅、闸机、航空器、材质等可复用。建筑、立面与客流布局按场景分别配置。

网页按需加载已渲染的静帧。原始模型修改需要 Blender 和 [单独下载的飞机模型](../models/README.md)。在项目根目录运行以下命令可以重建北京首都 T3，并把首个机位的可编辑场景保存到本地。其余两台相机的位置和焦距见布局函数的返回值。

```sh
python3 models/fetch.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P model.py -- HGH4 800 assets --bridge
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P model.py -- PEK3 1920 assets/concourses models/PEK3.blend --check-stand
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P model.py -- PEK3 960 assets/depth --depth
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P model.py -- PEK3 1600 assets/lines --lines
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P terminal.py -- 960 floor-hall assets/depth/floor-hall.png --depth
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P terminal.py -- 2048 floor-hall assets/lines/floor-hall.webp --lines
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P terminal.py -- 1080 hero assets/lines/hero.webp --lines
python3 pack.py GatesStudio.html
python3 tests/check.py
```

相机保持水平，默认以中心线裁切。香港窗边落地屏在窄画幅中平移底图，避免立柱挡住驾驶舱。新增场景使用 1920 × 1320 的母版和 960 × 660 的深度图，竖幅保留上下余量，横幅根据落地和吊装取不同的垂直范围。修改镜头或几何后须同步生成同机位深度图。香港使用 960 × 540，可将示例中的 floor-hall 换为 hall、gallery、apron、floor-gallery 或 floor-apron。[支架绘制](../mounts.js) 在合成阶段执行，原生裸屏可单独导出。提交时请包括建模脚本、登记项、三个 WebP 机位、配对深度图和相关资料链接。参考照片、原始航空器文件和本地工作文件留在仓库之外。
