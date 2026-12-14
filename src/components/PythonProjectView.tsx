import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FolderTree,
  HelpCircle,
  Terminal,
} from 'lucide-react';
import type { ProjectFileEntry } from '../types/app';

const SETUP_STEPS = [
  { step: '01', title: 'Install Python 3.11', cmd: 'python --version', note: 'Check "Add python.exe to PATH" during Windows installation.' },
  { step: '02', title: 'Extract / Open Project Folder', cmd: 'cd Plant_Disease_Detection', note: 'Open the folder in Visual Studio Code (File → Open Folder).' },
  { step: '03', title: 'Create Virtual Environment', cmd: 'python -m venv .venv', note: 'Isolates TensorFlow and Streamlit dependencies cleanly.' },
  { step: '04', title: 'Activate Environment (PowerShell)', cmd: '.venv\\Scripts\\Activate.ps1', note: 'If blocked, run: Set-ExecutionPolicy -Scope CurrentUser RemoteSigned' },
  { step: '05', title: 'Upgrade pip', cmd: 'python -m pip install --upgrade pip', note: 'Ensures smooth wheel installation on Windows 10/11.' },
  { step: '06', title: 'Install Dependencies', cmd: 'pip install -r requirements.txt', note: 'Installs streamlit, tensorflow, numpy, pandas, pillow, matplotlib, scikit-learn.' },
  { step: '07', title: 'Prepare PlantVillage Split (70/15/15)', cmd: 'python split_dataset.py', note: 'Validates images, skips corrupted files, prevents data leakage.' },
  { step: '08', title: 'Train CNN Model', cmd: 'python train_model.py --epochs 20', note: 'Saves models/plant_disease_model.keras, class_names.txt, and training_history.json.' },
  { step: '09', title: 'Run Streamlit Application', cmd: 'streamlit run app.py', note: 'Opens in your browser at http://localhost:8501.' },
];

const TROUBLESHOOTING_ITEMS = [
  {
    issue: 'Python is not recognized as an internal or external command',
    fix: 'Reinstall Python 3.11 from python.org and check "Add Python to PATH", or add your Python311 and Python311\\Scripts folders to Windows System Environment Variables.',
  },
  {
    issue: 'TensorFlow installation error on Windows',
    fix: 'Verify you are using 64-bit Python 3.11 (not 3.13 or 32-bit), upgrade pip first, and install Microsoft Visual C++ Redistributable if DLL load fails.',
  },
  {
    issue: 'Missing packages (ModuleNotFoundError)',
    fix: 'Ensure the (.venv) environment is active in VS Code terminal before running pip install -r requirements.txt or streamlit run app.py.',
  },
  {
    issue: 'Dataset folder not found',
    fix: 'Download PlantVillage from Kaggle and extract class folders (e.g. Tomato_Early_blight) directly inside Plant_Disease_Detection/dataset/PlantVillage/.',
  },
  {
    issue: 'Corrupted or truncated image file error',
    fix: 'split_dataset.py automatically verifies each image with PIL.Image.verify() and skips corrupted files; predict.py also validates uploaded images cleanly.',
  },
  {
    issue: 'Model file not found (plant_disease_model.keras)',
    fix: 'Run python split_dataset.py followed by python train_model.py before predicting on the Streamlit Disease Detection page.',
  },
  {
    issue: 'Class names mismatch between training and prediction',
    fix: 'Never edit models/class_names.txt manually. train_model.py writes class_names.txt in the exact alphabetical folder order used by Keras.',
  },
  {
    issue: 'SQLite database error (unable to open or locked)',
    fix: 'Ensure database/ directory is writable and do not keep plant_disease.db open in another DB browser lock while running predictions.',
  },
  {
    issue: 'Streamlit application error or port 8501 in use',
    fix: 'Run streamlit run app.py --server.port 8502 or close an existing Streamlit terminal with Ctrl+C.',
  },
  {
    issue: 'Memory or insufficient RAM during CNN training',
    fix: 'Reduce batch size in train_model.py (--batch-size 16), close heavy browser tabs, or train on a subset of classes first.',
  },
];

export const PythonProjectView: React.FC = () => {
  const [files, setFiles] = useState<ProjectFileEntry[]>([]);
  const [selectedPath, setSelectedPath] = useState<string>('app.py');
  const [fileContent, setFileContent] = useState<string>('');
  const [loadingFile, setLoadingFile] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch('/api/project-files')
      .then((r) => r.json())
      .then((data: { files?: ProjectFileEntry[] }) => {
        const list = (data.files ?? []).filter((f) => !f.path.endsWith('.gitkeep'));
        setFiles(list);
      })
      .catch(() => {
        setFiles([]);
      });
  }, []);

  useEffect(() => {
    if (!selectedPath) return;
    setLoadingFile(true);
    fetch(`/api/project-files?file=${encodeURIComponent(selectedPath)}`)
      .then((r) => r.json())
      .then((data: { content?: string | null; isBinary?: boolean }) => {
        if (data.isBinary) {
          setFileContent('[Binary asset file — included in downloadable ZIP archive]');
        } else {
          setFileContent(data.content ?? '');
        }
      })
      .catch(() => {
        setFileContent('Unable to load file preview.');
      })
      .finally(() => setLoadingFile(false));
  }, [selectedPath]);

  const copyCode = async () => {
    if (!fileContent) return;
    await navigator.clipboard.writeText(fileContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-8">
      {/* About Project Overview */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#14532D]">
              B.Tech Artificial Intelligence &amp; Data Science Academic Project
            </p>
            <h2 className="text-2xl font-bold text-[#1F2937]">
              AI-Based Plant Disease Detection System
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              An intelligent plant disease identification system that uses Convolutional Neural
              Networks (CNN) and TensorFlow to detect possible diseases from plant leaf images.
              Users can upload leaf images through a Streamlit web application and receive disease
              predictions, confidence scores, disease information, and general prevention guidance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs text-slate-600">
            <div className="space-y-1">
              <p className="font-semibold text-[#1F2937]">Project Objectives</p>
              <ul className="list-disc pl-4 space-y-1">
                <li>Early identification of possible plant diseases</li>
                <li>Support agricultural awareness for farmers &amp; students</li>
                <li>Reduce manual leaf inspection effort</li>
                <li>Provide accessible AI-based plant health guidance</li>
              </ul>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-[#1F2937]">Technology Stack</p>
              <p className="leading-relaxed">
                Python 3.11 · Streamlit · TensorFlow / Keras CNN · SQLite3 · NumPy · Pandas ·
                Pillow · Matplotlib · Scikit-learn
              </p>
              <p className="text-[#14532D] font-medium pt-1">
                தமிழ் சுருக்கம்: விவசாயிகள் மற்றும் மாணவர்கள் இலை புகைப்படம் மூலம் பயிர் நோய்களை எளிதில் கண்டறிய உதவும் ஆழ்ந்த கற்றல் (CNN) செயலி.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col items-center justify-center gap-4 p-6 bg-slate-50 border border-slate-200 rounded-xl text-center">
          <img
            src="/src/assets/images/plant_ai_logo_1797245581350.jpg"
            alt="AI-Based Plant Disease Detection Circular Logo"
            referrerPolicy="no-referrer"
            className="w-24 h-24 rounded-full object-cover border border-slate-200"
          />
          <div>
            <p className="text-sm font-semibold text-[#1F2937]">Complete Python Codebase</p>
            <p className="text-xs text-slate-500 mt-0.5">
              All 20+ modules, pages, assets, and README.md
            </p>
          </div>
          <a
            href="/api/project-download"
            download="Plant_Disease_Detection.zip"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#166534] transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Download Python Project (.zip)
          </a>
        </div>
      </section>

      {/* Interactive Python Code Explorer */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FolderTree className="w-4 h-4 text-[#14532D]" />
            <div>
              <h3 className="text-base font-semibold text-[#1F2937]">
                Plant_Disease_Detection Source Code Explorer
              </h3>
              <p className="text-xs text-slate-500">
                Inspect every Python, Streamlit, TensorFlow, SQLite, and documentation file
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={copyCode}
            disabled={!fileContent}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#22C55E]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy File'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[440px]">
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/70 max-h-[500px] overflow-y-auto divide-y divide-slate-100">
            {files.map((file) => {
              const active = selectedPath === file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`w-full text-left px-4 py-2.5 text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    active ? 'bg-emerald-50 text-[#14532D] font-semibold' : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 font-mono truncate">
                    <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                    {file.path}
                  </span>
                  <span className="font-mono tabular-nums text-[11px] text-slate-400 shrink-0">
                    {(file.size / 1024).toFixed(1)} KB
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 bg-slate-950 text-slate-100 p-4 max-h-[500px] overflow-auto">
            <p className="text-[11px] font-mono text-emerald-400 mb-2">
              Plant_Disease_Detection/{selectedPath}
            </p>
            {loadingFile ? (
              <p className="text-xs text-slate-400 font-mono">Loading file...</p>
            ) : (
              <pre className="text-xs font-mono leading-relaxed whitespace-pre">
                {fileContent}
              </pre>
            )}
          </div>
        </div>
      </section>

      {/* Windows VS Code Installation Steps */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#14532D]" />
          <h3 className="text-base font-semibold text-[#1F2937]">
            Windows 10/11 VS Code Installation &amp; Execution Guide
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SETUP_STEPS.map((item) => (
            <div key={item.step} className="p-4 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2">
              <p className="text-xs font-semibold text-[#14532D]">
                {item.step}. {item.title}
              </p>
              <code className="block bg-slate-900 text-emerald-300 font-mono text-[11px] px-2.5 py-1.5 rounded overflow-x-auto">
                {item.cmd}
              </code>
              <p className="text-xs text-slate-600 leading-relaxed">{item.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Beginner Troubleshooting */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-[#14532D]" />
          <h3 className="text-base font-semibold text-[#1F2937]">
            Common Errors &amp; Beginner Troubleshooting
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TROUBLESHOOTING_ITEMS.map((t) => (
            <div key={t.issue} className="p-4 rounded-lg border border-slate-200 space-y-1">
              <p className="text-xs font-semibold text-[#1F2937]">{t.issue}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{t.fix}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
