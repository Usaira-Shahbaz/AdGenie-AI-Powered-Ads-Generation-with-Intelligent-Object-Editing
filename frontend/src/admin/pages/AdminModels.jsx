import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaSearch, FaTrash, FaTimes, FaRobot } from "react-icons/fa";
import { adminApi } from "../adminApi";

const PRIMARY = "#5bf0a5";
const BORDER = "#1a1a1a";

const PROVIDER_COLORS = {
  openai: "#10a37f", stability: "#7c3aed", huggingface: "#f59e0b",
  google: "#4285f4", custom: "#6b7280", hpc: "#ef4444", anthropic: "#d97706",
};

const PROVIDER_LABELS = {
  openai: "OpenAI", stability: "Stability AI", huggingface: "Hugging Face",
  google: "Google Gemini", custom: "Custom API", hpc: "HPC / Local", anthropic: "Anthropic",
};

export default function AdminModels() {
  const [models, setModels] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [providerFilter, setProviderFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const r = await adminApi.getModels({ page, limit: 20, provider: providerFilter });
    if (r.success) { setModels(r.data.models); setTotal(r.data.total); setPages(r.data.pages); }
    setLoading(false);
  }, [page, providerFilter]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    await adminApi.deleteModel(deleteId);
    setDeleteId(null);
    load();
  };

  const filtered = search
    ? models.filter(m => m.name.toLowerCase().includes(search.toLowerCase()) || m.provider.includes(search.toLowerCase()))
    : models;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Custom Models</h1>
        <p className="text-white/40 text-sm mt-1">{total} models configured across all users</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-xs" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name…"
            className="w-full pl-8 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none border"
            style={{ backgroundColor: "#0f0f0f", borderColor: BORDER }} />
        </div>
        <select value={providerFilter} onChange={e => { setProviderFilter(e.target.value); setPage(1); }}
          className="px-4 py-2.5 rounded-xl text-sm text-white border focus:outline-none"
          style={{ backgroundColor: "#0f0f0f", borderColor: BORDER }}>
          <option value="">All Providers</option>
          {Object.entries(PROVIDER_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      <div className="rounded-2xl border overflow-hidden" style={{ borderColor: BORDER }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-white/40 text-xs uppercase tracking-wider" style={{ backgroundColor: "#0a0a0a", borderColor: BORDER }}>
                <th className="px-4 py-3 text-left">Model</th>
                <th className="px-4 py-3 text-left">Provider</th>
                <th className="px-4 py-3 text-left">Model ID</th>
                <th className="px-4 py-3 text-left">Owner</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Added</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="py-16 text-center text-white/30 text-sm">Loading…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-16 text-center text-white/30 text-sm">No models found</td></tr>
              ) : filtered.map((m, i) => (
                <motion.tr key={m._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="border-b transition-colors hover:bg-white/[0.02]" style={{ borderColor: BORDER }}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${PROVIDER_COLORS[m.provider] || "#444"}22` }}>
                        <FaRobot size={11} style={{ color: PROVIDER_COLORS[m.provider] || "#888" }} />
                      </div>
                      <span className="text-white text-xs font-medium">{m.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                      style={{ backgroundColor: `${PROVIDER_COLORS[m.provider] || "#444"}22`, color: PROVIDER_COLORS[m.provider] || "#888" }}>
                      {PROVIDER_LABELS[m.provider] || m.provider}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-white/40 text-xs font-mono">{m.modelId || "—"}</span>
                  </td>
                  <td className="px-4 py-3">
                    {m.userId ? (
                      <div>
                        <p className="text-white/70 text-xs">{m.userId.name}</p>
                        <p className="text-white/30 text-[10px]">{m.userId.email}</p>
                      </div>
                    ) : <span className="text-white/20 text-xs">—</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${m.isActive ? "text-black" : "text-white/30 border border-white/10"}`}
                      style={m.isActive ? { backgroundColor: PRIMARY } : {}}>
                      {m.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white/40 text-xs">{new Date(m.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      <button onClick={() => setDeleteId(m._id)}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-colors">
                        <FaTrash size={12} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className="w-8 h-8 rounded-lg text-xs font-medium transition-colors"
              style={{ backgroundColor: p === page ? PRIMARY : "#0f0f0f", color: p === page ? "#000" : "rgba(255,255,255,0.4)", border: `1px solid ${BORDER}` }}>
              {p}
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {deleteId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm rounded-2xl border p-6" style={{ backgroundColor: "#0f0f0f", borderColor: BORDER }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-bold">Delete Model?</h3>
                <button onClick={() => setDeleteId(null)} className="text-white/30 hover:text-white"><FaTimes size={14} /></button>
              </div>
              <p className="text-white/50 text-sm mb-6">This will remove the model configuration. The user will lose access to this model.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteId(null)}
                  className="flex-1 py-2.5 rounded-xl border text-sm text-white/50 hover:bg-white/5"
                  style={{ borderColor: BORDER }}>Cancel</button>
                <button onClick={handleDelete}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-500 hover:bg-red-600 transition-colors">
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
