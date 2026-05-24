import { useState } from 'react';

const layers = [
  {
    name: 'Client Layer',
    color: 'from-purple-600 to-purple-700',
    border: 'border-purple-500/40',
    bg: 'bg-purple-500/10',
    items: ['Web App (React)', 'Mobile App (React Native)', 'Admin Dashboard', 'Third-party APIs'],
  },
  {
    name: 'API Gateway / Load Balancer',
    color: 'from-blue-600 to-blue-700',
    border: 'border-blue-500/40',
    bg: 'bg-blue-500/10',
    items: ['Nginx Reverse Proxy', 'Rate Limiting', 'SSL Termination', 'Request Routing'],
  },
  {
    name: 'Application Layer (NestJS)',
    color: 'from-orange-500 to-orange-600',
    border: 'border-orange-500/40',
    bg: 'bg-orange-500/10',
    items: ['Auth Module', 'User Module', 'Temple Module', 'Blog Module', 'Festival Module', 'Admin Module', 'Analytics Module', 'Notification Module'],
  },
  {
    name: 'Security Layer',
    color: 'from-red-600 to-red-700',
    border: 'border-red-500/40',
    bg: 'bg-red-500/10',
    items: ['JWT + Argon2', 'CSRF Protection', 'Helmet.js', 'IP Blocking', 'Rate Limiter', 'XSS Guard'],
  },
  {
    name: 'Cache & Queue Layer',
    color: 'from-yellow-600 to-yellow-700',
    border: 'border-yellow-500/40',
    bg: 'bg-yellow-500/10',
    items: ['Redis Cache', 'Bull Queues', 'Session Store', 'Rate Limit Store', 'Job Scheduler'],
  },
  {
    name: 'Data Layer',
    color: 'from-green-600 to-green-700',
    border: 'border-green-500/40',
    bg: 'bg-green-500/10',
    items: ['PostgreSQL 16', 'Prisma ORM', 'Read Replicas', 'Connection Pooling'],
  },
  {
    name: 'Search & Storage Layer',
    color: 'from-cyan-600 to-cyan-700',
    border: 'border-cyan-500/40',
    bg: 'bg-cyan-500/10',
    items: ['Elasticsearch 8', 'AWS S3 / R2', 'Image CDN', 'Full-text Search'],
  },
];

const flowItems = [
  { step: '01', title: 'Request Received', desc: 'Client sends HTTPS request to Nginx', icon: '📡' },
  { step: '02', title: 'Rate Limit Check', desc: 'Redis checks rate limit per IP/user', icon: '⚡' },
  { step: '03', title: 'JWT Validation', desc: 'Guard validates JWT token & permissions', icon: '🔐' },
  { step: '04', title: 'DTO Validation', desc: 'Pipes validate & sanitize request body', icon: '✅' },
  { step: '05', title: 'Business Logic', desc: 'Service processes the business rules', icon: '⚙️' },
  { step: '06', title: 'Cache Check', desc: 'Redis cache hit or DB query via Prisma', icon: '💾' },
  { step: '07', title: 'Response', desc: 'Interceptor formats & encrypts response', icon: '📤' },
  { step: '08', title: 'Audit Log', desc: 'Winston logs the activity to database', icon: '📝' },
];

const stats = [
  { label: 'API Endpoints', value: '120+', icon: '🔌', color: 'text-blue-400' },
  { label: 'Core Modules', value: '12', icon: '📦', color: 'text-orange-400' },
  { label: 'DB Tables', value: '25+', icon: '🗄️', color: 'text-green-400' },
  { label: 'Security Layers', value: '15+', icon: '🛡️', color: 'text-red-400' },
  { label: 'Background Jobs', value: '8', icon: '⚙️', color: 'text-yellow-400' },
  { label: 'Cache Strategies', value: '6', icon: '💾', color: 'text-cyan-400' },
];

export default function Architecture() {
  const [selectedLayer, setSelectedLayer] = useState<number | null>(null);

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500/10 border border-orange-500/30 rounded-full text-orange-400 text-sm mb-4">
          <span>🕉️</span> Global Hindu Community Platform — Enterprise Architecture
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">System Architecture Overview</h2>
        <p className="text-gray-400 max-w-2xl mx-auto">
          A highly scalable, secure, and production-ready backend system built with NestJS, PostgreSQL, Redis, and Elasticsearch using Clean Architecture principles.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center hover:border-orange-500/30 transition-colors">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Architecture Layers */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span>🏛️</span> Layered Architecture
        </h3>
        <div className="space-y-3">
          {layers.map((layer, index) => (
            <div
              key={layer.name}
              onClick={() => setSelectedLayer(selectedLayer === index ? null : index)}
              className={`border rounded-xl p-4 cursor-pointer transition-all ${layer.border} ${layer.bg} hover:scale-[1.01]`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${layer.color} flex items-center justify-center text-white text-xs font-bold`}>
                    {index + 1}
                  </div>
                  <span className="font-semibold text-white">{layer.name}</span>
                </div>
                <span className="text-gray-400 text-sm">{selectedLayer === index ? '▲' : '▼'}</span>
              </div>
              {selectedLayer === index && (
                <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2">
                  {layer.items.map((item) => (
                    <div key={item} className="bg-gray-950/50 rounded-lg px-3 py-2 text-xs text-gray-300 border border-gray-700/50">
                      {item}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Request Flow */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span>🔄</span> Request Lifecycle Flow
        </h3>
        <div className="relative">
          <div className="absolute top-6 left-8 right-8 h-0.5 bg-gradient-to-r from-orange-500/50 to-transparent hidden md:block"></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {flowItems.map((item, index) => (
              <div key={item.step} className="relative bg-gray-800/50 border border-gray-700 rounded-xl p-4 hover:border-orange-500/40 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded">{item.step}</span>
                  <span className="text-lg">{item.icon}</span>
                </div>
                <h4 className="text-sm font-semibold text-white mb-1">{item.title}</h4>
                <p className="text-xs text-gray-500">{item.desc}</p>
                {index < flowItems.length - 1 && (
                  <div className="absolute -right-2 top-1/2 -translate-y-1/2 text-orange-400 font-bold hidden md:block z-10">›</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Folder Structure */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <span>📁</span> Project Folder Structure
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="font-mono text-sm bg-gray-950 rounded-xl p-4 border border-gray-800">
            <div className="text-orange-400 font-bold mb-2">src/</div>
            {[
              { indent: 1, name: 'main.ts', color: 'text-blue-300', icon: '📄' },
              { indent: 1, name: 'app.module.ts', color: 'text-blue-300', icon: '📄' },
              { indent: 1, name: 'modules/', color: 'text-yellow-300', icon: '📁' },
              { indent: 2, name: 'auth/', color: 'text-orange-300', icon: '📁' },
              { indent: 2, name: 'users/', color: 'text-orange-300', icon: '📁' },
              { indent: 2, name: 'temples/', color: 'text-orange-300', icon: '📁' },
              { indent: 2, name: 'blogs/', color: 'text-orange-300', icon: '📁' },
              { indent: 2, name: 'festivals/', color: 'text-orange-300', icon: '📁' },
              { indent: 2, name: 'notifications/', color: 'text-orange-300', icon: '📁' },
              { indent: 2, name: 'admin/', color: 'text-orange-300', icon: '📁' },
              { indent: 2, name: 'analytics/', color: 'text-orange-300', icon: '📁' },
              { indent: 2, name: 'leaderboard/', color: 'text-orange-300', icon: '📁' },
              { indent: 2, name: 'settings/', color: 'text-orange-300', icon: '📁' },
              { indent: 2, name: 'countries/', color: 'text-orange-300', icon: '📁' },
              { indent: 2, name: 'categories/', color: 'text-orange-300', icon: '📁' },
              { indent: 1, name: 'common/', color: 'text-yellow-300', icon: '📁' },
              { indent: 2, name: 'decorators/', color: 'text-green-300', icon: '📁' },
              { indent: 2, name: 'guards/', color: 'text-green-300', icon: '📁' },
              { indent: 2, name: 'interceptors/', color: 'text-green-300', icon: '📁' },
              { indent: 2, name: 'pipes/', color: 'text-green-300', icon: '📁' },
              { indent: 2, name: 'filters/', color: 'text-green-300', icon: '📁' },
              { indent: 2, name: 'middleware/', color: 'text-green-300', icon: '📁' },
            ].map((item, i) => (
              <div key={i} className={`${item.color} flex items-center gap-1`} style={{ paddingLeft: `${(item.indent - 1) * 16}px` }}>
                <span className="text-gray-600">├─</span>
                <span>{item.icon}</span>
                <span>{item.name}</span>
              </div>
            ))}
          </div>
          <div className="font-mono text-sm bg-gray-950 rounded-xl p-4 border border-gray-800">
            <div className="text-orange-400 font-bold mb-2">src/ (continued)</div>
            {[
              { indent: 1, name: 'config/', color: 'text-yellow-300', icon: '📁' },
              { indent: 2, name: 'app.config.ts', color: 'text-gray-300', icon: '📄' },
              { indent: 2, name: 'database.config.ts', color: 'text-gray-300', icon: '📄' },
              { indent: 2, name: 'redis.config.ts', color: 'text-gray-300', icon: '📄' },
              { indent: 2, name: 'jwt.config.ts', color: 'text-gray-300', icon: '📄' },
              { indent: 2, name: 'aws.config.ts', color: 'text-gray-300', icon: '📄' },
              { indent: 1, name: 'database/', color: 'text-yellow-300', icon: '📁' },
              { indent: 2, name: 'prisma.service.ts', color: 'text-gray-300', icon: '📄' },
              { indent: 2, name: 'schema.prisma', color: 'text-gray-300', icon: '📄' },
              { indent: 2, name: 'migrations/', color: 'text-gray-400', icon: '📁' },
              { indent: 1, name: 'services/', color: 'text-yellow-300', icon: '📁' },
              { indent: 2, name: 'redis.service.ts', color: 'text-gray-300', icon: '📄' },
              { indent: 2, name: 'email.service.ts', color: 'text-gray-300', icon: '📄' },
              { indent: 2, name: 'storage.service.ts', color: 'text-gray-300', icon: '📄' },
              { indent: 2, name: 'elasticsearch.service.ts', color: 'text-gray-300', icon: '📄' },
              { indent: 1, name: 'utils/', color: 'text-yellow-300', icon: '📁' },
              { indent: 2, name: 'crypto.util.ts', color: 'text-gray-300', icon: '📄' },
              { indent: 2, name: 'pagination.util.ts', color: 'text-gray-300', icon: '📄' },
              { indent: 2, name: 'logger.util.ts', color: 'text-gray-300', icon: '📄' },
              { indent: 1, name: 'prisma/', color: 'text-yellow-300', icon: '📁' },
              { indent: 2, name: 'schema.prisma', color: 'text-green-300', icon: '📄' },
              { indent: 2, name: 'seed.ts', color: 'text-green-300', icon: '📄' },
            ].map((item, i) => (
              <div key={i} className={`${item.color} flex items-center gap-1`} style={{ paddingLeft: `${(item.indent - 1) * 16}px` }}>
                <span className="text-gray-600">├─</span>
                <span>{item.icon}</span>
                <span>{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Design Principles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: 'Clean Architecture', icon: '🏛️', color: 'border-blue-500/30 bg-blue-500/5', items: ['Domain Layer', 'Application Layer', 'Infrastructure Layer', 'Presentation Layer', 'Dependency Inversion', 'Single Responsibility'] },
          { title: 'SOLID Principles', icon: '⚡', color: 'border-orange-500/30 bg-orange-500/5', items: ['Single Responsibility', 'Open/Closed', 'Liskov Substitution', 'Interface Segregation', 'Dependency Inversion', 'DRY & KISS'] },
          { title: 'Design Patterns', icon: '🔮', color: 'border-green-500/30 bg-green-500/5', items: ['Repository Pattern', 'Factory Pattern', 'Observer Pattern', 'Strategy Pattern', 'Decorator Pattern', 'Command Pattern'] },
        ].map((principle) => (
          <div key={principle.title} className={`border rounded-xl p-5 ${principle.color}`}>
            <h4 className="font-bold text-white mb-3 flex items-center gap-2">
              <span>{principle.icon}</span> {principle.title}
            </h4>
            <ul className="space-y-1">
              {principle.items.map((item) => (
                <li key={item} className="text-sm text-gray-400 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
