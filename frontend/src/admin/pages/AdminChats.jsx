import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaSearch, FaTrash, FaExternalLinkAlt, FaTimes, FaLock, FaGlobe } from "react-icons/fa";
import { adminApi } from "../adminApi";

const PRIMARY = "#5bf0a5";
const BORDER = "#1a1a1a";

export default function AdminChats() {
  const [chats, setChats] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [publicFilter, setPublicFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = { page, limit: 15, search };
    if (publicFilter !== "") params.isPublic = publicFilter;
    const r = await adminApi.getChats(params);
    if (r.success) { setChats(r.data.chats); setTotal(r.data.total); setPages(r.data.pages); }
    setLoading(false);
  }, [page, search, publicFilter]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    await adminApi.deleteChat(deleteId);
    setDeleteId(null);
    load();
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Chats</h1>
        <p className="text-white/40 text-sm mt-1">{total} total sessions</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-xs" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by title…"
            className="w-full pl-8 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none border"
            style={{ backgroundColor: "#0f0f0f", borderColor: BORDER }} />
        </div>
        <select value={publicFilter} onChange={e => { setPublicFilter(e.target.value); setPage(1); }}
          className="px-4 py-2.5 rounded-xl text-sm text-white border focus:outline-none"
          style={{ backgroundColor: "#0f0f0f", borderColor: BORDER }}>
          <option value="">All Chats</option>
          <option value="true">Public Only</option>
          <option value="false">Private Only</option>
        </select>
      </div>

      <div className="rounded-2xl border overflow-hidden" style={{ borderColor: BORDER }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-white/40 text-xs uppercase tracking-wider" style={{ backgroundColor: "#0a0a0a", borderColor: BORDER }}>
                <th className="px-4 py-3 text-left">Title</th>
                <th className="px-4 py-3 text-left">User</th>
                <th className="px-4 py-3 text-left">Messages</th>
                <th className="px-4 py-3 text-left">Visibility</th>
                <th className="px-4 py-3 text-left">Created</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="py-16 text-center text-white/30 text-sm">Loading…</td></tr>
              ) : chats.length === 0 ? (
                <tr><td colSpan={6} className="py-16 text-center text-white/30 text-sm">No chats found</td></tr>
              ) : chats.map((c, i) => (
                <motion.tr key={c._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="border-b transition-colors hover:bg-white/[0.02]" style={{ borderColor: BORDER }}>
                  <td className="px-4 py-3">
                    <p className="text-white text-xs font-medium truncate max-w-[200px]">{c.title || "Untitled"}</p>
                    <p className="text-white/30 text-[10px] font-mono mt-0.5 truncate max-w-[200px]">{c.sessionId}</p>
                  </td>
                  <td className="px-4 py-3">
                    {c.userId ? (
                      <div>
                        <p className="text-white/70 text-xs">{c.userId.name}</p>
                        <p className="text-white/30 text-[10px]">{c.userId.email}</p>
                      </div>
                    ) : <span className="text-white/20 text-xs">Anonymous</span>}
                  </td>
                  <td className="px-4 py-3 text-white/60 text-xs">{c.messageCount}</td>
                  <td className="px-4 py-3">
                    <span className={`flex items-center gap-1 text-[10px] font-medium w-fit px-2 py-0.5 rounded-full ${c.isPublic ? "text-black" : "text-white/40 border border-white/10"}`}
                      style={c.isPublic ? { backgroundColor: PRIMARY } : {}}>
                      {c.isPublic ? <><FaGlobe size={8} /> Public</> : <><FaLock size={8} /> Private</>}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white/40 text-xs">{new Date(c.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {c.isPublic && (
                        <a href={`/share/${c.sessionId}`} target="_blank" rel="noreferrer"
                          className="p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors">
                          <FaExternalLinkAlt size={11} />
                        </a>
                      )}
                      <button onClick={() => setDeleteId(c._id)}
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
                <h3 className="text-white font-bold">Delete Chat?</h3>
                <button onClick={() => setDeleteId(null)} className="text-white/30 hover:text-white"><FaTimes size={14} /></button>
              </div>
              <p className="text-white/50 text-sm mb-6">This will permanently delete the chat session and all its messages.</p>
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
