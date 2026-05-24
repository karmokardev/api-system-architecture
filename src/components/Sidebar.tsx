interface Tab {
  id: string;
  label: string;
  icon: string;
}

interface SidebarProps {
  tabs: Tab[];
  activeTab: string;
  setActiveTab: (id: string) => void;
  isOpen: boolean;
}

const systemInfo = [
  { label: 'Framework', value: 'NestJS 10' },
  { label: 'Language', value: 'TypeScript 5' },
  { label: 'Database', value: 'PostgreSQL 16' },
  { label: 'ORM', value: 'Prisma 5' },
  { label: 'Cache', value: 'Redis 7' },
  { label: 'Search', value: 'Elasticsearch 8' },
  { label: 'Auth', value: 'JWT + Argon2' },
  { label: 'Queue', value: 'Bull + Redis' },
  { label: 'Storage', value: 'AWS S3 / R2' },
  { label: 'Docs', value: 'Swagger/OpenAPI' },
];

export default function Sidebar({ tabs, activeTab, setActiveTab, isOpen }: SidebarProps) {
  if (!isOpen) return null;

  return (
    <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
      {/* Navigation */}
      <nav className="p-3 flex-1">
        <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 px-2">Navigation</p>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all mb-1 ${
              activeTab === tab.id
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
            }`}
          >
            <span className="text-base">{tab.icon}</span>
            {tab.label}
            {activeTab === tab.id && (
              <span className="ml-auto w-1.5 h-1.5 rounded-full bg-orange-400"></span>
            )}
          </button>
        ))}
      </nav>

      {/* Tech Stack Info */}
      <div className="p-3 border-t border-gray-800">
        <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 px-1">Tech Stack</p>
        <div className="space-y-1">
          {systemInfo.map((info) => (
            <div key={info.label} className="flex justify-between items-center px-1 py-0.5">
              <span className="text-xs text-gray-500">{info.label}</span>
              <span className="text-xs text-orange-300 font-medium">{info.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Status */}
      <div className="p-3 border-t border-gray-800">
        <div className="bg-gray-800 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            <span className="text-xs text-green-400 font-medium">All Systems Operational</span>
          </div>
          <div className="grid grid-cols-2 gap-1 text-xs">
            <div className="text-gray-500">API Status</div>
            <div className="text-green-400 text-right">✓ Online</div>
            <div className="text-gray-500">DB Status</div>
            <div className="text-green-400 text-right">✓ Online</div>
            <div className="text-gray-500">Redis</div>
            <div className="text-green-400 text-right">✓ Online</div>
            <div className="text-gray-500">Search</div>
            <div className="text-green-400 text-right">✓ Online</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
