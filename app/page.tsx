import Link from "next/link";

export default function HubPage() {
  return (
    <main className="hub-shell">
      <header className="hub-hero">
        <p className="eyebrow">TEACHING DASHBOARD HUB</p>
        <h1>教學駕駛艙總倉庫</h1>
        <p>集中管理可投影、可互動、可評量的課堂駕駛艙。每個單元保留教材素材、互動設計與部署紀錄，未來新增作品會持續收錄在這裡。</p>
        <span className="hub-count">目前收錄 1 個教學駕駛艙</span>
      </header>
      <section className="hub-section">
        <p className="chalk-label">駕駛艙目錄</p>
        <div className="dashboard-list">
          <Link className="dashboard-card" href="/dashboards/ep06-hometown-stories">
            <img src="/teaching-dashboard-hub/media/slides/slide-01.jpg" alt="家鄉的故事教學駕駛艙封面" width={1920} height={1080} />
            <h2>家鄉的故事</h2>
            <p>國小社會 3 下，第 6 單元第 1 課。包含 NotebookLM 簡報、橫式資訊圖表、互動視覺化、形成性評量與課堂工具。</p>
            <div className="dashboard-tags"><span>社會</span><span>三年級</span><span>黑板粉筆風</span><span>教師／學生模式</span></div>
            <span className="open-label">開啟駕駛艙 →</span>
          </Link>
        </div>
        <aside className="hub-note">未來新增作品時，將沿用 <strong>dashboards／單元代號</strong> 的方式集中管理，首頁會同步增加入口。</aside>
      </section>
    </main>
  );
}
