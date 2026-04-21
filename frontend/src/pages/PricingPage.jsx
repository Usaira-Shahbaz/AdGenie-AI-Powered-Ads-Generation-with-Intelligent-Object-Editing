import React, { useState } from "react";
import { FaCheck, FaArrowRight, FaStar, FaTimes } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Footer from "../components/Footer";

const primaryColor = "#5bf0a5";
const primaryColorHover = "#3dd989";

// Base monthly prices
const BASE_PRICES = { starter: 0, pro: 49, enterprise: 149 };

// Duration options: multiplier on monthly price, label, badge
const DURATIONS = [
  { key: "monthly",   label: "Monthly",   months: 1,  discount: 0,   badge: null },
  { key: "quarterly", label: "3 Months",  months: 3,  discount: 10,  badge: "Save 10%" },
  { key: "annual",    label: "Annual",    months: 12, discount: 20,  badge: "Save 20%" },
];

const PLANS = [
  {
    key: "starter",
    name: "Starter",
    description: "Try AdGenie for free — no credit card needed",
    popular: false,
    buttonText: "Get Started Free",
    features: [
      { text: "5 AI ad generations / month", included: true },
      { text: "AI chatbot (AdGenie model)", included: true },
      { text: "Basic image editing (filters & adjustments)", included: true },
      { text: "1 custom image model", included: true },
      { text: "Chat history (last 7 days)", included: true },
      { text: "Public chat sharing", included: true },
      { text: "Profile & portfolio page", included: true },
      { text: "Advanced image editing (text, transform, crop)", included: false },
      { text: "Multiple custom AI models", included: false },
      { text: "Priority AI generation", included: false },
      { text: "Unlimited chat history", included: false },
      { text: "API access", included: false },
    ],
  },
  {
    key: "pro",
    name: "Pro",
    description: "For creators and growing businesses",
    popular: true,
    buttonText: "Start Free Trial",
    features: [
      { text: "100 AI ad generations / month", included: true },
      { text: "AI chatbot (AdGenie model)", included: true },
      { text: "Full image editor (filters, adjustments, text, transform, crop)", included: true },
      { text: "Up to 5 custom image models (OpenAI, Stability AI, HuggingFace, Google)", included: true },
      { text: "Unlimited chat history", included: true },
      { text: "Public & private chat sharing", included: true },
      { text: "Priority AI generation queue", included: true },
      { text: "Profile & portfolio page", included: true },
      { text: "Multi-platform ad export (Facebook, Instagram, Google, TikTok)", included: true },
      { text: "API access", included: false },
      { text: "White-label solution", included: false },
      { text: "Dedicated account manager", included: false },
    ],
  },
  {
    key: "enterprise",
    name: "Enterprise",
    description: "For agencies and large teams",
    popular: false,
    buttonText: "Contact Sales",
    features: [
      { text: "Unlimited AI ad generations", included: true },
      { text: "AI chatbot (AdGenie model)", included: true },
      { text: "Full image editor (all tools)", included: true },
      { text: "Unlimited custom AI models (all providers + custom endpoints)", included: true },
      { text: "Unlimited chat history", included: true },
      { text: "Public & private chat sharing", included: true },
      { text: "Highest priority AI generation", included: true },
      { text: "Multi-platform ad export (all platforms)", included: true },
      { text: "Full API access", included: true },
      { text: "White-label solution", included: true },
      { text: "Dedicated account manager", included: true },
      { text: "Custom integrations & SLA guarantee", included: true },
    ],
  },
];

function getPrice(planKey, duration) {
  const base = BASE_PRICES[planKey];
  if (base === 0) return { display: "Free", sub: "forever" };
  const d = DURATIONS.find(d => d.key === duration);
  const monthly = Math.round(base * (1 - d.discount / 100));
  if (d.key === "monthly") return { display: `$${monthly}`, sub: "/month" };
  const total = monthly * d.months;
  return { display: `$${monthly}`, sub: `/mo · $${total} billed` + (d.key === "annual" ? " yearly" : " quarterly") };
}

function PricingPage() {
  const navigate = useNavigate();
  const [duration, setDuration] = useState("monthly");

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token === null) navigate('/login');
  }, [navigate]);

  if (!localStorage.getItem('token')) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  const testimonials = [
    { quote: "The Pro plan paid for itself in the first month. Our ad creation time dropped by 70%.", name: "Sarah Chen", role: "Marketing Director", company: "TechScale", rating: 5 },
    { quote: "We scaled from 10 to 500 ads per month without adding more staff. Game changer!", name: "Marcus Rivera", role: "Growth Lead", company: "StartupXYZ", rating: 5 },
    { quote: "The Enterprise solution transformed our entire marketing workflow. ROI has been incredible.", name: "Jessica Park", role: "E-commerce Manager", company: "StyleCart", rating: 5 },
  ];

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Hero */}
      <section className="pt-16 pb-24 px-6 md:px-12 lg:px-24 bg-black relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <motion.div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full opacity-5"
            style={{ background: `radial-gradient(circle, ${primaryColor} 0%, transparent 70%)` }}
            animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity }} />
          <motion.div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full opacity-5"
            style={{ background: `radial-gradient(circle, ${primaryColor} 0%, transparent 70%)` }}
            animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 10, repeat: Infinity, delay: 1 }} />
        </div>
        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="text-5xl md:text-6xl font-bold mb-6 leading-tight text-white">
            Choose Your<span style={{ color: primaryColor }}> Perfect Plan</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="text-xl text-gray-300 mb-10 max-w-3xl mx-auto">
            Start free, upgrade when you need more. All plans include our core AI features to help you create stunning ads in seconds.
          </motion.p>
        </div>
      </section>

      <section className="py-20 px-6 md:px-12 lg:px-24 bg-white">
        <div className="max-w-7xl mx-auto">

          {/* Duration Switcher */}
          <div className="flex justify-center mb-12">
            <div className="flex items-center gap-1 p-1.5 rounded-full bg-gray-100 border border-gray-200">
              {DURATIONS.map((d) => (
                <button
                  key={d.key}
                  onClick={() => setDuration(d.key)}
                  className="relative px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-200"
                  style={{
                    backgroundColor: duration === d.key ? primaryColor : "transparent",
                    color: duration === d.key ? "#000" : "#555",
                  }}
                >
                  {d.label}
                  {d.badge && (
                    <span className="absolute -top-2.5 -right-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: "#16a34a" }}>
                      {d.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto mb-20">
            {PLANS.map((plan, index) => {
              const price = getPrice(plan.key, duration);
              return (
                <motion.div
                  key={plan.key}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className={`bg-white p-8 rounded-3xl border-2 shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col h-full relative ${
                    plan.popular ? "shadow-2xl" : "border-gray-200"
                  }`}
                  style={{ borderColor: plan.popular ? primaryColor : undefined }}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <div className="px-6 py-1.5 rounded-full text-sm font-bold text-black shadow-lg"
                        style={{ backgroundColor: primaryColor }}>
                        MOST POPULAR
                      </div>
                    </div>
                  )}

                  <div className="mb-4 pt-2">
                    <h3 className="text-2xl font-bold text-black">{plan.name}</h3>
                    <p className="text-gray-500 text-sm mt-1">{plan.description}</p>
                  </div>

                  {/* Price */}
                  <AnimatePresence mode="wait">
                    <motion.div key={duration + plan.key}
                      initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.2 }} className="mb-6">
                      <div className="flex items-baseline gap-1">
                        <span className="text-5xl font-bold text-black">{price.display}</span>
                      </div>
                      <p className="text-gray-500 text-sm mt-1">{price.sub}</p>
                    </motion.div>
                  </AnimatePresence>

                  {/* Features */}
                  <ul className="space-y-2.5 mb-8 flex-grow">
                    {plan.features.map((f, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        {f.included
                          ? <FaCheck className="mt-0.5 flex-shrink-0 text-sm" style={{ color: primaryColor }} />
                          : <FaTimes className="mt-0.5 flex-shrink-0 text-sm text-gray-300" />}
                        <span className={`text-sm ${f.included ? "text-gray-700" : "text-gray-400"}`}>{f.text}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    className={`w-full py-3.5 rounded-full font-semibold text-base transition-all duration-300 ${
                      plan.popular ? "text-black hover:scale-[1.02]" : "border-2 border-gray-800 text-black hover:bg-gray-50"
                    }`}
                    style={{ backgroundColor: plan.popular ? primaryColor : "transparent" }}
                    onMouseEnter={e => { if (plan.popular) e.currentTarget.style.backgroundColor = primaryColorHover; }}
                    onMouseLeave={e => { if (plan.popular) e.currentTarget.style.backgroundColor = primaryColor; }}
                  >
                    {plan.buttonText}
                  </button>
                </motion.div>
              );
            })}
          </div>

          {/* Testimonials */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-10 text-black">Loved by Marketers Worldwide</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {testimonials.map((t, idx) => (
                <motion.div key={idx} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }} viewport={{ once: true }}
                  className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
                  <div className="flex mb-3">
                    {[...Array(t.rating)].map((_, i) => <FaStar key={i} className="text-yellow-500 text-sm" />)}
                  </div>
                  <p className="text-gray-600 mb-6 text-base italic">"{t.quote}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-black text-sm"
                      style={{ backgroundColor: primaryColor }}>
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-black text-sm">{t.name}</div>
                      <div className="text-gray-500 text-xs">{t.role} · {t.company}</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* FAQ */}
          <div className="max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-center mb-10 text-black">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {[
                { q: "Can I change plans later?", a: "Yes, you can upgrade, downgrade, or cancel at any time. Changes take effect immediately." },
                { q: "Is there a free trial?", a: "Yes! All paid plans come with a 14-day free trial. No credit card required for the Starter plan." },
                { q: "What payment methods do you accept?", a: "We accept all major credit cards, PayPal, and bank transfers for Enterprise plans." },
                { q: "Can I cancel anytime?", a: "Absolutely. You can cancel your subscription at any time, no questions asked." },
                { q: "Do you offer discounts for non-profits?", a: "Yes! We offer 50% off for registered non-profits. Contact our sales team for verification." },
              ].map((faq, idx) => (
                <motion.div key={idx} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.1 }} viewport={{ once: true }}
                  className="border border-gray-200 rounded-xl p-5 hover:border-gray-300 transition-colors">
                  <h3 className="text-base font-semibold mb-2 text-black">{faq.q}</h3>
                  <p className="text-gray-600 text-sm">{faq.a}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="max-w-4xl mx-auto text-center bg-gray-50 p-10 rounded-3xl mb-16">
            <h2 className="text-3xl font-bold mb-5 text-black">Still Not Sure Which Plan is Right?</h2>
            <p className="text-lg mb-8 text-gray-600 max-w-2xl mx-auto">
              Our team is here to help you choose the perfect plan. Book a personalized demo to see AdGenie in action.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="px-8 py-3.5 rounded-full font-semibold text-lg inline-flex items-center gap-3 transition-all hover:scale-105 text-black shadow-lg"
                style={{ backgroundColor: primaryColor }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = primaryColorHover}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = primaryColor}>
                Book a Demo <FaArrowRight />
              </button>
              <button className="px-8 py-3.5 rounded-full font-semibold text-lg inline-flex items-center gap-3 transition-all hover:bg-gray-900 border-2 border-gray-800 text-white hover:scale-105"
                style={{ backgroundColor: '#1f2937' }}>
                Contact Sales
              </button>
            </div>
          </div>

        </div>
      </section>
      <Footer />
    </div>
  );
}

export default PricingPage;
