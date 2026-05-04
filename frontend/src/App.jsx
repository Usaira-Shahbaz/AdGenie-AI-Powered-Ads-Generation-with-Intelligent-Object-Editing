import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ChatbotPage from "./pages/ChatbotPage";
import ImageEditingPage from "./pages/ImageEditingPage";
import PricingPage from "./pages/PricingPage";
import ContactPage from "./pages/ContactPage";
import BlogsPage from "./pages/BlogsPage";
import ProfilePage from "./pages/ProfilePage";
import AddModelPage from "./pages/AddModelPage";
import PublicChatPage from "./pages/PublicChatPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import AboutPage from "./pages/AboutPage";
import TermsPage from "./pages/TermsPage";
import PrivacyPage from "./pages/PrivacyPage";
import MagicEditPage from "./pages/MagicEditPage";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./admin/AdminRoute";
import AdminLayout from "./admin/AdminLayout";
import AdminOverview from "./admin/pages/AdminOverview";
import AdminUsers from "./admin/pages/AdminUsers";
import AdminChats from "./admin/pages/AdminChats";
import AdminImages from "./admin/pages/AdminImages";
import AdminModels from "./admin/pages/AdminModels";
import AdminBlogs from "./admin/pages/AdminBlogs";
import AdminBlogForm from "./admin/pages/AdminBlogForm";
import AdminReviews from "./admin/pages/AdminReviews";
import BlogDetailPage from "./pages/BlogDetailPage";
import { getAuthState } from "./components/ProtectedRoute";
import { Toaster } from "react-hot-toast";

// Redirect already-logged-in users away from login/signup
function GuestRoute({ children }) {
  const { auth } = getAuthState();
  return auth ? <Navigate to="/" replace /> : children;
}

// Reusable wrapper: Header + page with top padding
function WithHeader({ children, pt = "pt-24" }) {
  return (
    <>
      <div className="container mx-auto px-4 py-6">
        <Header />
      </div>
      <div className={pt}>{children}</div>
    </>
  );
}

function App() {
  return (
    <Router>
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: '#111',
            color: '#fff',
            border: '1px solid #222',
            fontSize: '14px',
            borderRadius: '12px',
          },
          success: {
            iconTheme: {
              primary: '#5bf0a5',
              secondary: '#000',
            },
          },
        }}
      />
      <div className="App">
        <Routes>
          {/* ── Public-only (redirect if logged in) ── */}
          <Route path="/login"          element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/signup"         element={<GuestRoute><SignupPage /></GuestRoute>} />
          <Route path="/forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />
          <Route path="/reset-password/:token" element={<GuestRoute><ResetPasswordPage /></GuestRoute>} />

          {/* ── Truly public (no auth needed) ── */}
          <Route path="/share/:sessionId" element={<PublicChatPage />} />
          <Route path="/blog/:slug"       element={<BlogDetailPage />} />
          <Route path="/terms"   element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/about"   element={<WithHeader><AboutPage /></WithHeader>} />

          {/* ── All other routes require login ── */}
          <Route path="/" element={
            <ProtectedRoute>
              <WithHeader><HomePage /></WithHeader>
            </ProtectedRoute>
          } />

          <Route path="/chat" element={
            <ProtectedRoute>
              <WithHeader pt="pt-12"><ChatbotPage /></WithHeader>
            </ProtectedRoute>
          } />
          <Route path="/chat/:sessionId" element={
            <ProtectedRoute>
              <WithHeader pt="pt-12"><ChatbotPage /></WithHeader>
            </ProtectedRoute>
          } />

          <Route path="/editor"    element={<ProtectedRoute><ImageEditingPage /></ProtectedRoute>} />
          <Route path="/magic-edit" element={<ProtectedRoute><MagicEditPage /></ProtectedRoute>} />
          <Route path="/add-model" element={<ProtectedRoute><AddModelPage /></ProtectedRoute>} />

          <Route path="/analytics" element={
            <ProtectedRoute>
              <WithHeader><AnalyticsPage /></WithHeader>
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <WithHeader><ProfilePage /></WithHeader>
            </ProtectedRoute>
          } />
          <Route path="/pricing" element={
            <ProtectedRoute>
              <WithHeader><PricingPage /></WithHeader>
            </ProtectedRoute>
          } />
          <Route path="/contact" element={
            <ProtectedRoute>
              <WithHeader><ContactPage /></WithHeader>
            </ProtectedRoute>
          } />
          <Route path="/blog" element={
            <ProtectedRoute>
              <WithHeader><BlogsPage /></WithHeader>
            </ProtectedRoute>
          } />

          {/* ── Admin routes ── */}
          <Route path="/admin"        element={<AdminRoute><AdminLayout><AdminOverview /></AdminLayout></AdminRoute>} />
          <Route path="/admin/users"  element={<AdminRoute><AdminLayout><AdminUsers /></AdminLayout></AdminRoute>} />
          <Route path="/admin/chats"  element={<AdminRoute><AdminLayout><AdminChats /></AdminLayout></AdminRoute>} />
          <Route path="/admin/images" element={<AdminRoute><AdminLayout><AdminImages /></AdminLayout></AdminRoute>} />
          <Route path="/admin/models" element={<AdminRoute><AdminLayout><AdminModels /></AdminLayout></AdminRoute>} />
          <Route path="/admin/blogs"          element={<AdminRoute><AdminLayout><AdminBlogs /></AdminLayout></AdminRoute>} />
          <Route path="/admin/blogs/new"      element={<AdminRoute><AdminLayout><AdminBlogForm /></AdminLayout></AdminRoute>} />
          <Route path="/admin/blogs/edit/:id" element={<AdminRoute><AdminLayout><AdminBlogForm /></AdminLayout></AdminRoute>} />
          <Route path="/admin/reviews"        element={<AdminRoute><AdminLayout><AdminReviews /></AdminLayout></AdminRoute>} />

          {/* ── Fallback ── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
