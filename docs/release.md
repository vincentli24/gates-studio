# 发布与回滚

1. 合并前核对原始照片、私信、凭证、外部模型二进制及未授权图标均未入库。检查 NOTICE.md、三语文案、缩略图和示例。
2. 在干净目录按 README 构建，运行模板指南中的浏览器测试，检查手机及桌面导出。PR 无部署权限，main 通过测试后只发布 dist。
3. 在 Actions 查看部署结果，打开在线编辑器，检查三语切换、模板库和导出。需要回滚时提交对应的 revert，让旧代码重新通过检查并部署。
4. 更新 CHANGELOG.md，从已验证的提交构建单文件版。为该提交创建版本标签和 GitHub Release，附件固定命名为 GatesStudio.html，确保下载链接有效。
5. 收到撤回请求时按授权记录移除相关署名或来源，检查示例、历史及发布附件。

## 带航司标志的站点构建

先安装 Playwright 和 Chrome，按以下顺序构建。商标仅用于识别。请勿提交缓存或带标志的缩略图。默认的 `python3 pack.py GatesStudio.html` 可在无网络环境下使用文字版。

```sh
python3 pack.py GatesStudio.html --marks
CHROME_CHANNEL=chrome node tests/browser.cjs --site-thumbs
python3 pack.py GatesStudio.html --marks --site-thumbs
python3 tests/check.py
```

构建使用 curl 获取已登记的公开素材，检查 SHA-256 后缓存到 `.marks-cache/`。浏览器测试检查每家航司的标志是否可解码，并将预览写入缓存。上游素材变化时先核对其对应的航司、来源与外观，再更新 `assets/marks.json` 或 `marks.py` 中的校验值。
