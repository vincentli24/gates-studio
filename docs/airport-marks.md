# 登机口实拍核对记录

以登机口所在的出发机场、航站楼、门号和硬件版本为准。机场标志随它所在的部件显示。更改目的地、航司或背景模型不会移植另一座机场的标志。本次标志核对覆盖 30 座机场的 54 款机场航显。新增的 [ORD、DFW、ATL、SEA 建筑](airport-models.md) 搭配航司屏幕，沿用屏幕本身的航司标志。样图不能代表同一机场的所有时期或其他登机口。

大兴 A01、白云 A165、萧山 467、法兰克福 B28、迪拜 B23 和吉隆坡 H 区的[参考照片](airport-models.md)中，未确认独立机场字标。白云、法兰克福和吉隆坡的联盟标志随对应承运人显示。迪拜门牌的起飞图形为导向符号。

深圳宝安 T3 的旧编号 05 号口按来图绘制。上屏左侧是深圳航空字标和星空联盟方标，未见独立的机场标志。下屏采用实拍中飞往仁川的三个航班号。整机外形依照来图旁的示意图估算，原图未随项目分发。[机场公告](https://www.szairport.com/szairport/zytz/202411/5d990801243d4b6aad640d7b1d674ca7.shtml)只用于核对门号变更。

## 能确认位置的机场标志

| 实拍 | 位置 | 适用范围 |
|---|---|---|
| LAX TBIT [134](https://www.sfo777.com/content/british-airways-first-class-london-0) | 左上门号屏的白色标题带 | 完整四联屏，一处 |
| LAX TBIT [148](https://flight-report.com/en/report/67678/ita-airways-az621-los-angeles-lax-rome-fco/) | 两块门号屏各自的标题带 | 完整四联屏，两处。两版单独导出航班主屏均无机场字标 |
| PHX T3 [F3](https://www.skyharbor.com/about-phx/news-media/phx-check-in/2024/april-2024/new-routes-with-frontier-airlines/) | 深色顶栏左侧的白色 PHX 斜体字标 | 城市竖屏。航司字标在下一行 |
| TPE T1 [A6](https://note.com/tamamushi666/n/n04746fd3d0c9) | 屏下机身右下角，彩色图形和白色中英文名称 | 加入场景并使用自动支架时显示。原生屏幕、独立吊装和其他支架不带此底板 |

图形来源与构建方式见 [署名说明](../NOTICE.md) 和 [校验清单](../marks.py)。默认源码构建保留文字。带标志的版本在构建时下载并校验素材，导出时无需连接第三方网站。

## 其余样图的判断

以下版本在当前绘制范围内没有看到可确认的独立机场标志。部分资料只覆盖局部或较早的款式，保留现有版式。链接指向原图所在文章或含分款参考地址的模板目录。用户提供的照片不随源码分发。

| 机场 | 核对的屏幕和部件 |
|---|---|
| HKG T1 | 来图中的 33 号立柱、气球屏和柜台横屏。立柱的局部裁切与装饰变体沿用同一判断 |
| PEK | [T2 08](https://www.sohu.com/a/882184223_115865) 与 [21](https://www.jfdaily.com/sgh/detail?id=1620711) 分开核对。T3 左屏与三连屏参考 C11、C13、E06、E13、E28、E30 来图，玻璃贴字不放入 LED 屏 |
| PVG T1 | 18 号口来图，浦东机场标识在隔离带上，两块液晶屏内为航司和联盟标志 |
| TFU | 38、118 号口来图，航司与联盟标志在航班号旁 |
| [YNJ](https://note.com/jakuemon_onoe/n/nc5321655d762) | 7 号口，门玻璃和隔离带在航显之外 |
| [HND](../airports/HND/airport.json) | T1 国内 14、T2 国内 509 和 65、T2 国际 72、T3 国际 110 和 114。国际线按来图核对，楼层图仅作定位 |
| [NRT](../airports/NRT/airport.json) | T1 54、T2 62、T3 160D 侧挂屏，区分航司牌和门号牌 |
| [ICN](../airports/ICN/airport.json) | T1 26 与 T2 252 双航班屏，核对航司与联盟栏 |
| [BKK](../airports/BKK/airport.json) | 主楼 D8 横屏与 SAT-1 S108 立柱，欢迎文字与图形标志分开判断 |
| [SIN](../airports/SIN/airport.json) | T1 C1、T2 E7、T3 B4、T4 G14。T2 红底门牌上的飞机方向标与右侧联盟标志分开判断 |
| [LHR](../airports/LHR/airport.json) | T2 A26、T3 19、T5 A18，历史款的门号带和起飞图形分别核对 |
| [CDG](../airports/CDG/airport.json) | 2F 分区屏与 2E L53 双竖屏，法航标志属于航司 |
| [BCN T1](https://toulouseflyer.blog/flight-review/barcelone-palma-majorque-air-europa-boeing-737-800-oct-2022/) 与 [MAD T4S](https://flight-report.com/en/report/64085/british-airways-ba457-madrid-mad-london-lhr/) | B26 与 S19 的绿色门号牌。仅凭绿底或起飞图形无法确认运营商标志 |
| [FCO](https://flight-report.com/en/report/58199/delta-air-lines-dl183-rome-fco-new-york-jfk/) | E23 的白色方块是起飞方向图标 |
| DEN B | [竖屏](https://www.pcl.com/us/en/our-work/denver-international-airport-united-airlines-concourse-b-improvements) 与 [柜台横屏](https://www.denver7.com/news/front-range/denver/united-airlines-announces-expansion-plans-at-denver-international-airport) 分别核对，主要字标是 United |
| [JFK T1](https://flight-report.com/en/report/70839/air-france-af9-new-york-jfk-paris-cdg/) | 6 号口左侧航显。右侧独立视频屏未纳入模板 |
| [BOM T2](https://www.streetsigns.co.il/signDetails.asp?lng=1&s=1296) | 85 号点阵牌两侧为 IndiGo 航班屏 |
| [DEL T3](https://twitter.com/LiveFromALounge/status/1487272500233117701) | 28B 琥珀色灯箱下方是印度航空和星空联盟标志 |
| [DOH](https://boardinggroup.one/travel/10-things-to-consider-before-booking-a-coronavirus-travel-deal/) | C13 柱面竖屏的羚羊图案属于卡塔尔航空 |

补充新证据时，请附出发机场、航站楼、门号和拍摄年月。全景帮助确认安装位置，清晰的局部照片帮助判断标志属于屏幕、支架还是周边设施。
