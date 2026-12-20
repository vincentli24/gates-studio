# GATES STUDIO

**简体中文** · [繁體中文](README.zh-Hant.md) · [English](README.en.md)

[打开编辑器](https://vincentli24.github.io/gates-studio/) · [下载离线版](https://github.com/vincentli24/gates-studio/releases/latest/download/GatesStudio.html) · [提供登机口参考](https://github.com/vincentli24/gates-studio/issues/new?template=gate.yml) · [报告问题](https://github.com/vincentli24/gates-studio/issues/new?template=correction.md)

| 香港 · 33 | 北京首都 · E06 | 东京羽田 · 72 |
|---|---|---|
| ![香港机场气球立柱](docs/HKG.jpg) | ![首都 T3 三连屏](docs/PEK.jpg) | ![羽田 T2 国际线](docs/HND.jpg) |

Gates Studio 是一个本地运行的航显图片编辑器。选登机口样式，填写航班、目的地、时间和登机状态，导出 PNG。照片、署名和航班信息留在浏览器内。示例是创作素材，不能用于查询航班或指引旅客。

打开「画幅与背景」，选择「加入机场场景」或任意自定义画幅，可从 [30 座机场、46 组场景](docs/airport-models.md)中挑选航站楼和拍摄角度。默认跟随出发机场与航显款式。建筑为风格化模型，具体登机口可能有差异。首页背景跟随工作区已应用的航站楼与视角。原生单屏和纯色画幅用出发机场主廊作首页背景。机场标志按[登机口实拍与部件](docs/airport-marks.md)放置。

「模型辅助线」沿建筑表面显示网格，默认强度为 60%。调到 0% 可恢复纯灰模。应用后，首页背景和导出图会一起更新。

加入机场场景后可调整「景深虚化」。默认关闭。试试 40%，让显示屏保持清晰，远处的建筑逐渐虚化。

在机场或纯色背景上，直接拖动预览即可调整主体位置。默认吸附到中线和三分线。点击「吸附」关闭，点击「居中」回到画面中心。移动空间不够时，可先调小「主体大小」。桌面上选中预览后，用方向键逐像素微调，按住 Shift 每次移动 10 像素。点击「应用画幅」保存构图，辅助线不会出现在 PNG 中。

现有 80 个航显款式和旅行海报模式。可以直接导出原生屏幕，也可以把航显放进深色候机楼或纯色背景。点击「导出」可选透明白字或透明黑字，直接叠印在图片底部，不透明度可调，原图尺寸不变。也可使用[六款底栏水印](docs/watermarks.jpg)，勾选「留边保持原比例」可保留原图尺寸。所有样式均可编辑航线、航班信息及署名。

顶部菜单可切换简体中文、繁体中文和英文。界面语言与作品分开设置。通用航显和旅行海报支持简体中文、繁体中文、英文及两种中英双语组合。机场专属模板保留当地文字与排版。

## 在本地运行

在项目根目录用 Python 3.9 或以上版本运行。构建只依赖标准库。

```sh
python3 pack.py GatesStudio.html
python3 tests/check.py
```

直接打开生成的 `GatesStudio.html`，或运行以下命令后访问 <http://127.0.0.1:8000/>。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

发布静态页面时只需托管 `dist/`。直接双击多文件版的 `dist/index.html` 可能触发浏览器的本地画布限制，请用单文件版或 HTTP。

## 一起记录登机口

有一张照片就能贡献。请先看 [投稿说明](CONTRIBUTING.md)。最有帮助的线索是出发机场、航站楼、门号、拍摄年月，以及这个屏幕与柜台的位置关系。只提供已脱敏且可公开的来源链接即可。私信和照片不进入仓库。

开发者可从 [LAX 四联屏](airports/LAX/) 入手。已有八座机场的 24 个款式按机场分目录，其他专用屏仍在原绘制模块中。详见 [目录、核验和测试](docs/templates.md)。

## 来源与许可

应用代码按 [MIT](LICENSE) 提供。默认构建使用航司名称和二字码。网站通过 `python3 pack.py GatesStudio.html --marks` 在构建时用 curl 获取并校验航司标志，仅供识别。第三方标志归各自权利人所有，源码仓库仅记录来源和校验信息。字体、目录数据和 A350 模型各有来源与许可，见 [素材说明](NOTICE.md)。本项目独立开发，与机场、航空公司及飞机制造商无隶属关系。
