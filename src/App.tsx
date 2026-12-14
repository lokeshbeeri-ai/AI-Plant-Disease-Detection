import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  Code2,
  History,
  LayoutDashboard,
  Menu,
  Microscope,
  X,
} from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { DiseaseDetectionView } from './components/DiseaseDetectionView';
import { DiseaseInfoView } from './components/DiseaseInfoView';
import { ModelPerformanceView } from './components/ModelPerformanceView';
import { PredictionHistoryView } from './components/PredictionHistoryView';
import { PythonProjectView } from './components/PythonProjectView';
import { SUPPORTED_DISEASES } from './data/diseaseInfo';
import type {
  ModelStatusResponse,
  PageId,
  PredictionRecord,
  PredictionStats,
} from './types/app';

const NAV_ITEMS: Array<{ id: PageId; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'detect', label: 'Disease Detection', icon: Microscope },
  { id: 'info', label: 'Disease Information', icon: BookOpen },
  { id: 'history', label: 'Prediction History', icon: History },
  { id: 'performance', label: 'Model Performance', icon: Activity },
  { id: 'python-about', label: 'Python Code & About', icon: Code2 },
];

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard Overview',
  detect: 'Leaf Disease Detection',
  info: 'Plant Disease Encyclopedia',
  history: 'Prediction History',
  performance: 'CNN Model Performance',
  'python-about': 'Python Project & Documentation',
};

const EMPTY_STATS: PredictionStats = {
  total: 0,
  healthy: 0,
  diseased: 0,
  supportedClasses: SUPPORTED_DISEASES.length,
  byClass: [],
  byPlant: [],
};

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [records, setRecords] = useState<PredictionRecord[]>([]);
  const [stats, setStats] = useState<PredictionStats>(EMPTY_STATS);
  const [modelStatus, setModelStatus] = useState<ModelStatusResponse | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  const refreshPredictions = useCallback(async () => {
    try {
      const res = await fetch('/api/predictions');
      if (!res.ok) return;
      const data = (await res.json()) as {
        items: PredictionRecord[];
        stats: PredictionStats;
      };
      setRecords(data.items ?? []);
      setStats(data.stats ?? EMPTY_STATS);
    } finally {
      setLoadingData(false);
    }
  }, []);

  const refreshModelStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/model-status');
      if (!res.ok) return;
      const data = (await res.json()) as ModelStatusResponse;
      setModelStatus(data);
    } catch {
      setModelStatus(null);
    }
  }, []);

  useEffect(() => {
    refreshPredictions();
    refreshModelStatus();
  }, [refreshPredictions, refreshModelStatus]);

  const handleDeleteRecord = async (id: number) => {
    const res = await fetch(`/api/predictions/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshPredictions();
    }
  };

  const handleClearAll = async () => {
    const res = await fetch('/api/predictions', { method: 'DELETE' });
    if (res.ok) {
      await refreshPredictions();
    }
  };

  const navigateTo = (page: PageId) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1F2937] flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/src/assets/images/plant_ai_logo_1797245581350.jpg"
              alt="AI-Based Plant Disease Detection Logo"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#14532D] leading-tight truncate">
                Plant Disease AI
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                Healthy Plants, Prosperous Future.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#14532D] text-white'
                    : 'text-slate-600 hover:text-[#1F2937] hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 text-xs text-slate-500 space-y-1">
          <p className="font-medium text-slate-700">B.Tech AI &amp; Data Science</p>
          <p>Tomato · Potato · Pepper Bell</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb/Title — Primary Action */}
        <header className="bg-white border-b border-slate-200 px-4 lg:px-8 h-16 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="text-base lg:text-lg font-bold text-[#1F2937] truncate">
              {PAGE_TITLES[activePage]}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activePage !== 'detect' ? (
              <button
                type="button"
                onClick={() => navigateTo('detect')}
                className="px-4 py-2 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#166534] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Analyze Leaf
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateTo('history')}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Prediction History
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-[1280px] w-full mx-auto">
          {activePage === 'dashboard' && (
            <DashboardView
              stats={stats}
              recentPredictions={records}
              modelStatus={modelStatus}
              loading={loadingData}
              onNavigate={navigateTo}
            />
          )}
          {activePage === 'detect' && (
            <DiseaseDetectionView onPredictionSaved={refreshPredictions} />
          )}
          {activePage === 'info' && <DiseaseInfoView />}
          {activePage === 'history' && (
            <PredictionHistoryView
              records={records}
              loading={loadingData}
              onDeleteRecord={handleDeleteRecord}
              onClearAll={handleClearAll}
            />
          )}
          {activePage === 'performance' && (
            <ModelPerformanceView modelStatus={modelStatus} />
          )}
          {activePage === 'python-about' && <PythonProjectView />}
        </main>
      </div>
    </div>
  );
}
