import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaUsers, FaComments, FaImage, FaRobot, FaUserCheck, FaShareAlt, FaUserPlus, FaBolt } from "react-icons/fa";
import { adminApi, SERVER } from "../adminApi";

const PRIMARY = "#5bf0a5";

function StatCard({ icon, label, value, sub, color = PRIMARY, delay = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="rounded-2xl border p-5 flex items-center gap-4"
      style={{ backgroundColor: "#0f0f0f", borderColor: "#1a1a1a" }}>
      <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 text-black"
        style={{ backgroundColor: color }}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-white">{value ?? "—"}</p>
        <p className="text-xs text-white/50 mt-0.5">{label}</p>
        {sub && <p className="text-[10px] mt-0.5" style={{ color: PRIMARY }}>{sub}</p>}
      </div>
    </motion.div>
  );
}

function MiniBar({ data, color = PRIMARY, keyField = "_id", height = 72 }) {
  const max = Math.max(...data.map(d => d.count), 1);
  return (
    <div className="flex items-end gap-0.5 w-full" style={{ height }}>
      {data.map((d, i) => (
        <div key={i} className="flex-1 group relative">
          <div className="w-full rounded-sm transition-all"
            style={{ height: `${Math.max((d.count / max) * (height - 12), d.count > 0 ? 3 : 1)}px`, backgroundColor: d.count > 0 ? color : "#1f1f1f" }} />
          <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-black text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none z-10">
            {d[keyField]?.slice(5)}: {d.count}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getOverview().then(r => { if (r.success) setData(r.data); }).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  if (!data) return <Error />;

  const { stats, userGrowth, imageGrowth, providerBreakdown, topUsers } = data;

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Overview</h1>
        <p className="text-white/40 text-sm mt-1">Platform-wide statistics at a glance</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={<FaUsers />}     label="Total Users"      value={stats.totalUsers}     delay={0}    />
        <StatCard icon={<FaComments />}  label="Total Chats"      value={stats.totalChats}     delay={0.05} />
        <StatCard icon={<FaImage />}     label="Images Generated" value={stats.totalImages}    delay={0.1}  />
        <StatCard icon={<FaRobot />}     label="Custom Models"    value={stats.totalModels}    delay={0.15} />
        <StatCard icon={<FaUserCheck />} label="Active Users"     value={stats.activeUsers}    delay={0.2}  color="#60a5fa" />
        <StatCard icon={<FaShareAlt />}  label="Public Chats"     value={stats.publicChats}    delay={0.25} color="#f59e0b" />
        <StatCard icon={<FaUserPlus />}  label="New Users Today"  value={stats.newUsersToday}  delay={0.3}  color="#a78bfa" />
        <StatCard icon={<FaBolt />}      label="Images Today"     value={stats.newImagesToday} delay={0.35} color="#f87171" />
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="rounded-2xl border p-5" style={{ backgroundColor: "#0f0f0f", borderColor: "#1a1a1a" }}>
          <h3 className="text-white font-semibold text-sm mb-1">User Registrations — Last 14 Days</h3>
          <p className="text-white/30 text-xs mb-4">New signups per day</p>
          {userGrowth.length === 0 ? <Empty text="No registrations in this period" /> : <MiniBar data={userGrowth} color="#60a5fa" height={80} />}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="rounded-2xl border p-5" style={{ backgroundColor: "#0f0f0f", borderColor: "#1a1a1a" }}>
          <h3 className="text-white font-semibold text-sm mb-1">Images Generated — Last 14 Days</h3>
          <p className="text-white/30 text-xs mb-4">AI ad images created per day</p>
          {imageGrowth.length === 0 ? <Empty text="No images in this period" /> : <MiniBar data={imageGrowth} color={PRIMARY} height={80} />}
        </motion.div>
      </div>

      {/* Provider breakdown + Top users */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Provider breakdown */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="rounded-2xl border p-5" style={{ backgroundColor: "#0f0f0f", borderColor: "#1a1a1a" }}>
          <h3 className="text-white font-semibold text-sm mb-4">AI Provider Breakdown</h3>
          {providerBreakdown.length === 0
            ? <Empty text="No custom models added yet" />
            : (
              <div className="space-y-3">
                {providerBreakdown.map((p, i) => {
                  const total = providerBreakdown.reduce((s, x) => s + x.count, 0);
                  const pct = Math.round((p.count / total) * 100);
                  return (
                    <div key={i}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-white/70 capitalize">{p._id}</span>
                        <span className="text-white/40">{p.count}</span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: "#1f1f1f" }}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.6, delay: 0.5 + i * 0.05 }}
                          className="h-full rounded-full" style={{ backgroundColor: PRIMARY }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
        </motion.div>

        {/* Top users */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
          className="rounded-2xl border p-5" style={{ backgroundColor: "#0f0f0f", borderColor: "#1a1a1a" }}>
          <h3 className="text-white font-semibold text-sm mb-4">Top Users by Ads Generated</h3>
          {topUsers.length === 0
            ? <Empty text="No data yet" />
            : (
              <div className="space-y-3">
                {topUsers.map((u, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-black text-xs font-bold flex-shrink-0"
                      style={{ backgroundColor: PRIMARY }}>
                      {u.user.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-xs font-medium truncate">{u.user.name}</p>
                      <p className="text-white/30 text-[10px] truncate">{u.user.email}</p>
                    </div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full text-black" style={{ backgroundColor: PRIMARY }}>
                      {u.imageCount} ads
                    </span>
                  </div>
                ))}
              </div>
            )}
        </motion.div>
      </div>
    </div>
  );
}

function Loader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 rounded-full border-2 border-white/10 animate-spin" style={{ borderTopColor: "#5bf0a5" }} />
    </div>
  );
}
function Error() {
  return <div className="flex items-center justify-center h-64 text-white/40 text-sm">Failed to load data</div>;
}
function Empty({ text }) {
  return <p className="text-white/30 text-xs text-center py-6">{text}</p>;
}
