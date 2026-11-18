import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Upload, X } from 'lucide-react';

export default function StartTask({ mattersCount, onAddMatter }) {
  const navigate = useNavigate();
  const [taskTitle, setTaskTitle] = useState('');
  const [taskCategory, setTaskCategory] = useState('Corporate M&A');
  const [taskPriority, setTaskPriority] = useState('Medium');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskNotes, setTaskNotes] = useState('');
  const [documents, setDocuments] = useState([]);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const handleDocumentSelection = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    setDocuments((currentDocuments) => {
      const existingFiles = new Set(
        currentDocuments.map((file) => `${file.name}-${file.size}-${file.lastModified}`)
      );
      const newFiles = selectedFiles.filter(
        (file) => !existingFiles.has(`${file.name}-${file.size}-${file.lastModified}`)
      );
      return [...currentDocuments, ...newFiles];
    });
    e.target.value = '';
  };

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    const newMatter = {
      id: `FN-${1043 + mattersCount}`,
      title: taskTitle.trim(),
      category: taskCategory,
      status: 'In Review',
      dueDate: taskDueDate || 'Dec 12, 2026',
      priority: taskPriority
    };

    onAddMatter(newMatter);
    setSubmittedNotice(true);

    setTimeout(() => {
      navigate('/');
    }, 800);
  };

  return (
    <div className="max-w-2xl">
      <div className="bg-white p-6 sm:p-8 rounded-xl border border-zinc-200 shadow-2xs">
        <h2 className="text-xl font-semibold text-[#1A1A1D]">
          Start a New Legal Matter
        </h2>
        <p className="text-sm text-zinc-500 mt-1">
          Explain the nature of the matter with the form below and upload relevant documents. Fauna will categorize the 
          matter and suggest tasks to complete it.
        </p>

        {submittedNotice && (
          <div className="mt-4 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
            Task created! Redirecting to your dashboard...
          </div>
        )}

        <form onSubmit={handleCreateTask} className="mt-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1.5">
              Matter or Task Title *
            </label>
            <input
              type="text"
              required
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g., Horizon NDA Counterparty Review"
              className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1A1A1D] focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                Practice Area
              </label>
              <select
                value={taskCategory}
                onChange={(e) => setTaskCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1A1A1D]"
              >
                <option>Corporate M&amp;A</option>
                <option>Intellectual Property</option>
                <option>Real Estate</option>
                <option>Regulatory</option>
                <option>Litigation</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                Priority Level
              </label>
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1A1A1D]"
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1.5">
              Target Due Date
            </label>
            <input
              type="text"
              value={taskDueDate}
              onChange={(e) => setTaskDueDate(e.target.value)}
              placeholder="e.g., Dec 15, 2026"
              className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1A1A1D]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1.5">
              Scope &amp; Instructions
            </label>
            <textarea
              rows={4}
              value={taskNotes}
              onChange={(e) => setTaskNotes(e.target.value)}
              placeholder="Outline key clauses, counterparty details, or filing requirements..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1A1A1D]"
            />
          </div>

          <section aria-labelledby="documents-heading">
            <h3 id="documents-heading" className="block text-sm font-medium text-zinc-700 mb-1.5">
              Relevant Documents
            </h3>
            <label
              htmlFor="supporting-documents"
              className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-zinc-300 px-5 py-6 text-center cursor-pointer hover:border-zinc-500 hover:bg-zinc-50 transition-colors"
            >
              <Upload className="w-6 h-6 text-zinc-500 mb-2" aria-hidden="true" />
              <span className="text-sm font-medium text-zinc-700">
                Choose documents to attach
              </span>
              <span className="text-xs text-zinc-500 mt-1">
                PDF, Word, or text files; you can select multiple files
              </span>
              <input
                id="supporting-documents"
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.txt,.rtf,.odt"
                onChange={handleDocumentSelection}
                className="sr-only"
              />
            </label>

            {documents.length > 0 && (
              <ul className="mt-3 space-y-2" aria-label="Selected documents">
                {documents.map((file) => (
                  <li
                    key={`${file.name}-${file.size}-${file.lastModified}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 px-3 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileText className="w-4 h-4 shrink-0 text-zinc-500" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-700">{file.name}</p>
                        <p className="text-xs text-zinc-500">
                          {file.size < 1024 * 1024
                            ? `${Math.max(1, Math.round(file.size / 1024))} KB`
                            : `${(file.size / (1024 * 1024)).toFixed(1)} MB`}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDocuments((currentDocuments) =>
                          currentDocuments.filter((document) => document !== file)
                        )
                      }
                      aria-label={`Remove ${file.name}`}
                      className="shrink-0 rounded p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 text-xs text-zinc-500">
              Files are selected in this form only; server upload is not configured yet.
            </p>
          </section>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2.5 rounded-lg border border-zinc-300 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#1A1A1D] text-white text-sm font-medium hover:bg-zinc-800 transition-colors"
            >
              Create Legal Matter
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
