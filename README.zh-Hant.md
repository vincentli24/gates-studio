# GATES STUDIO

[简体中文](README.md) · **繁體中文** · [English](README.en.md)

[開啟編輯器](https://vincentli24.github.io/gates-studio/) · [下載離線版](https://github.com/vincentli24/gates-studio/releases/latest/download/GatesStudio.html) · [提供登機門參考](https://github.com/vincentli24/gates-studio/issues/new?template=gate.yml) · [回報問題](https://github.com/vincentli24/gates-studio/issues/new?template=correction.md)

| 香港 · 33 | 北京首都 · E06 | 東京羽田 · 72 |
|---|---|---|
| ![香港機場氣球立柱](docs/HKG.jpg) | ![首都 T3 三聯螢幕](docs/PEK.jpg) | ![羽田 T2 國際線](docs/HND.jpg) |

選擇登機門樣式，填入航班、目的地、時間和登機狀態，即可匯出 PNG。相片及編輯內容都留在瀏覽器。這是創作工具，範例航班不提供即時資訊。

開啟「畫幅與背景」，選擇「加入機場場景」或自訂畫幅，可從 [30 座機場、46 組場景](docs/airport-models.md)中挑選航廈和拍攝角度。預設跟隨出發機場與航顯款式。建築為風格化模型，實際登機門可能有差異。首頁背景跟隨工作區已套用的航廈與視角。原生單螢幕和純色畫幅使用出發機場主廊作為首頁背景。機場標誌依[登機門實拍與部件](docs/airport-marks.md)放置。

在「畫面背景」裡選「窗邊 · 機坪方向」。試試香港 T1 的 3:4 立柱，或在成都天府將橫向螢幕拖到畫面上方，給窗外的機頭和空橋留出空間。[機坪設計說明](docs/airport-models.md#窗外机坪)

「模型輔助線」沿建築表面顯示網格，預設強度為 60%。調到 0% 可恢復純灰模。套用後，首頁背景和匯出圖會一起更新。

加入機場場景後可調整「景深虛化」。預設關閉。試試 40%，讓螢幕保持清晰，遠處的建築逐漸虛化。

在機場或純色背景上，直接拖曳預覽即可調整主體位置。預設吸附至中線和三分線。點選「吸附」關閉，點選「置中」回到畫面中央。移動空間不足時，可先調小「主體大小」。在電腦上選取預覽後，用方向鍵逐像素微調，按住 Shift 每次移動 10 像素。點選「套用畫幅」儲存構圖，輔助線不會出現在 PNG 中。

目前提供 80 款航顯與旅行海報模式。可保留螢幕原始比例，也可選擇深色航廈或純色背景。匯出時可選透明白字或透明黑字，直接疊印在圖片下方，不透明度可調，原圖尺寸不變。另有[六款底欄浮水印](docs/watermarks.jpg)。可編輯航線、航班資訊及署名。勾選留邊可維持原尺寸。

頂端選單可切換簡體中文、繁體中文及英文。介面語言與作品分開設定，通用航顯和海報另有簡繁中文、英文及兩種中英雙語模式。專屬範本保留各地的文字和排版。

## 在本機執行

在專案根目錄用 Python 3.9 以上版本執行以下指令。建置只需標準函式庫。

```sh
python3 pack.py GatesStudio.html
python3 tests/check.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

開啟 <http://127.0.0.1:8000/>，或直接開啟單檔版 GatesStudio.html。靜態網站只需部署 dist 目錄。

## 提供參考

請註明出發機場、航廈、登機門、拍攝年月、航班與目的地。畫面上的目的地無法證明拍攝地點。公開討論區只接受可公開的連結和文字，請先移除旅客資料、條碼及定位資訊，勿上傳私訊或原始相片。

[投稿與維護](CONTRIBUTING.md) · [範本開發](docs/templates.md) · [素材與授權](NOTICE.md)

原創程式碼採用 [MIT](LICENSE) 授權。預設建置以文字標示航空公司名稱和代碼。網站透過 `python3 pack.py GatesStudio.html --marks` 在建置時用 curl 取得並驗證航空公司標誌，僅供識別。第三方標誌歸各自權利人所有，原始碼庫僅記錄來源及校驗資訊。本專案與機場、航空公司及飛機製造商無隸屬關係。
