import { useState } from 'react';

const methodColors: Record<string, string> = {
  GET: 'bg-green-500/20 text-green-400 border-green-500/40',
  POST: 'bg-blue-500/20 text-blue-400 border-blue-500/40',
  PUT: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40',
  DELETE: 'bg-red-500/20 text-red-400 border-red-500/40',
  PATCH: 'bg-purple-500/20 text-purple-400 border-purple-500/40',
};

const apiGroups = [
  {
    group: 'Authentication',
    base: '/api/v1/auth',
    icon: '🔐',
    color: 'border-red-500/30',
    apis: [
      {
        method: 'POST', path: '/register', auth: false,
        desc: 'Register new user account',
        body: { email: 'user@example.com', password: 'SecurePass@123', name: 'Ram Sharma', phone: '+919876543210' },
        response: { success: true, message: 'Verification email sent', data: { userId: 'uuid', email: 'user@example.com' } },
        roles: ['Public'],
      },
      {
        method: 'POST', path: '/login', auth: false,
        desc: 'Authenticate and get tokens',
        body: { email: 'user@example.com', password: 'SecurePass@123', deviceId: 'device-fingerprint', deviceName: 'Chrome/Windows' },
        response: { success: true, data: { accessToken: 'jwt...', refreshToken: 'jwt...', expiresIn: 900, user: { id: 'uuid', role: 'USER' } } },
        roles: ['Public'],
      },
      {
        method: 'POST', path: '/refresh', auth: true,
        desc: 'Refresh access token using refresh token',
        body: { refreshToken: 'jwt-refresh-token...' },
        response: { success: true, data: { accessToken: 'new-jwt...', expiresIn: 900 } },
        roles: ['Authenticated'],
      },
      {
        method: 'POST', path: '/logout', auth: true,
        desc: 'Logout and invalidate current session',
        body: {},
        response: { success: true, message: 'Logged out successfully' },
        roles: ['Authenticated'],
      },
      {
        method: 'POST', path: '/forgot-password', auth: false,
        desc: 'Send password reset email',
        body: { email: 'user@example.com' },
        response: { success: true, message: 'Reset link sent to email' },
        roles: ['Public'],
      },
      {
        method: 'POST', path: '/reset-password', auth: false,
        desc: 'Reset password with token',
        body: { token: 'reset-token', password: 'NewSecurePass@123' },
        response: { success: true, message: 'Password reset successful' },
        roles: ['Public'],
      },
      {
        method: 'POST', path: '/verify-email', auth: false,
        desc: 'Verify email address with OTP',
        body: { email: 'user@example.com', otp: '123456' },
        response: { success: true, message: 'Email verified successfully' },
        roles: ['Public'],
      },
      {
        method: 'GET', path: '/sessions', auth: true,
        desc: 'Get all active sessions for current user',
        body: null,
        response: { success: true, data: [{ id: 'sess-uuid', device: 'Chrome/Windows', ip: '192.168.1.1', lastActive: '2024-01-01T00:00:00Z' }] },
        roles: ['Authenticated'],
      },
    ],
  },
  {
    group: 'Users',
    base: '/api/v1/users',
    icon: '👤',
    color: 'border-blue-500/30',
    apis: [
      {
        method: 'GET', path: '/me', auth: true,
        desc: 'Get current authenticated user profile',
        body: null,
        response: { success: true, data: { id: 'uuid', name: 'Ram Sharma', email: 'ram@example.com', role: 'USER', points: 1250, avatar: 'https://s3...', createdAt: '2024-01-01' } },
        roles: ['USER', 'ADMIN'],
      },
      {
        method: 'PUT', path: '/me', auth: true,
        desc: 'Update own profile',
        body: { name: 'Ram Sharma', bio: 'Devotee of Lord Shiva', location: 'Mumbai, India' },
        response: { success: true, message: 'Profile updated', data: { id: 'uuid', name: 'Ram Sharma' } },
        roles: ['USER', 'ADMIN'],
      },
      {
        method: 'GET', path: '/', auth: true,
        desc: 'Get paginated list of all users (Admin only)',
        body: null,
        response: { success: true, data: { users: [], total: 5000, page: 1, limit: 20 } },
        roles: ['ADMIN', 'SUPER_ADMIN'],
      },
      {
        method: 'POST', path: '/:id/follow', auth: true,
        desc: 'Follow a user',
        body: {},
        response: { success: true, message: 'Now following Ram Sharma' },
        roles: ['USER', 'ADMIN'],
      },
    ],
  },
  {
    group: 'Temples',
    base: '/api/v1/temples',
    icon: '🛕',
    color: 'border-orange-500/30',
    apis: [
      {
        method: 'GET', path: '/', auth: false,
        desc: 'List/search temples with advanced filters',
        body: null,
        response: { success: true, data: { temples: [], total: 1200, page: 1, limit: 20 } },
        roles: ['Public'],
      },
      {
        method: 'POST', path: '/', auth: true,
        desc: 'Submit a new temple for approval',
        body: { name: 'Shri Ram Mandir', description: '...', address: '...', city: 'Ayodhya', state: 'UP', country: 'India', lat: 26.7952, lng: 82.1942, categoryId: 'uuid', timings: '6AM-9PM' },
        response: { success: true, message: 'Temple submitted for review', data: { id: 'uuid', status: 'PENDING' } },
        roles: ['USER', 'ADMIN'],
      },
      {
        method: 'GET', path: '/nearby', auth: false,
        desc: 'Find temples near location using geo-search',
        body: null,
        response: { success: true, data: { temples: [{ id: 'uuid', name: 'Nearby Temple', distance: '2.5km', lat: 26.7952, lng: 82.1942 }] } },
        roles: ['Public'],
      },
      {
        method: 'POST', path: '/:id/approve', auth: true,
        desc: 'Admin: Approve a pending temple',
        body: { notes: 'Verified and approved' },
        response: { success: true, message: 'Temple approved successfully' },
        roles: ['ADMIN', 'SUPER_ADMIN'],
      },
      {
        method: 'POST', path: '/:id/reviews', auth: true,
        desc: 'Submit a review and rating for a temple',
        body: { rating: 5, comment: 'Beautiful temple, very peaceful!', images: [] },
        response: { success: true, message: 'Review submitted', data: { id: 'uuid', rating: 5 } },
        roles: ['USER', 'ADMIN'],
      },
      {
        method: 'GET', path: '/search', auth: false,
        desc: 'Full-text search via Elasticsearch',
        body: null,
        response: { success: true, data: { results: [], total: 50, suggestions: ['Ram Mandir', 'Shiv Temple'] } },
        roles: ['Public'],
      },
    ],
  },
  {
    group: 'Blogs',
    base: '/api/v1/blogs',
    icon: '📝',
    color: 'border-purple-500/30',
    apis: [
      {
        method: 'GET', path: '/', auth: false,
        desc: 'List blogs with pagination, sorting, filtering',
        body: null,
        response: { success: true, data: { blogs: [], total: 3500, page: 1, limit: 10 } },
        roles: ['Public'],
      },
      {
        method: 'POST', path: '/', auth: true,
        desc: 'Create a new blog post',
        body: { title: 'Significance of Diwali', content: '...', categoryId: 'uuid', tags: ['diwali', 'festival'], coverImage: 'url', status: 'DRAFT' },
        response: { success: true, data: { id: 'uuid', slug: 'significance-of-diwali', status: 'DRAFT' } },
        roles: ['USER', 'ADMIN'],
      },
      {
        method: 'POST', path: '/:id/like', auth: true,
        desc: 'Toggle like on a blog post',
        body: {},
        response: { success: true, data: { liked: true, totalLikes: 152 } },
        roles: ['USER', 'ADMIN'],
      },
      {
        method: 'POST', path: '/:id/comments', auth: true,
        desc: 'Add a comment (supports nested replies)',
        body: { content: 'Great article!', parentId: null },
        response: { success: true, data: { id: 'uuid', content: 'Great article!', author: { id: 'uuid', name: 'Ram' } } },
        roles: ['USER', 'ADMIN'],
      },
    ],
  },
  {
    group: 'Festivals',
    base: '/api/v1/festivals',
    icon: '🎉',
    color: 'border-yellow-500/30',
    apis: [
      {
        method: 'GET', path: '/upcoming', auth: false,
        desc: 'Get upcoming festivals with dates',
        body: null,
        response: { success: true, data: [{ id: 'uuid', name: 'Diwali', date: '2024-11-01', daysLeft: 15, description: '...' }] },
        roles: ['Public'],
      },
      {
        method: 'GET', path: '/calendar', auth: false,
        desc: 'Get festival calendar for a month',
        body: null,
        response: { success: true, data: { month: 11, year: 2024, festivals: [] } },
        roles: ['Public'],
      },
      {
        method: 'GET', path: '/panchang/:date', auth: false,
        desc: 'Get Panchang data for a specific date',
        body: null,
        response: { success: true, data: { date: '2024-01-01', tithi: 'Ekadashi', nakshatra: 'Rohini', yoga: 'Siddha', sunrise: '06:45', sunset: '18:12' } },
        roles: ['Public'],
      },
    ],
  },
  {
    group: 'Admin',
    base: '/api/v1/admin',
    icon: '⚡',
    color: 'border-red-500/30',
    apis: [
      {
        method: 'GET', path: '/dashboard', auth: true,
        desc: 'Get admin dashboard statistics',
        body: null,
        response: { success: true, data: { totalUsers: 50000, totalTemples: 1200, totalBlogs: 8500, pendingApprovals: 24, activeUsers: 1250, securityAlerts: 3 } },
        roles: ['ADMIN', 'SUPER_ADMIN'],
      },
      {
        method: 'PUT', path: '/users/:id/ban', auth: true,
        desc: 'Ban or unban a user account',
        body: { reason: 'Spam content', duration: '7d' },
        response: { success: true, message: 'User banned for 7 days' },
        roles: ['ADMIN', 'SUPER_ADMIN'],
      },
      {
        method: 'GET', path: '/audit-logs', auth: true,
        desc: 'Get system audit logs',
        body: null,
        response: { success: true, data: { logs: [], total: 15000, page: 1 } },
        roles: ['SUPER_ADMIN'],
      },
    ],
  },
];

export default function ApiDocs() {
  const [selectedGroup, setSelectedGroup] = useState('Authentication');
  const [expandedApi, setExpandedApi] = useState<string | null>(null);

  const group = apiGroups.find((g) => g.group === selectedGroup);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">API Documentation</h2>
          <p className="text-gray-400 text-sm">REST API v1 — Versioned, Paginated, Swagger-documented</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-green-500/20 text-green-400 border border-green-500/30 rounded-lg text-xs font-medium">OpenAPI 3.0</span>
          <span className="px-3 py-1.5 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-lg text-xs font-medium">Swagger UI</span>
          <span className="px-3 py-1.5 bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-lg text-xs font-medium">v1.0</span>
        </div>
      </div>

      {/* Base URL */}
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-4 flex items-center gap-3">
        <span className="text-xs text-gray-500 uppercase font-medium">Base URL</span>
        <code className="text-sm text-green-400 font-mono bg-gray-950 px-3 py-1.5 rounded-lg border border-gray-700 flex-1">
          https://api.hinduplatform.com/api/v1
        </code>
        <span className="text-xs text-gray-500">Swagger: /api/docs</span>
      </div>

      {/* Group Selector */}
      <div className="flex flex-wrap gap-2">
        {apiGroups.map((g) => (
          <button
            key={g.group}
            onClick={() => setSelectedGroup(g.group)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
              selectedGroup === g.group
                ? 'bg-orange-500/20 text-orange-400 border-orange-500/40'
                : 'bg-gray-900 text-gray-400 border-gray-700 hover:border-gray-500'
            }`}
          >
            <span>{g.icon}</span>
            {g.group}
          </button>
        ))}
      </div>

      {/* API List */}
      {group && (
        <div className={`border rounded-2xl overflow-hidden ${group.color} bg-gray-900/50`}>
          <div className="p-4 border-b border-gray-700 flex items-center gap-3">
            <span className="text-2xl">{group.icon}</span>
            <div>
              <h3 className="font-bold text-white">{group.group} API</h3>
              <code className="text-xs text-gray-400">{group.base}</code>
            </div>
            <span className="ml-auto text-xs text-gray-500">{group.apis.length} endpoints</span>
          </div>

          <div className="divide-y divide-gray-800">
            {group.apis.map((api, idx) => {
              const key = `${selectedGroup}-${idx}`;
              const isExpanded = expandedApi === key;

              return (
                <div key={key} className="hover:bg-gray-800/30 transition-colors">
                  <button
                    onClick={() => setExpandedApi(isExpanded ? null : key)}
                    className="w-full flex items-center gap-4 p-4 text-left"
                  >
                    <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded border w-16 text-center flex-shrink-0 ${methodColors[api.method]}`}>
                      {api.method}
                    </span>
                    <code className="text-sm text-blue-300 font-mono flex-1">
                      {group.base}{api.path}
                    </code>
                    <span className="text-xs text-gray-500 hidden md:block flex-1">{api.desc}</span>
                    <div className="flex gap-1 ml-2">
                      {api.roles.map((r) => (
                        <span key={r} className="text-xs px-2 py-0.5 rounded bg-gray-700 text-gray-400">{r}</span>
                      ))}
                    </div>
                    {api.auth && <span className="text-xs text-orange-400 ml-2">🔐</span>}
                    <span className="text-gray-500 ml-2">{isExpanded ? '▲' : '▼'}</span>
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Request */}
                      {api.body !== null && (
                        <div>
                          <div className="text-xs text-gray-400 uppercase font-medium mb-2">Request Body</div>
                          <div className="bg-gray-950 rounded-xl p-4 border border-gray-700">
                            <pre className="text-xs text-green-300 font-mono overflow-auto">
                              {JSON.stringify(api.body, null, 2)}
                            </pre>
                          </div>
                        </div>
                      )}
                      {/* Response */}
                      <div>
                        <div className="text-xs text-gray-400 uppercase font-medium mb-2">Response (200 OK)</div>
                        <div className="bg-gray-950 rounded-xl p-4 border border-gray-700">
                          <pre className="text-xs text-blue-300 font-mono overflow-auto">
                            {JSON.stringify(api.response, null, 2)}
                          </pre>
                        </div>
                      </div>
                      {/* Details */}
                      <div className="md:col-span-2 flex flex-wrap gap-3">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-gray-500">Authentication:</span>
                          <span className={api.auth ? 'text-orange-400' : 'text-green-400'}>
                            {api.auth ? '🔐 Required (JWT Bearer)' : '🌐 Public'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-gray-500">Rate Limit:</span>
                          <span className="text-yellow-400">100 req/min</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-gray-500">Validation:</span>
                          <span className="text-blue-400">class-validator DTO</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-gray-500">Cache:</span>
                          <span className="text-cyan-400">Redis TTL: 300s</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Common Response Format */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gray-900 border border-green-500/30 rounded-xl p-4">
          <h4 className="text-sm font-semibold text-green-400 mb-3">✅ Success Response Format</h4>
          <pre className="text-xs text-gray-300 font-mono bg-gray-950 p-3 rounded-lg border border-gray-800 overflow-auto">{`{
  "success": true,
  "message": "Operation successful",
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 500,
    "totalPages": 25
  },
  "timestamp": "2024-01-01T00:00:00Z",
  "requestId": "req-uuid-xxxx"
}`}</pre>
        </div>
        <div className="bg-gray-900 border border-red-500/30 rounded-xl p-4">
          <h4 className="text-sm font-semibold text-red-400 mb-3">❌ Error Response Format</h4>
          <pre className="text-xs text-gray-300 font-mono bg-gray-950 p-3 rounded-lg border border-gray-800 overflow-auto">{`{
  "success": false,
  "statusCode": 422,
  "error": "VALIDATION_ERROR",
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ],
  "timestamp": "2024-01-01T00:00:00Z",
  "requestId": "req-uuid-xxxx"
}`}</pre>
        </div>
      </div>

      {/* HTTP Status Codes */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h4 className="text-sm font-semibold text-white mb-3">📋 HTTP Status Code Reference</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {[
            { code: '200', label: 'OK', color: 'text-green-400' },
            { code: '201', label: 'Created', color: 'text-green-400' },
            { code: '204', label: 'No Content', color: 'text-green-400' },
            { code: '400', label: 'Bad Request', color: 'text-yellow-400' },
            { code: '401', label: 'Unauthorized', color: 'text-red-400' },
            { code: '403', label: 'Forbidden', color: 'text-red-400' },
            { code: '404', label: 'Not Found', color: 'text-red-400' },
            { code: '409', label: 'Conflict', color: 'text-yellow-400' },
            { code: '422', label: 'Unprocessable', color: 'text-yellow-400' },
            { code: '429', label: 'Rate Limited', color: 'text-orange-400' },
            { code: '500', label: 'Server Error', color: 'text-red-400' },
            { code: '503', label: 'Unavailable', color: 'text-red-400' },
          ].map((s) => (
            <div key={s.code} className="flex items-center gap-2 p-2 bg-gray-800 rounded-lg">
              <span className={`text-sm font-mono font-bold ${s.color}`}>{s.code}</span>
              <span className="text-xs text-gray-400">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
