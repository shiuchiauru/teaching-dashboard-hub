import Link from "next/link";
import dashboardData from "../dashboards.json";

type Dashboard = {
  id: string;
  title: string;
  subject: string;
  grade: string;
  unit: string;
  route: string;
  coverImage: string;
  description: string;
  tags: string[];
  youtubeUrl: string;
  status: "published" | "draft";
};

const BASE_PATH = "/teaching-dashboard-hub";
const dashboards = dashboardData as Dashboard[];
const publishedDashboards = dashboards.filter((dashboard) => dashboard.status === "published");

export default function HubPage() {
  return (
    <main className="hub-shell">
      <header className="hub-hero">
        <p className="eyebrow">TEACHING DASHBOARD HUB</p>
        <h1>教學駕駛艙總倉庫</h1>
        <p>集中管理可投影、可用平板操作、可互動與可評量的課堂駕駛艙。未來新增作品時，只要更新駕駛艙清單，首頁就會自動產生入口。</p>
        <span className="hub-count">目前收錄 {publishedDashboards.length} 個教學駕駛艙</span>
      </header>

      <section className="hub-section">
        <p className="chalk-label">駕駛艙目錄</p>
        <div className="dashboard-list">
          {publishedDashboards.map((dashboard) => (
            <Link className="dashboard-card" href={dashboard.route} key={dashboard.id}>
              <img src={`${BASE_PATH}${dashboard.coverImage}`} alt={`${dashboard.title}教學駕駛艙封面`} width={1920} height={1080} />
              <h2>{dashboard.title}</h2>
              <p>{dashboard.grade}，{dashboard.unit}。{dashboard.description}</p>
              <div className="dashboard-tags">{dashboard.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              <span className="open-label">開啟駕駛艙 →</span>
            </Link>
          ))}
        </div>
        <aside className="hub-note">每個單元使用獨立的 <strong>dashboards／單元代號</strong> 頁面與素材資料夾，避免不同駕駛艙互相覆蓋。</aside>
      </section>
    </main>
  );
}