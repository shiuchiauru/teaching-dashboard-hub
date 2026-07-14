"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

type Mode = "teacher" | "student";
type Question = { prompt: string; options: string[]; answer: number; explanation: string };
type Focus = {
  short: string; title: string; subtitle: string; concepts: string[]; examples: string;
  slides: number[]; infographic: string; vizPrompt: string;
  vizSteps: { label: string; detail: string }[]; questions: Question[]; teacherTip: string;
};

const lessons: Focus[] = [
  {
    short: "開墾與產業", title: "先民開墾與在地產業", subtitle: "從水圳、技藝學習，看見先民如何改變家鄉。",
    concepts: ["水圳把水送進農田", "技藝可以學習與傳授", "產業發展能增加收入"],
    examples: "郭錫瑠父子興建瑠公圳；洪鴦推廣藺草編織。", slides: [1, 2, 3],
    infographic: "/teaching-dashboard-hub/media/infographics/資訊圖表_01_先民開墾與在地產業.jpg",
    vizPrompt: "點選三個步驟，觀察先民的行動如何帶動家鄉發展。",
    vizSteps: [
      { label: "發現需要", detail: "早期荒地缺少灌溉水源，農民難以種植稻米。" },
      { label: "採取行動", detail: "郭錫瑠招募人員興建水圳；洪鴦學習並傳授藺草編織。" },
      { label: "帶來改變", detail: "農田產量增加，編織品帶動苑裡與大甲的地方發展。" },
    ],
    questions: [
      { prompt: "早期農田缺水時，郭錫瑠用什麼方法改善？", options: ["興建水圳", "搬走農田", "停止種稻", "改建博物館"], answer: 0, explanation: "水圳是灌溉用的水道，可以把水送到農田。" },
      { prompt: "洪鴦傳授藺草編織後，為地方帶來什麼改變？", options: ["收入增加、產業發展", "水圳消失", "農田變少", "停止技藝學習"], answer: 0, explanation: "編織品受到喜愛並銷售到海外，增加婦女收入，也帶動地方發展。" },
    ],
    teacherTip: "請學生用「需要—行動—改變」三句話，分別說明瑠公圳與藺草編織。",
  },
  {
    short: "教育推廣", title: "先民對教育的推廣", subtitle: "一個人的學習轉變，也能成為家鄉長久的力量。",
    concepts: ["同伴激勵能改變態度", "努力學習可以累積能力", "教育能影響更多人"],
    examples: "陳維英受到同伴激勵後努力讀書，後來一生投入教育。", slides: [4, 5],
    infographic: "/teaching-dashboard-hub/media/infographics/資訊圖表_02_先民對教育的推廣.jpg",
    vizPrompt: "依序點選陳維英的學習歷程，找出轉變的關鍵。",
    vizSteps: [
      { label: "起初", detail: "陳維英小時候並不喜歡讀書。" },
      { label: "受到激勵", detail: "同伴的激勵讓他決定認真學習。" },
      { label: "持續努力", detail: "他努力成為學者，累積了豐富學問。" },
      { label: "回饋家鄉", detail: "他一生致力教育，影響臺灣北部許多讀書人。" },
    ],
    questions: [
      { prompt: "陳維英開始認真讀書的重要原因是什麼？", options: ["受到同伴激勵", "得到水圳", "學會編織", "參觀吊橋"], answer: 0, explanation: "他受到同伴激勵後，改變態度並發憤讀書。" },
      { prompt: "陳維英對家鄉最重要的貢獻是哪一項？", options: ["推廣教育", "興建水圳", "販賣湯圓", "製作琉璃珠"], answer: 0, explanation: "他一生投入教育，讓許多人有學習的機會。" },
    ],
    teacherTip: "請學生分享一次「被別人鼓勵後願意努力」的經驗，再連結陳維英的故事。",
  },
  {
    short: "傳說與自然", title: "傳說故事與大自然", subtitle: "從地形與故事認識家鄉，也學會分辨傳說與史實。",
    concepts: ["傳說常與自然環境有關", "傳說不一定是歷史事實", "故事能傳達生活道理"],
    examples: "半屏山傳說用被吃掉一半的山形，提醒人們不要貪心。", slides: [6, 7],
    infographic: "/teaching-dashboard-hub/media/infographics/資訊圖表_03_傳說故事與大自然.jpg",
    vizPrompt: "點選線索，看看半屏山傳說同時告訴我們哪些事。",
    vizSteps: [
      { label: "自然線索", detail: "半屏山特殊的山形，成為故事想像的來源。" },
      { label: "故事線索", detail: "仙人化身老人賣湯圓，尋找善良誠實的徒弟。" },
      { label: "生活道理", detail: "故事提醒人們誠實並且不要貪心。" },
      { label: "查證提醒", detail: "傳說可能與歷史事實不同，也可能不曾發生。" },
    ],
    questions: [
      { prompt: "下列哪一項最符合傳說故事的特色？", options: ["可能與史實不同", "一定完全真實", "只能用文字流傳", "與家鄉無關"], answer: 0, explanation: "傳說年代久遠，可能與歷史事實不同，也可能不曾發生。" },
      { prompt: "半屏山傳說主要提醒我們什麼？", options: ["不要貪心", "不要讀書", "不要耕種", "不要參觀博物館"], answer: 0, explanation: "善良的年輕人誠實付費，故事提醒人們不要貪心。" },
    ],
    teacherTip: "在黑板畫兩欄：「故事告訴我」與「還需要查證」，練習媒體與史料判讀。",
  },
  {
    short: "傳說與祭儀", title: "傳說與祭典和生活", subtitle: "傳說不只解釋由來，也保存族群與自然相處的智慧。",
    concepts: ["傳說能說明祭典由來", "月亮圓缺可作為生活依據", "感恩自然是重要提醒"],
    examples: "布農族射日傳說連結月亮圓缺、耕種與祭祀。", slides: [8, 9],
    infographic: "/teaching-dashboard-hub/media/infographics/資訊圖表_04_傳說與祭典和生活.jpg",
    vizPrompt: "依序點選故事轉折，理解傳說如何連結族人的生活。",
    vizSteps: [
      { label: "兩個太陽", detail: "傳說中天空有兩個太陽輪流出現，沒有日夜之分。" },
      { label: "父親射日", detail: "父親因孩子被晒死，出發尋找太陽並射傷其中一個。" },
      { label: "懂得感恩", detail: "太陽提醒人們依靠自然生活，也要表達感謝。" },
      { label: "生活依據", detail: "受傷的太陽成為月亮，族人依月亮圓缺安排耕種與祭祀。" },
    ],
    questions: [
      { prompt: "射日傳說中，布農族人用什麼作為耕種與祭祀的依據？", options: ["月亮圓缺", "湯圓數量", "水圳長度", "博物館樓層"], answer: 0, explanation: "族人從此將月亮圓缺作為耕種與舉行祭祀的依據。" },
      { prompt: "射日傳說提醒人們對自然抱持什麼態度？", options: ["感恩", "貪心", "忽視", "浪費"], answer: 0, explanation: "故事提醒人們生活依靠自然，因此要懂得感恩。" },
    ],
    teacherTip: "把焦點放在「依靠自然、表達感謝」及月亮圓缺與生活的關係。",
  },
  {
    short: "工藝傳承", title: "傳統工藝創新傳承", subtitle: "讓老技藝走進課程、建築與博物館，延續家鄉文化。",
    concepts: ["工藝承載文化意義", "課程能傳授技術", "現代設計能讓文化被看見"],
    examples: "排灣族琉璃珠課程與山川琉璃吊橋，讓傳統文化有新生命。", slides: [10, 11],
    infographic: "/teaching-dashboard-hub/media/infographics/資訊圖表_05_傳統工藝創新傳承.jpg",
    vizPrompt: "點選文化傳承循環，思考傳統工藝如何延續下去。",
    vizSteps: [
      { label: "理解意義", detail: "琉璃珠有不同名字與意義，也可作為傳家寶、聘禮與飾品。" },
      { label: "學習技藝", detail: "透過技藝課程，讓更多人接觸文化並學習製作方法。" },
      { label: "創新應用", detail: "山川琉璃吊橋把琉璃珠運用在現代建築裝飾中。" },
      { label: "分享故事", detail: "建築、展覽與博物館讓更多人認識家鄉文化。" },
    ],
    questions: [
      { prompt: "下列哪一種做法有助於傳承琉璃珠文化？", options: ["開設技藝課程", "停止介紹故事", "不讓人參觀", "丟棄傳統工藝"], answer: 0, explanation: "技藝課程能讓更多人接觸文化，並傳承重要的製作技術。" },
      { prompt: "山川琉璃吊橋如何讓傳統文化有新生命？", options: ["把琉璃珠運用在建築", "把月亮變成太陽", "興建水圳", "販賣藺草"], answer: 0, explanation: "吊橋以琉璃珠裝飾並介紹傳說，讓遊客認識排灣族文化。" },
    ],
    teacherTip: "請學生找出生活中「傳統元素的新用法」，並說明它如何幫助文化傳承。",
  },
];

const colors = [
  { value: "#fff7d6", label: "米白" }, { value: "#ffd95a", label: "黃色" },
  { value: "#8bd3ff", label: "淡藍" }, { value: "#ff9696", label: "粉紅" },
  { value: "#80e6a5", label: "綠色" },
];

const formatTime = (total: number) => `${Math.floor(total / 60).toString().padStart(2, "0")}:${(total % 60).toString().padStart(2, "0")}`;
function youtubeId(value: string) {
  if (!value.trim()) return "";
  try {
    const url = new URL(value.trim());
    if (url.hostname === "youtu.be") return url.pathname.slice(1).split("/")[0];
    if (url.hostname.includes("youtube.com")) {
      if (url.searchParams.get("v")) return url.searchParams.get("v") ?? "";
      const parts = url.pathname.split("/").filter(Boolean);
      const marker = parts.findIndex((part) => part === "embed" || part === "shorts");
      return marker >= 0 ? parts[marker + 1] ?? "" : "";
    }
  } catch { return ""; }
  return "";
}

export default function Home() {
  const [mode, setMode] = useState<Mode>("teacher");
  const [lessonIndex, setLessonIndex] = useState(0);
  const [slideIndex, setSlideIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [toolsOpen, setToolsOpen] = useState(false);
  const [seatMin, setSeatMin] = useState(1);
  const [seatMax, setSeatMax] = useState(28);
  const [pickedSeat, setPickedSeat] = useState<number | null>(null);
  const [timerTotal, setTimerTotal] = useState(180);
  const [remaining, setRemaining] = useState(180);
  const [running, setRunning] = useState(false);
  const [drawingOpen, setDrawingOpen] = useState(false);
  const [brushColor, setBrushColor] = useState(colors[0].value);
  const [brushSize, setBrushSize] = useState(5);
  const [eraser, setEraser] = useState(false);
  const [youtubeDraft, setYoutubeDraft] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [youtubeMessage, setYoutubeMessage] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const lastPoint = useRef({ x: 0, y: 0 });
  const lesson = lessons[lessonIndex];
  const slide = lesson.slides[slideIndex] ?? lesson.slides[0];
  const videoId = useMemo(() => youtubeId(youtubeUrl), [youtubeUrl]);

  useEffect(() => {
    const savedMode = localStorage.getItem("ep06-mode") as Mode | null;
    const min = Number(localStorage.getItem("ep06-seat-min"));
    const max = Number(localStorage.getItem("ep06-seat-max"));
    const savedYoutube = localStorage.getItem("ep06-youtube") ?? "";
    if (savedMode === "teacher" || savedMode === "student") setMode(savedMode);
    if (Number.isInteger(min) && min > 0) setSeatMin(min);
    if (Number.isInteger(max) && max >= (min || 1)) setSeatMax(max);
    setYoutubeDraft(savedYoutube); setYoutubeUrl(savedYoutube);
  }, []);
  useEffect(() => localStorage.setItem("ep06-mode", mode), [mode]);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setRemaining((value) => {
      if (value <= 1) { setRunning(false); return 0; }
      return value - 1;
    }), 1000);
    return () => window.clearInterval(id);
  }, [running]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (drawingOpen || target?.tagName === "INPUT" || target?.tagName === "TEXTAREA") return;
      if (event.key === "ArrowLeft") setSlideIndex((value) => Math.max(0, value - 1));
      if (event.key === "ArrowRight") setSlideIndex((value) => Math.min(lesson.slides.length - 1, value + 1));
    };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [drawingOpen, lesson.slides.length]);
  useEffect(() => {
    if (!drawingOpen || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(window.innerWidth * ratio); canvas.height = Math.round(window.innerHeight * ratio);
      canvas.style.width = `${window.innerWidth}px`; canvas.style.height = `${window.innerHeight}px`;
      canvas.getContext("2d")?.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize(); window.addEventListener("resize", resize); return () => window.removeEventListener("resize", resize);
  }, [drawingOpen]);

  function changeLesson(index: number) { setLessonIndex(index); setSlideIndex(0); setStepIndex(0); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function setSeatRange(min: number, max: number) {
    const safeMin = Number.isFinite(min) ? Math.max(1, Math.min(999, min)) : seatMin;
    const safeMax = Number.isFinite(max) ? Math.max(safeMin, Math.min(999, max)) : seatMax;
    setSeatMin(safeMin); setSeatMax(safeMax);
    localStorage.setItem("ep06-seat-min", String(safeMin)); localStorage.setItem("ep06-seat-max", String(safeMax));
  }
  function pickSeat() {
    const count = seatMax - seatMin + 1; let next = seatMin + Math.floor(Math.random() * count);
    if (count > 1 && next === pickedSeat) next = seatMin + ((next - seatMin + 1) % count);
    setPickedSeat(next);
  }
  function setTimer(seconds: number) { setRunning(false); setTimerTotal(seconds); setRemaining(seconds); }
  function saveYoutube() {
    const value = youtubeDraft.trim();
    if (value && !youtubeId(value)) { setYoutubeMessage("請輸入有效的 YouTube 網址。"); return; }
    setYoutubeUrl(value); localStorage.setItem("ep06-youtube", value);
    setYoutubeMessage(value ? "網址已儲存，現在會顯示影片。" : "已清除網址，恢復暫時圖片。");
  }
  const point = (event: ReactPointerEvent<HTMLCanvasElement>) => ({ x: event.clientX, y: event.clientY });
  function startDraw(event: ReactPointerEvent<HTMLCanvasElement>) { drawing.current = true; lastPoint.current = point(event); event.currentTarget.setPointerCapture(event.pointerId); }
  function moveDraw(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return; const context = canvasRef.current?.getContext("2d"); if (!context) return;
    const next = point(event); context.save(); context.globalCompositeOperation = eraser ? "destination-out" : "source-over";
    context.strokeStyle = brushColor; context.lineWidth = eraser ? brushSize * 4 : brushSize; context.lineCap = "round"; context.lineJoin = "round";
    context.beginPath(); context.moveTo(lastPoint.current.x, lastPoint.current.y); context.lineTo(next.x, next.y); context.stroke(); context.restore(); lastPoint.current = next;
  }
  function stopDraw(event: ReactPointerEvent<HTMLCanvasElement>) { drawing.current = false; if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); }
  function clearCanvas() {
    const canvas = canvasRef.current; const context = canvas?.getContext("2d"); if (!canvas || !context) return;
    context.save(); context.setTransform(1, 0, 0, 1, 0, 0); context.clearRect(0, 0, canvas.width, canvas.height); context.restore();
  }

  return (
    <main className="site-shell">
      <header className="topbar">
        <div><p className="eyebrow">國小社會 3 下｜第 6 單元第 1 課</p><h1>家鄉的故事・教學駕駛艙</h1><p className="header-note">從先民的努力、家鄉傳說到文化傳承，一站完成教學與檢核。</p></div>
        <div className="mode-switch" aria-label="模式切換">
          <button className={mode === "teacher" ? "active" : ""} onClick={() => setMode("teacher")}>教師模式</button>
          <button className={mode === "student" ? "active" : ""} onClick={() => setMode("student")}>學生模式</button>
        </div>
      </header>

      <nav className="focus-nav" aria-label="五個教學重點">
        {lessons.map((item, index) => <button key={item.title} className={lessonIndex === index ? "active" : ""} onClick={() => changeLesson(index)}><span>{String(index + 1).padStart(2, "0")}</span>{item.short}</button>)}
      </nav>

      <section className="lesson-heading">
        <div className="lesson-number">{lessonIndex + 1}</div>
        <div><p className="chalk-label">本節教學重點</p><h2>{lesson.title}</h2><p>{lesson.subtitle}</p></div>
        <div className="mode-status">目前：{mode === "teacher" ? "教師模式" : "學生模式"}</div>
      </section>

      <section className="concept-strip">{lesson.concepts.map((concept) => <span key={concept}>{concept}</span>)}<p>{lesson.examples}</p></section>

      <div className="learning-grid">
        <section className="chalk-card slide-card">
          <div className="card-heading"><div><p className="chalk-label">NotebookLM 簡報</p><h3>手動切換投影片</h3></div><span>第 {slideIndex + 1}／{lesson.slides.length} 張</span></div>
          <div className="slide-stage"><img key={slide} src={`/teaching-dashboard-hub/media/slides/slide-${String(slide).padStart(2, "0")}.jpg`} alt={`${lesson.title}，投影片第 ${slideIndex + 1} 張`} width={1920} height={1080} /></div>
          <div className="slide-controls">
            <button disabled={slideIndex === 0} onClick={() => setSlideIndex((value) => value - 1)}>← 上一頁</button>
            <div className="slide-dots">{lesson.slides.map((item, index) => <button key={item} className={slideIndex === index ? "active" : ""} onClick={() => setSlideIndex(index)} aria-label={`切換到第 ${index + 1} 張`}>{index + 1}</button>)}</div>
            <button disabled={slideIndex === lesson.slides.length - 1} onClick={() => setSlideIndex((value) => value + 1)}>下一頁 →</button>
          </div>
          <p className="keyboard-hint">也可使用鍵盤方向鍵手動切換，不會自動播放。</p>
        </section>

        <section className="chalk-card interaction-card">
          <div className="card-heading"><div><p className="chalk-label">互動視覺化</p><h3>概念路徑</h3></div><span>點選探索</span></div>
          <p className="viz-prompt">{lesson.vizPrompt}</p>
          <div className="viz-steps">{lesson.vizSteps.map((step, index) => <button key={step.label} className={stepIndex === index ? "active" : ""} onClick={() => setStepIndex(index)}><span>{index + 1}</span>{step.label}</button>)}</div>
          <div className="viz-detail" aria-live="polite"><strong>{lesson.vizSteps[stepIndex].label}</strong><p>{lesson.vizSteps[stepIndex].detail}</p></div>

          <div className="assessment-heading"><div><p className="chalk-label">形成性評量</p><h3>我學會了嗎？</h3></div>{mode === "teacher" && <button className="text-button" onClick={() => setAnswers({})}>重設全部作答</button>}</div>
          <div className="question-list">{lesson.questions.map((question, qIndex) => {
            const key = `${lessonIndex}-${qIndex}`; const selected = answers[key]; const answered = selected !== undefined;
            return <article className="question" key={question.prompt}>
              <p><span>Q{qIndex + 1}</span>{question.prompt}</p>
              <div className="options">{question.options.map((option, oIndex) => {
                const correct = oIndex === question.answer; const chosen = answered && selected === oIndex;
                const style = chosen ? correct ? "correct" : "wrong" : mode === "teacher" && correct ? "teacher-answer" : "";
                return <button key={option} className={style} onClick={() => setAnswers((old) => ({ ...old, [key]: oIndex }))}>{option}</button>;
              })}</div>
              {answered && <div className={selected === question.answer ? "feedback correct" : "feedback wrong"} aria-live="polite"><strong>{selected === question.answer ? "答對了！" : "再想一想。"}</strong><p>{question.explanation}</p></div>}
              {mode === "teacher" && !answered && <p className="answer-key">教師答案：{question.options[question.answer]}</p>}
            </article>;
          })}</div>
          {mode === "teacher" && <aside className="teacher-tip"><strong>教學提示</strong><p>{lesson.teacherTip}</p></aside>}
        </section>
      </div>

      <section className="chalk-card infographic-card">
        <div className="card-heading"><div><p className="chalk-label">資訊圖表</p><h3>{lesson.title}</h3></div><span>1920 × 1080 JPG</span></div>
        <img src={lesson.infographic} alt={`${lesson.title}資訊圖表`} width={1920} height={1080} loading="lazy" />
      </section>

      <section className="resource-section">
        <div className="section-title"><p className="chalk-label">學生自學區</p><h2>影片總覽與延伸教學</h2></div>
        <div className="resource-grid">
          <article className="chalk-card video-card">
            <div className="card-heading"><div><p className="chalk-label">NotebookLM</p><h3>學生自學影片總覽</h3></div><span>本單元完整複習</span></div>
            <video controls preload="metadata" poster="/teaching-dashboard-hub/media/slides/slide-01.jpg"><source src="/teaching-dashboard-hub/media/video/NotebookLM_學生自學影片總覽.mp4" type="video/mp4" />您的瀏覽器不支援影片播放。</video>
          </article>
          <article className="chalk-card video-card youtube-card">
            <div className="card-heading"><div><p className="chalk-label">教學影片</p><h3>YouTube 延伸影片</h3></div><span>{videoId ? "已連結" : "等待網址"}</span></div>
            {videoId ? <div className="youtube-frame"><iframe src={`https://www.youtube-nocookie.com/embed/${videoId}`} title="YouTube 教學影片" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /></div> :
              <div className="youtube-placeholder"><img src="/teaching-dashboard-hub/media/slides/slide-01.jpg" alt="YouTube 教學影片暫時封面" width={1920} height={1080} /><div><strong>教學影片尚未提供</strong><p>請稍後在教師模式貼上 YouTube 教學影片網址。</p></div></div>}
            {mode === "teacher" && <div className="youtube-settings"><label htmlFor="youtube-url">YouTube 教學影片網址</label><div><input id="youtube-url" type="url" value={youtubeDraft} onChange={(event) => setYoutubeDraft(event.target.value)} placeholder="https://www.youtube.com/watch?v=..." /><button onClick={saveYoutube}>儲存網址</button></div><p>{youtubeMessage || "未輸入網址前只顯示暫時圖片，不會載入 YouTube 播放器。"}</p></div>}
          </article>
        </div>
      </section>

      <button className="utility-trigger" onClick={() => setToolsOpen((value) => !value)} aria-expanded={toolsOpen}>教室工具</button>
      {toolsOpen && <aside className="utility-panel" aria-label="右側教室工具面板">
        <div className="utility-header"><strong>教室工具</strong><button onClick={() => setToolsOpen(false)}>關閉</button></div>
        <section><p className="chalk-label">抽籤</p><h3>座號抽籤</h3>
          {mode === "teacher" ? <div className="seat-range"><label>起始座號<input type="number" min="1" max="999" value={seatMin} onChange={(e) => setSeatRange(Number(e.target.value), seatMax)} /></label><label>最後座號<input type="number" min={seatMin} max="999" value={seatMax} onChange={(e) => setSeatRange(seatMin, Number(e.target.value))} /></label></div> : <p className="range-note">全班座號範圍：{seatMin}～{seatMax}</p>}
          <div className="seat-result" aria-live="polite">{pickedSeat ?? "？"}</div><button className="primary-button" onClick={pickSeat}>抽一個座號</button>
        </section>
        <section><p className="chalk-label">計時器</p><h3>課堂倒數</h3><div className={`timer-display ${remaining === 0 ? "done" : ""}`} aria-live="polite">{formatTime(remaining)}</div>
          <div className="timer-presets">{[60, 180, 300].map((seconds) => <button key={seconds} onClick={() => setTimer(seconds)}>{seconds / 60} 分</button>)}</div>
          <div className="timer-actions"><button className="primary-button" onClick={() => remaining > 0 && setRunning((value) => !value)}>{running ? "暫停" : "開始"}</button><button onClick={() => { setRunning(false); setRemaining(timerTotal); }}>重設</button></div>
        </section>
      </aside>}

      <button className="draw-trigger" onClick={() => setDrawingOpen(true)} aria-label="開啟畫筆工具">畫筆</button>
      {drawingOpen && <><canvas ref={canvasRef} className="drawing-canvas" onPointerDown={startDraw} onPointerMove={moveDraw} onPointerUp={stopDraw} onPointerCancel={stopDraw} />
        <aside className="drawing-toolbar" aria-label="左側畫筆工具列"><strong>畫筆工具</strong><div className="color-tools">{colors.map((color) => <button key={color.value} className={brushColor === color.value && !eraser ? "active" : ""} style={{ backgroundColor: color.value }} onClick={() => { setBrushColor(color.value); setEraser(false); }} aria-label={`${color.label}畫筆`} />)}</div>
          <label>粗細<input type="range" min="2" max="18" value={brushSize} onChange={(event) => setBrushSize(Number(event.target.value))} /></label><button className={eraser ? "active" : ""} onClick={() => setEraser((value) => !value)}>橡皮擦</button><button onClick={clearCanvas}>清除全部</button><button className="close-drawing" onClick={() => setDrawingOpen(false)}>關閉畫筆</button>
        </aside></>}

      <footer><p>內容依據：國小社會 3 下，第 6 單元第 1 課〈家鄉的故事〉。</p></footer>
    </main>
  );
}
