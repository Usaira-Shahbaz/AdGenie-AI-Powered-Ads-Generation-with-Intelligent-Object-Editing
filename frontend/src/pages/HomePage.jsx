import React, { useEffect, useState } from "react";
import {
  FaArrowRight, FaPlay, FaStar, FaCheck,
  FaLightbulb, FaChartLine, FaMagic, FaDownload,
  FaShareAlt, FaTimes, FaEdit,
} from "react-icons/fa";
import { IoSparkles, IoRocket } from "react-icons/io5";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const primaryColor = "#5bf0a5";
const primaryColorHover = "#3dd989";

// ── Animated counter ─────────────────────────────────────────────────────────
function Counter({ target, suffix = "" }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!target) return;
    const step = Math.ceil(target / 60);
    const timer = setInterval(() => {
      setCount(prev => {
        if (prev + step >= target) { clearInterval(timer); return target; }
        return prev + step;
      });
    }, 20);
    return () => clearInterval(timer);
  }, [target]);
  return <>{count.toLocaleString()}{suffix}</>;
}

// ── Star rating display ───────────────────────────────────────────────────────
function Stars({ rating, size = 14 }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(s => (
        <FaStar key={s} size={size}
          style={{ color: s <= Math.round(rating) ? "#facc15" : "#d1d5db" }} />
      ))}
    </div>
  );
}

// ── Feedback modal ────────────────────────────────────────────────────────────
function FeedbackModal({ onClose, onSubmitted }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover]   = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const submit = async () => {
    if (!rating)   return setError("Please select a rating.");
    if (!comment.trim()) return setError("Please write a comment.");
    setLoading(true); setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ rating, comment }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      onSubmitted();
    } catch (e) {
      setError(e.message || "Failed to submit.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black bg-opacity-60" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="relative bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl z-10"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-black">
          <FaTimes />
        </button>
        <h3 className="text-2xl font-bold text-black mb-1">Share your experience</h3>
        <p className="text-gray-500 text-sm mb-6">Your feedback helps us improve AdGenie for everyone.</p>

        {/* Star picker */}
        <div className="flex gap-2 mb-5">
          {[1,2,3,4,5].map(s => (
            <button key={s}
              onMouseEnter={() => setHover(s)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setRating(s)}
              className="transition-transform hover:scale-110"
            >
              <FaStar size={28} style={{ color: s <= (hover || rating) ? "#facc15" : "#d1d5db" }} />
            </button>
          ))}
        </div>

        <textarea
          value={comment}
          onChange={e => setComment(e.target.value)}
          placeholder="Tell us what you think..."
          maxLength={500}
          rows={4}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 bg-white resize-none focus:outline-none focus:border-gray-400 mb-1"
        />
        <p className="text-xs text-gray-400 text-right mb-4">{comment.length}/500</p>

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <button
          onClick={submit}
          disabled={loading}
          className="w-full py-3 rounded-full font-semibold text-black transition-all hover:scale-105 disabled:opacity-50"
          style={{ backgroundColor: primaryColor }}
        >
          {loading ? "Submitting…" : "Submit Feedback"}
        </button>
      </motion.div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
function HomePage() {
  const navigate = useNavigate();
  const [liveStats, setLiveStats]       = useState(null);
  const [feedbacks, setFeedbacks]       = useState([]);
  const [showModal, setShowModal]       = useState(false);
  const [submitted, setSubmitted]       = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate("/login");
  }, [navigate]);

  // Fetch public stats + feedback
  useEffect(() => {
    fetch(`${API_BASE}/feedback`)
      .then(r => r.json())
      .then(res => {
        if (res.success) {
          setLiveStats(res.data.stats);
          setFeedbacks(res.data.feedbacks);
        }
      })
      .catch(() => {});
  }, [submitted]);

  const handleSubmitted = () => {
    setSubmitted(true);
    setShowModal(false);
  };

  const adVariants = {
    float1: { y: [0,-20,0], transition: { duration:4, repeat:Infinity, ease:"easeInOut" } },
    float2: { y: [0,-25,0], transition: { duration:5, repeat:Infinity, ease:"easeInOut", delay:0.5 } },
    float3: { y: [0,-15,0], transition: { duration:3.5, repeat:Infinity, ease:"easeInOut", delay:1 } },
  };

  return (
    <div className="min-h-screen" style={{ fontFamily: "Inter, sans-serif" }}>

      {/* ── Hero ── */}
      <section className="pt-3 pb-32 px-6 md:px-12 lg:px-24 bg-black relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full opacity-5"
            style={{ background: `radial-gradient(circle, ${primaryColor} 0%, transparent 70%)` }}
            animate={{ scale:[1,1.2,1] }} transition={{ duration:8, repeat:Infinity }} />
          <motion.div className="absolute bottom-1/4 left-1/4 w-64 h-64 rounded-full opacity-5"
            style={{ background: `radial-gradient(circle, ${primaryColor} 0%, transparent 70%)` }}
            animate={{ scale:[1,1.3,1] }} transition={{ duration:10, repeat:Infinity, delay:1 }} />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <motion.h1 initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
                transition={{ duration:0.6, delay:0.1 }}
                className="text-5xl md:text-6xl font-bold mb-6 leading-tight text-white">
                Create <span style={{ color: primaryColor }}>Stunning Ads</span><br />in Seconds with AI
              </motion.h1>

              <motion.p initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
                transition={{ duration:0.6, delay:0.2 }}
                className="text-xl text-gray-300 mb-10 max-w-xl">
                Generate high-converting ads with AI. No design skills needed — describe your product and let AdGenie do the rest.
              </motion.p>

              <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
                transition={{ duration:0.6, delay:0.3 }}
                className="flex flex-col sm:flex-row gap-4 mb-16">
                <button className="px-8 py-4 rounded-full font-semibold text-lg inline-flex items-center gap-3 transition-all hover:scale-105 text-black shadow-lg"
                  style={{ backgroundColor: primaryColor }} onClick={() => navigate("/chat")}>
                  Start Creating Free <FaArrowRight />
                </button>
                <button onClick={() => navigate("/about")}
                  className="px-8 py-4 rounded-full font-semibold text-lg inline-flex items-center gap-3 transition-all hover:bg-gray-900 border-2 border-gray-800 text-white hover:scale-105">
                  <IoSparkles /> Learn More
                </button>
              </motion.div>

              {/* ── Live stats ── */}
              <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
                transition={{ duration:0.6, delay:0.4 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[
                  { value: liveStats?.totalAds,     suffix: "+", label: "Ads Created",    icon: <IoRocket className="text-gray-400" /> },
                  { value: liveStats?.totalChats,   suffix: "+", label: "Chat Sessions",  icon: <FaChartLine className="text-gray-400" /> },
                  { value: liveStats?.totalUsers,   suffix: "+", label: "Active Users",   icon: <FaMagic className="text-gray-400" /> },
                  { value: liveStats?.avgRating,    suffix: "/5", label: `Rating (${liveStats?.totalReviews || 0} reviews)`,
                    icon: <div className="flex">{[...Array(5)].map((_,i)=><FaStar key={i} className="text-yellow-500" size={10}/>)}</div> },
                ].map((stat, i) => (
                  <div key={i} className="text-left">
                    <div className="text-2xl font-bold mb-1 text-white flex items-center gap-2">
                      {stat.icon}
                      {stat.value != null
                        ? <Counter target={typeof stat.value === "number" ? Math.round(stat.value * 10) / 10 : stat.value} suffix={stat.suffix} />
                        : <span className="text-gray-600 text-lg">—</span>}
                    </div>
                    <div className="text-gray-400 text-sm">{stat.label}</div>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right — floating ad previews */}
            <div className="relative h-[600px] hidden lg:block">
              <motion.div variants={adVariants} animate="float1"
                className="absolute top-0 right-0 w-64 h-80 rounded-2xl overflow-hidden border-2 border-gray-800 shadow-2xl group cursor-pointer">
                <img src="https://images.unsplash.com/photo-1556656793-08538906a9f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                  alt="Tech ad" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <p className="font-bold text-white">Tech Product Ad</p>
                  <p className="text-xs text-gray-400 mt-1">AI-generated in 4.2s</p>
                </div>
              </motion.div>
              <motion.div variants={adVariants} animate="float2"
                className="absolute top-32 left-0 w-56 h-72 rounded-2xl overflow-hidden border-2 border-gray-800 shadow-2xl group cursor-pointer">
                <img src="https://images.unsplash.com/photo-1607082350899-7e105aa886ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                  alt="Fashion ad" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <p className="font-bold text-white">Fashion Ad</p>
                  <p className="text-xs text-gray-400 mt-1">AI-generated in 3.8s</p>
                </div>
              </motion.div>
              <motion.div variants={adVariants} animate="float3"
                className="absolute bottom-0 right-20 w-60 h-64 rounded-2xl overflow-hidden border-2 border-gray-800 shadow-2xl group cursor-pointer">
                <img src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                  alt="Food ad" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <p className="font-bold text-white">Food Service Ad</p>
                  <p className="text-xs text-gray-400 mt-1">AI-generated in 5.1s</p>
                </div>
              </motion.div>
              <div className="absolute -top-6 -left-6 w-32 h-32 rounded-full opacity-10" style={{ backgroundColor: primaryColor }} />
              <motion.div animate={{ scale:[1,1.1,1], rotate:[0,10,-10,0] }}
                transition={{ duration:4, repeat:Infinity }}
                className="absolute top-1/2 right-1/2 transform translate-x-16 -translate-y-8">
                <div className="px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg">
                  AI Generated
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-20 px-6 md:px-12 lg:px-24 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-black">
              Everything You Need for <span style={{ color: primaryColor }}>Perfect Ads</span>
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">From idea to download, our AI handles the entire creative process</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: <FaLightbulb />, title: "AI Ad Generator", desc: "Describe your product and get stunning ad images generated in seconds.", gradient: "from-blue-500 to-cyan-500" },
              { icon: <FaEdit />,      title: "Smart Editor",    desc: "Fine-tune your ads with filters, text overlays, adjustments and transforms.", gradient: "from-green-500 to-emerald-500" },
              { icon: <FaDownload />,  title: "Download & Share", desc: "Export your ads in high quality or share them via a public link instantly.", gradient: "from-purple-500 to-pink-500" },
              { icon: <FaChartLine />, title: "Analytics",       desc: "Track your ad generation history, chat sessions, and usage patterns.", gradient: "from-orange-500 to-red-500" },
            ].map((f, i) => (
              <motion.div key={i} initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }}
                transition={{ duration:0.5, delay: i * 0.1 }} viewport={{ once:true }}
                className="bg-white p-8 rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:scale-[1.02]">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 text-2xl text-white bg-gradient-to-br ${f.gradient}`}>{f.icon}</div>
                <h3 className="text-xl font-bold mb-3 text-black">{f.title}</h3>
                <p className="text-gray-600">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-20 px-6 md:px-12 lg:px-24 bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-white">
              Create Ads in <span style={{ color: primaryColor }}>3 Simple Steps</span>
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-12">
            {[
              { step:"01", title:"Describe Your Product", desc:"Tell our AI about your product, target audience, and campaign goals.", icon:<FaLightbulb className="text-3xl" /> },
              { step:"02", title:"AI Generates Your Ad",  desc:"Our AI creates a high-quality ad image with your prompt in seconds.", icon:<FaMagic className="text-3xl" /> },
              { step:"03", title:"Edit, Download & Share", desc:"Fine-tune in the editor, then download in high quality or share via a public link.", icon:<IoRocket className="text-3xl" /> },
            ].map((item, i) => (
              <motion.div key={i} initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }}
                transition={{ duration:0.5, delay: i * 0.2 }} viewport={{ once:true }}
                className="text-center">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 text-white bg-gray-900 border border-gray-800">
                  {item.icon}
                </div>
                <div className="text-sm font-bold mb-2" style={{ color: primaryColor }}>{item.step}</div>
                <h3 className="text-2xl font-bold mb-3 text-white">{item.title}</h3>
                <p className="text-gray-300">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── User Feedback / Reviews ── */}
      <section className="py-20 px-6 md:px-12 lg:px-24 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 text-black">
              Loved by <span style={{ color: primaryColor }}>Our Users</span>
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto mb-6">
              Real feedback from real AdGenie users
            </p>
            {/* Live rating summary */}
            {liveStats && liveStats.totalReviews > 0 && (
              <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full border border-gray-200 bg-gray-50 mb-6">
                <Stars rating={liveStats.avgRating} size={16} />
                <span className="font-bold text-black">{liveStats.avgRating}</span>
                <span className="text-gray-500 text-sm">from {liveStats.totalReviews} review{liveStats.totalReviews !== 1 ? "s" : ""}</span>
              </div>
            )}
            <div className="flex justify-center">
              {submitted ? (
                <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-black"
                  style={{ backgroundColor: `${primaryColor}30` }}>
                  <FaCheck /> Thanks for your feedback!
                </div>
              ) : (
                <button onClick={() => setShowModal(true)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-black text-sm hover:scale-105 transition-transform"
                  style={{ backgroundColor: primaryColor }}>
                  <FaStar size={12} /> Leave a Review
                </button>
              )}
            </div>
          </div>

          {feedbacks.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <FaStar size={32} className="mx-auto mb-3 opacity-20" />
              <p>No reviews yet — be the first!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {feedbacks.slice(0, 6).map((fb, i) => (
                <motion.div key={i} initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }}
                  transition={{ duration:0.4, delay: i * 0.08 }} viewport={{ once:true }}
                  className="bg-gray-50 p-6 rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all">
                  <Stars rating={fb.rating} size={13} />
                  <p className="text-gray-700 mt-3 mb-4 text-sm leading-relaxed italic">"{fb.comment}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-black text-sm flex-shrink-0"
                      style={{ backgroundColor: primaryColor }}>
                      {fb.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-black text-sm">{fb.name}</p>
                      <p className="text-xs text-gray-400">{new Date(fb.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Pricing preview ── */}
      <section className="py-20 px-6 md:px-12 lg:px-24 bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-white">
              Simple, <span style={{ color: primaryColor }}>Transparent Pricing</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">Start free, upgrade when you need more</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { name:"Starter", price:"Free", description:"Perfect for trying out AdGenie",
                features:["10 AI-generated ads/month","Basic editing tools","Download & share ads","Email support"], popular:false, btn:"Get Started Free" },
              { name:"Pro", price:"$49", description:"For growing businesses",
                features:["100 AI-generated ads/month","Advanced editing tools","Priority support","Analytics dashboard","Custom AI models"], popular:true, btn:"Start Free Trial" },
              { name:"Enterprise", price:"Custom", description:"For large teams & agencies",
                features:["Unlimited AI ads","All premium features","Dedicated support","Custom integrations","HPC model support"], popular:false, btn:"Contact Sales" },
            ].map((plan, i) => (
              <motion.div key={i} initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }}
                transition={{ duration:0.5, delay: i * 0.1 }} viewport={{ once:true }}
                className={`bg-gray-900 p-8 rounded-3xl border-2 ${plan.popular ? "border-green-400" : "border-gray-800"} hover:shadow-xl transition-all`}>
                {plan.popular && (
                  <div className="inline-flex px-4 py-1 rounded-full text-sm font-semibold mb-4 text-black" style={{ backgroundColor: primaryColor }}>
                    Most Popular
                  </div>
                )}
                <h3 className="text-2xl font-bold mb-2 text-white">{plan.name}</h3>
                <div className="text-4xl font-bold mb-2 text-white">
                  {plan.price}{plan.price !== "Custom" && <span className="text-lg text-gray-400">/mo</span>}
                </div>
                <p className="text-gray-400 mb-6">{plan.description}</p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-3 text-gray-300 text-sm">
                      <FaCheck style={{ color: primaryColor }} /> {f}
                    </li>
                  ))}
                </ul>
                <button onClick={() => navigate("/pricing")}
                  className="w-full py-3 rounded-full font-semibold transition-all hover:scale-105 text-black"
                  style={{ backgroundColor: plan.popular ? primaryColor : "#374151", color: plan.popular ? "black" : "white" }}>
                  {plan.btn}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="py-20 px-6 md:px-12 lg:px-24 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}>
            <h2 className="text-4xl font-bold mb-6 text-black">
              Ready to Transform Your <span style={{ color: primaryColor }}>Ad Creation?</span>
            </h2>
            <p className="text-xl mb-10 text-gray-600">
              Join {liveStats?.totalUsers ? `${liveStats.totalUsers}+` : "our growing community of"} creators already using AdGenie
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <button onClick={() => navigate("/chat")}
                className="px-8 py-4 rounded-full font-semibold text-lg inline-flex items-center gap-3 transition-all hover:scale-105 text-black shadow-xl"
                style={{ backgroundColor: primaryColor }}>
                Start Creating Free <FaArrowRight />
              </button>
              <button onClick={() => navigate("/contact")}
                className="px-8 py-4 rounded-full font-semibold text-lg inline-flex items-center gap-3 transition-all hover:bg-gray-100 border-2 border-gray-300 text-black hover:scale-105">
                Get in Touch
              </button>
            </div>
            <div className="flex flex-wrap justify-center gap-6 text-gray-500">
              <div className="flex items-center gap-2"><FaCheck style={{ color: primaryColor }} /> No credit card required</div>
              <div className="flex items-center gap-2"><FaCheck style={{ color: primaryColor }} /> Free to get started</div>
              <div className="flex items-center gap-2"><FaCheck style={{ color: primaryColor }} /> Cancel anytime</div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />

      {/* ── Feedback modal ── */}
      <AnimatePresence>
        {showModal && <FeedbackModal onClose={() => setShowModal(false)} onSubmitted={handleSubmitted} />}
      </AnimatePresence>
    </div>
  );
}

export default HomePage;
