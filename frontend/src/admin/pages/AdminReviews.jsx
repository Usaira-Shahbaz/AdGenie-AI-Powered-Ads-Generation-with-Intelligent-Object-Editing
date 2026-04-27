import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaStar, FaCheck, FaTimes, FaTrash, FaHome,
  FaSearch, FaFilter, FaExclamationTriangle,
} from "react-icons/fa";
import { adminApi } from "../adminApi";

const PRIMARY = "#5bf0a5";
const TABS = [
  { label: "All",      value: ""         },
  { label: "Pending",  value: "pending"  },
  { label: "Approved", value: "approved" },
  { label: "Featured", value: "featured" },
];

function Stars({ rating }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(s => (
        <FaStar key={s} size={11} style={{ color: s <= rating ? "#facc15" : "#333" }} />
      ))}
    </div>
  );
}

function Badge({ children, color }) {
  return (
    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: `${color}20`, color }}>
      {children}
    </span>
  );
}

function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/70" onClick={onCancel} />
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="relative rounded-2xl p-6 w-full max-w-sm z-10 border"
        style={{ backgroundColor: "#111", borderColor: "#222" }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-full bg-red-500/10 flex items-center justify-center">
            <FaExclamationTriangle className="text-red-400" size={14} />
          </div>
          <p className="text-white text-sm font-medium">{message}</p>
        </div>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm text-white/50 hover:text-white hover:bg-white/5 transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors">
            Delete
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function AdminReviews() {
  const [reviews, setReviews]     = useState([]);
  const [total, setTotal]         = useState(0);
  const [page, setPage]           = useState(1);
  const [pages, setPages]         = useState(1);
  const [tab, setTab]             = useState("");
  const [loading, setLoading]     = useState(true);
  const [actionId, setActionId]   = useState(null); // which row is loading
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    adminApi.getReviews({ page, limit: 15, status: tab })
      .then(r => {
        if (r.success) {
          setReviews(r.data.reviews);
          setTotal(r.data.total);
          setPages(r.data.pages);
        }
      })
      .finally(() => setLoading(false));
  }, [page, tab]);

  useEffect(() => { load(); }, [load]);

  // Reset to page 1 when tab changes
  useEffect(() => { setPage(1); }, [tab]);

  const act = async (fn, id) => {
    setActionId(id);
    await fn(id);
    setActionId(null);
    load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActionId(deleteTarget);
    await adminApi.deleteReview(deleteTarget);
    setDeleteTarget(null);
    setActionId(null);
    load();
  };

  const pendingCount   = tab === "" ? reviews.filter(r => !r.isApproved).length : null;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Reviews</h1>
          <p className="text-white/40 text-sm mt-1">
            Moderate user feedback — approve, feature, or remove reviews shown on the homepage
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-white">{total}</p>
          <p className="text-xs text-white/30">total reviews</p>
        </div>
      </div>

      {/* Info banner */}
      <div className="rounded-xl px-4 py-3 text-sm flex items-center gap-3"
        style={{ backgroundColor: `${PRIMARY}10`, border: `1px solid ${PRIMARY}25` }}>
        <FaHome style={{ color: PRIMARY }} size={13} />
        <span className="text-white/60">
          Only <span style={{ color: PRIMARY }} className="font-semibold">Approved</span> reviews appear on the homepage.
          Use <span style={{ color: "#facc15" }} className="font-semibold">Featured</span> to pin the best ones to the top.
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl w-fit" style={{ backgroundColor: "#111" }}>
        {TABS.map(t => (
          <button key={t.value} onClick={() => setTab(t.value)}
            className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all"
            style={{
              backgroundColor: tab === t.value ? PRIMARY : "transparent",
              color: tab === t.value ? "black" : "rgba(255,255,255,0.4)",
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: "#0a0a0a", borderColor: "#1a1a1a" }}>
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="w-7 h-7 rounded-full border-2 border-white/10 animate-spin" style={{ borderTopColor: PRIMARY }} />
          </div>
        ) : reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-white/30">
            <FaStar size={28} className="mb-3 opacity-20" />
            <p className="text-sm">No reviews in this category</p>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: "#141414" }}>
            {/* Column headers */}
            <div className="grid grid-cols-12 gap-4 px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-white/20">
              <div className="col-span-3">User</div>
              <div className="col-span-1">Rating</div>
              <div className="col-span-4">Comment</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>

            <AnimatePresence>
              {reviews.map((r, i) => (
                <motion.div key={r._id}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }} transition={{ delay: i * 0.03 }}
                  className="grid grid-cols-12 gap-4 px-5 py-4 items-center hover:bg-white/[0.02] transition-colors"
                  style={{ opacity: actionId === r._id ? 0.5 : 1 }}>

                  {/* User */}
                  <div className="col-span-3 flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-black text-xs flex-shrink-0"
                      style={{ backgroundColor: PRIMARY }}>
                      {r.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-white text-xs font-medium truncate">{r.name}</p>
                      <p className="text-white/30 text-[10px]">{new Date(r.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>

                  {/* Rating */}
                  <div className="col-span-1">
                    <Stars rating={r.rating} />
                    <p className="text-white/30 text-[10px] mt-0.5">{r.rating}/5</p>
                  </div>

                  {/* Comment */}
                  <div className="col-span-4">
                    <p className="text-white/70 text-xs leading-relaxed line-clamp-2">"{r.comment}"</p>
                  </div>

                  {/* Status badges */}
                  <div className="col-span-2 flex flex-wrap gap-1">
                    {r.isApproved
                      ? <Badge color={PRIMARY}>Approved</Badge>
                      : <Badge color="#f87171">Pending</Badge>}
                    {r.featuredOnHome && <Badge color="#facc15">Featured</Badge>}
                  </div>

                  {/* Actions */}
                  <div className="col-span-2 flex items-center justify-end gap-1.5">
                    {/* Approve / Reject toggle */}
                    {!r.isApproved ? (
                      <button
                        onClick={() => act(adminApi.approveReview, r._id)}
                        disabled={actionId === r._id}
                        title="Approve — show on homepage"
                        className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-green-500/20"
                        style={{ color: PRIMARY }}>
                        <FaCheck size={11} />
                      </button>
                    ) : (
                      <button
                        onClick={() => act(adminApi.rejectReview, r._id)}
                        disabled={actionId === r._id}
                        title="Hide from homepage"
                        className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-red-500/20 text-red-400">
                        <FaTimes size={11} />
                      </button>
                    )}

                    {/* Feature toggle — only for approved */}
                    <button
                      onClick={() => act(adminApi.toggleFeaturedReview, r._id)}
                      disabled={actionId === r._id || !r.isApproved}
                      title={r.featuredOnHome ? "Unfeature" : "Feature on homepage"}
                      className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-yellow-500/20 disabled:opacity-20 disabled:cursor-not-allowed"
                      style={{ color: r.featuredOnHome ? "#facc15" : "rgba(255,255,255,0.25)" }}>
                      <FaHome size={11} />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => setDeleteTarget(r._id)}
                      disabled={actionId === r._id}
                      title="Delete permanently"
                      className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-red-500/20 text-red-400/50 hover:text-red-400">
                      <FaTrash size={10} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-white/30 text-xs">
            Page {page} of {pages} · {total} reviews
          </p>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-white/40 hover:text-white hover:bg-white/5 disabled:opacity-20 transition-colors">
              Previous
            </button>
            <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-white/40 hover:text-white hover:bg-white/5 disabled:opacity-20 transition-colors">
              Next
            </button>
          </div>
        </div>
      )}

      {/* Delete confirm modal */}
      <AnimatePresence>
        {deleteTarget && (
          <ConfirmModal
            message="Permanently delete this review? This cannot be undone."
            onConfirm={handleDelete}
            onCancel={() => setDeleteTarget(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
