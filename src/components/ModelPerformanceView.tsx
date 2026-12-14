import React from 'react';
import { Cpu, Layers, Terminal } from 'lucide-react';
import type { ModelStatusResponse } from '../types/app';

interface ModelPerformanceViewProps {
  modelStatus: ModelStatusResponse | null;
}

const CNN_LAYERS = [
  { name: 'Input Layer', spec: '128 × 128 × 3 RGB Tensor', detail: 'Standardized leaf image dimensions' },
  { name: 'Image Normalization', spec: 'Rescaling(1.0 / 255)', detail: 'Pixel values scaled to [0.0, 1.0]' },
  { name: 'Convolution Block 1', spec: 'Conv2D(32, 3×3, ReLU) + MaxPooling2D(2×2)', detail: 'Extracts edges, spots, and color transitions' },
  { name: 'Convolution Block 2', spec: 'Conv2D(64, 3×3, ReLU) + MaxPooling2D(2×2)', detail: 'Detects concentric rings and necrotic halos' },
  { name: 'Convolution Block 3', spec: 'Conv2D(128, 3×3, ReLU) + MaxPooling2D(2×2)', detail: 'Captures lesion textures and mold patches' },
  { name: 'Flatten & Dense Head', spec: 'Flatten → Dense(128, ReLU) → Dropout(0.3)', detail: 'Regularized feature classification head' },
  { name: 'Output Layer', spec: 'Dense(num_classes, Softmax)', detail: 'Adam optimizer · Sparse Categorical Crossentropy' },
];

const LineChartSvg: React.FC<{
  title: string;
  trainSeries: number[];
  valSeries: number[];
  isPercent?: boolean;
}> = ({ title, trainSeries, valSeries, isPercent = false }) => {
  const width = 480;
  const height = 210;
  const pad = 34;
  const n = Math.max(trainSeries.length, valSeries.length, 2);

  const allVals = [...trainSeries, ...valSeries];
  const minVal = isPercent ? 0 : Math.min(0, ...allVals);
  const maxVal = isPercent ? 1 : Math.max(1, ...allVals);
  const span = maxVal - minVal || 1;

  const toPoints = (series: number[]) =>
    series
      .map((val, idx) => {
        const x = pad + (idx / Math.max(1, n - 1)) * (width - pad * 2);
        const y = height - pad - ((val - minVal) / span) * (height - pad * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#1F2937]">{title}</h3>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#14532D] inline-block" />
            Training
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#22C55E] inline-block" />
            Validation
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = height - pad - t * (height - pad * 2);
          const labelVal = minVal + t * span;
          return (
            <g key={t}>
              <line x1={pad} y1={y} x2={width - pad} y2={y} stroke="#E2E8F0" strokeWidth="1" />
              <text
                x={pad - 6}
                y={y + 3}
                textAnchor="end"
                className="fill-slate-400 text-[10px] font-mono"
              >
                {isPercent ? `${Math.round(labelVal * 100)}%` : labelVal.toFixed(2)}
              </text>
            </g>
          );
        })}

        {trainSeries.length > 1 && (
          <polyline
            fill="none"
            stroke="#14532D"
            strokeWidth="2.2"
            points={toPoints(trainSeries)}
          />
        )}
        {valSeries.length > 1 && (
          <polyline
            fill="none"
            stroke="#22C55E"
            strokeWidth="2.2"
            strokeDasharray="4 3"
            points={toPoints(valSeries)}
          />
        )}
      </svg>
    </div>
  );
};

export const ModelPerformanceView: React.FC<ModelPerformanceViewProps> = ({ modelStatus }) => {
  const hist = modelStatus?.trainingHistory;
  const evalMetrics = modelStatus?.evaluationMetrics;
  const hasRealResults = Boolean(modelStatus?.hasKerasModel && hist && evalMetrics);

  const finalTrainAcc = hist?.accuracy?.at(-1);
  const finalValAcc = hist?.val_accuracy?.at(-1);

  return (
    <div className="space-y-6">
      {/* CNN Architecture Blueprint */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#1F2937]">
              Convolutional Neural Network (CNN) Architecture
            </h2>
            <p className="text-xs text-slate-500">
              Defined in <code className="font-mono">Plant_Disease_Detection/train_model.py</code> · Batch Size 32 · EarlyStopping + ModelCheckpoint
            </p>
          </div>
          <Layers className="w-5 h-5 text-[#14532D]" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {CNN_LAYERS.map((layer, index) => (
            <div
              key={layer.name}
              className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60 space-y-1"
            >
              <p className="text-[11px] font-mono text-slate-400">
                0{index + 1}. {layer.name}
              </p>
              <p className="text-xs font-mono font-semibold text-[#14532D]">{layer.spec}</p>
              <p className="text-xs text-slate-600">{layer.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Real Model Metrics or Honest Pre-Training Guide */}
      {hasRealResults && hist && evalMetrics ? (
        <>
          <section className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Training Accuracy</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-[#1F2937] mt-1">
                {finalTrainAcc !== undefined ? `${(finalTrainAcc * 100).toFixed(2)}%` : '—'}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Validation Accuracy</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-[#1F2937] mt-1">
                {finalValAcc !== undefined ? `${(finalValAcc * 100).toFixed(2)}%` : '—'}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Test Accuracy</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-[#14532D] mt-1">
                {evalMetrics.test_accuracy !== undefined
                  ? `${(evalMetrics.test_accuracy * 100).toFixed(2)}%`
                  : '—'}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Precision / Recall</p>
              <p className="text-lg font-bold font-mono tabular-nums text-[#1F2937] mt-1">
                {((evalMetrics.precision_weighted ?? 0) * 100).toFixed(1)}% /{' '}
                {((evalMetrics.recall_weighted ?? 0) * 100).toFixed(1)}%
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Weighted F1 Score</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-[#14532D] mt-1">
                {evalMetrics.f1_weighted !== undefined
                  ? `${(evalMetrics.f1_weighted * 100).toFixed(2)}%`
                  : '—'}
              </p>
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <LineChartSvg
              title="Training vs Validation Accuracy"
              trainSeries={hist.accuracy ?? []}
              valSeries={hist.val_accuracy ?? []}
              isPercent
            />
            <LineChartSvg
              title="Training vs Validation Loss"
              trainSeries={hist.loss ?? []}
              valSeries={hist.val_loss ?? []}
            />
          </section>

          {evalMetrics.confusion_matrix && evalMetrics.class_names && (
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 overflow-x-auto">
              <div>
                <h3 className="text-base font-semibold text-[#1F2937]">
                  Test Set Confusion Matrix
                </h3>
                <p className="text-xs text-slate-500">
                  Evaluated on {evalMetrics.test_samples ?? 0} held-out test images
                </p>
              </div>
              <table className="text-xs font-mono tabular-nums border-collapse">
                <thead>
                  <tr>
                    <th className="p-2 text-left text-slate-500">True \ Pred</th>
                    {evalMetrics.class_names.map((cn) => (
                      <th key={cn} className="p-2 text-center text-slate-600 max-w-[90px] truncate">
                        {cn.replace(/_/g, ' ')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {evalMetrics.confusion_matrix.map((row, rIdx) => (
                    <tr key={rIdx} className="border-t border-slate-100">
                      <td className="p-2 font-medium text-slate-700 whitespace-nowrap">
                        {evalMetrics.class_names?.[rIdx]?.replace(/_/g, ' ')}
                      </td>
                      {row.map((val, cIdx) => (
                        <td
                          key={cIdx}
                          className={`p-2 text-center border border-slate-100 ${
                            rIdx === cIdx
                              ? 'bg-emerald-50 text-[#14532D] font-bold'
                              : val > 0
                                ? 'bg-amber-50 text-amber-800'
                                : 'text-slate-400'
                          }`}
                        >
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </>
      ) : (
        <section className="bg-white border border-slate-200 rounded-xl p-8 space-y-5">
          <div className="flex items-start gap-3">
            <Cpu className="w-6 h-6 text-[#14532D] shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-[#1F2937]">
                No Local CNN Training Artifacts Found Yet
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                To uphold academic integrity, this dashboard never displays invented accuracy
                percentages or fabricated confusion matrices. Once you download the PlantVillage
                dataset and run the training scripts, genuine Training/Validation curves, Precision,
                Recall, F1 Score, and the Test Confusion Matrix automatically render here and in{' '}
                <code className="font-mono text-slate-800">pages/5_Model_Performance.py</code>.
              </p>
            </div>
          </div>

          <div className="bg-slate-900 text-slate-100 rounded-lg p-4 font-mono text-xs space-y-1.5 overflow-x-auto">
            <div className="flex items-center gap-2 text-emerald-400 mb-2">
              <Terminal className="w-3.5 h-3.5" />
              <span>Run locally inside Plant_Disease_Detection/</span>
            </div>
            <p>1. Place PlantVillage class folders in dataset/PlantVillage/</p>
            <p>2. python split_dataset.py</p>
            <p>3. python train_model.py --epochs 20</p>
            <p>4. streamlit run app.py</p>
          </div>
        </section>
      )}
    </div>
  );
};
