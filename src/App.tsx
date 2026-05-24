import { useState } from 'react';
import Architecture from './components/Architecture';
import ApiDocs from './components/ApiDocs';
import SecuritySystem from './components/SecuritySystem';
import DatabaseSchema from './components/DatabaseSchema';
import ModuleSystem from './components/ModuleSystem';
import DockerDevOps from './components/DockerDevOps';
import CodeViewer from './components/CodeViewer';
import Sidebar from './components/Sidebar';

const tabs = [
  { id: 'architecture', label: 'Architecture', icon: '🏛️' },
  { id: 'modules', label: 'Modules', icon: '📦' },
  { id: 'api', label: 'API Docs', icon: '🔌' },
  { id: 'security', label: 'Security', icon: '🔒' },
  { id: 'database', label: 'Database', icon: '🗄️' },
  { id: 'code', label: 'Source Code', icon: '💻' },
  { id: 'devops', label: 'DevOps', icon: '🚀' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('architecture');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col">
      {/* Top Header */}
      <header className="bg-gray-900 border-b border-orange-500/30 px-4 py-3 flex items-center justify-between z-50 sticky top-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-gray-800 transition-colors"
          >
            <div className="w-5 h-0.5 bg-orange-400 mb-1"></div>
            <div className="w-5 h-0.5 bg-orange-400 mb-1"></div>
            <div className="w-5 h-0.5 bg-orange-400"></div>
          </button>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🕉️</span>
            <div>
              <h1 className="text-sm font-bold text-orange-400 leading-tight">Global Hindu Community Platform</h1>
              <p className="text-xs text-gray-400">Enterprise Backend API System v1.0</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2 py-1 text-xs bg-green-500/20 text-green-400 border border-green-500/30 rounded-full">● Production Ready</span>
          <span className="px-2 py-1 text-xs bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-full">NestJS + PostgreSQL</span>
          <span className="px-2 py-1 text-xs bg-orange-500/20 text-orange-400 border border-orange-500/30 rounded-full">v1.0.0</span>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          tabs={tabs}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isOpen={sidebarOpen}
        />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-gray-950">
          {activeTab === 'architecture' && <Architecture />}
          {activeTab === 'modules' && <ModuleSystem />}
          {activeTab === 'api' && <ApiDocs />}
          {activeTab === 'security' && <SecuritySystem />}
          {activeTab === 'database' && <DatabaseSchema />}
          {activeTab === 'code' && <CodeViewer />}
          {activeTab === 'devops' && <DockerDevOps />}
        </main>
      </div>
    </div>
  );
}
