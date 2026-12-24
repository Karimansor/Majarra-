import React, { useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { FLUTTER_FILES } from '../data/flutterSource';

interface FlutterCodePanelProps {
  activeFilePath: string;
  onSelectFile: (path: string) => void;
}

export const FlutterCodePanel: React.FC<FlutterCodePanelProps> = ({
  activeFilePath,
  onSelectFile,
}) => {
  const [copied, setCopied] = useState(false);
  const current = FLUTTER_FILES.find((f) => f.path === activeFilePath) ?? FLUTTER_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  };

  const handleDownloadFile = () => {
    const blob = new Blob([current.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = current.label;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-200 overflow-hidden">
      {/* File selector tabs */}
      <div className="flex flex-wrap items-center gap-1.5 px-3 py-2.5 border-b border-slate-200 bg-slate-50">
        {FLUTTER_FILES.map((file) => {
          const active = file.path === current.path;
          return (
            <button
              key={file.path}
              type="button"
              onClick={() => onSelectFile(file.path)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
                active
                  ? 'bg-[#0D0A6E] text-white'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span className="font-mono">{file.label}</span>
            </button>
          );
        })}
      </div>

      {/* File header */}
      <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-slate-100">
        <div className="min-w-0">
          <p className="text-xs font-mono font-medium text-[#0D0A6E] truncate">
            flutter_madar/{current.path}
          </p>
          <p className="text-xs text-slate-500 mt-0.5 truncate">{current.description}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadFile}
            className="min-h-[36px] px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0D0A6E] flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[36px] px-3 rounded-lg bg-[#28ACE4] hover:bg-[#1e98cd] text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Code viewport */}
      <pre className="flex-1 overflow-auto p-4 bg-[#0B102E] text-[#E6ECFF] text-xs font-mono leading-relaxed select-text">
        <code>{current.code}</code>
      </pre>
    </div>
  );
};
