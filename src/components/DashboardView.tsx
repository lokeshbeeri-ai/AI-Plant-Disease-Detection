import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Database,
  Layers,
  Microscope,
  Sprout,
} from 'lucide-react';
import type { ModelStatusResponse, PageId, PredictionRecord, PredictionStats } from '../types/app';

interface DashboardViewProps {
  stats: PredictionStats;
  recentPredictions: PredictionRecord[];
  modelStatus: ModelStatusResponse | null;
  loading: boolean;
  onNavigate: (page: PageId) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  recentPredictions,
  modelStatus,
  loading,
  onNavigate,
}) => {
  const maxClassCount = Math.max(1, ...stats.byClass.map((c) => c.count));

  return (
    <div className="space-y-8">
      {/* Welcome Overview Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-medium tracking-wide text-[#14532D]">
              PlantVillage Deep Learning &amp; Pathology Workspace
            </p>
            <h2 className="text-2xl lg:text-3xl font-bold text-[#1F2937] tracking-tight text-balance">
              Healthy Plants, Prosperous Future.
            </h2>
            <p className="text-sm lg:text-base text-slate-600 leading-relaxed max-w-2xl">
              Upload Tomato, Potato, or Pepper Bell leaf images to screen for foliar diseases,
              inspect visual symptoms and prevention guidance, store diagnostic logs in SQLite,
              and export the complete Python TensorFlow &amp; Streamlit project.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('detect')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#14532D] text-white text-sm font-semibold hover:bg-[#166534] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Microscope className="w-4 h-4" />
              Start Disease Detection
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('python-about')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Python Code &amp; Setup Guide
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full bg-slate-100">
          <img
            src="/src/assets/images/agri_lab_greenhouse_1797245584720.jpg"
            alt="Agricultural research greenhouse with tomato and pepper crops"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover lg:absolute lg:inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-5">
            <div className="text-white text-xs space-y-0.5">
              <p className="font-semibold text-sm">Supported Crops</p>
              <p className="text-white/85">Tomato (6 classes) · Potato (3 classes) · Pepper Bell (2 classes)</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Statistics Cards */}
      <section aria-label="Prediction Statistics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Total Predictions</span>
            <Database className="w-4 h-4 text-[#14532D]" />
          </div>
          <div>
            <p className="text-3xl font-bold font-mono tabular-nums text-[#1F2937]">
              {loading ? '—' : stats.total}
            </p>
            <p className="text-xs text-slate-500 mt-1">Stored in SQLite history</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Healthy Plants</span>
            <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
          </div>
          <div>
            <p className="text-3xl font-bold font-mono tabular-nums text-[#14532D]">
              {loading ? '—' : stats.healthy}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {stats.total > 0
                ? `${((stats.healthy / stats.total) * 100).toFixed(1)}% of screened leaves`
                : 'No scans recorded yet'}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Diseased Plants</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div>
            <p className="text-3xl font-bold font-mono tabular-nums text-amber-700">
              {loading ? '—' : stats.diseased}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {stats.total > 0
                ? `${((stats.diseased / stats.total) * 100).toFixed(1)}% flagged for review`
                : 'Awaiting leaf upload'}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Supported Classes</span>
            <Layers className="w-4 h-4 text-[#14532D]" />
          </div>
          <div>
            <p className="text-3xl font-bold font-mono tabular-nums text-[#1F2937]">
              {stats.supportedClasses}
            </p>
            <p className="text-xs text-slate-500 mt-1">PlantVillage target categories</p>
          </div>
        </div>
      </section>

      {/* Main Analytics Grid: Recent Predictions + Distribution Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Predictions Table */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-[#1F2937]">Recent Predictions</h3>
              <p className="text-xs text-slate-500">Latest leaf inspections logged in SQLite</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-semibold text-[#14532D] hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              View Full History
            </button>
          </div>

          {recentPredictions.length === 0 ? (
            <div className="p-8 text-center space-y-3 flex-1 flex flex-col items-center justify-center">
              <Sprout className="w-8 h-8 text-slate-400" />
              <div className="space-y-1 max-w-sm">
                <p className="text-sm font-medium text-slate-700">No predictions recorded yet</p>
                <p className="text-xs text-slate-500">
                  Run your first leaf inspection on the Disease Detection page to populate live
                  SQLite statistics and distribution charts.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('detect')}
                className="px-4 py-2 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#166534] transition-colors cursor-pointer"
              >
                Inspect a Leaf Image
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                    <th className="py-2.5 px-4 font-medium">Image</th>
                    <th className="py-2.5 px-4 font-medium">Predicted Class</th>
                    <th className="py-2.5 px-4 font-medium text-right">Confidence</th>
                    <th className="py-2.5 px-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentPredictions.slice(0, 6).map((item) => {
                    const isHealthy = item.prediction_status === 'Healthy';
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/75 transition-colors">
                        <td className="py-2.5 px-4 font-mono text-xs text-slate-600 max-w-[160px] truncate">
                          {item.image_name}
                        </td>
                        <td className="py-2.5 px-4 text-slate-800 font-medium">
                          {item.disease_name}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                          {item.confidence.toFixed(1)}%
                        </td>
                        <td className="py-2.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                              isHealthy ? 'text-[#14532D]' : 'text-amber-700'
                            }`}
                          >
                            {isHealthy ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                            )}
                            {item.prediction_status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Plant Disease Distribution & Model Readiness */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#1F2937]">Disease Distribution</h3>
                <p className="text-xs text-slate-500">Observed breakdown across saved scans</p>
              </div>
              <Activity className="w-4 h-4 text-[#14532D]" />
            </div>

            {stats.byClass.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                Distribution bars appear automatically after your first prediction.
              </p>
            ) : (
              <div className="space-y-3">
                {stats.byClass.slice(0, 6).map((row) => {
                  const pct = Math.round((row.count / maxClassCount) * 100);
                  const healthyRow = row.disease_name.toLowerCase().includes('healthy');
                  return (
                    <div key={`${row.plant_name}-${row.disease_name}`} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 truncate pr-2">
                          {row.disease_name}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 shrink-0">
                          {row.count} · {row.avg_confidence.toFixed(1)}% avg
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-sm overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            healthyRow ? 'bg-[#22C55E]' : 'bg-[#14532D]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Model Performance Summary */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#1F2937]">Local CNN Model Status</h3>
              <button
                type="button"
                onClick={() => onNavigate('performance')}
                className="text-xs font-semibold text-[#14532D] hover:underline cursor-pointer"
              >
                Inspect Metrics
              </button>
            </div>
            {modelStatus?.hasKerasModel && modelStatus.evaluationMetrics ? (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <p className="text-xs text-slate-500">Test Accuracy</p>
                  <p className="text-lg font-bold font-mono tabular-nums text-[#14532D]">
                    {((modelStatus.evaluationMetrics.test_accuracy ?? 0) * 100).toFixed(2)}%
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <p className="text-xs text-slate-500">Weighted F1</p>
                  <p className="text-lg font-bold font-mono tabular-nums text-[#1F2937]">
                    {((modelStatus.evaluationMetrics.f1_weighted ?? 0) * 100).toFixed(2)}%
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-600 space-y-2 leading-relaxed">
                <p>
                  Local TensorFlow model file (<code className="font-mono text-slate-800">models/plant_disease_model.keras</code>)
                  is not trained yet in this workspace. Live web screening uses Gemini Vision constrained
                  strictly to the 11 PlantVillage classes.
                </p>
                <p className="text-slate-500">
                  Run <code className="font-mono text-slate-700">python split_dataset.py</code> and{' '}
                  <code className="font-mono text-slate-700">python train_model.py</code> locally to populate
                  real Keras test metrics.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
