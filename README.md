# 1151VIS HW3：每 1 美元算力費用，Anthropic 對應多少營收？

- 主題：新聞視覺化的批評與重畫。TechCrunch（2026-11-03）引用 Anthropic 招股書的圖表，以「營收 ÷ 算力與基礎設施費用」呈現七季的變化。本作業保留這個核心問題，補充指標定義、首尾改善與近期回落的對照，以及營收和費用的成長率，讓讀者理解比值如何變動。「費用 ÷ 營收 × 100」保留為輔助切換。
- 線上展示：<https://liying-c.github.io/1151VIS-HW3-415085023-LiYingCHEN/>

---

## 1. 專案截圖

![專案截圖](screenshot.png)

> 此截圖由 Playwright 擷取目前版本。網頁由上而下為首尾與近期摘要、原圖開關、改圖理由、控制列、七季比值折線、兩季比較表與金額圖。預設使用原圖指標，比較 2025 Q1 與 2026 Q3；選取的兩季在兩張圖上以外框標示。

---

## 2. GitHub 連結

- Repository：<https://github.com/liying-c/1151VIS-HW3-415085023-LiYingCHEN>
- 線上展示（GitHub Pages）：<https://liying-c.github.io/1151VIS-HW3-415085023-LiYingCHEN/>
- 直接開到「原圖指標、首尾比較、對數尺度」的狀態：<https://liying-c.github.io/1151VIS-HW3-415085023-LiYingCHEN/?m=orig&q=2025Q1,2026Q3&scale=log>

---

## 3. YouTube 連結

- 互動展示影片：<https://youtu.be/Il6D8KFJ1k4>

---

## 4. 製作流程與相關操作說明

### 4.1 選題與資料

HW1 是科學視覺化（訊號的時域與頻域），HW2 是資訊視覺化（多維評測結果的互動探索）。HW3 選一則新聞裡的圖表，先批評，再重新設計。

- 新聞：TechCrunch，2026-11-03，*Anthropic is still grappling with the economics of compute*
- 資料：Anthropic S-1/A（2026-11-02）第 161 頁的季度營收與算力及基礎設施費用（unaudited），2025 Q1–2026 Q3 共七季，單位百萬美元，存於 `data/quarterly.csv`

**為什麼重畫**

**原圖想傳達：每美元算力與基礎設施費用所對應的營收，已升至期初約 4.3 倍。** 這個首尾比較有數據支持，原圖也畫出最後一季的回落。本作業保留原指標，讓讀者更容易分辨：比值量到什麼、哪個區間改善，以及營收與費用如何共同影響比值。

| 閱讀問題 | 原圖的限制 | 改法與理由 |
|---|---|---|
| 原圖的「compute efficiency gain」量到什麼？ | 營收／費用是財務比值，這個名稱容易被讀成算力技術效率；比值本身無法單獨證明每次運算更省 | 保留營收／費用，明確說明分子、分母及解讀範圍，並列出兩者成長率 |
| 比值變化與金額變化有什麼關係？ | 金額柱與倍數折線疊在一起，且沒有各自的刻度軸；不同單位的高度不能直接互相比較 | 拆成比值圖與金額圖，各自標明尺度；金額圖內的營收、費用共用尺度，保留同單位的直接比較 |
| 首尾改善，是否代表最近也在改善？ | 「4.3x」突出全期改善；近期回落雖已畫出，卻沒有同等明確的區間摘要 | 頁首先並列首尾與最新兩季，圖表預設對照首尾並提供區間切換；讀者不用記住前一畫面，也能看見兩個結論同時成立 |
| 比值變好，是營收成長較快，還是費用減少？ | 原圖已有金額與比值，但讀者仍需自行計算兩季成長率 | 將營收、費用成長率與比值變化並列，減少心算，避免把比值改善直接當成費用下降 |

**修改後更容易看懂的事：** 首尾比值由 0.40x 升至 1.72x，期末約為期初的 4.3 倍；最近一季卻由 2.08x 回落至 1.72x，下降 17.3%。這一季營收仍增加 46.7%，只是費用增加得更快（77.5%）。長期改善、近期回落與費用持續增加並不矛盾。

這份資料是七列時間序列表：季度是有順序的鍵，營收與費用是數量屬性，再衍生兩種比值。改圖保留所有季度，不用刪除資料或截短時間區間來強調結論。

### 4.2 指標

令 $R$ 為當季營收、$C$ 為當季算力與基礎設施費用：

$$
\text{主指標（沿用原圖）} = \frac{R}{C}, \qquad \text{輔助指標} = \frac{C}{R}\times 100
$$

主指標回答「每 1 美元費用對應多少營收」，等於 1 時，當季營收等於此項費用，因此圖 1 畫一條 1x 參考線。輔助指標是費用占比，等於 100 ÷ 主指標，參考線為 100；只供切換閱讀，不作為改圖的主要論點。

兩季成長率為 $g = (x_b / x_a - 1)\times 100\%$。比值變化可寫成 $(R_b/C_b)/(R_a/C_a)=(R_b/R_a)/(C_b/C_a)$，因此要同時比較營收與費用的成長速度。

例：2026 Q2 → Q3，營收 $+46.7\%$、費用 $+77.5\%$，費用成長較快，所以主指標由 2.08x 降至 1.72x，差約 −0.36x、相對變化 −17.3%。首尾的「4.3 倍」則是期末比值除以期初比值，不是期末每美元費用對應 4.3 美元營收。所有衍生值皆以未四捨五入的數值計算。

### 4.3 視覺化與互動設計

設計從閱讀任務出發：用位置與長度比較數量，用顏色區分類別，再以連動選取串起兩張圖。

- **趨勢用折線，金額用並列柱。** 季度有先後順序，折線適合追蹤上升、下降與轉折。營收和費用不是同一總量的兩個部分，因此採並列柱、共用零起點，直接比較大小。比值圖也保留零起點與費用等於營收的參考線，讓變化幅度有基準。
- **對數模式改用點。** 線性尺度適合比較絕對金額，但早期小值會被後期大值壓縮。對數尺度可展開早期差異，卻沒有零起點，柱長也不再與金額成正比；改用點的位置讀值，可避免把兩倍高誤讀成兩倍金額。兩種尺度保留切換，各自支援不同的比較方式。
- **顏色表示資料，外框表示選取。** 藍色固定代表營收、橘色固定代表費用，比值用中性色。若選取也改成橘色，就會與費用混淆；改用外框，既能標示選取，又保留原本的顏色意義。兩圖季度位置對齊、選取同步更新，減少重新尋找同一季的負擔。
- **關鍵結論直接顯示。** 首尾與最新兩季摘要同時顯示；選取區間的比值差與成長率也不藏在 tooltip 裡，讀者不必逐點滑過或記住前一個數字才能比較。tooltip 補充細節；小螢幕則可水平捲動，保留標籤大小。

| 視圖 | 形式 | 互動 |
|---|---|---|
| 頁首摘要 | 首尾改善、最新兩季變化 | 固定呈現兩個時間範圍，作為探索其他區間時的背景 |
| 原圖 | 新聞引用的招股書圖表 | 按鈕展開或收起，方便前後對照 |
| 控制列 | 指標切換、比較季選單、「最新兩季」「首尾」 | 比較季變更同步更新兩圖與表格；指標切換更新圖 1 |
| 圖 1 趨勢 | 七季折線 + 參考線 | 預設為營收／費用，可切換輔助費用占比；點資料點選擇比較季；滑過顯示金額與兩種比值 |
| 兩季比較 | 表格 + 結論句 | 依選取的兩季自動更新 |
| 圖 2 金額 | 線性並列柱／對數點圖 | 切換尺度；點柱或點選擇比較季 |
| 網址 | `?m=orig&q=2025Q1,2026Q3&scale=log&orig=1` | 重新整理或分享連結都能回到同一狀態 |

### 4.4 程式架構

分工：**Python 負責計算，Vue 管狀態，D3.js 負責所有視圖的繪製。**

| 檔案 | 內容 |
|---|---|
| `prepare_data.py` | 讀 `data/quarterly.csv`，計算並驗證，輸出 `data/calculated.csv`（每季兩種比值）與 `data/pairs.csv`（任意兩季的成長率、比值差與比值變化倍數，共 21 對） |
| `src/metrics.js` | 讀取上述 CSV；兩種指標的標籤、格式與參考線 |
| `src/App.vue` | 狀態（指標、比較季、尺度、原圖開關）、網址同步、比較表、版面 |
| `src/components/TrendChart.vue` | 圖 1（D3） |
| `src/components/AmountChart.vue` | 圖 2（D3） |
| `src/tooltip.js`、`src/style.css` | 共用 tooltip（沿用 HW2）、色票與樣式 |
| `tests/check_metrics.mjs` | 確認網頁讀到的數值正確 |

### 4.5 執行

Python 用 [uv](https://docs.astral.sh/uv/) 執行（只用標準函式庫），網頁建議使用 Node.js 22.12 以上（亦支援 20.19 以上的 20.x 版本）：

```bash
cd 1151VIS-HW3-415085023-LiYingCHEN
uv run prepare_data.py   # 計算資料（= npm run data）
npm install
npm run dev              # 開發伺服器，預設 http://localhost:5173/
npm run check            # 驗證數值
npm run build            # 打包到 dist/，npm run preview 預覽
```

### 4.6 建立 GitHub repository、上傳與共享

**(1) 建立 repository，Visibility 設為 Public**

```bash
gh repo create 1151VIS-HW3-415085023-LiYingCHEN --public --source=. --remote=origin
```

若用網頁操作：GitHub 右上角 **+ → New repository** → Repository name 填 `1151VIS-HW3-415085023-LiYingCHEN` → Visibility 選 **Public** → Create repository。

**(2) .gitignore**

GitHub 建立 repo 時的 .gitignore 範本清單沒有「HTML」這個選項，因此沿用 HW1、HW2 自行撰寫的 `.gitignore`，排除 `node_modules/`、`dist/`、`.venv/`、`.DS_Store`、編輯器設定等。

**(3) 上傳專案**

```bash
git init
git add .
git commit -m "HW3: interactive redesign of Anthropic compute-cost chart with Vue 3 + D3.js"
git push -u origin master
```

**(4) 共享給 cchu.fju@gmail.com**

1. 進入 repo 頁面 → **Settings** → 左側 **Access → Collaborators**
2. 按 **Add people**，輸入 `cchu.fju@gmail.com` → 選取 → **Add … to this repository**
3. 對方按 Accept invitation 後即出現在 Collaborators 清單

**(5) 部署到 GitHub Pages**

`.github/workflows/deploy.yml` 在每次推到 `master` 時先驗證數值、再 build，並把 `dist/` 發佈到 GitHub Pages（Settings → Pages → Source 選 GitHub Actions）。

### 4.7 螢幕錄影、擷取關鍵畫面與上傳 YouTube

**錄影腳本（約 2 分鐘）**

1. 開啟 GitHub Pages 網址，說明新聞與資料。
2. 展開原圖，說明核心問題是每美元費用對應多少營收；「4.3x」是首尾比值之比，原圖也已畫出末季回落。
3. 說明改圖保留原指標，補充指標定義、兩種時間範圍與各自的成長率；財務比值不能單獨證明技術效率提升。
4. 圖 1 預設比較首尾：0.40x → 1.72x，期末約為期初的 4.3 倍。說明 1x 參考線僅比較營收與這一項費用。
5. 按「最新兩季」：2.08x → 1.72x，比值下降 17.3%；比較表顯示營收 +46.7%、費用 +77.5%，費用成長較快。
6. 圖 2：先看零起點的並列柱，再切到對數點圖，說明相同距離代表相同倍數、對數軸沒有零起點。
7. 在金額圖依序選取 2026 Q1、Q2，再回到圖 1 看同步結果；切回最新兩季與輔助費用占比，說明它是另一種閱讀角度。
8. 切回主指標與線性尺度，展開資料表；重新整理網頁，確認網址保留比較狀態。最後回到頁首與首尾比較。

**錄製與上傳**

1. 使用 Playwright 操作本機網頁並錄影，輸出 `submission/VIS_HW3_demo.mp4`（約 2 分 10 秒、1920 × 1080、繁體中文字幕、無旁白）；另有 `VIS_HW3_demo.zh-TW.srt` 字幕檔。專案截圖存成 `screenshot.png`。`submission/` 為本機錄製產物，已由 `.gitignore` 排除，影片另外上傳 YouTube。
2. 互動展示影片已上傳至 YouTube，連結見第 3 節。
3. 以 `git commit` / `git push` 將程式、截圖與 README 同步到 repo，再確認 GitHub Pages 可正常開啟。繳交文件由同一份 README 內容匯出，確保截圖、GitHub、YouTube 連結與製作流程一致。

### 4.8 資料來源與解讀範圍

- TechCrunch，2026-11-03：<https://techcrunch.com/2026/11/03/anthropic-is-still-grappling-with-the-economics-of-compute/>
- Anthropic S-1/A，2026-11-02（第 161 頁為季度數據，第 147–148 頁為費用定義）：<https://www.sec.gov/Archives/edgar/data/2130357/000162828026068676/anthropicpbc-sx1ax1.htm>
- 原圖：<https://www.sec.gov/Archives/edgar/data/2130357/000162828026068676/mda3e.jpg>，著作權屬 Anthropic，僅供本作業評論比較

費用是公司層級的算力與基礎設施費用（含研發、模型開發、客戶服務、內部使用與折舊），不等於單次推論成本或現金支出。營收／費用同時受分子與分母影響，單看比值無法區分技術效率、定價、業務組合等因素。1x 參考線只比較此項費用與營收，不代表公司整體損益兩平。程式碼以 MIT 授權（見 `LICENSE`）。
