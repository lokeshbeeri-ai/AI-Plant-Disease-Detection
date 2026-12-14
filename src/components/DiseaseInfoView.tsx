import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Search } from 'lucide-react';
import { SUPPORTED_DISEASES } from '../data/diseaseInfo';
import type { DiseaseProfile } from '../data/diseaseInfo';

const PLANT_FILTERS = ['All', 'Tomato', 'Potato', 'Pepper Bell'] as const;

export const DiseaseInfoView: React.FC = () => {
  const [plantFilter, setPlantFilter] = useState<(typeof PLANT_FILTERS)[number]>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState<DiseaseProfile>(SUPPORTED_DISEASES[0]);

  const filteredDiseases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SUPPORTED_DISEASES.filter((item) => {
      const matchesPlant = plantFilter === 'All' || item.plantName === plantFilter;
      const matchesQuery =
        !q ||
        item.displayName.toLowerCase().includes(q) ||
        item.pathogen.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesPlant && matchesQuery;
    });
  }, [plantFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {PLANT_FILTERS.map((plant) => (
            <button
              key={plant}
              type="button"
              onClick={() => setPlantFilter(plant)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                plantFilter === plant
                  ? 'bg-white text-[#14532D] shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {plant}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search disease or pathogen..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:border-[#14532D]"
          />
        </div>
      </div>

      {/* Master-Detail Pathology Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span className="font-medium">Supported PlantVillage Classes</span>
            <span className="font-mono tabular-nums">{filteredDiseases.length} classes</span>
          </div>

          {filteredDiseases.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No disease classes match your current filter.
            </div>
          ) : (
            filteredDiseases.map((item) => {
              const active = selectedClass.classId === item.classId;
              return (
                <button
                  key={item.classId}
                  type="button"
                  onClick={() => setSelectedClass(item)}
                  className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                    active ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="space-y-0.5 min-w-0">
                    <p
                      className={`text-sm font-semibold truncate ${
                        active ? 'text-[#14532D]' : 'text-[#1F2937]'
                      }`}
                    >
                      {item.displayName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {item.plantName} · {item.pathogen}
                    </p>
                  </div>
                  <span className="shrink-0 pt-0.5">
                    {item.isHealthy ? (
                      <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                    )}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <article className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <header className="pb-4 border-b border-slate-200 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{selectedClass.plantName}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedClass.pathogen}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{selectedClass.classId}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold text-[#1F2937]">{selectedClass.displayName}</h2>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  selectedClass.isHealthy ? 'text-[#14532D]' : 'text-amber-700'
                }`}
              >
                {selectedClass.isHealthy ? (
                  <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                )}
                {selectedClass.isHealthy ? 'Healthy Class' : `Severity: ${selectedClass.severity}`}
              </span>
            </div>
          </header>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-[#1F2937]">Description</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{selectedClass.description}</p>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-100">
            <section className="space-y-2">
              <h3 className="text-sm font-semibold text-[#1F2937]">Common Symptoms</h3>
              <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
                {selectedClass.symptoms.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </section>
            <section className="space-y-2">
              <h3 className="text-sm font-semibold text-[#1F2937]">Possible Causes</h3>
              <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
                {selectedClass.causes.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </section>
            <section className="space-y-2">
              <h3 className="text-sm font-semibold text-[#1F2937]">Prevention Methods</h3>
              <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
                {selectedClass.prevention.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </section>
            <section className="space-y-2">
              <h3 className="text-sm font-semibold text-[#1F2937]">
                General Treatment Recommendations
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
                {selectedClass.treatment.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </section>
          </div>

          <section className="p-4 rounded-lg bg-emerald-50/60 border border-emerald-200 text-xs text-[#14532D] space-y-1">
            <p className="font-semibold">தமிழ் விளக்கம் (Tamil Guide)</p>
            <p className="leading-relaxed">{selectedClass.tamilSummary}</p>
          </section>

          <footer className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
            <strong>Expert Consultation Notice:</strong> Only classes supported by the trained
            PlantVillage dataset subset are listed here. Consult a local agricultural officer or
            certified plant pathologist before making crop treatment decisions.
          </footer>
        </article>
      </div>
    </div>
  );
};
