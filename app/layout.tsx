import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "教學駕駛艙總倉庫",
  description: "集中管理徐巧茹老師的互動式教學駕駛艙，包含簡報、資訊圖表、形成性評量與課堂工具。",
  icons: {
    icon: "/teaching-dashboard-hub/favicon.png",
    shortcut: "/teaching-dashboard-hub/favicon.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}