import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaCalendar, FaUser, FaTag, FaArrowLeft, FaEye, FaFire, FaArrowRight } from "react-icons/fa";
import Footer from "../components/Footer";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const API_BASE     = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const primaryColor = "#5bf0a5";
const primaryDark  = "#3dd989";
const BG           = "#0d0d0d";
const CARD         = "#141414";
const BORDER       = "#222222";
const BORDER2      = "#2a2a2a";

export default function BlogDetailPage() {
  const { slug } = useParams();
  const [blog, setBlog]       = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    setBlog(null);
    fetch(`${API_BASE}/blogs/${slug}`)
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          setBlog(d.data);
          return fetch(`${API_BASE}/blogs?category=${d.data.category}&limit=4`);
        }
        setError("Blog not found");
      })
      .then(r => r && r.json())
      .then(d => { if (d?.success) setRelated(d.data.blogs.filter(b => b.slug !== slug).slice(0, 2)); })
      .catch(() => setError("Failed to load blog"))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#0a0a0a" }}>
      <div className="w-10 h-10 rounded-full border-4 border-white/10 animate-spin" style={{ borderTopColor: primaryColor }} />
    </div>
  );

  if (error || !blog) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ backgroundColor: "#0a0a0a" }}>
      <p className="text-white/50">{error || "Blog not found"}</p>
      <Link to="/blog" className="text-sm font-medium" style={{ color: primaryColor }}>← Back to Blog</Link>
    </div>
  );

  return (
    <div className="min-h-screen" style={{ fontFamily: "Inter, sans-serif", backgroundColor: BG }}>

      {/* Hero — full black */}
      <div style={{ backgroundColor: "#000" }}>
        <div className="max-w-5xl mx-auto px-6 pt-20 pb-8">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <Link to="/blog" className="inline-flex items-center gap-2 text-sm mb-8 text-white/40 hover:text-white transition-colors">
              <FaArrowLeft size={11} /> Back to Blog
            </Link>

            <div className="flex items-center gap-3 mb-5">
              <span className="px-3 py-1 rounded-full text-xs font-bold text-black capitalize"
                style={{ backgroundColor: primaryColor }}>{blog.category}</span>
              {blog.trending && (
                <span className="px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 bg-red-500 text-white">
                  <FaFire size={9} /> Trending
                </span>
              )}
            </div>

            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight max-w-3xl">
              {blog.title}
            </h1>
            <p className="text-white/50 text-lg mb-8 max-w-2xl leading-relaxed">{blog.excerpt}</p>

            <div className="flex flex-wrap items-center gap-5 text-sm text-white/40 pb-10">
              <span className="flex items-center gap-1.5"><FaUser size={11} /> {blog.author}</span>
              <span className="flex items-center gap-1.5">
                <FaCalendar size={11} />
                {new Date(blog.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
              <span>{blog.readTime} read</span>
              <span className="flex items-center gap-1.5">
                <FaEye size={11} />
                {blog.views >= 1000 ? (blog.views / 1000).toFixed(1) + 'K' : blog.views} views
              </span>
            </div>
          </motion.div>
        </div>

        {/* Cover image */}
        {blog.image && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
            <div className="max-w-5xl mx-auto px-6">
              <div className="rounded-t-3xl overflow-hidden" style={{ height: "420px" }}>
                <img src={blog.image} alt={blog.title} className="w-full h-full object-cover" />
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Content — dark */}
      <div style={{ backgroundColor: BG }}>
        <div className="max-w-5xl mx-auto px-6 py-14">
          <div className="grid lg:grid-cols-4 gap-12">

            {/* Article */}
            <motion.article initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }} className="lg:col-span-3">

              <div className="rounded-2xl p-8 md:p-10" style={{ backgroundColor: CARD, border: `1px solid ${BORDER}` }}>
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
                  h2: ({ children, ...p }) => <h2 style={{ fontSize:"1.5rem", fontWeight:700, color:"#fff", marginTop:"2rem", marginBottom:"1rem", paddingBottom:"0.5rem", borderBottom:`1px solid ${BORDER2}` }} {...p}>{children}</h2>,
                  h3: ({ children, ...p }) => <h3 style={{ fontSize:"1.2rem", fontWeight:700, color:"#f3f4f6", marginTop:"1.5rem", marginBottom:"0.75rem" }} {...p}>{children}</h3>,
                  p:  ({ children, ...p }) => <p  style={{ color:"#9ca3af", marginBottom:"1rem", lineHeight:"1.8" }} {...p}>{children}</p>,
                  ul: ({ children, ...p }) => <ul style={{ color:"#9ca3af", marginLeft:"1.5rem", marginBottom:"1rem", listStyleType:"disc" }} {...p}>{children}</ul>,
                  ol: ({ children, ...p }) => <ol style={{ color:"#9ca3af", marginLeft:"1.5rem", marginBottom:"1rem", listStyleType:"decimal" }} {...p}>{children}</ol>,
                  li: ({ children, ...p }) => <li style={{ color:"#9ca3af", marginBottom:"0.35rem" }} {...p}>{children}</li>,
                  strong: ({ children, ...p }) => <strong style={{ color:"#f9fafb", fontWeight:700 }} {...p}>{children}</strong>,
                  a: ({ children, ...p }) => <a style={{ color:primaryColor, fontWeight:500 }} {...p}>{children}</a>,
                  blockquote: ({ children, ...p }) => <blockquote style={{ borderLeft:`3px solid ${primaryColor}`, padding:"0.75rem 1rem", color:"#6b7280", fontStyle:"italic", margin:"1.5rem 0", backgroundColor:"#1a1a1a", borderRadius:"0 8px 8px 0" }} {...p}>{children}</blockquote>,
                  code: ({ inline, children, ...p }) => inline
                    ? <code style={{ backgroundColor:"#1f1f1f", padding:"0.15rem 0.4rem", borderRadius:"4px", fontSize:"0.875rem", color:primaryColor, fontFamily:"monospace", border:`1px solid ${BORDER2}` }} {...p}>{children}</code>
                    : <pre style={{ backgroundColor:"#0a0a0a", color:"#e5e7eb", padding:"1.25rem", borderRadius:"12px", overflowX:"auto", fontSize:"0.875rem", marginBottom:"1rem", border:`1px solid #1f1f1f` }}><code {...p}>{children}</code></pre>,
                  table: ({ children, ...p }) => <div style={{ overflowX:"auto", marginBottom:"1rem" }}><table style={{ width:"100%", borderCollapse:"collapse", fontSize:"0.9rem" }} {...p}>{children}</table></div>,
                  th: ({ children, ...p }) => <th style={{ backgroundColor:"#1a1a1a", padding:"0.6rem 1rem", textAlign:"left", fontWeight:600, color:"#f3f4f6", borderBottom:`1px solid ${BORDER2}` }} {...p}>{children}</th>,
                  td: ({ children, ...p }) => <td style={{ padding:"0.6rem 1rem", color:"#9ca3af", borderBottom:"1px solid #1f1f1f" }} {...p}>{children}</td>,
                }}>
                  {blog.content}
                </ReactMarkdown>
              </div>

              {/* Tags */}
              <div className="mt-6 flex flex-wrap gap-2">
                {blog.tags.map(tag => (
                  <Link key={tag} to="/blog"
                    className="px-3 py-1.5 rounded-full text-sm flex items-center gap-1.5 transition-all"
                    style={{ backgroundColor: "#1a1a1a", border: `1px solid ${BORDER2}`, color: "#9ca3af" }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = primaryColor; e.currentTarget.style.color = primaryColor; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = BORDER2; e.currentTarget.style.color = "#9ca3af"; }}>
                    <FaTag size={9} /> {tag}
                  </Link>
                ))}
              </div>

              {/* Author */}
              <div className="mt-6 p-5 rounded-2xl flex items-center gap-4"
                style={{ backgroundColor: CARD, border: `1px solid ${BORDER}` }}>
                <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-black text-lg flex-shrink-0"
                  style={{ backgroundColor: primaryColor }}>
                  {blog.author.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-white">{blog.author}</p>
                  <p className="text-sm text-white/40">AdGenie Content Team</p>
                </div>
              </div>
            </motion.article>

            {/* Sidebar */}
            <aside className="lg:col-span-1">
              <div className="sticky top-28 space-y-4">
                {/* Quick info */}
                <div className="rounded-2xl p-5" style={{ backgroundColor: CARD, border: `1px solid ${BORDER}` }}>
                  <h4 className="font-bold text-white mb-4 text-sm">Quick Info</h4>
                  <div className="space-y-0 text-xs">
                    {[
                      ["Category", <span className="capitalize font-semibold text-white">{blog.category}</span>],
                      ["Read time", <span className="font-semibold text-white">{blog.readTime}</span>],
                      ["Views",     <span className="font-semibold text-white">{blog.views >= 1000 ? (blog.views/1000).toFixed(1)+'K' : blog.views}</span>],
                      ["Published", <span className="font-semibold text-white">{new Date(blog.createdAt).toLocaleDateString()}</span>],
                    ].map(([label, val]) => (
                      <div key={label} className="flex justify-between items-center py-2.5 border-b last:border-0"
                        style={{ borderColor: BORDER }}>
                        <span className="text-white/40">{label}</span>{val}
                      </div>
                    ))}
                  </div>
                </div>

                {/* CTA */}
                <div className="rounded-2xl p-5" style={{ background: "linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%)", border: `1px solid ${BORDER2}` }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center mb-3"
                    style={{ backgroundColor: primaryColor }}>
                    <span className="text-black font-bold text-xs">AG</span>
                  </div>
                  <h4 className="font-bold mb-1.5 text-sm text-white">Create AI Ads</h4>
                  <p className="text-white/40 text-xs mb-4 leading-relaxed">Put these insights into action with AdGenie's AI ad generator.</p>
                  <Link to="/chat"
                    className="block w-full py-2.5 rounded-xl text-center text-sm font-bold text-black transition-all hover:scale-[1.02]"
                    style={{ backgroundColor: primaryColor }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = primaryDark}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = primaryColor}>
                    Try AdGenie Free
                  </Link>
                </div>
              </div>
            </aside>
          </div>

          {/* Related */}
          {related.length > 0 && (
            <div className="mt-14 pt-10" style={{ borderTop: `1px solid ${BORDER}` }}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Related Articles</h2>
                <Link to="/blog" className="text-sm font-medium flex items-center gap-1.5"
                  style={{ color: primaryColor }}>
                  View All <FaArrowRight size={11} />
                </Link>
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                {related.map(b => (
                  <Link key={b._id} to={`/blog/${b.slug}`}
                    className="group flex gap-4 p-4 rounded-2xl transition-all"
                    style={{ backgroundColor: CARD, border: `1px solid ${BORDER}` }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = BORDER2}
                    onMouseLeave={e => e.currentTarget.style.borderColor = BORDER}>
                    <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                      <img src={b.image} alt={b.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white/30 mb-1">{b.readTime} · {b.author}</p>
                      <h4 className="text-sm font-bold text-white/80 group-hover:text-white line-clamp-2 transition-colors">{b.title}</h4>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
