import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Search, Trash2 } from 'lucide-react';
import { SUPPORTED_DISEASES } from '../data/diseaseInfo';
import type { PredictionRecord } from '../types/app';

interface PredictionHistoryViewProps {
  records: PredictionRecord[];
  loading: boolean;
  onDeleteRecord: (id: number) => Promise<void>;
  onClearAll: () => Promise<void>;
}

export const PredictionHistoryView: React.FC<PredictionHistoryViewProps> = ({
  records,
  loading,
  onDeleteRecord,
  onClearAll,
}) => {
  const [search, setSearch] = useState('');
  const [plantFilter, setPlantFilter] = useState('All');
  const [diseaseFilter, setDiseaseFilter] = useState('All');
  const [confirmClear, setConfirmClear] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [clearing, setClearing] = useState(false);

  const uniqueDiseases = useMemo(
    () => ['All', ...SUPPORTED_DISEASES.map((d) => d.displayName)],
    []
  );

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((row) => {
      const matchPlant = plantFilter === 'All' || row.plant_name === plantFilter;
      const matchDisease = diseaseFilter === 'All' || row.disease_name === diseaseFilter;
      const matchSearch =
        !q ||
        row.image_name.toLowerCase().includes(q) ||
        row.plant_name.toLowerCase().includes(q) ||
        row.disease_name.toLowerCase().includes(q);
      return matchPlant && matchDisease && matchSearch;
    });
  }, [records, search, plantFilter, diseaseFilter]);

  const handleDelete = async (id: number) => {
    setBusyId(id);
    try {
      await onDeleteRecord(id);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmClear = async () => {
    setClearing(true);
    try {
      await onClearAll();
      setConfirmClear(false);
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search image filename, plant, or disease..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:border-[#14532D]"
            />
          </div>

          <select
            aria-label="Filter by plant"
            value={plantFilter}
            onChange={(e) => setPlantFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-[#14532D]"
          >
            <option value="All">All Plants</option>
            <option value="Tomato">Tomato</option>
            <option value="Potato">Potato</option>
            <option value="Pepper Bell">Pepper Bell</option>
          </select>

          <select
            aria-label="Filter by disease"
            value={diseaseFilter}
            onChange={(e) => setDiseaseFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-[#14532D]"
          >
            {uniqueDiseases.map((d) => (
              <option key={d} value={d}>
                {d === 'All' ? 'All Diseases' : d}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {records.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear All History
            </button>
          )}

          {confirmClear && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-1.5">
              <span className="text-xs font-medium text-red-800">Delete all records?</span>
              <button
                type="button"
                disabled={clearing}
                onClick={handleConfirmClear}
                className="px-2.5 py-1 rounded bg-red-700 text-white text-xs font-semibold hover:bg-red-800 cursor-pointer"
              >
                {clearing ? 'Clearing...' : 'Confirm'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-700 text-xs font-medium hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* SQLite History Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#1F2937]">
              SQLite Prediction History
            </h2>
            <p className="text-xs text-slate-500">
              Permanent records stored in <code className="font-mono">database/plant_disease.db</code>
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            Showing {filteredRecords.length} of {records.length}
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading records...</div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="text-sm font-medium text-slate-700">No prediction records found</p>
            <p className="text-xs text-slate-500">
              {records.length === 0
                ? 'Analyze a leaf image in Disease Detection to store your first SQLite record.'
                : 'Adjust your search query or filters to view matching records.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                  <th className="py-3 px-4 font-medium">ID</th>
                  <th className="py-3 px-4 font-medium">Image Name</th>
                  <th className="py-3 px-4 font-medium">Plant</th>
                  <th className="py-3 px-4 font-medium">Disease</th>
                  <th className="py-3 px-4 font-medium text-right">Confidence</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Date &amp; Time</th>
                  <th className="py-3 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((row) => {
                  const isHealthy = row.prediction_status === 'Healthy';
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-500">
                        #{row.id}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-700 max-w-[180px] truncate">
                        {row.image_name}
                      </td>
                      <td className="py-3 px-4 text-slate-700">{row.plant_name}</td>
                      <td className="py-3 px-4 font-medium text-[#1F2937]">{row.disease_name}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                        {row.confidence.toFixed(2)}%
                      </td>
                      <td className="py-3 px-4">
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
                          {row.prediction_status}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">
                        {row.prediction_date}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          disabled={busyId === row.id}
                          onClick={() => handleDelete(row.id)}
                          aria-label={`Delete record ${row.id}`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-40"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
