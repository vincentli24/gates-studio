# 开发航显模板 · Template guide

## 从一个登机口开始

`airports/` 中有 BKK、CDG、HND、ICN、LAX、LHR、NRT、SIN 八座机场。每个目录是一座机场。构建脚本按目录名排序注册。请沿用三字码，不要重复注册 catalog.js 中已有的旧模板。

1. 复制一个结构相近的目录，例如 `airports/NRT`。目录名和 airport.json 的 code 必须一致。填写中英文机场名。
2. variants 的第一项是机场默认样式。id 用全局唯一的小写标识，label 显示航站楼与布局，ratio 为最简宽高比，reference 为支持来源的 HTTPS 地址。sample 中出现的字段会决定哪些控件可编辑。不要添加不会显示的输入项。
3. evidence 使用 `reference`（公开实拍）、`contributor-photo`（投稿核对，公开链接仅支持位置）、`historical`（历史）或 `approximate`（部分推测）。如有年月，在 PR 中说明；年代筛选还需要同步 catalog.js 的 eraFor。
4. draw.js 被打包到 airport-signs.js 的 airportSign 函数内。可读取 `d`（航班数据）、`v('输入框标识')`、`s`（款式 ID）、`H`（画布逻辑高度）。宽度固定 1200。以 `rect` 绘制区域，`t`、`mid`、`end` 分别左、中、右对齐，纵坐标取文字中心，宽度上限触发自动缩放。用 `ctx.save()` 和 `ctx.restore()` 配对局部变换。
5. 屏幕保持正视，支架与背景交给 framing.js、mounts.js。额外航司或图像需在 scene-loader.js 登记。模板和元数据都是可执行构建输入，请只运行受信任的修改。

以下是绘制一块主屏的最小片段。把示意标识换成自己登记的 id，给 sample 添加 gate、flight、en、time 与 status。

```js
if (s === 'xyzmain') {
  rect('#0c1733', 0, 0, 1200, H);
  t(f, 48, H * .16, 74, 640);
  end(gate, 1152, H * .16, 80, 320, '#ffd83a');
  t(dest, 48, H * .48, 148, 1104);
  t(time, 48, H * .83, 86, 410);
  end(status, 1152, H * .83, 65, 645);
  return;
}
```

## 已有模块

- app.js、studio.js、library.js 管理编辑状态、撤销、模板库和手机界面。
- screens.js 处理画布与旧版航司屏。world.js 包含旧版机场和美国航司模板。
- beijing.js、capital.js、pudong.js、terminal-signs.js 处理首都、浦东、天府等专用屏。香港立柱在 framing.js。
- imprint.js 只在保存弹窗中对冻结的画面副本排版。关闭水印应生成与原画布相同的 PNG。
- assets/thumbs 存放本项目生成的预览图。机场默认缩略图名为 IATA.jpg，其余为 IATA-id.jpg。

## 构建与验收

浏览器测试需要 Node.js 22 和 Playwright。已经安装 Chrome 时可设置环境变量 `CHROME_CHANNEL=chrome`，跳过 Chromium 下载。

生成缩略图时，Chrome 需要能显示中日韩文字、泰文和阿拉伯文。在 Ubuntu 上可安装 `fonts-noto-cjk` 和 `fonts-noto-core`。测试会绘制每种文字的样本，如果不同字符显示为相同的缺字方框，便会停止生成缩略图。

```sh
python3 pack.py GatesStudio.html
npm install --no-save --ignore-scripts playwright@1.56.1
npx playwright install chromium
node tests/browser.cjs --thumbs
python3 pack.py GatesStudio.html
python3 tests/check.py
node tests/browser.cjs
```

只在新增或更新预览时使用 --thumbs。字体栅格化会随平台变化，提交前筛掉无关缩略图改动。测试会检查所有模板的非空画布、移动页面宽度、资源、PNG 输出和保留比例。另请在真实成图中检查长目的地、共享航班、切换语言和小屏幕文字位置。PR 只运行检查。main 分支通过检查后自动将 dist 发布到 GitHub Pages。

## 界面语言

新增款式时，将简体名称作为键，补全 `locales/zh-Hant.json` 和 `locales/en.json`。新增航司时同步 `locales/airlines.zh-Hant.json`。界面文案通过 t() 取值。不要翻译用户输入、机场原始标牌或画布中的地名。

## 重渲染候机厅

新增机场时请同步登记航站楼与款式，并按[机场场景说明](airport-models.md)核对三个机位。以下命令适用于香港 T1。预渲染背景已经包含在 assets 中。只有更新模型时才需要 Blender（开发使用 5.3）和独立下载的 A350。下载前查看 [模型来源和许可](../models/README.md)。原文件由校验值固定；勿把下载的文件提交到仓库。

```sh
python3 models/fetch.py
for view in hall apron gallery floor-hall floor-apron floor-gallery; do
  blender -b --factory-startup --disable-autoexec -P terminal.py -- 3456 "$view"
done
python3 pack.py GatesStudio.html
```

三个机位都使用水平相机与居中消失点。每个机位用垂直移轴分别取景，落地款自动选择以 `floor-` 开头的背景，给底座和倒影留出空间。调整模型时可用 960 宽度试渲染，在机位参数后另填预览文件路径。请同时检查横屏、竖屏和方图中窗框是否水平、底座是否落在空地上。
