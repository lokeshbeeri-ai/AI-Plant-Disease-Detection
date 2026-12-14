import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileWarning,
  Loader2,
  Microscope,
  Printer,
  ShieldAlert,
  Upload,
  X,
} from 'lucide-react';
import { SAMPLE_SPECIMENS } from '../data/diseaseInfo';
import type { PredictionApiResponse } from '../types/app';

interface DiseaseDetectionViewProps {
  onPredictionSaved: () => void;
}

interface ImageMeta {
  width: number;
  height: number;
  sizeLabel: string;
}

export const DiseaseDetectionView: React.FC<DiseaseDetectionViewProps> = ({
  onPredictionSaved,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [selectedName, setSelectedName] = useState<string>('');
  const [selectedMime, setSelectedMime] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [base64Data, setBase64Data] = useState<string>('');
  const [imageMeta, setImageMeta] = useState<ImageMeta | null>(null);
  const [validationError, setValidationError] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);
  const [apiError, setApiError] = useState<string>('');
  const [result, setResult] = useState<PredictionApiResponse | null>(null);
  const [showTamil, setShowTamil] = useState(false);

  const inspectImageDimensions = (dataUrl: string, byteSize: number) => {
    const img = new Image();
    img.onload = () => {
      setImageMeta({
        width: img.naturalWidth,
        height: img.naturalHeight,
        sizeLabel: `${(byteSize / 1024).toFixed(1)} KB`,
      });
    };
    img.onerror = () => {
      setValidationError('The selected file appears to be corrupted or unreadable as an image.');
      setPreviewUrl('');
      setBase64Data('');
    };
    img.src = dataUrl;
  };

  const handleFile = (file: File) => {
    setValidationError('');
    setApiError('');
    setResult(null);

    const allowed = ['image/jpeg', 'image/jpg', 'image/png'];
    const extOk = /\.(jpe?g|png)$/i.test(file.name);
    if (!allowed.includes(file.type.toLowerCase()) && !extOk) {
      setValidationError('Invalid file format. Please upload a JPG, JPEG, or PNG leaf image.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setValidationError('Image exceeds 10 MB limit. Please choose a smaller leaf photo.');
      return;
    }

    const mime = file.type || (file.name.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const base64 = dataUrl.split(',')[1] ?? '';
      if (!base64) {
        setValidationError('Could not read image bytes.');
        return;
      }
      setSelectedName(file.name);
      setSelectedMime(mime);
      setPreviewUrl(dataUrl);
      setBase64Data(base64);
      inspectImageDimensions(dataUrl, file.size);
    };
    reader.readAsDataURL(file);
  };

  const loadSampleSpecimen = async (sample: (typeof SAMPLE_SPECIMENS)[number]) => {
    setValidationError('');
    setApiError('');
    setResult(null);
    try {
      const res = await fetch(sample.imageUrl);
      const blob = await res.blob();
      const file = new File([blob], sample.fileName, { type: blob.type || 'image/jpeg' });
      handleFile(file);
    } catch {
      setValidationError('Unable to load sample specimen image.');
    }
  };

  const clearSelection = () => {
    setSelectedName('');
    setSelectedMime('');
    setPreviewUrl('');
    setBase64Data('');
    setImageMeta(null);
    setValidationError('');
    setApiError('');
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDetectDisease = async () => {
    if (!base64Data || !selectedName) {
      setValidationError('Please upload or select a leaf image first.');
      return;
    }
    setAnalyzing(true);
    setApiError('');
    setResult(null);

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Data,
          mimeType: selectedMime || 'image/jpeg',
          imageName: selectedName,
        }),
      });
      const payload = (await response.json()) as PredictionApiResponse & { error?: string };
      if (!response.ok) {
        setApiError(payload.error || 'Prediction request failed.');
        return;
      }
      setResult(payload);
      onPredictionSaved();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Network error during disease analysis.');
    } finally {
      setAnalyzing(false);
    }
  };

  const downloadReport = () => {
    if (!result) return;
    const { record, profile, visualObservations } = result;
    const lines = [
      'AI-BASED PLANT DISEASE DETECTION SYSTEM — DIAGNOSTIC REPORT',
      'Tagline: Healthy Plants, Prosperous Future.',
      '============================================================',
      `Report ID: #${record.id}`,
      `Date & Time: ${record.prediction_date}`,
      `Image File: ${record.image_name}`,
      `Plant Species: ${profile.plantName}`,
      `Predicted Disease: ${profile.displayName}`,
      `Confidence Score: ${record.confidence.toFixed(2)}%`,
      `Status: ${record.prediction_status}`,
      `Pathogen: ${profile.pathogen}`,
      '',
      'OBSERVED VISUAL CUES:',
      ...visualObservations.map((v) => `- ${v}`),
      '',
      'DESCRIPTION:',
      profile.description,
      '',
      'COMMON SYMPTOMS:',
      ...profile.symptoms.map((s) => `- ${s}`),
      '',
      'POSSIBLE CAUSES:',
      ...profile.causes.map((c) => `- ${c}`),
      '',
      'PREVENTION METHODS:',
      ...profile.prevention.map((p) => `- ${p}`),
      '',
      'GENERAL TREATMENT GUIDANCE:',
      ...profile.treatment.map((t) => `- ${t}`),
      '',
      'DISCLAIMER:',
      'Confidence score reflects model probability/visual certainty and is not guaranteed diagnostic accuracy. Always consult a qualified agricultural expert or plant pathologist before applying chemical or biological treatments.',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `plant_disease_report_${record.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upload & Specimen Column */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5 no-print">
          <div>
            <h2 className="text-lg font-semibold text-[#1F2937]">Upload Plant Leaf Image</h2>
            <p className="text-xs text-slate-500 mt-1">
              Supports JPG, JPEG, and PNG photos of Tomato, Potato, or Pepper Bell leaves.
            </p>
          </div>

          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
              dragActive
                ? 'border-[#14532D] bg-emerald-50/60'
                : 'border-slate-300 hover:border-[#14532D] bg-slate-50/50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
            />
            <Upload className="w-7 h-7 text-[#14532D] mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">
              Drag and drop a leaf image here, or click to browse
            </p>
            <p className="text-xs text-slate-500 mt-1">JPG, JPEG, PNG · Max 10 MB</p>
          </div>

          {validationError && (
            <div className="p-3.5 rounded-lg border border-red-200 bg-red-50 text-red-800 text-xs flex items-start gap-2.5">
              <FileWarning className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Preview */}
          {previewUrl && (
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
              <div className="relative aspect-[4/3] bg-white">
                <img
                  src={previewUrl}
                  alt={`Preview of ${selectedName}`}
                  className="w-full h-full object-contain"
                />
                <button
                  type="button"
                  onClick={clearSelection}
                  aria-label="Remove selected image"
                  className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-white/90 border border-slate-200 text-slate-700 hover:bg-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="px-4 py-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span className="font-mono truncate max-w-[200px]">{selectedName}</span>
                {imageMeta && (
                  <span className="font-mono tabular-nums text-slate-500">
                    {imageMeta.width}×{imageMeta.height}px · {imageMeta.sizeLabel}
                  </span>
                )}
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={!previewUrl || analyzing}
            onClick={handleDetectDisease}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#14532D] text-white text-sm font-semibold hover:bg-[#166534] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing Leaf Tissue...
              </>
            ) : (
              <>
                <Microscope className="w-4 h-4" />
                Detect Disease
              </>
            )}
          </button>

          {/* Sample Specimens */}
          <div className="pt-2 border-t border-slate-200 space-y-2.5">
            <p className="text-xs font-medium text-slate-600">
              Quick Test Specimens (Botanical Samples)
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {SAMPLE_SPECIMENS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => loadSampleSpecimen(sample)}
                  className="text-left border border-slate-200 rounded-lg p-2 hover:border-[#14532D] hover:bg-slate-50 transition-colors cursor-pointer group"
                >
                  <div className="aspect-[4/3] rounded-md overflow-hidden bg-slate-100 mb-1.5">
                    <img
                      src={sample.imageUrl}
                      alt={sample.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-xs font-medium text-slate-800 truncate group-hover:text-[#14532D]">
                    {sample.label}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Results Column */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6 min-h-[420px]">
          {apiError && (
            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                Image Screening Notice
              </div>
              <p className="text-xs leading-relaxed">{apiError}</p>
            </div>
          )}

          {!result && !analyzing && !apiError && (
            <div className="py-16 text-center space-y-3 max-w-md mx-auto">
              <Microscope className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-base font-semibold text-slate-800">
                Ready for Leaf Pathology Screening
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Upload a leaf photograph or select one of the botanical samples on the left, then
                click <strong>Detect Disease</strong>. Results are evaluated in real time, logged
                to SQLite history, and paired with prevention guidance.
              </p>
              <p className="text-xs text-slate-400">
                Scope: Tomato, Potato, and Pepper Bell (11 PlantVillage classes)
              </p>
            </div>
          )}

          {analyzing && (
            <div className="py-16 text-center space-y-3">
              <Loader2 className="w-8 h-8 text-[#14532D] animate-spin mx-auto" />
              <p className="text-sm font-medium text-slate-700">
                Inspecting leaf lesions, venation, and surface patterns...
              </p>
              <p className="text-xs text-slate-500">
                Validating plant species against the 11 supported PlantVillage classes
              </p>
            </div>
          )}

          {result && (
            <div className="space-y-6">
              {/* Top Diagnostic Summary */}
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{result.profile.plantName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{result.profile.pathogen}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{result.record.prediction_date}</span>
                  </div>
                  <h2 className="text-2xl font-bold text-[#1F2937]">
                    {result.profile.displayName}
                  </h2>
                  <div className="flex items-center gap-2 pt-0.5">
                    {result.profile.isHealthy ? (
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D]">
                        <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
                        Healthy Leaf
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        Possible Disease Detected
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs text-slate-500">Prediction Confidence</p>
                  <p className="text-3xl font-bold font-mono tabular-nums text-[#14532D]">
                    {result.record.confidence.toFixed(1)}%
                  </p>
                  <p className="text-[11px] text-slate-400">Not a guaranteed medical diagnosis</p>
                </div>
              </div>

              {/* Actions Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 no-print">
                <button
                  type="button"
                  onClick={() => setShowTamil((v) => !v)}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {showTamil ? 'Hide Tamil Explanation' : 'Show Tamil Summary (தமிழ்)'}
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={downloadReport}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download Report
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#166534] cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print Report
                  </button>
                </div>
              </div>

              {showTamil && (
                <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-200 text-sm text-[#14532D] leading-relaxed">
                  <p className="text-xs font-semibold mb-1">தமிழ் விளக்கம் (Tamil Summary)</p>
                  <p>{result.profile.tamilSummary}</p>
                </div>
              )}

              {/* Visual Observations */}
              {result.visualObservations.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-[#1F2937]">
                    Visual Cues Observed in Uploaded Image
                  </h3>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                    {result.visualObservations.map((obs, idx) => (
                      <li key={idx}>{obs}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Pathology Details */}
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[#1F2937]">Disease Overview</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {result.profile.description}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-100">
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-[#1F2937]">Common Symptoms</h4>
                  <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
                    {result.profile.symptoms.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-[#1F2937]">Possible Causes</h4>
                  <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
                    {result.profile.causes.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-[#1F2937]">Prevention Methods</h4>
                  <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
                    {result.profile.prevention.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-[#1F2937]">
                    General Treatment Recommendations
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
                    {result.profile.treatment.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Mandatory Disclaimer */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
                <strong>Agricultural Advisory Disclaimer:</strong> Confidence percentage indicates
                visual classification probability within the 11 supported PlantVillage classes and is
                not guaranteed diagnostic accuracy. Always verify symptoms and obtain local
                agricultural extension or agronomist advice before applying chemical or biological
                treatments.
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
