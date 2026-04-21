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

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Hero */}
      <section className="bg-black pt-16 pb-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <motion.div className="absolute top-1/3 left-1/4 w-72 h-72 rounded-full opacity-5"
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
            Terms of <span style={{ color: primaryColor }}>Use</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-gray-400">
            Last updated: April 21, 2026 · Effective immediately upon account creation
          </motion.p>
        </div>
      </section>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-6 py-16">
        <Section title="1. Acceptance of Terms" delay={0}>
          <p>By accessing or using AdGenie ("the Service"), you agree to be bound by these Terms of Use. If you do not agree to these terms, please do not use the Service. These terms apply to all visitors, users, and others who access or use the Service.</p>
        </Section>

        <Section title="2. Description of Service" delay={0.05}>
          <p>AdGenie is an AI-powered advertisement creation platform that allows users to generate, edit, and manage digital advertisements using artificial intelligence. The Service includes access to AI chatbot capabilities, image generation tools, image editing features, and analytics dashboards.</p>
        </Section>

        <Section title="3. User Accounts" delay={0.1}>
          <p>To access certain features of the Service, you must register for an account. You agree to:</p>
          <ul className="list-disc ml-5 space-y-1">
            <li>Provide accurate, current, and complete information during registration</li>
            <li>Maintain and promptly update your account information</li>
            <li>Keep your password secure and confidential</li>
            <li>Accept responsibility for all activities that occur under your account</li>
            <li>Notify us immediately of any unauthorized use of your account</li>
          </ul>
          <p>We reserve the right to suspend or terminate accounts that violate these Terms or that we determine, in our sole discretion, are being used inappropriately.</p>
        </Section>

        <Section title="4. Acceptable Use" delay={0.15}>
          <p>You agree not to use the Service to:</p>
          <ul className="list-disc ml-5 space-y-1">
            <li>Generate content that is illegal, harmful, threatening, abusive, or defamatory</li>
            <li>Create misleading, deceptive, or fraudulent advertisements</li>
            <li>Infringe upon the intellectual property rights of others</li>
            <li>Distribute spam, malware, or other harmful content</li>
            <li>Attempt to gain unauthorized access to any part of the Service</li>
            <li>Use automated tools to scrape or extract data from the Service</li>
            <li>Violate any applicable local, national, or international laws or regulations</li>
          </ul>
        </Section>

        <Section title="5. AI-Generated Content" delay={0.2}>
          <p>AdGenie uses third-party AI models (including but not limited to Groq, OpenAI, Stability AI, Google Gemini, and Hugging Face) to generate content. You acknowledge that:</p>
          <ul className="list-disc ml-5 space-y-1">
            <li>AI-generated content may not always be accurate, appropriate, or suitable for your intended use</li>
            <li>You are solely responsible for reviewing and approving any AI-generated content before use</li>
            <li>AdGenie does not guarantee the originality or non-infringement of AI-generated content</li>
            <li>You retain responsibility for ensuring generated ads comply with applicable advertising standards and regulations</li>
          </ul>
        </Section>

        <Section title="6. Intellectual Property" delay={0.25}>
          <p>The Service and its original content, features, and functionality are owned by AdGenie and are protected by international copyright, trademark, and other intellectual property laws.</p>
          <p>Content you generate using the Service: You retain ownership of the prompts you provide. AI-generated outputs are provided to you for your use, subject to the terms of the underlying AI providers. AdGenie claims no ownership over your generated advertisements.</p>
        </Section>

        <Section title="7. Privacy" delay={0.3}>
          <p>Your use of the Service is also governed by our <Link to="/privacy" className="font-medium hover:underline" style={{ color: primaryColor }}>Privacy Policy</Link>, which is incorporated into these Terms by reference. Please review our Privacy Policy to understand our practices.</p>
        </Section>

        <Section title="8. Third-Party Services" delay={0.35}>
          <p>The Service integrates with third-party AI providers. Your use of these integrations is subject to the respective providers' terms of service. AdGenie is not responsible for the availability, accuracy, or content of third-party services.</p>
        </Section>

        <Section title="9. Disclaimers" delay={0.4}>
          <p>THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED. ADGENIE DOES NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR FREE OF VIRUSES OR OTHER HARMFUL COMPONENTS.</p>
        </Section>

        <Section title="10. Limitation of Liability" delay={0.45}>
          <p>TO THE MAXIMUM EXTENT PERMITTED BY LAW, ADGENIE SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING FROM YOUR USE OF THE SERVICE, EVEN IF ADGENIE HAS BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.</p>
        </Section>

        <Section title="11. Changes to Terms" delay={0.5}>
          <p>We reserve the right to modify these Terms at any time. We will notify users of significant changes by updating the "Last updated" date. Your continued use of the Service after changes constitutes acceptance of the new Terms.</p>
        </Section>

        <Section title="12. Contact Us" delay={0.55}>
          <p>If you have questions about these Terms, please contact us:</p>
          <ul className="list-none space-y-1">
            <li>Email: <a href="mailto:support@adgenie.com" className="hover:underline" style={{ color: primaryColor }}>support@adgenie.com</a></li>
            <li>Phone: +923090931916 · +923233362021</li>
            <li>Address: NAMAL University Mianwali, 30 km, Talagang Road, Mianwali</li>
          </ul>
        </Section>

        {/* Footer nav */}
        <div className="pt-8 border-t border-gray-200 flex flex-wrap gap-4 text-sm text-gray-500">
          <Link to="/privacy" className="hover:text-black transition-colors" style={{ color: primaryColor }}>Privacy Policy</Link>
          <Link to="/contact" className="hover:text-black transition-colors">Contact Us</Link>
          <Link to="/" className="hover:text-black transition-colors">Back to Home</Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}
