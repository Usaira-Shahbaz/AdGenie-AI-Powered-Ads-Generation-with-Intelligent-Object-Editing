import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaSearch, FaTrash, FaTimes, FaClock } from "react-icons/fa";
import { adminApi, SERVER } from "../adminApi";

const PRIMARY = "#5bf0a5";
const BORDER = "#1a1a1a";

export default function AdminImages() {
  const [images, setImages] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [preview, setPreview] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    const r = await adminApi.getImages({ page, limit: 24, search });
    if (r.success) { setImages(r.data.images); setTotal(r.data.total); setPages(r.data.pages); }
    setLoading(false);
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    await adminApi.deleteImage(deleteId);
    setDeleteId(null);
    load();
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Images</h1>
        <p className="text-white/40 text-sm mt-1">{total} total generated images</p>
      </div>

      <div className="relative max-w-sm">
        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-xs" />
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by prompt…"
          className="w-full pl-8 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none border"
          style={{ backgroundColor: "#0f0f0f", borderColor: BORDER }} />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 rounded-full border-2 border-white/10 animate-spin" style={{ borderTopColor: PRIMARY }} />
        </div>
      ) : images.length === 0 ? (
        <div className="text-center py-16 text-white/30 text-sm">No images found</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {images.map((img, i) => (
            <motion.div key={img._id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.02 }}
              className="group relative rounded-xl overflow-hidden border aspect-square cursor-pointer"
              style={{ borderColor: BORDER, backgroundColor: "#0f0f0f" }}
              onClick={() => setPreview(img)}>
              <img src={`${SERVER}${img.imageUrl}`} alt={img.prompt}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all duration-300 flex flex-col justify-between p-2">
                <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={e => { e.stopPropagation(); setDeleteId(img._id); }}
                    className="p-1.5 rounded-lg bg-red-500/80 hover:bg-red-500 text-white transition-colors">
                    <FaTrash size={10} />
                  </button>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-white text-[9px] line-clamp-2 leading-tight">{img.prompt}</p>
                  {img.genTime > 0 && (
                    <p className="text-white/50 text-[9px] flex items-center gap-1 mt-1">
                      <FaClock size={7} /> {img.genTime}s
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: Math.min(pages, 10) }, (_, i) => i + 1).map(p => (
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
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="relative max-w-lg w-full rounded-2xl overflow-hidden border"
              style={{ borderColor: BORDER, backgroundColor: "#0f0f0f" }}
              onClick={e => e.stopPropagation()}>
              <button onClick={() => setPreview(null)}
                className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/60 text-white/60 hover:text-white">
                <FaTimes size={14} />
              </button>
              <img src={`${SERVER}${preview.imageUrl}`} alt={preview.prompt} className="w-full h-auto max-h-[60vh] object-contain" />
              <div className="p-4 space-y-2">
                <p className="text-white text-sm">{preview.prompt}</p>
                <div className="flex items-center gap-4 text-xs text-white/40">
                  {preview.userId && <span>By: {preview.userId.name}</span>}
                  {preview.genTime > 0 && <span><FaClock className="inline mr-1" />{preview.genTime}s</span>}
                  <span>{new Date(preview.createdAt).toLocaleDateString()}</span>
                </div>
                <button onClick={() => { setDeleteId(preview._id); setPreview(null); }}
                  className="flex items-center gap-2 text-xs text-red-400 hover:text-red-300 transition-colors mt-2">
                  <FaTrash size={10} /> Delete Image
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
                <h3 className="text-white font-bold">Delete Image?</h3>
                <button onClick={() => setDeleteId(null)} className="text-white/30 hover:text-white"><FaTimes size={14} /></button>
              </div>
              <p className="text-white/50 text-sm mb-6">This will permanently delete the generated image.</p>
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
