import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaSearch, FaTrash, FaEdit, FaTimes, FaPlus, FaEye, FaToggleOn, FaToggleOff, FaStar, FaFire } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const PRIMARY = "#5bf0a5";
const BORDER  = "#1a1a1a";
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function blogReq(path, options = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE}/blogs${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...options.headers },
  });
  return res.json();
}

export default function AdminBlogs() {
  const navigate = useNavigate();
  const [blogs, setBlogs]       = useState([]);
  const [total, setTotal]       = useState(0);
  const [pages, setPages]       = useState(1);
  const [page, setPage]         = useState(1);
  const [search, setSearch]     = useState("");
  const [loading, setLoading]   = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [preview, setPreview]   = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const r = await blogReq(`/admin/all?page=${page}&limit=12&search=${search}`);
    if (r.success) { setBlogs(r.data.blogs); setTotal(r.data.total); setPages(r.data.pages); }
    setLoading(false);
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    await blogReq(`/${deleteId}`, { method: 'DELETE' });
    setDeleteId(null);
    load();
  };

  const togglePublished = async (id, current) => {
    await blogReq(`/${id}`, { method: 'PUT', body: JSON.stringify({ published: !current }) });
    load();
  };

  return (
    <>
      <style>{`
        .admin-scroll::-webkit-scrollbar { width: 5px; height: 5px; }
        .admin-scroll::-webkit-scrollbar-track { background: transparent; }
        .admin-scroll::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 4px; }
        .admin-scroll::-webkit-scrollbar-thumb:hover { background: ${PRIMARY}55; }
      `}</style>

      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Blogs</h1>
            <p className="text-white/40 text-sm mt-1">{total} total articles</p>
          </div>
          <button onClick={() => navigate('/admin/blogs/new')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-black transition-all hover:scale-[1.02]"
            style={{ backgroundColor: PRIMARY }}>
            <FaPlus size={12} /> New Blog
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-xs" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by title…"
            className="w-full pl-8 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none border"
            style={{ backgroundColor: "#0f0f0f", borderColor: BORDER }} />
        </div>

        {/* Table */}
        <div className="rounded-2xl border overflow-hidden" style={{ borderColor: BORDER }}>
          <div className="overflow-x-auto admin-scroll">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-white/40 text-xs uppercase tracking-wider"
                  style={{ backgroundColor: "#0a0a0a", borderColor: BORDER }}>
                  <th className="px-4 py-3 text-left">Title</th>
                  <th className="px-4 py-3 text-left">Author</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-left">Views</th>
                  <th className="px-4 py-3 text-left">Flags</th>
                  <th className="px-4 py-3 text-left">Published</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="py-16 text-center text-white/30 text-sm">Loading…</td></tr>
                ) : blogs.length === 0 ? (
                  <tr><td colSpan={7} className="py-16 text-center text-white/30 text-sm">No blogs found</td></tr>
                ) : blogs.map((b, i) => (
                  <motion.tr key={b._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b transition-colors hover:bg-white/[0.02]" style={{ borderColor: BORDER }}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {b.image && <img src={b.image} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />}
                        <div>
                          <p className="text-white text-xs font-medium line-clamp-1 max-w-[200px]">{b.title}</p>
                          <p className="text-white/30 text-[10px] mt-0.5">{b.readTime}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-white/60 text-xs">{b.author}</td>
                    <td className="px-4 py-3">
                      <span className="text-[10px] px-2 py-0.5 rounded-full capitalize font-medium text-black"
                        style={{ backgroundColor: PRIMARY }}>{b.category}</span>
                    </td>
                    <td className="px-4 py-3 text-white/60 text-xs">
                      <span className="flex items-center gap-1">
                        <FaEye size={9} /> {b.views >= 1000 ? (b.views/1000).toFixed(1)+'K' : b.views}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        {b.featured && <FaStar size={12} style={{ color: '#f59e0b' }} title="Featured" />}
                        {b.trending && <FaFire size={12} className="text-red-400" title="Trending" />}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => togglePublished(b._id, b.published)}
                        className={`text-xl transition-colors ${b.published ? 'text-green-400' : 'text-white/20'}`}>
                        {b.published ? <FaToggleOn /> : <FaToggleOff />}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => setPreview(b)}
                          className="p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors">
                          <FaEye size={12} />
                        </button>
                        <button onClick={() => navigate(`/admin/blogs/edit/${b._id}`)}
                          className="p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors">
                          <FaEdit size={12} />
                        </button>
                        <button onClick={() => setDeleteId(b._id)}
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

        {/* Pagination */}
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

        {/* Preview Modal */}
        <AnimatePresence>
          {preview && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
              onClick={() => setPreview(null)}>
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-lg rounded-2xl border overflow-hidden relative"
                style={{ backgroundColor: "#0f0f0f", borderColor: BORDER }}
                onClick={e => e.stopPropagation()}>
                <button onClick={() => setPreview(null)}
                  className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/60 text-white/60 hover:text-white">
                  <FaTimes size={13} />
                </button>
                {preview.image && <img src={preview.image} alt={preview.title} className="w-full h-48 object-cover" />}
                <div className="p-5">
                  <span className="text-[10px] px-2 py-0.5 rounded-full capitalize font-medium text-black mb-3 inline-block"
                    style={{ backgroundColor: PRIMARY }}>{preview.category}</span>
                  <h3 className="text-white font-bold text-lg mb-2">{preview.title}</h3>
                  <p className="text-white/50 text-sm mb-4">{preview.excerpt}</p>
                  <div className="flex items-center gap-3 text-xs text-white/30">
                    <span>{preview.author}</span><span>·</span>
                    <span>{preview.readTime}</span><span>·</span>
                    <span>{preview.views} views</span>
                  </div>
                  <button onClick={() => { setPreview(null); navigate(`/admin/blogs/edit/${preview._id}`); }}
                    className="mt-4 w-full py-2.5 rounded-xl text-sm font-semibold text-black"
                    style={{ backgroundColor: PRIMARY }}>
                    Edit This Blog
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Delete Confirm */}
        <AnimatePresence>
          {deleteId && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-sm rounded-2xl border p-6" style={{ backgroundColor: "#0f0f0f", borderColor: BORDER }}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-bold">Delete Blog?</h3>
                  <button onClick={() => setDeleteId(null)} className="text-white/30 hover:text-white"><FaTimes size={14} /></button>
                </div>
                <p className="text-white/50 text-sm mb-6">This will permanently delete the blog post and cannot be undone.</p>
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
    </>
  );
}
