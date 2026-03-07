import React from 'react';

export const PrivacyContent = () => (
  <div className="space-y-8 text-slate-400 font-light leading-relaxed">
    <section>
      <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">1. Information We Collect</h2>
      <p>
        AegisAI is designed with a privacy-first approach. We collect minimal data necessary to provide our security analysis services:
      </p>
      <ul className="list-disc pl-6 mt-4 space-y-2">
        <li><strong>Analysis Input:</strong> Text, URLs, or screenshots you explicitly provide for scanning.</li>
        <li><strong>Technical Data:</strong> Basic browser information and IP addresses for rate limiting and abuse prevention.</li>
        <li><strong>Usage Metrics:</strong> Anonymous data about how you interact with the tool to improve our detection engines.</li>
      </ul>
    </section>

    <section>
      <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">2. How We Use Your Data</h2>
      <p>
        Your data is used exclusively for:
      </p>
      <ul className="list-disc pl-6 mt-4 space-y-2">
        <li>Performing real-time security analysis via our AI models.</li>
        <li>Improving the accuracy of our phishing and malware detection algorithms.</li>
        <li>Protecting our infrastructure from malicious use.</li>
      </ul>
      <p className="mt-4">
        We do <strong>not</strong> sell your personal information to third parties.
      </p>
    </section>

    <section>
      <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">3. Data Retention</h2>
      <p>
        Analysis inputs are processed in real-time. We do not maintain long-term storage of the specific content you scan unless it is flagged as a high-confidence threat for our global intelligence database.
      </p>
    </section>

    <section>
      <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">4. Security</h2>
      <p>
        We implement industry-standard security measures to protect your data during transmission and processing. All communications are encrypted via SSL/TLS.
      </p>
    </section>
  </div>
);

export const TermsContent = () => (
  <div className="space-y-8 text-slate-400 font-light leading-relaxed">
    <section>
      <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">1. Acceptance of Terms</h2>
      <p>
        By accessing or using AegisAI, you agree to be bound by these Terms of Service. If you do not agree, please do not use the service.
      </p>
    </section>

    <section>
      <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">2. Permitted Use</h2>
      <p>
        AegisAI is intended for personal and professional security research and protection. You may not use the service to:
      </p>
      <ul className="list-disc pl-6 mt-4 space-y-2">
        <li>Attempt to bypass security controls of other systems.</li>
        <li>Automate requests in a way that degrades service performance.</li>
        <li>Reverse engineer our detection engines.</li>
      </ul>
    </section>

    <section>
      <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">3. AI Disclaimer</h2>
      <p>
        AegisAI uses advanced artificial intelligence to provide security insights. While we strive for 100% accuracy, AI can produce false positives or false negatives. 
        <strong> AegisAI should be used as a supplementary tool, not as your sole source of security.</strong>
      </p>
    </section>

    <section>
      <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">4. Limitation of Liability</h2>
      <p>
        AegisAI and its creators are not liable for any damages resulting from the use or inability to use the service, including but not limited to data loss or security breaches on your devices.
      </p>
    </section>
  </div>
);

export const DocsContent = () => (
  <div className="space-y-8 text-slate-400 font-light leading-relaxed">
    <section>
      <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">Getting Started</h2>
      <p>
        AegisAI provides four primary ways to analyze potential threats:
      </p>
      <div className="grid grid-cols-1 gap-4 mt-6">
        <div className="bg-white/[0.03] p-4 rounded-xl border border-white/5">
          <h3 className="text-emerald-400 font-bold mb-2">1. Text Analysis</h3>
          <p className="text-sm">Paste suspicious SMS messages, WhatsApp chats, or social media offers to check for phishing patterns.</p>
        </div>
        <div className="bg-white/[0.03] p-4 rounded-xl border border-white/5">
          <h3 className="text-blue-400 font-bold mb-2">2. URL Scanning</h3>
          <p className="text-sm">Enter a website link to check its reputation, SSL status, and brand impersonation markers.</p>
        </div>
        <div className="bg-white/[0.03] p-4 rounded-xl border border-white/5">
          <h3 className="text-purple-400 font-bold mb-2">3. Email Inspection</h3>
          <p className="text-sm">Paste email headers or body content to detect sophisticated business email compromise (BEC) attempts.</p>
        </div>
        <div className="bg-white/[0.03] p-4 rounded-xl border border-white/5">
          <h3 className="text-amber-400 font-bold mb-2">4. Screenshot Analysis</h3>
          <p className="text-sm">Upload or paste a screenshot of an app or message. Our Vision AI will extract and analyze the visual threats.</p>
        </div>
      </div>
    </section>

    <section>
      <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">Understanding Scores</h2>
      <p>
        The <strong>Risk Index</strong> ranges from 0 to 100:
      </p>
      <ul className="list-disc pl-6 mt-4 space-y-2">
        <li><span className="text-emerald-400 font-bold">0-30 (Safe):</span> No significant threats detected.</li>
        <li><span className="text-amber-400 font-bold">31-70 (Suspicious):</span> Some markers of risk found. Proceed with extreme caution.</li>
        <li><span className="text-red-400 font-bold">71-100 (Malicious):</span> High-confidence threat detected. Do not interact with the content.</li>
      </ul>
    </section>

    <section>
      <h2 className="text-xl font-bold text-white mb-4 uppercase tracking-wider">Best Practices</h2>
      <ul className="list-disc pl-6 mt-4 space-y-2">
        <li>Always check the "Recommended Action" section in your results.</li>
        <li>Use the "Intelligence Sources" links to verify threats with official government portals.</li>
        <li>Report confirmed scams to the Cybercrime Portal linked in our Resource Hub.</li>
      </ul>
    </section>
  </div>
);
