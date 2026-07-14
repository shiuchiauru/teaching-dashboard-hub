# 教學駕駛艙總倉庫

集中管理徐巧茹老師的互動式教學駕駛艙，並透過 GitHub Pages 自動發布。

## 已收錄的駕駛艙

- 六上社會第六單元：家鄉故事與傳說
  - 網頁路徑：`/dashboards/ep06-hometown-stories/`
  - 原始碼：`app/dashboards/ep06-hometown-stories/`
  - 教學素材：`assets/ep06-hometown-stories/`

## 新增駕駛艙

每個新駕駛艙使用獨立代號，將頁面放進 `app/dashboards/<代號>/`，素材放進 `public/media/<代號>/` 或 `assets/<代號>/`，並同步更新首頁與 `dashboards.json`。

推送至 `main` 分支後，GitHub Actions 會自動建置並部署到 GitHub Pages。
