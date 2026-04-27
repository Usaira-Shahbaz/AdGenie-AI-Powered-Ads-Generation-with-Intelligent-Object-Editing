import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  FaGithub, FaLinkedin, FaTwitter, FaEnvelope,
  FaRocket, FaBrain, FaCode, FaHeart,
  FaArrowRight,
} from "react-icons/fa";
import { IoSparkles } from "react-icons/io5";
import Footer from "../components/Footer";

const primaryColor = "#5bf0a5";
const primaryColorHover = "#3dd989";

const TEAM = [
  {
    name: "Aqeel Abbas Khan",
    role: "Co-Founder & Full-Stack Developer",
    bio: `Aqeel is the technical backbone of AdGenie. With deep expertise in full-stack
          development and AI integration, he architected the entire platform — from the
          Node.js backend and MongoDB data layer to the React frontend and Groq AI pipelines.`,
    bio2: `His vision was simple: make powerful AI tooling feel effortless. Every API,
           every model integration, and every performance optimisation on this platform
           carries his fingerprint.`,
    photo: null,
    initials: "AK",
    links: {
      github:   "https://github.com",
      linkedin: "https://linkedin.com",
      twitter:  "https://twitter.com",
      email:    "mailto:aqeel@adgenie.com",
    },
  },
  {
    name: "Usaira Shahbaz Zahid",
    role: "Co-Founder & Product Designer",
    bio: `Usaira drives the product vision and user experience at AdGenie. She ensures
          every feature is intuitive, every flow is smooth, and every interaction feels
          intentional — bridging the gap between complex AI capabilities and real user needs.`,
    bio2: `From wireframes to final UI, Usaira's eye for design and deep understanding
           of user behaviour shapes how AdGenie looks, feels, and grows.`,
    photo: null,
    initials: "US",
    links: {
      github:   "https://github.com",
      linkedin: "https://linkedin.com",
      twitter:  "https://twitter.com",
      email:    "mailto:usaira@adgenie.com",
    },
  },
];

const VALUES = [
  {
    icon: <FaRocket />,
    title: "Speed First",
    desc: "Generate production-ready ads in seconds, not hours.",
  },
  {
    icon: <FaBrain />,
    title: "AI-Powered",
    desc: "Leveraging the latest LLMs and image models for creative output.",
  },
  {
    icon: <FaCode />,
    title: "Built by a Dev",
    desc: "Every line of code written with performance and UX in mind.",
  },
  {
    icon: <FaHeart />,
    title: "User-Centric",
    desc: "Features shaped by real feedback from real marketers.",
  },
];

const TIMELINE = [
  { year: "Early 2025",  event: "Idea born — two developers frustrated with slow, expensive ad creation tools decided to build something better." },
  { year: "Mid 2025",    event: "First working prototype: an AI chatbot that generates ad copy and images from a simple product description." },
  { year: "Late 2025",   event: "Added the image editor, custom AI model support (OpenAI, Stability AI, HPC), and user authentication." },
  { year: "Early 2026",  event: "Launched analytics dashboard, public chat sharing, blog platform, and admin panel." },
  { year: "Now",         event: "Continuously shipping — refining the product, improving AI quality, and growing the user base." },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "Inter, sans-serif" }}>

      {/* ── Hero ── */}
      <section className="bg-black px-6 md:px-12 lg:px-24 pt-16 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div
            className="absolute top-1/3 left-1/4 w-80 h-80 rounded-full opacity-5"
            style={{ background: `radial-gradient(circle, ${primaryColor} 0%, transparent 70%)` }}
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 9, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full opacity-5"
            style={{ background: `radial-gradient(circle, ${primaryColor} 0%, transparent 70%)` }}
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 7, repeat: Infinity, delay: 1 }}
          />
        </div>
        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gray-700 text-gray-400 text-sm mb-6"
          >
            <IoSparkles style={{ color: primaryColor }} /> The story behind AdGenie
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-bold text-white mb-4"
          >
            Built with <span style={{ color: primaryColor }}>passion</span>,<br />
            shipped with purpose.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 text-lg max-w-2xl mx-auto"
          >
            AdGenie is a team-built AI platform that turns your product ideas into
            stunning ads — no design team required.
          </motion.p>
        </div>
      </section>

      {/* ── Team ── */}
      <section className="px-6 md:px-12 lg:px-24 py-20 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-black mb-3">
              Meet the <span style={{ color: primaryColorHover }}>team</span>
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              Two builders who turned a frustration into a full AI platform.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-10">
            {TEAM.map((member, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
                className="bg-gray-50 rounded-3xl p-8 border border-gray-100 hover:border-gray-200 hover:shadow-lg transition-all"
              >
                {/* Avatar + badge */}
                <div className="flex items-start gap-5 mb-6">
                  <div className="relative flex-shrink-0">
                    <div
                      className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-white shadow-md flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg, #111 0%, #1c1c1c 100%)" }}
                    >
                      {member.photo ? (
                        <img src={member.photo} alt={member.name} className="w-full h-full object-cover" />
                      ) : (
                        <span
                          className="text-2xl font-bold text-black"
                          style={{ color: "black" }}
                        >
                          <div
                            className="w-full h-full flex items-center justify-center text-xl font-bold"
                            style={{ backgroundColor: primaryColor, color: "black" }}
                          >
                            {member.initials}
                          </div>
                        </span>
                      )}
                    </div>
                    {/* floating dot */}
                    <div
                      className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white"
                      style={{ backgroundColor: primaryColor }}
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-black leading-tight">{member.name}</h3>
                    <p className="text-sm font-medium mt-0.5" style={{ color: primaryColorHover }}>
                      {member.role}
                    </p>
                    {/* Social links */}
                    <div className="flex gap-2 mt-3">
                      {[
                        { icon: <FaGithub size={13} />,   href: member.links.github,   label: "GitHub" },
                        { icon: <FaLinkedin size={13} />,  href: member.links.linkedin, label: "LinkedIn" },
                        { icon: <FaTwitter size={13} />,   href: member.links.twitter,  label: "Twitter" },
                        { icon: <FaEnvelope size={13} />,  href: member.links.email,    label: "Email" },
                      ].map((s) => (
                        <a
                          key={s.label}
                          href={s.href}
                          target="_blank"
                          rel="noreferrer"
                          title={s.label}
                          className="w-7 h-7 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:text-black hover:border-gray-400 transition-colors"
                        >
                          {s.icon}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bio */}
                <p className="text-gray-600 text-sm leading-relaxed mb-3">{member.bio}</p>
                <p className="text-gray-500 text-sm leading-relaxed">{member.bio2}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Values ── */}
      <section className="px-6 md:px-12 lg:px-24 py-20 bg-black">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
              What drives <span style={{ color: primaryColor }}>AdGenie</span>
            </h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              The principles behind every decision made while building this platform.
            </p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((v, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-gray-900 rounded-2xl p-6 border border-gray-800 hover:border-gray-700 transition-colors"
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-black text-lg mb-4"
                  style={{ backgroundColor: primaryColor }}
                >
                  {v.icon}
                </div>
                <h3 className="font-bold text-white mb-2">{v.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Timeline ── */}
      <section className="px-6 md:px-12 lg:px-24 py-20 bg-gray-50">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-black mb-3">
              The <span style={{ color: primaryColorHover }}>journey</span> so far
            </h2>
          </motion.div>
          <div className="relative">
            {/* vertical line */}
            <div className="absolute left-5 top-0 bottom-0 w-px bg-gray-200" />
            <div className="space-y-8">
              {TIMELINE.map((t, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex gap-6 items-start pl-14 relative"
                >
                  {/* dot */}
                  <div
                    className="absolute left-3 top-1 w-5 h-5 rounded-full border-2 border-white shadow"
                    style={{ backgroundColor: primaryColor }}
                  />
                  <div>
                    <span
                      className="text-xs font-bold px-2 py-0.5 rounded-full text-black"
                      style={{ backgroundColor: `${primaryColor}30` }}
                    >
                      {t.year}
                    </span>
                    <p className="text-gray-700 mt-1.5 text-sm leading-relaxed">{t.event}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="px-6 md:px-12 lg:px-24 py-20 bg-black">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to create your first <span style={{ color: primaryColor }}>AI ad?</span>
            </h2>
            <p className="text-gray-400 mb-8">
              Jump in and see what AdGenie can do for your brand.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/chat">
                <button
                  className="px-8 py-3 rounded-full font-semibold text-black inline-flex items-center gap-2 hover:scale-105 transition-transform"
                  style={{ backgroundColor: primaryColor }}
                >
                  Start Creating <FaArrowRight size={13} />
                </button>
              </Link>
              <Link to="/contact">
                <button className="px-8 py-3 rounded-full font-semibold text-white border border-gray-700 hover:bg-gray-900 transition-colors">
                  Get in Touch
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
