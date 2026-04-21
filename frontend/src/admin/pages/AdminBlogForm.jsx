import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { FaArrowLeft, FaStar, FaFire, FaToggleOn, FaToggleOff, FaImage } from "react-icons/fa";

const PRIMARY = "#5bf0a5";
const BORDER  = "#1c1c1c";
const CARD    = "#0f0f0f";
const INPUT   = "#0a0a0a";
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const EMPTY = { title:'', excerpt:'', content:'', author:'', category:'ai', tags:'', image:'', readTime:'5 min', featured:false, trending:false, published:true };

async function blogReq(path, options = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE}/blogs${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...options.headers },
  });
  return res.json();
}

function Field({ label, children, hint }) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 block" style={{ color: "rgba(255,255,255,0.35)" }}>
        {label}
      </label>
      {children}
      {hint && <p className="text-[10px] mt-1" style={{ color: "rgba(255,255,255,0.2)" }}>{hint}</p>}
    </div>
  );
}

function Input({ value, onChange, placeholder, type = "text" }) {
  return (
    <input type={type} value={value} onChange={onChange} placeholder={placeholder}
      className="w-full px-4 py-3 rounded-xl text-sm text-white focus:outline-none transition-colors"
      style={{ backgroundColor: INPUT, border: `1px solid ${BORDER}`, color: "#fff" }}
      onFocus={e => e.target.style.borderColor = PRIMARY}
      onBlur={e => e.target.style.borderColor = BORDER} />
  );
}

function Textarea({ value, onChange, placeholder, rows = 4, mono = false }) {
  return (
    <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows}
      className="w-full px-4 py-3 rounded-xl text-sm text-white focus:outline-none transition-colors resize-none admin-scroll"
      style={{ backgroundColor: INPUT, border: `1px solid ${BORDER}`, fontFamily: mono ? "monospace" : "inherit" }}
      onFocus={e => e.target.style.borderColor = PRIMARY}
      onBlur={e => e.target.style.borderColor = BORDER} />
  );
}

export default function AdminBlogForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm]     = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    blogReq(`/admin/${id}`).then(r => {
      if (r.success) setForm({ ...r.data, tags: r.data.tags.join(', ') });
    }).finally(() => setLoading(false));
  }, [id, isEdit]);

  const f = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const handleSave = async () => {
    if (!form.title.trim() || !form.content.trim() || !form.author.trim()) {
      alert('Title, content and author are required');
      return;
    }
    setSaving(true);
    const payload = { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
    const r = isEdit
      ? await blogReq(`/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
      : await blogReq('', { method: 'POST', body: JSON.stringify(payload) });
    if (r.success) navigate('/admin/blogs');
    else { alert(r.message || 'Failed to save'); setSaving(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 rounded-full border-2 border-white/10 animate-spin" style={{ borderTopColor: PRIMARY }} />
    </div>
  );

  return (
    <>
      {/* Scrollbar styles scoped to admin */}
      <style>{`
        .admin-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
        .admin-scroll::-webkit-scrollbar-track { background: #0a0a0a; border-radius: 4px; }
        .admin-scroll::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 4px; }
        .admin-scroll::-webkit-scrollbar-thumb:hover { background: ${PRIMARY}60; }
        .admin-page-scroll::-webkit-scrollbar { width: 6px; }
        .admin-page-scroll::-webkit-scrollbar-track { background: #080808; }
        .admin-page-scroll::-webkit-scrollbar-thumb { background: #1c1c1c; border-radius: 4px; }
        .admin-page-scroll::-webkit-scrollbar-thumb:hover { background: ${PRIMARY}50; }
      `}</style>

      <div className="p-6 pb-16 admin-page-scroll" style={{ fontFamily: "Inter, sans-serif" }}>
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate('/admin/blogs')}
            className="p-2 rounded-xl transition-colors text-white/40 hover:text-white hover:bg-white/5">
            <FaArrowLeft size={14} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">{isEdit ? 'Edit Blog' : 'New Blog'}</h1>
            <p className="text-white/30 text-sm mt-0.5">{isEdit ? 'Update the blog post' : 'Create a new blog post'}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main content — left 2 cols */}
          <div className="lg:col-span-2 space-y-5">
            {/* Title */}
            <div className="rounded-2xl p-6 space-y-1" style={{ backgroundColor: CARD, border: `1px solid ${BORDER}` }}>
              <Field label="Title *">
                <input value={form.title} onChange={e => f('title', e.target.value)}
                  placeholder="Enter blog title…"
                  className="w-full px-4 py-3 rounded-xl text-lg font-semibold text-white focus:outline-none transition-colors"
                  style={{ backgroundColor: INPUT, border: `1px solid ${BORDER}` }}
                  onFocus={e => e.target.style.borderColor = PRIMARY}
                  onBlur={e => e.target.style.borderColor = BORDER} />
              </Field>
              <Field label="Excerpt *" hint="Short description shown on the blog listing page">
                <Textarea value={form.excerpt} onChange={e => f('excerpt', e.target.value)}
                  placeholder="Write a compelling excerpt…" rows={3} />
              </Field>
            </div>

            {/* Content */}
            <div className="rounded-2xl p-6" style={{ backgroundColor: CARD, border: `1px solid ${BORDER}` }}>
              <Field label="Content * — Markdown supported" hint="Use ## for headings, **bold**, *italic*, - for lists">
                <Textarea value={form.content} onChange={e => f('content', e.target.value)}
                  placeholder={"## Introduction\n\nStart writing your blog post here...\n\n## Section 1\n\nYour content..."}
                  rows={22} mono />
              </Field>
            </div>
          </div>

          {/* Sidebar — right col */}
          <div className="space-y-5">
            {/* Publish settings */}
            <div className="rounded-2xl p-5" style={{ backgroundColor: CARD, border: `1px solid ${BORDER}` }}>
              <h3 className="text-white font-semibold text-sm mb-4">Publish Settings</h3>
              <div className="space-y-3">
                {[
                  ['published', 'Published', 'Visible to readers'],
                  ['featured',  'Featured',  'Show in featured section'],
                  ['trending',  'Trending',  'Show in trending sidebar'],
                ].map(([key, label, desc]) => (
                  <div key={key} className="flex items-center justify-between py-2 border-b last:border-0" style={{ borderColor: BORDER }}>
                    <div>
                      <p className="text-white text-xs font-medium">{label}</p>
                      <p className="text-white/30 text-[10px]">{desc}</p>
                    </div>
                    <button onClick={() => f(key, !form[key])}
                      className={`text-2xl transition-colors ${form[key] ? 'text-green-400' : 'text-white/15'}`}>
                      {form[key] ? <FaToggleOn /> : <FaToggleOff />}
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-5 space-y-3">
                <button onClick={handleSave} disabled={saving}
                  className="w-full py-3 rounded-xl text-sm font-bold text-black transition-all hover:scale-[1.02] disabled:opacity-60"
                  style={{ backgroundColor: PRIMARY }}>
                  {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Publish Blog'}
                </button>
                <button onClick={() => navigate('/admin/blogs')}
                  className="w-full py-3 rounded-xl text-sm font-medium text-white/40 hover:text-white transition-colors border"
                  style={{ borderColor: BORDER }}>
                  Cancel
                </button>
              </div>
            </div>

            {/* Meta */}
            <div className="rounded-2xl p-5 space-y-4" style={{ backgroundColor: CARD, border: `1px solid ${BORDER}` }}>
              <h3 className="text-white font-semibold text-sm">Meta</h3>
              <Field label="Author *">
                <Input value={form.author} onChange={e => f('author', e.target.value)} placeholder="Author name" />
              </Field>
              <Field label="Category">
                <select value={form.category} onChange={e => f('category', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm text-white focus:outline-none"
                  style={{ backgroundColor: INPUT, border: `1px solid ${BORDER}` }}>
                  {['ai','marketing','design','analytics','strategy'].map(c => (
                    <option key={c} value={c} style={{ backgroundColor: "#0a0a0a" }}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>
                  ))}
                </select>
              </Field>
              <Field label="Read Time">
                <Input value={form.readTime} onChange={e => f('readTime', e.target.value)} placeholder="5 min" />
              </Field>
              <Field label="Tags" hint="Comma separated: AI, Marketing, ROI">
                <Input value={form.tags} onChange={e => f('tags', e.target.value)} placeholder="AI, Marketing, ROI" />
              </Field>
            </div>

            {/* Cover image */}
            <div className="rounded-2xl p-5 space-y-4" style={{ backgroundColor: CARD, border: `1px solid ${BORDER}` }}>
              <h3 className="text-white font-semibold text-sm flex items-center gap-2">
                <FaImage size={12} style={{ color: PRIMARY }} /> Cover Image
              </h3>
              <Field label="Image URL">
                <Input value={form.image} onChange={e => f('image', e.target.value)} placeholder="https://..." />
              </Field>
              {form.image && (
                <div className="rounded-xl overflow-hidden h-36 border" style={{ borderColor: BORDER }}>
                  <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
