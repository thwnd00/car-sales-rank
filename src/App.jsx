import { useState, useRef, useEffect } from "react";

// ── Constants ─────────────────────────────────────────────────────────────────
const MONTHS = ["1월","2월","3월","4월","5월","6월","7월","8월","9월","10월","11월","12월"];
const YEARS = [2023, 2024, 2025, 2026];
const MEDAL = ["🥇","🥈","🥉"];
const SEGMENTS = ["대형세단","중형세단","준중형세단","소형세단","대형SUV","중형SUV","소형SUV","미니밴","경차","픽업트럭"];
const BRANDS_DOM = ["현대","기아","제네시스","쉐보레","르노","KG모빌리티"];
const BRANDS_IMP = ["BMW","벤츠","아우디","볼보","렉서스","포르쉐","토요타","혼다","폭스바겐","테슬라","랜드로버","재규어","포드","닛산","기타"];
const BRAND_COLORS = {
  "현대":"#1A56DB","기아":"#10B981","제네시스":"#D97706","쉐보레":"#EF4444",
  "르노":"#8B5CF6","KG모빌리티":"#F59E0B","BMW":"#0EA5E9","벤츠":"#6B7280",
  "아우디":"#DC2626","테슬라":"#CC0000","볼보":"#1D4ED8","렉서스":"#7C3AED",
  "포르쉐":"#B45309","토요타":"#E11D48","혼다":"#0891B2","폭스바겐":"#15803D",
  "랜드로버":"#78350F","KG모빌리티":"#F59E0B","기타":"#64748B",
};
const bc = b => BRAND_COLORS[b] || "#64748B";

function getDelta(c, p) {
  if (!p) return { text: "NEW", color: "#FBBF24" };
  const d = c - p;
  if (d > 0) return { text: `▲${d.toLocaleString()}`, color: "#10B981" };
  if (d < 0) return { text: `▼${Math.abs(d).toLocaleString()}`, color: "#EF4444" };
  return { text: "−", color: "#64748B" };
}

const EMPTY_ROW = () => ({ model: "", brand: "", sales: "", prev: "", segment: "", ev: false });

// ── Pie Chart ─────────────────────────────────────────────────────────────────
function PieChart({ data }) {
  const byBrand = {};
  data.forEach(d => { if (d.brand) byBrand[d.brand] = (byBrand[d.brand] || 0) + (+d.sales || 0); });
  const entries = Object.entries(byBrand).sort((a, b) => b[1] - a[1]).slice(0, 7);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  if (!total) return null;
  const R = 75, cx = 100, cy = 100;
  let angle = -Math.PI / 2;
  const slices = entries.map(([brand, val]) => {
    const sweep = (val / total) * Math.PI * 2;
    const x1 = cx + R * Math.cos(angle), y1 = cy + R * Math.sin(angle);
    angle += sweep;
    const x2 = cx + R * Math.cos(angle), y2 = cy + R * Math.sin(angle);
    return { brand, val, x1, y1, x2, y2, large: sweep > Math.PI ? 1 : 0 };
  });
  return (
    <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
      <svg width={200} height={200}>
        {slices.map((s, i) => (
          <path key={i}
            d={`M${cx},${cy} L${s.x1},${s.y1} A${R},${R},0,${s.large},1,${s.x2},${s.y2} Z`}
            fill={bc(s.brand)} stroke="#0F172A" strokeWidth={2} />
        ))}
        <circle cx={cx} cy={cy} r={34} fill="#0F172A" />
        <text x={cx} y={cy - 5} textAnchor="middle" fill="#94A3B8" fontSize={9}>총판매</text>
        <text x={cx} y={cy + 11} textAnchor="middle" fill="#F1F5F9" fontSize={11} fontWeight="bold">
          {(total / 1000).toFixed(1)}k
        </text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        {slices.map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <div style={{ width: 9, height: 9, borderRadius: 2, background: bc(s.brand), flexShrink: 0 }} />
            <span style={{ fontSize: 11, color: "#CBD5E1" }}>{s.brand}</span>
            <span style={{ fontSize: 11, color: "#64748B", marginLeft: 4 }}>{((s.val / total) * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Segment Chart ─────────────────────────────────────────────────────────────
function SegChart({ data }) {
  const segs = {};
  data.forEach(d => { if (d.segment && d.sales) segs[d.segment] = (segs[d.segment] || 0) + (+d.sales); });
  const entries = Object.entries(segs).sort((a, b) => b[1] - a[1]);
  const max = entries[0]?.[1] || 1;
  const colors = ["#60A5FA", "#34D399", "#FBBF24", "#F87171", "#A78BFA", "#F472B6", "#38BDF8"];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
      {entries.map(([seg, val], i) => (
        <div key={seg} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 70, fontSize: 10, color: "#94A3B8", textAlign: "right", flexShrink: 0 }}>{seg}</div>
          <div style={{ flex: 1, height: 16, background: "#1E293B", borderRadius: 4, overflow: "hidden" }}>
            <div style={{ width: `${(val / max) * 100}%`, height: "100%", background: colors[i % colors.length], borderRadius: 4, transition: "width 0.7s" }} />
          </div>
          <div style={{ width: 58, fontSize: 10, color: "#CBD5E1", flexShrink: 0 }}>{val.toLocaleString()}대</div>
        </div>
      ))}
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [carTab, setCarTab] = useState("domestic");
  const [mainTab, setMainTab] = useState("input"); // input | chart | instagram | blog | image
  const [evFilter, setEvFilter] = useState("all");
  const [segFilter, setSegFilter] = useState("all");
  const [imgStyle, setImgStyle] = useState("dark");
  const [aiLoading, setAiLoading] = useState(false);
  const [content, setContent] = useState({ instagram: "", blog: "" });
  const [copied, setCopied] = useState("");
  const [saved, setSaved] = useState(false);
  const canvasRef = useRef(null);

  // storage key
  const storeKey = `carsales_${year}_${month}_${carTab}`;

  // rows state
  const [rows, setRows] = useState(() => Array.from({ length: 10 }, EMPTY_ROW));
  const brandList = carTab === "domestic" ? BRANDS_DOM : BRANDS_IMP;

  // Load from storage when key changes
  useEffect(() => {
    async function load() {
      try {
        const res = await window.storage.get(storeKey);
        if (res && res.value) {
          setRows(JSON.parse(res.value));
        } else {
          setRows(Array.from({ length: 10 }, EMPTY_ROW));
        }
      } catch {
        setRows(Array.from({ length: 10 }, EMPTY_ROW));
      }
      setContent({ instagram: "", blog: "" });
      setSaved(false);
    }
    load();
  }, [storeKey]);

  // Derived filtered data
  const validRows = rows.filter(r => r.model && r.sales);
  const filtered = validRows.filter(r => {
    if (evFilter === "ev" && !r.ev) return false;
    if (evFilter === "ice" && r.ev) return false;
    if (segFilter !== "all" && r.segment !== segFilter) return false;
    return true;
  });
  const segments = [...new Set(validRows.map(r => r.segment).filter(Boolean))];
  const totalSales = filtered.reduce((s, r) => s + (+r.sales || 0), 0);
  const evPct = totalSales > 0 ? Math.round(filtered.filter(r => r.ev).reduce((s, r) => s + (+r.sales), 0) / totalSales * 100) : 0;

  // ── Row handlers ──
  function updateRow(i, field, val) {
    setRows(prev => prev.map((r, idx) => idx === i ? { ...r, [field]: val } : r));
    setSaved(false);
  }
  function addRow() { setRows(prev => [...prev, EMPTY_ROW()]); }
  function removeRow(i) { setRows(prev => prev.filter((_, idx) => idx !== i)); setSaved(false); }
  function clearAll() { if (window.confirm("이번 달 데이터를 전부 지울까?")) { setRows(Array.from({ length: 10 }, EMPTY_ROW)); setSaved(false); } }

  // ── Save ──
  async function saveData() {
    try {
      await window.storage.set(storeKey, JSON.stringify(rows));
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) { alert("저장 실패: " + e.message); }
  }

  // ── Prev month autofill ──
  async function fillPrevMonth() {
    const pm = month === 1 ? 12 : month - 1;
    const py = month === 1 ? year - 1 : year;
    const prevKey = `carsales_${py}_${pm}_${carTab}`;
    try {
      const res = await window.storage.get(prevKey);
      if (!res || !res.value) { alert(`저장된 ${py}년 ${pm}월 데이터가 없어`); return; }
      const prevRows = JSON.parse(res.value);
      setRows(rows.map((r, i) => ({ ...r, prev: prevRows[i]?.sales || "" })));
      setSaved(false);
    } catch { alert("전월 데이터 불러오기 실패"); }
  }

  // ── AI Content ──
  async function generateContent(type) {
    if (!validRows.length) { alert("먼저 데이터를 입력하고 저장해줘!"); return; }
    setAiLoading(true); setMainTab(type);
    const label = carTab === "domestic" ? "국내" : "수입";
    const top5 = validRows.slice(0, 5).map((r, i) => `${i + 1}위 ${r.model}(${(+r.sales).toLocaleString()}대)`).join(", ");
    const all = validRows.slice(0, 10).map((r, i) => `${i + 1}위 ${r.model} ${(+r.sales).toLocaleString()}대${r.ev ? "(EV)" : ""}`).join(", ");
    const prompts = {
      instagram: `당신은 자동차 전문 SNS 크리에이터입니다.
${year}년 ${month}월 ${label} 자동차 판매순위로 인스타그램 게시물을 작성하세요.
TOP5: ${top5} | 총 판매: ${totalSales.toLocaleString()}대 | 전기차 비율: ${evPct}%
요구사항: 이모지 풍부하게, 캐주얼한 톤, 핵심 인사이트 2개 이상, 해시태그 20개 이상 마지막에, 300~450자, 한국어`,
      blog: `당신은 자동차 전문 블로거입니다.
${year}년 ${month}월 ${label} 자동차 판매순위 분석 블로그 글을 쓰세요.
TOP10: ${all} | 전기차 비율: ${evPct}%
요구사항: SEO 최적화 제목(## 시작), 도입→TOP3분석→세그먼트트렌드→EV동향→전망 순, 각 소제목 ### 사용, 900~1100자, 한국어`
    };
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1400, messages: [{ role: "user", content: prompts[type] }] })
      });
      const j = await res.json();
      setContent(p => ({ ...p, [type]: j.content?.map(c => c.text || "").join("") || "생성 실패" }));
    } catch { setContent(p => ({ ...p, [type]: "⚠️ 오류 발생" })); }
    setAiLoading(false);
  }

  function copyText(text, key) {
    navigator.clipboard.writeText(text).then(() => { setCopied(key); setTimeout(() => setCopied(""), 2200); });
  }

  function kakaoShare() {
    const title = `🚗 ${year}년 ${month}월 ${carTab === "domestic" ? "국내" : "수입"} 자동차 판매순위`;
    const shareText = `${title}\n총 ${totalSales.toLocaleString()}대 판매\n\n` +
      validRows.slice(0, 5).map((r, i) => `${MEDAL[i] || (i + 1) + "위"} ${r.model}: ${(+r.sales).toLocaleString()}대`).join("\n");
    navigator.clipboard.writeText(shareText).then(() => alert("📋 카카오톡 공유 내용 복사 완료!\n카톡 채팅창에 붙여넣기 해줘 😊"));
  }

  // ── Canvas ──
  function drawCanvas() {
    if (!canvasRef.current || !validRows.length) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const top = validRows.slice(0, 10);
    const W = 1080, H = 1350;
    canvas.width = W; canvas.height = H;

    // BG
    if (imgStyle === "dark") {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#0B1120"); g.addColorStop(1, "#1E3A5F");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalAlpha = 0.05; ctx.fillStyle = "#60A5FA";
      ctx.beginPath(); ctx.arc(980, 200, 380, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(80, 1150, 260, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (imgStyle === "light") {
      ctx.fillStyle = "#F8FAFC"; ctx.fillRect(0, 0, W, H);
      const g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, "#DBEAFE"); g.addColorStop(1, "#EDE9FE");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, 8); ctx.fillRect(0, H - 8, W, 8);
    } else {
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#1E1B4B"); g.addColorStop(0.5, "#4C1D95"); g.addColorStop(1, "#831843");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = "#FFF";
      ctx.beginPath(); ctx.arc(900, 100, 420, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    const tMain = imgStyle === "light" ? "#0F172A" : "#F1F5F9";
    const tSub = imgStyle === "light" ? "#64748B" : "#94A3B8";
    const divC = imgStyle === "light" ? "#E2E8F0" : "#334155";

    // Header
    ctx.fillStyle = imgStyle === "light" ? "#EFF6FF" : "#1E3A5F66";
    ctx.beginPath(); ctx.roundRect(60, 50, 420, 58, 29); ctx.fill();
    ctx.fillStyle = "#60A5FA"; ctx.font = "bold 28px sans-serif";
    ctx.fillText(`🚗 ${carTab === "domestic" ? "국내" : "수입"} 자동차 판매순위`, 82, 87);

    ctx.fillStyle = tMain; ctx.font = "bold 72px sans-serif";
    ctx.fillText(`${year}년 ${month}월`, 60, 192);
    ctx.fillStyle = "#60A5FA"; ctx.font = "bold 42px sans-serif";
    ctx.fillText("TOP 10 판매 현황", 60, 248);

    // Stats
    const stats = [
      { label: "총 판매량", val: `${(totalSales / 1000).toFixed(1)}k대` },
      { label: "1위 모델", val: top[0]?.model || "-" },
      { label: "EV 비율", val: `${evPct}%` },
    ];
    stats.forEach((s, i) => {
      const x = 60 + i * 330;
      ctx.fillStyle = imgStyle === "light" ? "#E2E8F0" : "#1E293B";
      ctx.beginPath(); ctx.roundRect(x, 278, 308, 88, 12); ctx.fill();
      ctx.fillStyle = tSub; ctx.font = "22px sans-serif"; ctx.fillText(s.label, x + 16, 308);
      ctx.fillStyle = tMain; ctx.font = "bold 32px sans-serif"; ctx.fillText(s.val, x + 16, 348);
    });

    // Divider
    ctx.strokeStyle = divC; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(60, 392); ctx.lineTo(W - 60, 392); ctx.stroke();

    // Bars
    const maxS = +(top[0]?.sales) || 1;
    top.forEach((item, i) => {
      const y = 408 + i * 90;
      const barX = 200, barMaxW = 700;
      const barW = Math.round(((+item.sales) / maxS) * barMaxW * 0.9);

      ctx.font = i < 3 ? "bold 34px sans-serif" : "bold 26px sans-serif";
      ctx.fillStyle = i < 3 ? "#F59E0B" : tSub;
      ctx.textAlign = "center";
      ctx.fillText(i < 3 ? MEDAL[i] : `${i + 1}위`, 106, y + 44);
      ctx.textAlign = "left";

      ctx.fillStyle = imgStyle === "light" ? "#E2E8F0" : "#1E293B";
      ctx.beginPath(); ctx.roundRect(barX, y + 10, barMaxW, 54, 8); ctx.fill();

      ctx.fillStyle = bc(item.brand);
      ctx.beginPath(); ctx.roundRect(barX, y + 10, barW, 54, 8); ctx.fill();

      ctx.fillStyle = "#FFF"; ctx.font = "bold 25px sans-serif";
      ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 6;
      ctx.fillText(item.model, barX + 12, y + 46); ctx.shadowBlur = 0;

      ctx.fillStyle = tMain; ctx.font = "bold 25px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`${(+item.sales).toLocaleString()}대`, W - 60, y + 46);
      ctx.textAlign = "left";

      if (item.ev) {
        ctx.fillStyle = "#10B981"; ctx.beginPath(); ctx.roundRect(W - 150, y + 56, 60, 22, 5); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center";
        ctx.fillText("⚡EV", W - 120, y + 71); ctx.textAlign = "left";
      }
    });

    // Footer
    ctx.strokeStyle = divC; ctx.beginPath(); ctx.moveTo(60, H - 80); ctx.lineTo(W - 60, H - 80); ctx.stroke();
    ctx.fillStyle = tSub; ctx.font = "22px sans-serif";
    ctx.fillText(`© ${year} 자동차 판매통계  |  #자동차판매순위 #${year}년${month}월`, 60, H - 40);
  }

  function downloadCanvas() {
    drawCanvas();
    setTimeout(() => {
      const a = document.createElement("a");
      a.download = `car-sales-${year}-${month}-${carTab}.png`;
      a.href = canvasRef.current.toDataURL("image/png"); a.click();
    }, 200);
  }

  useEffect(() => { if (mainTab === "image") setTimeout(drawCanvas, 150); }, [mainTab, imgStyle, validRows]);

  // ── Styles ────────────────────────────────────────────────────────────────
  const chip = (active, color = "#60A5FA") => ({
    background: active ? color + "22" : "#1E293B",
    border: `1px solid ${active ? color : "#334155"}`,
    color: active ? color : "#94A3B8",
    padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer"
  });
  const btn = (bg, extra = {}) => ({
    background: bg, border: "none", color: "#fff", padding: "9px 18px",
    borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer", ...extra
  });
  const card = { background: "#0F172A", border: "1px solid #1E293B", borderRadius: 14 };

  const mainTabs = [
    { id: "input", label: "✏️ 데이터 입력" },
    { id: "chart", label: "📊 순위 차트" },
    { id: "instagram", label: "📸 인스타 글" },
    { id: "blog", label: "📝 블로그 글" },
    { id: "image", label: "🖼️ SNS 이미지" },
  ];

  const inp = {
    background: "#1E293B", border: "1px solid #334155", color: "#E2E8F0",
    padding: "6px 10px", borderRadius: 6, fontSize: 13, width: "100%", boxSizing: "border-box"
  };

  return (
    <div style={{ fontFamily: "'Apple SD Gothic Neo','Pretendard',sans-serif", background: "#07101E", minHeight: "100vh", color: "#E2E8F0" }}>

      {/* HEADER */}
      <div style={{ background: "linear-gradient(135deg,#0B1827,#0F2744)", borderBottom: "1px solid #1E293B", padding: "16px 24px", display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 800, color: "#60A5FA" }}>🚗 자동차 판매순위 콘텐츠 생성기</div>
          <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>월별 직접 입력 → 차트·SNS글·이미지 자동생성</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <select value={year} onChange={e => setYear(+e.target.value)}
            style={{ background: "#1E293B", border: "1px solid #334155", color: "#E2E8F0", padding: "7px 10px", borderRadius: 8, fontSize: 13 }}>
            {YEARS.map(y => <option key={y} value={y}>{y}년</option>)}
          </select>
          <select value={month} onChange={e => setMonth(+e.target.value)}
            style={{ background: "#1E293B", border: "1px solid #334155", color: "#E2E8F0", padding: "7px 10px", borderRadius: 8, fontSize: 13 }}>
            {MONTHS.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
          </select>
          <button onClick={kakaoShare} style={btn("linear-gradient(135deg,#FAE100,#F7C700)", { color: "#3C1E1E" })}>💬 카카오 공유</button>
        </div>
      </div>

      {/* CAR TYPE + FILTERS */}
      <div style={{ background: "#0B1120", padding: "10px 24px", borderBottom: "1px solid #1E293B", display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        {[{ id: "domestic", label: "🇰🇷 국내차" }, { id: "imported", label: "✈️ 수입차" }].map(t => (
          <button key={t.id} onClick={() => setCarTab(t.id)} style={chip(carTab === t.id, "#60A5FA")}>{t.label}</button>
        ))}
        <div style={{ width: 1, height: 20, background: "#334155" }} />
        {[{ id: "all", label: "전체" }, { id: "ev", label: "⚡ 전기차" }, { id: "ice", label: "⛽ 내연기관" }].map(t => (
          <button key={t.id} onClick={() => setEvFilter(t.id)} style={chip(evFilter === t.id, "#10B981")}>{t.label}</button>
        ))}
        {segments.length > 0 && <>
          <div style={{ width: 1, height: 20, background: "#334155" }} />
          <button onClick={() => setSegFilter("all")} style={chip(segFilter === "all", "#FBBF24")}>전체 세그먼트</button>
          {segments.map(s => <button key={s} onClick={() => setSegFilter(s)} style={chip(segFilter === s, "#FBBF24")}>{s}</button>)}
        </>}
      </div>

      {/* MAIN TABS */}
      <div style={{ display: "flex", background: "#0B1120", borderBottom: "1px solid #1E293B", padding: "0 24px", overflowX: "auto" }}>
        {mainTabs.map(t => (
          <button key={t.id} onClick={() => setMainTab(t.id)} style={{
            background: "none", border: "none",
            borderBottom: mainTab === t.id ? "3px solid #60A5FA" : "3px solid transparent",
            color: mainTab === t.id ? "#60A5FA" : "#64748B",
            padding: "12px 16px", fontSize: 13, fontWeight: mainTab === t.id ? 700 : 500,
            cursor: "pointer", whiteSpace: "nowrap"
          }}>{t.label}</button>
        ))}
      </div>

      {/* BODY */}
      <div style={{ padding: "20px 24px", maxWidth: 1100, margin: "0 auto" }}>

        {/* ── INPUT TAB ── */}
        {mainTab === "input" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Guide */}
            <div style={{ background: "#1E3A5F33", border: "1px solid #1E3A5F", borderRadius: 10, padding: "12px 18px", fontSize: 13, color: "#94A3B8", lineHeight: 1.7 }}>
              💡 <strong style={{ color: "#60A5FA" }}>입력 가이드</strong> — 카이즈유(kaizu.or.kr) 또는 KAIDA(kaida.or.kr)에서 매월 초 발표하는 판매순위를 아래 표에 입력해줘.<br />
              전월대비는 <button onClick={fillPrevMonth} style={{ background: "none", border: "none", color: "#FBBF24", cursor: "pointer", fontSize: 13, fontWeight: 700, padding: 0 }}>⬆️ 전월 자동채움</button> 버튼으로 불러올 수 있어.
            </div>

            {/* Table header */}
            <div style={{ ...card, overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid #1E293B", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: "#94A3B8" }}>
                  {year}년 {month}월 · {carTab === "domestic" ? "국내차" : "수입차"} 판매순위 입력
                </span>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={fillPrevMonth} style={btn("#1E293B", { border: "1px solid #334155", color: "#FBBF24", fontSize: 12 })}>⬆️ 전월 자동채움</button>
                  <button onClick={clearAll} style={btn("#1E293B", { border: "1px solid #EF444444", color: "#EF4444", fontSize: 12 })}>🗑️ 전체 초기화</button>
                  <button onClick={saveData} style={btn(saved ? "#10B981" : "linear-gradient(135deg,#2563EB,#1D4ED8)", { fontSize: 13, minWidth: 90 })}>
                    {saved ? "✅ 저장됨!" : "💾 저장"}
                  </button>
                </div>
              </div>

              {/* Column headers */}
              <div style={{ display: "grid", gridTemplateColumns: "36px 1fr 120px 100px 100px 110px 52px 36px", gap: 6, padding: "8px 14px", background: "#1E293B", fontSize: 11, color: "#64748B", fontWeight: 700 }}>
                <div>순위</div><div>모델명</div><div>브랜드</div><div>판매량</div><div>전월판매</div><div>세그먼트</div><div>EV?</div><div></div>
              </div>

              {/* Rows */}
              <div style={{ maxHeight: 520, overflowY: "auto" }}>
                {rows.map((row, i) => (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "36px 1fr 120px 100px 100px 110px 52px 36px", gap: 6, padding: "7px 14px", borderBottom: "1px solid #1E293B22", alignItems: "center" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#1E293B55"}
                    onMouseLeave={e => e.currentTarget.style.background = ""}>
                    <div style={{ fontSize: 13, color: "#64748B", textAlign: "center" }}>{i + 1}</div>
                    <input value={row.model} onChange={e => updateRow(i, "model", e.target.value)}
                      placeholder="예: 현대 그랜저" style={inp} />
                    <select value={row.brand} onChange={e => updateRow(i, "brand", e.target.value)} style={inp}>
                      <option value="">브랜드</option>
                      {brandList.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                    <input value={row.sales} onChange={e => updateRow(i, "sales", e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="8241" style={inp} type="text" inputMode="numeric" />
                    <input value={row.prev} onChange={e => updateRow(i, "prev", e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="전월" style={{ ...inp, color: "#94A3B8" }} type="text" inputMode="numeric" />
                    <select value={row.segment} onChange={e => updateRow(i, "segment", e.target.value)} style={inp}>
                      <option value="">세그먼트</option>
                      {SEGMENTS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <div style={{ display: "flex", justifyContent: "center" }}>
                      <input type="checkbox" checked={row.ev} onChange={e => updateRow(i, "ev", e.target.checked)}
                        style={{ width: 16, height: 16, cursor: "pointer", accentColor: "#10B981" }} />
                    </div>
                    <button onClick={() => removeRow(i)} style={{ background: "none", border: "none", color: "#EF4444", cursor: "pointer", fontSize: 16, padding: 0 }}>✕</button>
                  </div>
                ))}
              </div>

              {/* Add row + save */}
              <div style={{ padding: "12px 14px", borderTop: "1px solid #1E293B", display: "flex", gap: 10, alignItems: "center" }}>
                <button onClick={addRow} style={btn("#1E293B", { border: "1px solid #334155", color: "#94A3B8", fontSize: 12 })}>+ 행 추가</button>
                <span style={{ fontSize: 12, color: "#475569" }}>입력된 데이터: {validRows.length}개</span>
                <button onClick={saveData} style={btn(saved ? "#10B981" : "linear-gradient(135deg,#2563EB,#1D4ED8)", { marginLeft: "auto", minWidth: 100 })}>
                  {saved ? "✅ 저장 완료!" : "💾 저장하기"}
                </button>
              </div>
            </div>

            {/* Quick action buttons */}
            {validRows.length > 0 && (
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button onClick={() => setMainTab("chart")} style={btn("linear-gradient(135deg,#0284C7,#0369A1)", { fontSize: 14, padding: "11px 20px" })}>📊 차트 보기</button>
                <button onClick={() => generateContent("instagram")} disabled={aiLoading} style={btn("linear-gradient(135deg,#E1306C,#F58529)", { fontSize: 14, padding: "11px 20px" })}>📸 인스타 글 생성</button>
                <button onClick={() => generateContent("blog")} disabled={aiLoading} style={btn("linear-gradient(135deg,#03C75A,#00B152)", { fontSize: 14, padding: "11px 20px" })}>📝 블로그 글 생성</button>
                <button onClick={() => setMainTab("image")} style={btn("linear-gradient(135deg,#7C3AED,#5B21B6)", { fontSize: 14, padding: "11px 20px" })}>🖼️ SNS 이미지</button>
              </div>
            )}
          </div>
        )}

        {/* ── CHART TAB ── */}
        {mainTab === "chart" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {!filtered.length ? (
              <div style={{ textAlign: "center", padding: 60, color: "#475569" }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>📝</div>
                먼저 <button onClick={() => setMainTab("input")} style={{ background: "none", border: "none", color: "#60A5FA", cursor: "pointer", fontSize: 15, fontWeight: 700 }}>데이터 입력 탭</button>에서 판매 데이터를 입력해줘!
              </div>
            ) : <>
              {/* KPI */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 10 }}>
                {[
                  { icon: "📦", label: "총 판매량", val: totalSales.toLocaleString() + "대" },
                  { icon: "🏆", label: "1위", val: filtered[0]?.model || "-" },
                  { icon: "⚡", label: "EV 비율", val: evPct + "%" },
                  { icon: "🛻", label: "SUV 점유", val: Math.round(filtered.filter(d => d.segment?.includes("SUV")).reduce((s, d) => s + (+d.sales), 0) / totalSales * 100) + "%" },
                ].map((c, i) => (
                  <div key={i} style={{ background: "linear-gradient(135deg,#1E293B,#0F172A)", border: "1px solid #334155", borderRadius: 12, padding: "12px 16px" }}>
                    <div style={{ fontSize: 20, marginBottom: 3 }}>{c.icon}</div>
                    <div style={{ fontSize: 10, color: "#64748B" }}>{c.label}</div>
                    <div style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}>{c.val}</div>
                  </div>
                ))}
              </div>

              {/* Ranking bars */}
              <div style={card}>
                <div style={{ padding: "12px 18px", borderBottom: "1px solid #1E293B", fontSize: 13, fontWeight: 700, color: "#94A3B8" }}>
                  {year}년 {month}월 판매순위
                </div>
                {filtered.map((item, i) => {
                  const maxS = +(filtered[0]?.sales) || 1;
                  const pct = ((+item.sales) / maxS) * 100;
                  const delta = getDelta(+item.sales, +item.prev);
                  return (
                    <div key={i}
                      style={{ padding: "10px 18px", borderBottom: i < filtered.length - 1 ? "1px solid #1E293B" : "none", display: "flex", alignItems: "center", gap: 10, transition: "background 0.15s" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#1E293B"}
                      onMouseLeave={e => e.currentTarget.style.background = ""}>
                      <div style={{ width: 28, textAlign: "center", fontSize: 16, flexShrink: 0 }}>
                        {i < 3 ? MEDAL[i] : <span style={{ color: "#475569", fontWeight: 700, fontSize: 12 }}>{i + 1}</span>}
                      </div>
                      <div style={{ width: 145, flexShrink: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 13, display: "flex", gap: 5, alignItems: "center" }}>
                          {item.model}
                          {item.ev && <span style={{ background: "#10B98122", color: "#10B981", fontSize: 9, padding: "1px 5px", borderRadius: 8, fontWeight: 700 }}>EV</span>}
                        </div>
                        <div style={{ fontSize: 10, color: "#64748B" }}>{item.brand}{item.segment ? ` · ${item.segment}` : ""}</div>
                      </div>
                      <div style={{ flex: 1, position: "relative", height: 22 }}>
                        <div style={{ position: "absolute", top: 2, left: 0, right: 0, height: 18, background: "#1E3A5F", borderRadius: 4 }} />
                        <div style={{ position: "absolute", top: 2, left: 0, height: 18, width: pct + "%", borderRadius: 4, background: `linear-gradient(90deg,${bc(item.brand)},${bc(item.brand)}88)`, transition: "width 0.8s" }} />
                      </div>
                      <div style={{ width: 75, textAlign: "right", flexShrink: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 13 }}>{(+item.sales).toLocaleString()}</div>
                        <div style={{ fontSize: 9, color: "#64748B" }}>대</div>
                      </div>
                      <div style={{ width: 68, textAlign: "right", fontSize: 11, fontWeight: 600, color: delta.color, flexShrink: 0 }}>{delta.text}</div>
                    </div>
                  );
                })}
              </div>

              {/* Charts */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div style={{ ...card, padding: 18 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#94A3B8", marginBottom: 12 }}>🥧 브랜드 점유율</div>
                  <PieChart data={filtered} />
                </div>
                <div style={{ ...card, padding: 18 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#94A3B8", marginBottom: 12 }}>📊 세그먼트별 판매</div>
                  <SegChart data={filtered} />
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {[
                  { label: "📸 인스타 글 생성", bg: "linear-gradient(135deg,#E1306C,#F58529)", fn: () => generateContent("instagram") },
                  { label: "📝 블로그 글 생성", bg: "linear-gradient(135deg,#03C75A,#00B152)", fn: () => generateContent("blog") },
                  { label: "🖼️ SNS 이미지", bg: "linear-gradient(135deg,#7C3AED,#5B21B6)", fn: () => setMainTab("image") },
                  { label: "💬 카카오 공유", bg: "linear-gradient(135deg,#FAE100,#F7C700)", fn: kakaoShare, extra: { color: "#3C1E1E" } },
                ].map((b, i) => (
                  <button key={i} onClick={b.fn} disabled={aiLoading} style={btn(b.bg, { padding: "10px 20px", fontSize: 13, ...(b.extra || {}) })}>{b.label}</button>
                ))}
              </div>
            </>}
          </div>
        )}

        {/* ── INSTAGRAM TAB ── */}
        {mainTab === "instagram" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <button onClick={() => generateContent("instagram")} disabled={aiLoading} style={btn("linear-gradient(135deg,#E1306C,#F58529)", { fontSize: 14, padding: "10px 20px" })}>
                {aiLoading ? "✍️ 생성 중..." : "✨ 인스타 글 생성"}
              </button>
              {content.instagram && <>
                <button onClick={() => copyText(content.instagram, "ig")} style={btn("#1E293B", { border: "1px solid #334155", color: copied === "ig" ? "#10B981" : "#60A5FA" })}>
                  {copied === "ig" ? "✅ 복사됨!" : "📋 복사"}
                </button>
                <button onClick={kakaoShare} style={btn("linear-gradient(135deg,#FAE100,#F7C700)", { color: "#3C1E1E" })}>💬 카카오 공유</button>
              </>}
            </div>
            <div style={{ ...card, padding: 22, minHeight: 180 }}>
              {aiLoading ? <div style={{ color: "#60A5FA", textAlign: "center", padding: 50 }}>✍️ AI가 작성 중...</div>
                : content.instagram ? <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: 14, lineHeight: 1.9, margin: 0 }}>{content.instagram}</pre>
                  : <div style={{ color: "#475569", textAlign: "center", padding: 50 }}>버튼을 눌러 인스타 게시글을 자동 생성해줘</div>}
            </div>
          </div>
        )}

        {/* ── BLOG TAB ── */}
        {mainTab === "blog" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <button onClick={() => generateContent("blog")} disabled={aiLoading} style={btn("linear-gradient(135deg,#03C75A,#00B152)", { fontSize: 14, padding: "10px 20px" })}>
                {aiLoading ? "✍️ 생성 중..." : "✨ 블로그 글 생성"}
              </button>
              {content.blog && (
                <button onClick={() => copyText(content.blog, "blog")} style={btn("#1E293B", { border: "1px solid #334155", color: copied === "blog" ? "#10B981" : "#60A5FA" })}>
                  {copied === "blog" ? "✅ 복사됨!" : "📋 복사"}
                </button>
              )}
            </div>
            <div style={{ ...card, padding: 22, minHeight: 180 }}>
              {aiLoading ? <div style={{ color: "#60A5FA", textAlign: "center", padding: 50 }}>✍️ AI가 블로그 글 작성 중...</div>
                : content.blog ? <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: 14, lineHeight: 1.9, margin: 0 }}>{content.blog}</pre>
                  : <div style={{ color: "#475569", textAlign: "center", padding: 50 }}>버튼을 눌러 블로그 글을 자동 생성해줘</div>}
            </div>
          </div>
        )}

        {/* ── IMAGE TAB ── */}
        {mainTab === "image" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              {[{ id: "dark", label: "🌑 다크" }, { id: "light", label: "☀️ 라이트" }, { id: "gradient", label: "🌈 그라디언트" }].map(s => (
                <button key={s.id} onClick={() => setImgStyle(s.id)} style={chip(imgStyle === s.id, "#A78BFA")}>{s.label}</button>
              ))}
              <button onClick={drawCanvas} style={btn("linear-gradient(135deg,#7C3AED,#5B21B6)")}>🎨 미리보기</button>
              <button onClick={downloadCanvas} style={btn("linear-gradient(135deg,#0284C7,#0369A1)")}>⬇️ PNG 다운로드</button>
              <button onClick={kakaoShare} style={btn("linear-gradient(135deg,#FAE100,#F7C700)", { color: "#3C1E1E" })}>💬 카카오 공유</button>
            </div>
            <div style={{ ...card, padding: 14, display: "flex", justifyContent: "center" }}>
              <canvas ref={canvasRef} style={{ maxWidth: "100%", borderRadius: 10, boxShadow: "0 0 40px #00000080" }} />
            </div>
            <div style={{ fontSize: 11, color: "#475569", textAlign: "center" }}>1080×1350px · 인스타그램 세로형 최적화</div>
          </div>
        )}
      </div>
    </div>
  );
}
