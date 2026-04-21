import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Footer from "../components/Footer";

const primaryColor = "#5bf0a5";
const primaryDark = "#3dd989";

function Section({ title, children, delay = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }} viewport={{ once: true }} className="mb-10">
      <h2 className="text-xl font-bold text-black mb-3">{title}</h2>
      <div className="text-gray-600 text-sm leading-relaxed space-y-3">{children}</div>
    </motion.div>
  );
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Hero */}
      <section className="bg-black pt-16 pb-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <motion.div className="absolute top-1/3 right-1/4 w-72 h-72 rounded-full opacity-5"
            style={{ background: `radial-gradient(circle, ${primaryColor} 0%, transparent 70%)` }}
            animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity }} />
        </div>
        <div className="max-w-3xl mx-auto relative z-10">
          <Link to="/" className="font-bold text-xl mb-8 inline-block">
            <span style={{ color: primaryDark }}>Ad</span>
            <span className="text-white">Genie</span>
            <span style={{ color: primaryColor }}>.</span>
          </Link>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold text-white mb-4">
            Privacy <span style={{ color: primaryColor }}>Policy</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-gray-400">
            Last updated: April 21, 2026 · We take your privacy seriously
          </motion.p>
        </div>
      </section>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-6 py-16">
        <Section title="1. Introduction" delay={0}>
          <p>AdGenie ("we", "our", or "us") is committed to protecting your personal information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our AI-powered advertisement creation platform.</p>
          <p>By using AdGenie, you consent to the data practices described in this policy.</p>
        </Section>

        <Section title="2. Information We Collect" delay={0.05}>
          <p><strong className="text-black">Account Information:</strong> When you register, we collect your name, email address, and password (stored as a secure hash). You may optionally provide a profile photo, bio, company, location, phone number, and website.</p>
          <p><strong className="text-black">Usage Data:</strong> We collect information about how you interact with the Service, including chat sessions, messages sent, images generated, and features used.</p>
          <p><strong className="text-black">Generated Content:</strong> Prompts you submit and AI-generated images are stored to provide chat history and analytics features.</p>
          <p><strong className="text-black">Custom Model Configurations:</strong> If you connect third-party AI providers, we store your API keys (encrypted) and model configurations.</p>
          <p><strong className="text-black">Technical Data:</strong> We may collect IP addresses, browser type, device information, and usage timestamps for security and performance purposes.</p>
        </Section>

        <Section title="3. How We Use Your Information" delay={0.1}>
          <p>We use the information we collect to:</p>
          <ul className="list-disc ml-5 space-y-1">
            <li>Provide, operate, and maintain the Service</li>
            <li>Process and complete transactions</li>
            <li>Send administrative information such as account confirmations and password resets</li>
            <li>Provide customer support</li>
            <li>Monitor and analyze usage patterns to improve the Service</li>
            <li>Detect, prevent, and address technical issues and security threats</li>
            <li>Comply with legal obligations</li>
          </ul>
        </Section>

        <Section title="4. Data Storage & Security" delay={0.15}>
          <p>Your data is stored on MongoDB Atlas cloud infrastructure. We implement industry-standard security measures including:</p>
          <ul className="list-disc ml-5 space-y-1">
            <li>Password hashing using bcrypt with salt rounds</li>
            <li>JWT-based authentication with sliding session tokens</li>
            <li>HTTPS encryption for all data in transit</li>
            <li>API keys stored with encryption</li>
          </ul>
          <p>While we implement these safeguards, no method of transmission over the Internet is 100% secure. We cannot guarantee absolute security of your data.</p>
        </Section>

        <Section title="5. Third-Party AI Providers" delay={0.2}>
          <p>AdGenie integrates with third-party AI services to provide image generation capabilities. When you use these features, your prompts may be sent to:</p>
          <ul className="list-disc ml-5 space-y-1">
            <li>Groq (for AI chat responses)</li>
            <li>OpenAI (DALL-E image generation)</li>
            <li>Stability AI (Stable Diffusion models)</li>
            <li>Google Gemini (Imagen generation)</li>
            <li>Hugging Face (community models)</li>
          </ul>
          <p>Each provider has their own privacy policy governing how they handle data. We encourage you to review their policies. Your API keys for these services are stored securely and used only to fulfill your requests.</p>
        </Section>

        <Section title="6. Data Sharing & Disclosure" delay={0.25}>
          <p>We do not sell, trade, or rent your personal information to third parties. We may share your information only in the following circumstances:</p>
          <ul className="list-disc ml-5 space-y-1">
            <li><strong className="text-black">Service Providers:</strong> With trusted third-party vendors who assist in operating the Service (e.g., cloud hosting, AI providers)</li>
            <li><strong className="text-black">Legal Requirements:</strong> When required by law or to protect our rights and safety</li>
            <li><strong className="text-black">Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
            <li><strong className="text-black">Public Chats:</strong> If you choose to make a chat session public, its content will be accessible to anyone with the share link</li>
          </ul>
        </Section>

        <Section title="7. Your Rights & Choices" delay={0.3}>
          <p>You have the following rights regarding your personal data:</p>
          <ul className="list-disc ml-5 space-y-1">
            <li><strong className="text-black">Access:</strong> Request a copy of the personal data we hold about you</li>
            <li><strong className="text-black">Correction:</strong> Update or correct inaccurate information via your Profile page</li>
            <li><strong className="text-black">Deletion:</strong> Request deletion of your account and associated data</li>
            <li><strong className="text-black">Data Portability:</strong> Request your data in a portable format</li>
            <li><strong className="text-black">Opt-out:</strong> You may delete your account at any time</li>
          </ul>
          <p>To exercise these rights, contact us at <a href="mailto:support@adgenie.com" className="hover:underline" style={{ color: primaryColor }}>support@adgenie.com</a>.</p>
        </Section>

        <Section title="8. Data Retention" delay={0.35}>
          <p>We retain your personal data for as long as your account is active or as needed to provide the Service. Chat history, generated images, and model configurations are retained until you delete them or close your account. Upon account deletion, we will delete your personal data within 30 days, except where retention is required by law.</p>
        </Section>

        <Section title="9. Children's Privacy" delay={0.4}>
          <p>The Service is not directed to individuals under the age of 13. We do not knowingly collect personal information from children under 13. If we become aware that a child under 13 has provided us with personal information, we will take steps to delete such information.</p>
        </Section>

        <Section title="10. Cookies" delay={0.45}>
          <p>AdGenie uses localStorage (browser storage) to maintain your session and preferences. We do not currently use tracking cookies for advertising purposes. You can clear your browser's local storage at any time through your browser settings.</p>
        </Section>

        <Section title="11. Changes to This Policy" delay={0.5}>
          <p>We may update this Privacy Policy from time to time. We will notify you of significant changes by updating the "Last updated" date at the top of this page. Your continued use of the Service after changes constitutes your acceptance of the updated policy.</p>
        </Section>

        <Section title="12. Contact Us" delay={0.55}>
          <p>If you have questions or concerns about this Privacy Policy or our data practices, please contact us:</p>
          <ul className="list-none space-y-1">
            <li>Email: <a href="mailto:support@adgenie.com" className="hover:underline" style={{ color: primaryColor }}>support@adgenie.com</a></li>
            <li>Phone: +923090931916 · +923233362021</li>
            <li>Address: NAMAL University Mianwali, 30 km, Talagang Road, Mianwali</li>
          </ul>
        </Section>

        {/* Footer nav */}
        <div className="pt-8 border-t border-gray-200 flex flex-wrap gap-4 text-sm text-gray-500">
          <Link to="/terms" className="hover:text-black transition-colors" style={{ color: primaryColor }}>Terms of Use</Link>
          <Link to="/contact" className="hover:text-black transition-colors">Contact Us</Link>
          <Link to="/" className="hover:text-black transition-colors">Back to Home</Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}
