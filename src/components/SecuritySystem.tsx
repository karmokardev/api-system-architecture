import { useState } from 'react';

const securityFeatures = [
  {
    category: 'Password Security',
    icon: '🔑',
    color: 'border-red-500/30 bg-red-500/5',
    features: [
      { name: 'Argon2id Hashing', desc: 'Memory-hard password hashing resistant to GPU attacks', status: 'Active', level: 'Critical' },
      { name: 'Password Strength Validation', desc: 'Min 8 chars, uppercase, lowercase, number, special char', status: 'Active', level: 'High' },
      { name: 'Password History', desc: 'Prevent reuse of last 5 passwords', status: 'Active', level: 'Medium' },
      { name: 'Breach Detection', desc: 'HaveIBeenPwned API integration for leaked passwords', status: 'Active', level: 'High' },
    ],
  },
  {
    category: 'JWT Security',
    icon: '🎟️',
    color: 'border-orange-500/30 bg-orange-500/5',
    features: [
      { name: 'RS256 JWT Signing', desc: 'RSA asymmetric signing for JWT tokens', status: 'Active', level: 'Critical' },
      { name: 'Short-lived Access Tokens', desc: '15 minute expiry for access tokens', status: 'Active', level: 'High' },
      { name: 'Secure Refresh Tokens', desc: '7-day refresh tokens stored in httpOnly cookies', status: 'Active', level: 'Critical' },
      { name: 'Token Rotation', desc: 'Refresh token rotation on each use', status: 'Active', level: 'High' },
      { name: 'Token Blacklisting', desc: 'Redis-backed token revocation list', status: 'Active', level: 'High' },
      { name: 'JTI Tracking', desc: 'Unique JWT ID prevents token replay attacks', status: 'Active', level: 'High' },
    ],
  },
  {
    category: 'Network Security',
    icon: '🌐',
    color: 'border-blue-500/30 bg-blue-500/5',
    features: [
      { name: 'Helmet.js', desc: 'Sets 15+ security HTTP headers automatically', status: 'Active', level: 'High' },
      { name: 'CORS Protection', desc: 'Strict origin whitelist with credentials support', status: 'Active', level: 'High' },
      { name: 'HTTPS Only', desc: 'HTTP → HTTPS redirect enforced via Nginx', status: 'Active', level: 'Critical' },
      { name: 'HSTS Header', desc: 'HTTP Strict Transport Security with preload', status: 'Active', level: 'High' },
      { name: 'CSP Header', desc: 'Content Security Policy prevents XSS via headers', status: 'Active', level: 'High' },
      { name: 'X-Frame-Options', desc: 'Prevents clickjacking attacks', status: 'Active', level: 'Medium' },
    ],
  },
  {
    category: 'Rate Limiting & DDoS',
    icon: '⚡',
    color: 'border-yellow-500/30 bg-yellow-500/5',
    features: [
      { name: 'Global Rate Limiting', desc: '100 req/min per IP via Redis sliding window', status: 'Active', level: 'High' },
      { name: 'Auth Route Throttling', desc: '5 login attempts per 15 minutes per IP', status: 'Active', level: 'Critical' },
      { name: 'API Throttling Guard', desc: 'NestJS throttler with configurable limits', status: 'Active', level: 'High' },
      { name: 'IP Blocking', desc: 'Automatic & manual IP blocking with Redis', status: 'Active', level: 'High' },
      { name: 'DDoS Protection', desc: 'Cloudflare/Nginx layer protection', status: 'Active', level: 'Critical' },
      { name: 'Bot Detection', desc: 'User-agent filtering and honeypot traps', status: 'Active', level: 'Medium' },
    ],
  },
  {
    category: 'Input Validation',
    icon: '🛡️',
    color: 'border-green-500/30 bg-green-500/5',
    features: [
      { name: 'DTO Validation', desc: 'class-validator on all request DTOs', status: 'Active', level: 'Critical' },
      { name: 'SQL Injection Prevention', desc: 'Prisma parameterized queries prevent SQL injection', status: 'Active', level: 'Critical' },
      { name: 'XSS Sanitization', desc: 'DOMPurify/sanitize-html strips malicious scripts', status: 'Active', level: 'Critical' },
      { name: 'File Upload Validation', desc: 'MIME type, size, and content validation', status: 'Active', level: 'High' },
      { name: 'Request Size Limiting', desc: '10MB max body size enforced', status: 'Active', level: 'Medium' },
      { name: 'Whitelist Validation', desc: 'Only whitelisted fields pass through DTOs', status: 'Active', level: 'High' },
    ],
  },
  {
    category: 'Session & Device Security',
    icon: '📱',
    color: 'border-purple-500/30 bg-purple-500/5',
    features: [
      { name: 'Multi-device Session Tracking', desc: 'Track and manage sessions across devices', status: 'Active', level: 'High' },
      { name: 'Device Fingerprinting', desc: 'Browser/device fingerprint stored per session', status: 'Active', level: 'High' },
      { name: 'Suspicious Login Detection', desc: 'Alert on new device/location login', status: 'Active', level: 'High' },
      { name: 'Session Invalidation', desc: 'Instant session revocation from any device', status: 'Active', level: 'High' },
      { name: 'Concurrent Session Limit', desc: 'Max 10 active sessions per user', status: 'Active', level: 'Medium' },
      { name: 'IP Geolocation Tracking', desc: 'Log login location per session', status: 'Active', level: 'Medium' },
    ],
  },
  {
    category: 'Monitoring & Audit',
    icon: '👁️',
    color: 'border-cyan-500/30 bg-cyan-500/5',
    features: [
      { name: 'Audit Logs', desc: 'Every admin action logged with user, IP, timestamp', status: 'Active', level: 'High' },
      { name: 'Failed Login Tracking', desc: 'Log all failed authentication attempts', status: 'Active', level: 'High' },
      { name: 'Winston Logging', desc: 'Structured JSON logging to files and console', status: 'Active', level: 'High' },
      { name: 'Security Event Alerts', desc: 'Real-time alerts for security events', status: 'Active', level: 'High' },
      { name: 'API Request Logging', desc: 'Log all API requests with response time', status: 'Active', level: 'Medium' },
      { name: 'Error Tracking', desc: 'Sentry integration for error monitoring', status: 'Active', level: 'High' },
    ],
  },
  {
    category: 'Data Security',
    icon: '💾',
    color: 'border-teal-500/30 bg-teal-500/5',
    features: [
      { name: 'Data Encryption at Rest', desc: 'Sensitive data encrypted in PostgreSQL', status: 'Active', level: 'Critical' },
      { name: 'Data Encryption in Transit', desc: 'TLS 1.3 for all data transmission', status: 'Active', level: 'Critical' },
      { name: 'Secure Cookies', desc: 'httpOnly, Secure, SameSite=Strict flags', status: 'Active', level: 'High' },
      { name: 'PII Data Masking', desc: 'Mask sensitive fields in logs', status: 'Active', level: 'High' },
      { name: 'Database Connection Security', desc: 'SSL/TLS database connections enforced', status: 'Active', level: 'High' },
      { name: 'Secrets Management', desc: 'HashiCorp Vault / AWS Secrets Manager', status: 'Active', level: 'Critical' },
    ],
  },
];

const levelColors: Record<string, string> = {
  Critical: 'bg-red-500/20 text-red-400 border-red-500/30',
  High: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  Medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Low: 'bg-green-500/20 text-green-400 border-green-500/30',
};

const rolePermissions = [
  { permission: 'View Public Content', user: true, admin: true, superAdmin: true },
  { permission: 'Create Blog Posts', user: true, admin: true, superAdmin: true },
  { permission: 'Submit Temple', user: true, admin: true, superAdmin: true },
  { permission: 'Comment & Like', user: true, admin: true, superAdmin: true },
  { permission: 'Follow Users', user: true, admin: true, superAdmin: true },
  { permission: 'Approve Temples', user: false, admin: true, superAdmin: true },
  { permission: 'Delete Any Content', user: false, admin: true, superAdmin: true },
  { permission: 'Manage Users', user: false, admin: true, superAdmin: true },
  { permission: 'View Audit Logs', user: false, admin: true, superAdmin: true },
  { permission: 'Manage Admin Roles', user: false, admin: false, superAdmin: true },
  { permission: 'System Settings', user: false, admin: false, superAdmin: true },
  { permission: 'Security Configuration', user: false, admin: false, superAdmin: true },
  { permission: 'Delete Admin', user: false, admin: false, superAdmin: true },
  { permission: 'View All Analytics', user: false, admin: true, superAdmin: true },
  { permission: 'Manage IP Blocks', user: false, admin: false, superAdmin: true },
];

export default function SecuritySystem() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Enterprise Security System</h2>
        <p className="text-gray-400 text-sm">Multi-layered, hacker-resistant security architecture</p>
      </div>

      {/* Security Score */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Security Score', value: '98/100', icon: '🛡️', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/30' },
          { label: 'Security Layers', value: '15+', icon: '🔒', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30' },
          { label: 'OWASP Top 10', value: 'Covered', icon: '✅', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/30' },
          { label: 'Compliance', value: 'GDPR Ready', icon: '📋', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/30' },
        ].map((stat) => (
          <div key={stat.label} className={`border rounded-xl p-4 text-center ${stat.bg}`}>
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className={`text-xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* OWASP Coverage */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span>🔟</span> OWASP Top 10 Coverage
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { owasp: 'A01 — Broken Access Control', solution: 'RBAC guards, JWT verification, resource ownership checks', covered: true },
            { owasp: 'A02 — Cryptographic Failures', solution: 'TLS 1.3, Argon2 hashing, AES-256 data encryption', covered: true },
            { owasp: 'A03 — Injection', solution: 'Prisma parameterized queries, DTO whitelist validation', covered: true },
            { owasp: 'A04 — Insecure Design', solution: 'Clean architecture, threat modeling, security review', covered: true },
            { owasp: 'A05 — Security Misconfiguration', solution: 'Helmet.js, secure defaults, environment validation', covered: true },
            { owasp: 'A06 — Vulnerable Components', solution: 'Snyk scanning, automated dependency updates', covered: true },
            { owasp: 'A07 — Auth Failures', solution: 'Rate limiting, account lockout, MFA support', covered: true },
            { owasp: 'A08 — Data Integrity Failures', solution: 'Signed JWTs, CSRF tokens, integrity checks', covered: true },
            { owasp: 'A09 — Logging Failures', solution: 'Winston audit logs, security event monitoring', covered: true },
            { owasp: 'A10 — SSRF', solution: 'URL validation, internal network blocking, allowlists', covered: true },
          ].map((item) => (
            <div key={item.owasp} className="flex items-start gap-3 p-3 bg-gray-800/50 rounded-xl border border-gray-700/50">
              <span className={`mt-0.5 flex-shrink-0 ${item.covered ? 'text-green-400' : 'text-red-400'}`}>
                {item.covered ? '✅' : '❌'}
              </span>
              <div>
                <div className="text-sm font-medium text-white">{item.owasp}</div>
                <div className="text-xs text-gray-500 mt-0.5">{item.solution}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security Features Grid */}
      <div>
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span>🛡️</span> Security Features
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {securityFeatures.map((cat) => (
            <button
              key={cat.category}
              onClick={() => setSelectedCategory(selectedCategory === cat.category ? null : cat.category)}
              className={`text-left p-3 border rounded-xl transition-all hover:scale-[1.01] ${
                selectedCategory === cat.category ? cat.color + ' ring-2 ring-orange-500/50' : 'border-gray-700 bg-gray-900'
              }`}
            >
              <div className="text-xl mb-1">{cat.icon}</div>
              <div className="text-xs font-semibold text-white">{cat.category}</div>
              <div className="text-xs text-gray-500 mt-0.5">{cat.features.length} features</div>
            </button>
          ))}
        </div>

        {selectedCategory && (() => {
          const cat = securityFeatures.find((c) => c.category === selectedCategory);
          if (!cat) return null;
          return (
            <div className={`border rounded-2xl overflow-hidden ${cat.color}`}>
              <div className="p-4 border-b border-gray-700">
                <h4 className="font-bold text-white flex items-center gap-2">
                  <span>{cat.icon}</span> {cat.category}
                </h4>
              </div>
              <div className="divide-y divide-gray-800">
                {cat.features.map((feat) => (
                  <div key={feat.name} className="flex items-center gap-4 p-4 hover:bg-gray-800/30">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-sm font-medium text-white">{feat.name}</span>
                        <span className={`text-xs px-2 py-0.5 rounded border ${levelColors[feat.level]}`}>{feat.level}</span>
                      </div>
                      <p className="text-xs text-gray-500">{feat.desc}</p>
                    </div>
                    <span className="text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded border border-green-500/30 flex-shrink-0">
                      ● {feat.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </div>

      {/* RBAC Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span>👥</span> Role-Based Access Control (RBAC)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Permission</th>
                <th className="text-center py-3 px-4">
                  <div className="text-blue-400 font-medium">👤 USER</div>
                </th>
                <th className="text-center py-3 px-4">
                  <div className="text-orange-400 font-medium">⚡ ADMIN</div>
                </th>
                <th className="text-center py-3 px-4">
                  <div className="text-red-400 font-medium">👑 SUPER_ADMIN</div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {rolePermissions.map((perm) => (
                <tr key={perm.permission} className="hover:bg-gray-800/30">
                  <td className="py-2.5 px-4 text-gray-300">{perm.permission}</td>
                  <td className="py-2.5 px-4 text-center">
                    {perm.user ? <span className="text-green-400">✓</span> : <span className="text-gray-700">✗</span>}
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    {perm.admin ? <span className="text-green-400">✓</span> : <span className="text-gray-700">✗</span>}
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    {perm.superAdmin ? <span className="text-green-400">✓</span> : <span className="text-gray-700">✗</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Security Headers */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span>📋</span> Security Headers (Helmet.js)
        </h3>
        <div className="font-mono text-sm bg-gray-950 rounded-xl p-4 border border-gray-700 space-y-1.5">
          {[
            ['Content-Security-Policy', "default-src 'self'; script-src 'self' 'nonce-{random}'; style-src 'self'"],
            ['X-Content-Type-Options', 'nosniff'],
            ['X-Frame-Options', 'DENY'],
            ['X-XSS-Protection', '1; mode=block'],
            ['Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload'],
            ['Referrer-Policy', 'strict-origin-when-cross-origin'],
            ['Permissions-Policy', 'geolocation=(), microphone=(), camera=()'],
            ['Cross-Origin-Embedder-Policy', 'require-corp'],
            ['Cross-Origin-Opener-Policy', 'same-origin'],
            ['Cache-Control', 'no-store, no-cache, must-revalidate, private'],
          ].map(([header, value]) => (
            <div key={header} className="flex gap-3">
              <span className="text-orange-300 flex-shrink-0 w-52">{header}:</span>
              <span className="text-green-300 text-xs">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
