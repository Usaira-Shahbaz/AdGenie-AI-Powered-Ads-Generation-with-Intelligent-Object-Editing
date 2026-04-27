import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FaChartPie, FaUsers, FaComments, FaImage, FaRobot, FaNewspaper, FaStar,
  FaSignOutAlt, FaBars, FaTimes, FaShieldAlt, FaHome,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

const PRIMARY      = "#5bf0a5";
const PRIMARY_DARK = "#3dd989";
const BG           = "#080808";
const SIDEBAR_BG   = "#0a0a0a";
const BORDER       = "#1c1c1c";

const NAV = [
  { to: "/admin",          icon: <FaChartPie />,  label: "Overview" },
  { to: "/admin/users",    icon: <FaUsers />,     label: "Users"    },
  { to: "/admin/chats",    icon: <FaComments />,  label: "Chats"    },
  { to: "/admin/images",   icon: <FaImage />,     label: "Images"   },
  { to: "/admin/models",   icon: <FaRobot />,     label: "Models"   },
  { to: "/admin/blogs",    icon: <FaNewspaper />, label: "Blogs"    },
  { to: "/admin/reviews",  icon: <FaStar />,      label: "Reviews"  },
];

const SCROLLBAR_CSS = `
  .admin-main-scroll::-webkit-scrollbar { width: 6px; }
  .admin-main-scroll::-webkit-scrollbar-track { background: #080808; }
  .admin-main-scroll::-webkit-scrollbar-thumb { background: #1c1c1c; border-radius: 4px; }
  .admin-main-scroll::-webkit-scrollbar-thumb:hover { background: #5bf0a550; }
  .admin-sidebar-scroll::-webkit-scrollbar { width: 4px; }
  .admin-sidebar-scroll::-webkit-scrollbar-track { background: transparent; }
  .admin-sidebar-scroll::-webkit-scrollbar-thumb { background: #1a1a1a; border-radius: 4px; }
  .admin-sidebar-scroll::-webkit-scrollbar-thumb:hover { background: #5bf0a540; }
`;

export default function AdminLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobile, setMobile] = useState(false);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const check = () => {
      const m = window.innerWidth < 768;
      setMobile(m);
      if (m) setSidebarOpen(false);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const isActive = (path) =>
    path === "/admin"
      ? location.pathname === "/admin"
      : location.pathname.startsWith(path);

  const currentLabel = NAV.find(n => isActive(n.to))?.label || "Admin";

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: BG, fontFamily: "Inter, sans-serif" }}>
      <style>{SCROLLBAR_CSS}</style>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobile && sidebarOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 md:hidden"
            style={{ backgroundColor: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }}
            onClick={() => setSidebarOpen(false)} />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        animate={{ width: sidebarOpen ? 248 : 0 }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className="flex-shrink-0 overflow-hidden z-40"
        style={{ backgroundColor: SIDEBAR_BG, borderRight: `1px solid ${BORDER}`, position: mobile ? "fixed" : "relative", height: "100vh" }}
      >
        <div className="flex flex-col h-full w-[248px]">
          {/* Logo */}
          <div className="px-5 pt-6 pb-5 border-b flex items-center justify-between" style={{ borderColor: BORDER }}>
            <Link to="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `linear-gradient(135deg, ${PRIMARY} 0%, ${PRIMARY_DARK} 100%)` }}>
                <FaShieldAlt className="text-black text-sm" />
              </div>
              <div className="leading-none">
                <div>
                  <span className="font-bold text-base" style={{ color: PRIMARY_DARK }}>Ad</span>
                  <span className="font-bold text-base text-white">Genie</span>
                  <span className="font-bold text-base" style={{ color: PRIMARY }}>.</span>
                </div>
                <div className="text-[9px] font-bold tracking-[0.2em] uppercase" style={{ color: PRIMARY, opacity: 0.7 }}>
                  Admin Panel
                </div>
              </div>
            </Link>
            {mobile && (
              <button onClick={() => setSidebarOpen(false)} className="text-white/30 hover:text-white ml-2">
                <FaTimes size={14} />
              </button>
            )}
          </div>

          {/* Nav label */}
          <div className="px-5 pt-5 pb-2">
            <span className="text-[10px] font-bold tracking-[0.15em] uppercase" style={{ color: "rgba(255,255,255,0.2)" }}>
              Navigation
            </span>
          </div>

          {/* Nav items */}
          <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto admin-sidebar-scroll">
            {NAV.map(({ to, icon, label }) => {
              const active = isActive(to);
              return (
                <Link key={to} to={to}
                  onClick={() => mobile && setSidebarOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 relative group"
                  style={{ backgroundColor: active ? `${PRIMARY}14` : "transparent", color: active ? PRIMARY : "rgba(255,255,255,0.45)" }}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full"
                      style={{ backgroundColor: PRIMARY }} />
                  )}
                  <span className="text-base">{icon}</span>
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mx-4 border-t my-2" style={{ borderColor: BORDER }} />

          {/* Back to app */}
          <div className="px-3 pb-2">
            <Link to="/" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium group"
              style={{ color: "rgba(255,255,255,0.3)" }}>
              <FaHome className="text-base group-hover:text-white/60 transition-colors" />
              <span className="group-hover:text-white/60 transition-colors">Back to App</span>
            </Link>
          </div>

          {/* User card */}
          <div className="px-3 pb-4">
            <div className="rounded-xl p-3 mb-2" style={{ backgroundColor: "#141414", border: `1px solid ${BORDER}` }}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-black text-xs flex-shrink-0"
                  style={{ background: `linear-gradient(135deg, ${PRIMARY} 0%, ${PRIMARY_DARK} 100%)` }}>
                  {user.name?.charAt(0)?.toUpperCase() || "A"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-white text-xs font-semibold truncate">{user.name || "Admin"}</div>
                  <div className="text-[10px] truncate" style={{ color: PRIMARY }}>Administrator</div>
                </div>
              </div>
            </div>
            <button onClick={handleLogout}
              className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-xs font-medium transition-all text-red-400/70 hover:text-red-400 hover:bg-red-500/10">
              <FaSignOutAlt size={11} /> Sign Out
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Topbar */}
        <header className="h-14 flex items-center justify-between px-5 flex-shrink-0"
          style={{ backgroundColor: SIDEBAR_BG, borderBottom: `1px solid ${BORDER}` }}>
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg transition-colors text-white/40 hover:text-white hover:bg-white/5">
              <FaBars size={15} />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-white/25">Admin</span>
              <span className="text-white/20">/</span>
              <span className="font-medium" style={{ color: PRIMARY }}>{currentLabel}</span>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
            style={{ backgroundColor: `${PRIMARY}14`, color: PRIMARY, border: `1px solid ${PRIMARY}30` }}>
            <FaShieldAlt size={10} /> Admin Mode
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto admin-main-scroll" style={{ backgroundColor: BG }}>
          <div className="h-px w-full" style={{ background: `linear-gradient(90deg, transparent, ${PRIMARY}40, transparent)` }} />
          {children}
        </main>
      </div>
    </div>
  );
}
