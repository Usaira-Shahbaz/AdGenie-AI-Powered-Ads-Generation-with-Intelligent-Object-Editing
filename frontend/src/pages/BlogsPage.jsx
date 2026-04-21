import React, { useState, useEffect, useCallback } from "react";
import {
  FaSearch, FaCalendar, FaUser, FaTag, FaArrowRight,
  FaBookmark, FaEye, FaComments, FaChevronRight,
  FaFilter, FaFire, FaChartLine, FaNewspaper,
  FaLightbulb, FaStar, FaBullhorn, FaSpinner,
} from "react-icons/fa";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import Footer from "./../components/Footer";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const primaryColor = "#5bf0a5";
const primaryColorHover = "#3dd989";

const CATEGORIES = [
  { id: "all",       name: "All",       icon: <FaNewspaper /> },
  { id: "ai",        name: "AI",        icon: <FaLightbulb /> },
  { id: "marketing", name: "Marketing", icon: <FaBullhorn /> },
  { id: "design",    name: "Design",    icon: <FaEye /> },
  { id: "analytics", name: "Analytics", icon: <FaChartLine /> },
  { id: "strategy",  name: "Strategy",  icon: <FaStar /> },
];

const TRENDING_TAGS = ["AI Advertising","CTR","Ads Editing","ROI","A/B Testing","Facebook","Instagram","Google","Personalization","Automation"];

function BlogCard({ blog, featured = false }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }} viewport={{ once: true }}
      className="bg-white rounded-2xl overflow-hidden border border-gray-200 hover:shadow-xl transition-all duration-300 group cursor-pointer"
    >
      <Link to={`/blog/${blog.slug}`}>
        <div className="relative h-48 overflow-hidden">
          <img src={blog.image} alt={blog.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
          {featured && (
            <div className="absolute top-3 left-3">
              <span className="px-3 py-1 rounded-full text-xs font-medium text-black" style={{ backgroundColor: primaryColor }}>Featured</span>
            </div>
          )}
          {blog.trending && (
            <div className="absolute top-3 right-3">
              <span className="px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 bg-red-500 text-white">
                <FaFire className="text-xs" /> Trending
              </span>
            </div>
          )}
        </div>
        <div className="p-5">
          <div className="flex items-center flex-wrap gap-2 text-xs text-gray-500 mb-2">
            <span className="flex items-center gap-1"><FaCalendar className="text-xs" /> {new Date(blog.createdAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</span>
            <span>·</span><span>{blog.readTime}</span>
            <span>·</span><span className="flex items-center gap-1"><FaUser className="text-xs" /> {blog.author}</span>
          </div>
          <h3 className="text-lg font-bold mb-2 text-black group-hover:text-gray-700 transition-colors line-clamp-2">{blog.title}</h3>
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">{blog.excerpt}</p>
          <div className="flex items-center justify-between">
            <div className="flex gap-1 flex-wrap">
              {blog.tags.slice(0,2).map(tag => (
                <span key={tag} className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-600">{tag}</span>
              ))}
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1"><FaEye className="text-xs" /> {blog.views >= 1000 ? (blog.views/1000).toFixed(1)+'K' : blog.views}</span>
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

export default function BlogsPage() {
  const [blogs, setBlogs]           = useState([]);
  const [trending, setTrending]     = useState([]);
  const [total, setTotal]           = useState(0);
  const [pages, setPages]           = useState(1);
  const [page, setPage]             = useState(1);
  const [loading, setLoading]       = useState(true);
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery]       = useState("");
  const [searchInput, setSearchInput]       = useState("");

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 9, category: activeCategory, search: searchQuery });
      const r = await fetch(`${API_BASE}/blogs?${params}`);
      const data = await r.json();
      if (data.success) { setBlogs(data.data.blogs); setTotal(data.data.total); setPages(data.data.pages); }
    } catch (e) { console.error(e); }
    setLoading(false);
  }, [page, activeCategory, searchQuery]);

  useEffect(() => { fetchBlogs(); }, [fetchBlogs]);

  useEffect(() => {
    fetch(`${API_BASE}/blogs/trending`).then(r=>r.json()).then(d=>{ if(d.success) setTrending(d.data); });
  }, []);

  const handleSearch = (e) => { e.preventDefault(); setSearchQuery(searchInput); setPage(1); };
  const handleCategory = (id) => { setActiveCategory(id); setPage(1); };

  const featured = blogs.filter(b => b.featured);

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Hero */}
      <section className="pt-16 pb-20 px-4 sm:px-6 md:px-12 lg:px-24 bg-black relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full opacity-5"
            style={{ background: `radial-gradient(circle, ${primaryColor} 0%, transparent 70%)` }}
            animate={{ scale: [1,1.3,1] }} transition={{ duration: 8, repeat: Infinity }} />
          <motion.div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full opacity-5"
            style={{ background: `radial-gradient(circle, ${primaryColor} 0%, transparent 70%)` }}
            animate={{ scale: [1,1.2,1] }} transition={{ duration: 10, repeat: Infinity, delay: 1 }} />
        </div>
        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 leading-tight text-white">
            Marketing <span style={{ color: primaryColor }}>Insights</span><br className="hidden sm:block" />
            & <span style={{ color: primaryColor }}>Expert</span> Knowledge
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="text-lg sm:text-xl text-gray-300 mb-10 max-w-3xl mx-auto">
            Stay ahead with cutting-edge strategies, case studies, and AI-powered advertising insights.
          </motion.p>
          <motion.form onSubmit={handleSearch} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="max-w-2xl mx-auto">
            <div className="relative flex items-center">
              <FaSearch className="absolute left-4 text-gray-400 text-sm pointer-events-none" />
              <input type="text" placeholder="Search articles..." value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                className="w-full pl-11 pr-28 h-13 py-3.5 rounded-xl bg-gray-900 border border-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2"
                style={{ '--tw-ring-color': primaryColor }} />
              <button type="submit" className="absolute right-2 h-9 px-4 rounded-lg text-sm font-medium text-black"
                style={{ backgroundColor: primaryColor }}>Search</button>
            </div>
          </motion.form>
        </div>
      </section>

      {/* Main */}
      <section className="py-16 px-4 sm:px-6 md:px-12 lg:px-24 bg-white">
        <div className="max-w-7xl mx-auto">
          {/* Categories */}
          <div className="mb-10">
            <div className="flex flex-wrap gap-2 mb-5">
              {CATEGORIES.map(cat => (
                <button key={cat.id} onClick={() => handleCategory(cat.id)}
                  className="flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-all"
                  style={{
                    backgroundColor: activeCategory === cat.id ? primaryColor : 'transparent',
                    borderColor: activeCategory === cat.id ? primaryColor : '#d1d5db',
                    color: activeCategory === cat.id ? '#000' : '#4b5563',
                  }}>
                  {cat.icon} {cat.name}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <FaFilter className="text-gray-400" />
                {loading ? 'Loading…' : `${total} article${total !== 1 ? 's' : ''}`}
                {searchQuery && <><span>· Search: <strong>{searchQuery}</strong></span>
                  <button onClick={() => { setSearchQuery(''); setSearchInput(''); setPage(1); }} className="text-xs text-gray-400 hover:text-gray-700 underline">Clear</button></>}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Articles */}
            <div className="lg:col-span-2 space-y-10">
              {/* Featured */}
              {featured.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold text-black mb-5">Featured Articles</h2>
                  <div className="grid sm:grid-cols-2 gap-5">
                    {featured.map(b => <BlogCard key={b._id} blog={b} featured />)}
                  </div>
                </div>
              )}

              {/* All */}
              <div>
                <h2 className="text-2xl font-bold text-black mb-5">
                  {activeCategory === 'all' ? 'Latest Articles' : `${CATEGORIES.find(c=>c.id===activeCategory)?.name} Articles`}
                </h2>
                {loading ? (
                  <div className="flex items-center justify-center py-20">
                    <FaSpinner className="animate-spin text-2xl" style={{ color: primaryColor }} />
                  </div>
                ) : blogs.length === 0 ? (
                  <div className="text-center py-16 text-gray-400">No articles found.</div>
                ) : (
                  <div className="space-y-5">
                    {blogs.map(b => (
                      <motion.article key={b._id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }} viewport={{ once: true }}
                        className="bg-white p-5 rounded-2xl border border-gray-200 hover:shadow-lg transition-all group cursor-pointer">
                        <Link to={`/blog/${b.slug}`} className="flex flex-col sm:flex-row gap-5">
                          <div className="sm:w-44 flex-shrink-0">
                            <div className="relative h-36 rounded-xl overflow-hidden">
                              <img src={b.image} alt={b.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                              {b.trending && (
                                <div className="absolute top-2 right-2">
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1 bg-red-500 text-white">
                                    <FaFire size={8} /> Trending
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center flex-wrap gap-2 text-xs text-gray-500 mb-2">
                              <span className="flex items-center gap-1"><FaCalendar size={10} /> {new Date(b.createdAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</span>
                              <span>·</span><span>{b.readTime}</span>
                              <span>·</span><span className="flex items-center gap-1"><FaUser size={10} /> {b.author}</span>
                            </div>
                            <h3 className="text-lg font-bold mb-2 text-black group-hover:text-gray-700 line-clamp-2">{b.title}</h3>
                            <p className="text-gray-600 text-sm mb-3 line-clamp-2">{b.excerpt}</p>
                            <div className="flex items-center justify-between">
                              <div className="flex gap-1 flex-wrap">
                                {b.tags.slice(0,2).map(tag => (
                                  <span key={tag} className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-600">
                                    <FaTag className="inline mr-1 text-[9px]" />{tag}
                                  </span>
                                ))}
                              </div>
                              <div className="flex items-center gap-4 text-xs text-gray-500">
                                <span className="flex items-center gap-1"><FaEye size={10} /> {b.views >= 1000 ? (b.views/1000).toFixed(1)+'K' : b.views}</span>
                                <span className="font-medium flex items-center gap-1" style={{ color: primaryColor }}>
                                  Read More <FaArrowRight size={10} />
                                </span>
                              </div>
                            </div>
                          </div>
                        </Link>
                      </motion.article>
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {pages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-8">
                    {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                      <button key={p} onClick={() => setPage(p)}
                        className="w-9 h-9 rounded-lg text-sm font-medium transition-colors border"
                        style={{ backgroundColor: p === page ? primaryColor : 'transparent', color: p === page ? '#000' : '#6b7280', borderColor: p === page ? primaryColor : '#e5e7eb' }}>
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* Trending */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-black" style={{ backgroundColor: primaryColor }}>
                    <FaFire />
                  </div>
                  <h3 className="text-xl font-bold text-black">Trending Now</h3>
                </div>
                <div className="space-y-3">
                  {trending.map((b, i) => (
                    <Link key={b._id} to={`/blog/${b.slug}`}
                      className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group">
                      <span className="text-xl font-bold text-gray-200 group-hover:text-gray-300">{i+1}</span>
                      <div>
                        <h4 className="font-medium text-sm text-black group-hover:text-gray-700 line-clamp-2">{b.title}</h4>
                        <p className="text-xs text-gray-400 mt-0.5">{b.views >= 1000 ? (b.views/1000).toFixed(1)+'K' : b.views} views · {b.readTime}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6">
                <h3 className="text-xl font-bold mb-4 text-black">Popular Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {TRENDING_TAGS.map(tag => (
                    <button key={tag} onClick={() => { setSearchQuery(tag); setSearchInput(tag); setPage(1); }}
                      className="px-3 py-1.5 rounded text-sm border border-gray-300 hover:border-gray-400 hover:bg-gray-50 transition-colors text-gray-700">
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Newsletter */}
              <div className="bg-gradient-to-br from-black to-gray-900 rounded-2xl p-6 text-white">
                <h3 className="text-xl font-bold mb-2">Stay Updated</h3>
                <p className="text-gray-400 text-sm mb-5">Get weekly insights and AI advertising tips delivered to your inbox.</p>
                <div className="space-y-3">
                  <input type="email" placeholder="Your email"
                    className="w-full px-4 py-2.5 rounded-lg bg-white border border-gray-700 text-black placeholder-gray-400 focus:outline-none text-sm" />
                  <button className="w-full py-2.5 rounded-lg font-medium text-black flex items-center justify-center gap-2 text-sm"
                    style={{ backgroundColor: primaryColor }}>
                    Subscribe <FaArrowRight size={12} />
                  </button>
                </div>
                <p className="text-gray-500 text-xs mt-3">No spam. Unsubscribe anytime.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
