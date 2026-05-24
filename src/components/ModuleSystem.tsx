import { useState } from 'react';

const modules = [
  {
    id: 'auth',
    name: 'Auth Module',
    icon: '🔐',
    color: 'border-red-500/40 bg-red-500/5',
    headerColor: 'from-red-600 to-red-700',
    description: 'Complete authentication system with JWT, OTP, session management and multi-device support',
    endpoints: [
      { method: 'POST', path: '/api/v1/auth/register', desc: 'User registration with email verification' },
      { method: 'POST', path: '/api/v1/auth/login', desc: 'Login with JWT + refresh token' },
      { method: 'POST', path: '/api/v1/auth/logout', desc: 'Logout & invalidate session' },
      { method: 'POST', path: '/api/v1/auth/refresh', desc: 'Refresh access token' },
      { method: 'POST', path: '/api/v1/auth/forgot-password', desc: 'Send reset password email' },
      { method: 'POST', path: '/api/v1/auth/reset-password', desc: 'Reset with token' },
      { method: 'POST', path: '/api/v1/auth/verify-email', desc: 'Verify email with OTP' },
      { method: 'POST', path: '/api/v1/auth/send-otp', desc: 'Send OTP to phone/email' },
      { method: 'POST', path: '/api/v1/auth/verify-otp', desc: 'Verify OTP code' },
      { method: 'GET', path: '/api/v1/auth/sessions', desc: 'Get all active sessions' },
      { method: 'DELETE', path: '/api/v1/auth/sessions/:id', desc: 'Revoke specific session' },
    ],
    files: ['auth.module.ts', 'auth.controller.ts', 'auth.service.ts', 'auth.repository.ts', 'jwt.strategy.ts', 'jwt-refresh.strategy.ts', 'otp.service.ts', 'session.service.ts'],
    features: ['Argon2 password hashing', 'JWT + Refresh tokens', 'OTP verification', 'Email verification', 'Multi-device sessions', 'Device fingerprinting', 'Suspicious login detection', 'Rate limiting per IP'],
  },
  {
    id: 'users',
    name: 'User Module',
    icon: '👤',
    color: 'border-blue-500/40 bg-blue-500/5',
    headerColor: 'from-blue-600 to-blue-700',
    description: 'Complete user management with profiles, points, followers, and activity tracking',
    endpoints: [
      { method: 'GET', path: '/api/v1/users', desc: 'List all users (admin)' },
      { method: 'GET', path: '/api/v1/users/me', desc: 'Get current user profile' },
      { method: 'PUT', path: '/api/v1/users/me', desc: 'Update own profile' },
      { method: 'GET', path: '/api/v1/users/:id', desc: 'Get user by ID' },
      { method: 'POST', path: '/api/v1/users/:id/follow', desc: 'Follow a user' },
      { method: 'DELETE', path: '/api/v1/users/:id/follow', desc: 'Unfollow a user' },
      { method: 'GET', path: '/api/v1/users/:id/followers', desc: 'Get followers list' },
      { method: 'GET', path: '/api/v1/users/:id/following', desc: 'Get following list' },
      { method: 'GET', path: '/api/v1/users/:id/activity', desc: 'Get user activity log' },
      { method: 'POST', path: '/api/v1/users/:id/avatar', desc: 'Upload avatar to S3' },
    ],
    files: ['users.module.ts', 'users.controller.ts', 'users.service.ts', 'users.repository.ts', 'followers.service.ts', 'points.service.ts', 'activity.service.ts'],
    features: ['CRUD operations', 'Profile management', 'Avatar upload (S3)', 'Points system', 'Followers/Following', 'Activity tracking', 'Role assignment', 'User banning'],
  },
  {
    id: 'temples',
    name: 'Temple Module',
    icon: '🛕',
    color: 'border-orange-500/40 bg-orange-500/5',
    headerColor: 'from-orange-500 to-orange-600',
    description: 'Full temple management system with location, reviews, ratings and search',
    endpoints: [
      { method: 'GET', path: '/api/v1/temples', desc: 'List/search temples with filters' },
      { method: 'POST', path: '/api/v1/temples', desc: 'Create new temple' },
      { method: 'GET', path: '/api/v1/temples/:id', desc: 'Get temple details' },
      { method: 'PUT', path: '/api/v1/temples/:id', desc: 'Update temple' },
      { method: 'DELETE', path: '/api/v1/temples/:id', desc: 'Delete temple' },
      { method: 'POST', path: '/api/v1/temples/:id/approve', desc: 'Admin: approve temple' },
      { method: 'POST', path: '/api/v1/temples/:id/images', desc: 'Upload temple images' },
      { method: 'GET', path: '/api/v1/temples/:id/reviews', desc: 'Get temple reviews' },
      { method: 'POST', path: '/api/v1/temples/:id/reviews', desc: 'Add review & rating' },
      { method: 'GET', path: '/api/v1/temples/nearby', desc: 'Find nearby temples (geo)' },
      { method: 'GET', path: '/api/v1/temples/search', desc: 'Elasticsearch full-text search' },
    ],
    files: ['temples.module.ts', 'temples.controller.ts', 'temples.service.ts', 'temples.repository.ts', 'temple-images.service.ts', 'temple-reviews.service.ts', 'geo-search.service.ts'],
    features: ['Temple CRUD', 'Admin approval workflow', 'Image upload (S3)', 'Review & Rating system', 'Geo-location search', 'Elasticsearch integration', 'Category filtering', 'Country/State/City support'],
  },
  {
    id: 'blogs',
    name: 'Blog Module',
    icon: '📝',
    color: 'border-purple-500/40 bg-purple-500/5',
    headerColor: 'from-purple-600 to-purple-700',
    description: 'Full-featured blog system with comments, likes, tags, reports and SEO support',
    endpoints: [
      { method: 'GET', path: '/api/v1/blogs', desc: 'List blogs with pagination' },
      { method: 'POST', path: '/api/v1/blogs', desc: 'Create blog post' },
      { method: 'GET', path: '/api/v1/blogs/:slug', desc: 'Get blog by slug' },
      { method: 'PUT', path: '/api/v1/blogs/:id', desc: 'Update blog' },
      { method: 'DELETE', path: '/api/v1/blogs/:id', desc: 'Delete blog' },
      { method: 'POST', path: '/api/v1/blogs/:id/like', desc: 'Like/unlike blog' },
      { method: 'GET', path: '/api/v1/blogs/:id/comments', desc: 'Get comments (nested)' },
      { method: 'POST', path: '/api/v1/blogs/:id/comments', desc: 'Add comment' },
      { method: 'POST', path: '/api/v1/blogs/:id/share', desc: 'Track share event' },
      { method: 'POST', path: '/api/v1/blogs/:id/report', desc: 'Report blog content' },
    ],
    files: ['blogs.module.ts', 'blogs.controller.ts', 'blogs.service.ts', 'blogs.repository.ts', 'comments.service.ts', 'likes.service.ts', 'tags.service.ts', 'reports.service.ts'],
    features: ['Blog CRUD', 'Nested comments', 'Like system', 'Tag system', 'Categories', 'SEO metadata', 'Share tracking', 'Report system', 'Slug generation', 'Draft/Publish'],
  },
  {
    id: 'festivals',
    name: 'Festival Module',
    icon: '🎉',
    color: 'border-yellow-500/40 bg-yellow-500/5',
    headerColor: 'from-yellow-600 to-yellow-700',
    description: 'Hindu religious calendar with festivals, tithis, Panchang APIs and notifications',
    endpoints: [
      { method: 'GET', path: '/api/v1/festivals', desc: 'List all festivals' },
      { method: 'POST', path: '/api/v1/festivals', desc: 'Create festival (admin)' },
      { method: 'GET', path: '/api/v1/festivals/upcoming', desc: 'Get upcoming festivals' },
      { method: 'GET', path: '/api/v1/festivals/:id', desc: 'Get festival details' },
      { method: 'GET', path: '/api/v1/festivals/calendar', desc: 'Monthly calendar view' },
      { method: 'GET', path: '/api/v1/tithis', desc: 'List tithis' },
      { method: 'GET', path: '/api/v1/tithis/today', desc: 'Get today\'s tithi' },
      { method: 'GET', path: '/api/v1/panchang/today', desc: 'Today\'s Panchang data' },
      { method: 'GET', path: '/api/v1/panchang/:date', desc: 'Panchang for specific date' },
    ],
    files: ['festivals.module.ts', 'festivals.controller.ts', 'festivals.service.ts', 'festivals.repository.ts', 'tithis.service.ts', 'panchang.service.ts', 'calendar.service.ts'],
    features: ['Festival management', 'Tithi tracking', 'Panchang APIs', 'Calendar view', 'Upcoming events', 'Push notifications', 'Scheduled reminders', 'Regional festivals'],
  },
  {
    id: 'notifications',
    name: 'Notification Module',
    icon: '🔔',
    color: 'border-cyan-500/40 bg-cyan-500/5',
    headerColor: 'from-cyan-600 to-cyan-700',
    description: 'Multi-channel notification system with email, push, in-app and queue management',
    endpoints: [
      { method: 'GET', path: '/api/v1/notifications', desc: 'Get user notifications' },
      { method: 'PUT', path: '/api/v1/notifications/:id/read', desc: 'Mark as read' },
      { method: 'PUT', path: '/api/v1/notifications/read-all', desc: 'Mark all as read' },
      { method: 'GET', path: '/api/v1/notifications/preferences', desc: 'Get notification prefs' },
      { method: 'PUT', path: '/api/v1/notifications/preferences', desc: 'Update preferences' },
      { method: 'POST', path: '/api/v1/notifications/push/subscribe', desc: 'Subscribe to push' },
    ],
    files: ['notifications.module.ts', 'notifications.controller.ts', 'notifications.service.ts', 'email.processor.ts', 'push.processor.ts', 'notification.queue.ts'],
    features: ['Email notifications', 'Push notifications', 'In-app notifications', 'Bull queue system', 'Redis-backed queues', 'Background jobs', 'Notification preferences', 'Retry mechanism'],
  },
  {
    id: 'admin',
    name: 'Admin Module',
    icon: '⚡',
    color: 'border-red-500/40 bg-red-500/5',
    headerColor: 'from-red-700 to-red-800',
    description: 'Comprehensive admin panel APIs with user management, moderation, and analytics',
    endpoints: [
      { method: 'GET', path: '/api/v1/admin/dashboard', desc: 'Admin dashboard stats' },
      { method: 'GET', path: '/api/v1/admin/users', desc: 'Manage all users' },
      { method: 'PUT', path: '/api/v1/admin/users/:id/ban', desc: 'Ban/unban user' },
      { method: 'GET', path: '/api/v1/admin/temples/pending', desc: 'Pending temple approvals' },
      { method: 'GET', path: '/api/v1/admin/reports', desc: 'View all reports' },
      { method: 'PUT', path: '/api/v1/admin/reports/:id', desc: 'Handle report' },
      { method: 'GET', path: '/api/v1/admin/audit-logs', desc: 'System audit logs' },
      { method: 'GET', path: '/api/v1/admin/security', desc: 'Security events log' },
      { method: 'GET', path: '/api/v1/admin/analytics', desc: 'Platform analytics' },
    ],
    files: ['admin.module.ts', 'admin.controller.ts', 'admin.service.ts', 'moderation.service.ts', 'audit.service.ts'],
    features: ['User management', 'Temple moderation', 'Blog moderation', 'Report handling', 'Security monitoring', 'Audit logs', 'Analytics dashboard', 'Settings management'],
  },
  {
    id: 'analytics',
    name: 'Analytics Module',
    icon: '📊',
    color: 'border-green-500/40 bg-green-500/5',
    headerColor: 'from-green-600 to-green-700',
    description: 'Platform analytics with user activity, API metrics, and performance tracking',
    endpoints: [
      { method: 'GET', path: '/api/v1/analytics/overview', desc: 'Platform overview stats' },
      { method: 'GET', path: '/api/v1/analytics/users', desc: 'User growth analytics' },
      { method: 'GET', path: '/api/v1/analytics/temples', desc: 'Temple engagement stats' },
      { method: 'GET', path: '/api/v1/analytics/blogs', desc: 'Blog performance metrics' },
      { method: 'GET', path: '/api/v1/analytics/traffic', desc: 'API traffic analytics' },
      { method: 'GET', path: '/api/v1/analytics/security', desc: 'Security event metrics' },
    ],
    files: ['analytics.module.ts', 'analytics.controller.ts', 'analytics.service.ts', 'metrics.service.ts'],
    features: ['User analytics', 'Content analytics', 'API metrics', 'Security analytics', 'Performance tracking', 'Winston logging', 'Activity logs', 'Custom reports'],
  },
  {
    id: 'leaderboard',
    name: 'Leaderboard Module',
    icon: '🏆',
    color: 'border-yellow-500/40 bg-yellow-500/5',
    headerColor: 'from-yellow-500 to-yellow-600',
    description: 'Gamification system with points, rankings, badges and achievements',
    endpoints: [
      { method: 'GET', path: '/api/v1/leaderboard', desc: 'Global leaderboard' },
      { method: 'GET', path: '/api/v1/leaderboard/me', desc: 'My rank and points' },
      { method: 'GET', path: '/api/v1/leaderboard/weekly', desc: 'Weekly leaderboard' },
      { method: 'GET', path: '/api/v1/leaderboard/monthly', desc: 'Monthly leaderboard' },
      { method: 'GET', path: '/api/v1/points/history', desc: 'Points transaction history' },
    ],
    files: ['leaderboard.module.ts', 'leaderboard.controller.ts', 'leaderboard.service.ts', 'points.service.ts', 'badges.service.ts'],
    features: ['Points system', 'Global rankings', 'Weekly/Monthly boards', 'Redis sorted sets', 'Badge system', 'Achievement system', 'Point transactions', 'Rank computation'],
  },
  {
    id: 'countries',
    name: 'Country Module',
    icon: '🌍',
    color: 'border-teal-500/40 bg-teal-500/5',
    headerColor: 'from-teal-600 to-teal-700',
    description: 'Complete geographical database with countries, states, and cities',
    endpoints: [
      { method: 'GET', path: '/api/v1/countries', desc: 'List all countries' },
      { method: 'GET', path: '/api/v1/countries/:id/states', desc: 'Get states by country' },
      { method: 'GET', path: '/api/v1/states/:id/cities', desc: 'Get cities by state' },
      { method: 'GET', path: '/api/v1/countries/search', desc: 'Search countries' },
    ],
    files: ['countries.module.ts', 'countries.controller.ts', 'countries.service.ts', 'countries.repository.ts'],
    features: ['195+ countries', 'State database', 'City database', 'Lat/Long support', 'Timezone data', 'Region filtering', 'Redis caching', 'Search support'],
  },
  {
    id: 'categories',
    name: 'Category Module',
    icon: '🏷️',
    color: 'border-indigo-500/40 bg-indigo-500/5',
    headerColor: 'from-indigo-600 to-indigo-700',
    description: 'Hierarchical category system for temples, blogs, and content organization',
    endpoints: [
      { method: 'GET', path: '/api/v1/categories', desc: 'List all categories' },
      { method: 'POST', path: '/api/v1/categories', desc: 'Create category (admin)' },
      { method: 'PUT', path: '/api/v1/categories/:id', desc: 'Update category' },
      { method: 'DELETE', path: '/api/v1/categories/:id', desc: 'Delete category' },
    ],
    files: ['categories.module.ts', 'categories.controller.ts', 'categories.service.ts', 'categories.repository.ts'],
    features: ['Nested categories', 'Temple categories', 'Blog categories', 'Slug generation', 'Tree structure', 'Breadcrumbs', 'SEO metadata', 'Redis caching'],
  },
  {
    id: 'settings',
    name: 'Settings Module',
    icon: '⚙️',
    color: 'border-gray-500/40 bg-gray-500/5',
    headerColor: 'from-gray-600 to-gray-700',
    description: 'Application and user settings management with Redis-backed configuration',
    endpoints: [
      { method: 'GET', path: '/api/v1/settings', desc: 'Get app settings' },
      { method: 'PUT', path: '/api/v1/settings', desc: 'Update settings (admin)' },
      { method: 'GET', path: '/api/v1/settings/user', desc: 'Get user preferences' },
      { method: 'PUT', path: '/api/v1/settings/user', desc: 'Update user preferences' },
    ],
    files: ['settings.module.ts', 'settings.controller.ts', 'settings.service.ts', 'settings.repository.ts'],
    features: ['App-level settings', 'User preferences', 'Feature flags', 'Redis caching', 'Admin control', 'Audit trail', 'Schema validation', 'Versioning'],
  },
];

const methodColors: Record<string, string> = {
  GET: 'bg-green-500/20 text-green-400 border-green-500/30',
  POST: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  PUT: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  DELETE: 'bg-red-500/20 text-red-400 border-red-500/30',
  PATCH: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
};

export default function ModuleSystem() {
  const [selectedModule, setSelectedModule] = useState<string | null>('auth');
  const [activeView, setActiveView] = useState<'endpoints' | 'files' | 'features'>('endpoints');

  const mod = modules.find((m) => m.id === selectedModule);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Core Modules System</h2>
        <p className="text-gray-400 text-sm">12 enterprise-grade modules powering the platform</p>
      </div>

      {/* Module Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {modules.map((m) => (
          <button
            key={m.id}
            onClick={() => setSelectedModule(m.id)}
            className={`text-left p-4 border rounded-xl transition-all hover:scale-[1.02] ${
              selectedModule === m.id
                ? m.color + ' ring-2 ring-orange-500/50'
                : 'border-gray-700 bg-gray-900 hover:border-gray-600'
            }`}
          >
            <div className="text-2xl mb-2">{m.icon}</div>
            <div className="text-sm font-semibold text-white">{m.name}</div>
            <div className="text-xs text-gray-500 mt-1">{m.endpoints.length} endpoints</div>
          </button>
        ))}
      </div>

      {/* Module Detail */}
      {mod && (
        <div className={`border rounded-2xl overflow-hidden ${mod.color}`}>
          {/* Module Header */}
          <div className={`bg-gradient-to-r ${mod.headerColor} p-5`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{mod.icon}</span>
                <div>
                  <h3 className="text-xl font-bold text-white">{mod.name}</h3>
                  <p className="text-white/70 text-sm">{mod.description}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{mod.endpoints.length}</div>
                <div className="text-white/70 text-xs">Endpoints</div>
              </div>
            </div>
          </div>

          {/* View Tabs */}
          <div className="border-b border-gray-700 flex">
            {(['endpoints', 'files', 'features'] as const).map((view) => (
              <button
                key={view}
                onClick={() => setActiveView(view)}
                className={`px-5 py-3 text-sm font-medium capitalize transition-colors ${
                  activeView === view
                    ? 'text-orange-400 border-b-2 border-orange-400 bg-orange-500/5'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {view === 'endpoints' ? `📡 Endpoints (${mod.endpoints.length})` :
                  view === 'files' ? `📁 Files (${mod.files.length})` :
                  `✨ Features (${mod.features.length})`}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="p-5">
            {activeView === 'endpoints' && (
              <div className="space-y-2">
                {mod.endpoints.map((ep, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-gray-900/60 rounded-lg border border-gray-700/50 hover:border-gray-600 transition-colors">
                    <span className={`text-xs font-mono font-bold px-2 py-1 rounded border ${methodColors[ep.method] || 'bg-gray-500/20 text-gray-400 border-gray-500/30'} w-16 text-center flex-shrink-0`}>
                      {ep.method}
                    </span>
                    <code className="text-sm text-blue-300 font-mono flex-1">{ep.path}</code>
                    <span className="text-xs text-gray-500 hidden md:block">{ep.desc}</span>
                  </div>
                ))}
              </div>
            )}
            {activeView === 'files' && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {mod.files.map((file) => (
                  <div key={file} className="flex items-center gap-2 p-3 bg-gray-900/60 rounded-lg border border-gray-700/50">
                    <span className="text-yellow-400">📄</span>
                    <code className="text-xs text-gray-300 font-mono">{file}</code>
                  </div>
                ))}
              </div>
            )}
            {activeView === 'features' && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {mod.features.map((feat) => (
                  <div key={feat} className="flex items-center gap-2 p-3 bg-gray-900/60 rounded-lg border border-gray-700/50">
                    <span className="text-green-400">✓</span>
                    <span className="text-sm text-gray-300">{feat}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
