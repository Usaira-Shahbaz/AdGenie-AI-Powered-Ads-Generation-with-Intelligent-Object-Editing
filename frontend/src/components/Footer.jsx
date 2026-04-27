import React from "react";
import { Link } from "react-router-dom";
import { FaGithub, FaLinkedin, FaTwitter, FaInstagram } from "react-icons/fa";

const primaryColor = "#5bf0a5";
const primaryColorHover = "#3dd989";

function Footer() {
  return (
    <footer className="py-16 px-6 md:px-12 lg:px-24 bg-black border-t border-gray-900">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12 mb-12">

          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="font-bold text-3xl mb-4 text-white">
              <span style={{ color: primaryColorHover }}>Ad</span>Genie
              <span style={{ color: primaryColor }}>.</span>
            </div>
            <p className="text-gray-400 mb-6 max-w-sm text-sm leading-relaxed">
              AI-powered ad generation platform that helps businesses create
              stunning, high-converting ads in seconds.
            </p>
            <div className="flex gap-3">
              {[
                { icon: <FaTwitter />,  href: "https://twitter.com" },
                { icon: <FaInstagram />, href: "https://instagram.com" },
                { icon: <FaLinkedin />, href: "https://linkedin.com" },
                { icon: <FaGithub />,   href: "https://github.com" },
              ].map((s, i) => (
                <a
                  key={i}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="w-9 h-9 rounded-full bg-gray-900 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-white font-bold mb-5 text-sm uppercase tracking-wider">Product</h4>
            <ul className="space-y-3">
              {[
                { label: "AI Ad Creation", to: "/chat" },
                { label: "Ad Editor",      to: "/editor" },
                { label: "Analytics",      to: "/analytics" },
                { label: "Pricing",        to: "/pricing" },
                { label: "Add Model",      to: "/add-model" },
              ].map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-gray-400 hover:text-white transition-colors text-sm">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-white font-bold mb-5 text-sm uppercase tracking-wider">Resources</h4>
            <ul className="space-y-3">
              {[
                { label: "Blog",    to: "/blog" },
                { label: "Contact", to: "/contact" },
                { label: "Profile", to: "/profile" },
              ].map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-gray-400 hover:text-white transition-colors text-sm">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-white font-bold mb-5 text-sm uppercase tracking-wider">Company</h4>
            <ul className="space-y-3">
              {[
                { label: "About",          to: "/about" },
                { label: "Privacy Policy", to: "/privacy" },
                { label: "Terms of Service", to: "/terms" },
              ].map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-gray-400 hover:text-white transition-colors text-sm">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-gray-900 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} AdGenie. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm">
            <Link to="/privacy" className="text-gray-500 hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms"   className="text-gray-500 hover:text-white transition-colors">Terms of Service</Link>
            <Link to="/about"   className="text-gray-500 hover:text-white transition-colors">About</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
