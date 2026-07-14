# 駕駛艙管理方式

## 命名規則

- 使用小寫英文、數字與連字號，例如 `ep06-hometown-stories`。
- 每個駕駛艙有獨立頁面資料夾，避免彼此覆蓋。

## 建議結構

```text
app/dashboards/<代號>/page.tsx
assets/<代號>/
public/media/<代號>/
```

## 上架檢查

1. 確認手機、平板與電腦版面可自動縮放。
2. 確認簡報、資訊圖表、影片與互動工具可開啟。
3. 在 `dashboards.json` 登記名稱、路徑、學科與年級。
4. 在首頁新增入口卡片。
5. 更新 `GitHub上傳紀錄.md`。
6. 推送至 `main`，等待 GitHub Pages 部署完成。
