import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FaImage, FaComments, FaRobot, FaShareAlt, FaClock,
  FaChartBar, FaFire, FaHistory,
} from "react-icons/fa";
import Footer from "../components/Footer";

import { authFetch } from "../services/authFetch";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const SERVER = API_BASE.replace("/api", "");
const primaryColor = "#5bf0a5";

// ── Tiny bar chart (no external lib) ────────────────────────────────────────
function MiniBarChart({ data, color = primaryColor, height = 80 }) {
  const max = Math.max(...data.map(d => d.count), 1);
  return (
    <div className="flex items-end gap-0.5 w-full" style={{ height }}>
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-0.5 group relative">
          <div
            className="w-full rounded-sm transition-all duration-300"
            style={{
              height: `${Math.max((d.count / max) * (height - 16), d.count > 0 ? 4 : 1)}px`,
              backgroundColor: d.count > 0 ? color : "#e5e7eb",
              opacity: d.count > 0 ? 1 : 0.4,
            }}
          />
          {/* tooltip */}
          <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none z-10">
            {d.date ? d.date.slice(5) : d.label}: {d.count}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Hourly heatmap row ───────────────────────────────────────────────────────
function HourlyHeatmap({ data }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex gap-1 flex-wrap">
      {data.map((val, h) => {
        const intensity = val / max;
        return (
          <div key={h} className="relative group">
            <div
              className="w-7 h-7 rounded flex items-center justify-center text-[9px] font-bold cursor-default"
              style={{
                backgroundColor: val > 0
                  ? `rgba(91,240,165,${0.15 + intensity * 0.85})`
                  : "#f3f4f6",
                color: intensity > 0.5 ? "#000" : "#888",
              }}
            >
              {h}
            </div>
            <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none z-10">
              {h}:00 — {val} msg{val !== 1 ? "s" : ""}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Provider pill ────────────────────────────────────────────────────────────
const PROVIDER_LABELS = {
  adgenie: "AdGenie (Default)",
  openai: "OpenAI",
  stability: "Stability AI",
  huggingface: "Hugging Face",
  google: "Google Gemini",
  custom: "Custom API",
  hpc: "HPC / Local",
};

function StatCard({ icon, label, value, sub, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 flex items-center gap-4"
    >
      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-black text-xl flex-shrink-0"
        style={{ backgroundColor: primaryColor }}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-black">{value}</p>
        <p className="text-sm font-medium text-gray-700">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

export default function AnalyticsPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    authFetch(`${API_BASE}/analytics`)
      .then(r => r.json())
      .then(res => {
        if (res.success) setData(res.data);
        else setError(res.message || "Failed to load analytics");
      })
      .catch(err => setError(err.message || "Could not connect to server"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-gray-200 animate-spin"
            style={{ borderTopColor: primaryColor }} />
          <p className="text-gray-500 text-sm">Loading analytics…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <p className="text-red-500 font-medium mb-2">{error}</p>
          <button onClick={() => window.location.reload()}
            className="text-sm px-4 py-2 rounded-full border border-gray-300 hover:bg-gray-50">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const { summary, adsOverTime, chatsOverTime, providerBreakdown, recentAds, recentSessions, hourlyActivity } = data;

  // Last 14 days for the chart (less crowded)
  const adsLast14 = adsOverTime.slice(-14);
  const chatsLast14 = chatsOverTime.slice(-14);

  const totalProviderCount = providerBreakdown.reduce((s, p) => s + p.count, 0);

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Hero */}
      <section className="bg-black px-6 md:px-12 lg:px-24 pt-16 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full opacity-5"
            style={{ background: `radial-gradient(circle, ${primaryColor} 0%, transparent 70%)` }}
            animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity }} />
          <motion.div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full opacity-5"
            style={{ background: `radial-gradient(circle, ${primaryColor} 0%, transparent 70%)` }}
            animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 10, repeat: Infinity, delay: 1 }} />
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold text-white mb-3">
            Your <span style={{ color: primaryColor }}>Analytics</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-gray-400 text-lg">
            A live overview of your AdGenie activity — ads generated, chats, models, and more.
          </motion.p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24 py-12 space-y-10">

        {/* ── Summary Cards ── */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <StatCard icon={<FaImage />}    label="Ads Generated"   value={summary.totalAds}    delay={0} />
          <StatCard icon={<FaComments />} label="Chat Sessions"   value={summary.totalChats}  delay={0.05} />
          <StatCard icon={<FaRobot />}    label="Custom Models"   value={summary.totalModels} delay={0.1} />
          <StatCard icon={<FaShareAlt />} label="Public Chats"    value={summary.publicChats} delay={0.15} />
          <StatCard icon={<FaClock />}    label="Avg Gen Time"    value={`${summary.avgGenTime}s`} sub="per image" delay={0.2} />
        </div>

        {/* ── Charts row ── */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Ads over time */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-1">
              <FaImage className="text-sm" style={{ color: primaryColor }} />
              <h2 className="font-bold text-black">Ads Generated — Last 14 Days</h2>
            </div>
            <p className="text-xs text-gray-400 mb-4">Daily count of AI-generated ad images</p>
            {summary.totalAds === 0
              ? <EmptyState text="No ads generated yet. Head to the chatbot to create your first ad!" />
              : <MiniBarChart data={adsLast14} height={100} />}
            <div className="flex justify-between mt-2 text-[10px] text-gray-400">
              <span>{adsLast14[0]?.date?.slice(5)}</span>
              <span>{adsLast14[adsLast14.length - 1]?.date?.slice(5)}</span>
            </div>
          </motion.div>

          {/* Chats over time */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-1">
              <FaComments className="text-sm" style={{ color: primaryColor }} />
              <h2 className="font-bold text-black">Chat Sessions — Last 14 Days</h2>
            </div>
            <p className="text-xs text-gray-400 mb-4">New chat sessions started per day</p>
            {summary.totalChats === 0
              ? <EmptyState text="No chat sessions yet. Start a conversation with AdGenie!" />
              : <MiniBarChart data={chatsLast14} color="#60a5fa" height={100} />}
            <div className="flex justify-between mt-2 text-[10px] text-gray-400">
              <span>{chatsLast14[0]?.date?.slice(5)}</span>
              <span>{chatsLast14[chatsLast14.length - 1]?.date?.slice(5)}</span>
            </div>
          </motion.div>
        </div>

        {/* ── Provider breakdown + Hourly activity ── */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Provider breakdown */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-1">
              <FaRobot className="text-sm" style={{ color: primaryColor }} />
              <h2 className="font-bold text-black">AI Model Providers</h2>
            </div>
            <p className="text-xs text-gray-400 mb-5">Models connected to your account</p>
            <div className="space-y-3">
              {providerBreakdown.map((p, i) => {
                const pct = Math.round((p.count / totalProviderCount) * 100);
                return (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-700">{PROVIDER_LABELS[p.provider] || p.provider}</span>
                      <span className="text-gray-400">{p.count} model{p.count !== 1 ? "s" : ""}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, delay: 0.4 + i * 0.05 }}
                        className="h-full rounded-full" style={{ backgroundColor: primaryColor }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Hourly activity */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-1">
              <FaFire className="text-sm" style={{ color: primaryColor }} />
              <h2 className="font-bold text-black">Activity by Hour</h2>
            </div>
            <p className="text-xs text-gray-400 mb-5">When you're most active (user messages)</p>
            {hourlyActivity.every(v => v === 0)
              ? <EmptyState text="No activity recorded yet." />
              : <HourlyHeatmap data={hourlyActivity} />}
          </motion.div>
        </div>

        {/* ── Recent ads + Recent sessions ── */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Recent ads */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <FaChartBar className="text-sm" style={{ color: primaryColor }} />
              <h2 className="font-bold text-black">Recent Ads</h2>
            </div>
            {recentAds.length === 0
              ? <EmptyState text="No ads generated yet." />
              : (
                <div className="grid grid-cols-3 gap-3">
                  {recentAds.map((ad, i) => (
                    <div key={i} className="group relative rounded-xl overflow-hidden border border-gray-100 aspect-square bg-gray-50">
                      <img src={`${SERVER}${ad.imageUrl}`} alt={ad.prompt}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex items-end p-2">
                        <p className="text-white text-[10px] leading-tight opacity-0 group-hover:opacity-100 transition-opacity line-clamp-3">
                          {ad.prompt}
                        </p>
                      </div>
                      {ad.genTime > 0 && (
                        <div className="absolute top-1.5 right-1.5 bg-black bg-opacity-60 text-white text-[9px] px-1.5 py-0.5 rounded-full">
                          {ad.genTime}s
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
          </motion.div>

          {/* Recent sessions */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <FaHistory className="text-sm" style={{ color: primaryColor }} />
              <h2 className="font-bold text-black">Recent Chat Sessions</h2>
            </div>
            {recentSessions.length === 0
              ? <EmptyState text="No chat sessions yet." />
              : (
                <div className="space-y-3">
                  {recentSessions.map((s, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-black truncate">{s.title || "Untitled Chat"}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {s.messageCount} message{s.messageCount !== 1 ? "s" : ""} · {new Date(s.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 ml-3 flex-shrink-0">
                        {s.isPublic && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-medium text-black"
                            style={{ backgroundColor: primaryColor }}>
                            Public
                          </span>
                        )}
                        <a href={`/share/${s.sessionId}`} target="_blank" rel="noreferrer"
                          className="text-[10px] px-2 py-0.5 rounded-full border border-gray-300 text-gray-500 hover:bg-gray-100 transition-colors">
                          View
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
          </motion.div>
        </div>

      </div>
      <Footer />
    </div>
  );
}

function EmptyState({ text }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mb-3">
        <FaChartBar className="text-gray-300" />
      </div>
      <p className="text-sm text-gray-400 max-w-xs">{text}</p>
    </div>
  );
}
