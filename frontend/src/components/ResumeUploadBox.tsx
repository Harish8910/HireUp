import React, { useRef, useState } from 'react';
import { FileText, UploadCloud, X } from 'lucide-react';

interface ResumeUploadBoxProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
  label?: string;
  helperText?: string;
  maxSizeMb?: number;
}

const ALLOWED_EXTENSIONS = ['.pdf', '.docx'];

export function ResumeUploadBox({
  file,
  onFileSelect,
  label = 'Upload Resume (PDF or DOCX)',
  helperText = 'Accepted formats: .pdf, .docx up to 5 MB',
  maxSizeMb = 5,
}: ResumeUploadBoxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);

  const validateAndSelect = (selected: File | null) => {
    setError('');
    if (!selected) {
      onFileSelect(null);
      return;
    }

    const lowerName = selected.name.toLowerCase();
    const validExtension = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    if (!validExtension) {
      setError('Invalid file type. Only PDF and DOCX resumes are accepted.');
      return;
    }

    if (selected.size > maxSizeMb * 1024 * 1024) {
      setError(`File exceeds maximum size of ${maxSizeMb} MB.`);
      return;
    }

    if (selected.size === 0) {
      setError('Uploaded file appears to be empty.');
      return;
    }

    onFileSelect(selected);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0] ?? null;
    validateAndSelect(dropped);
  };

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-xl border-2 border-dashed p-5 text-center transition-all duration-200 ${
          isDragging
            ? 'scale-[1.01] border-indigo-500 bg-indigo-50/70 shadow-sm'
            : 'border-slate-300 bg-slate-50/50 hover:border-indigo-400 hover:bg-slate-50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          onChange={(e) => validateAndSelect(e.target.files?.[0] ?? null)}
        />

        {file ? (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-indigo-200 bg-white px-4 py-3 text-left">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">{file.name}</p>
                <p className="text-xs text-slate-500">{Math.max(1, Math.round(file.size / 1024))} KB</p>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (inputRef.current) inputRef.current.value = '';
                validateAndSelect(null);
              }}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Remove file"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <UploadCloud className="h-8 w-8 text-indigo-500" />
            <p className="mt-2 text-sm font-medium text-slate-700">
              Click to upload or drag &amp; drop
            </p>
            <p className="mt-1 text-xs text-slate-500">{helperText}</p>
          </div>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
