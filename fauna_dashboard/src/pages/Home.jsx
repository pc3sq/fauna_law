import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FileText, Clock, Scale } from 'lucide-react';

export default function Home({ matters }) {
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredMatters =
    statusFilter === 'All'
      ? matters
      : matters.filter((m) => m.status === statusFilter);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'In Review':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Drafted':
        return 'bg-sky-50 text-sky-800 border-sky-200';
      case 'Filed':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      default:
        return 'bg-zinc-100 text-zinc-800 border-zinc-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Mobile Quick Action */}
      <div className="flex items-center justify-between md:hidden">
        <div>
          <h1 className="text-xl font-semibold">Legal Overview</h1>
          <p className="text-xs text-zinc-500">Practice metrics &amp; active files</p>
        </div>
        <Link
          to="/start-task"
          className="inline-flex items-center gap-1.5 bg-[#1A1A1D] text-white text-xs font-medium px-3.5 py-2.5 rounded-lg"
        >
          <Plus className="w-4 h-4" />
          New Task
        </Link>
      </div>

      {/* KPI Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-2xs">
          <div className="flex items-center justify-between text-zinc-500 text-sm">
            <span>Active Matters</span>
            <FileText className="w-4 h-4 text-[#1A1A1D]" />
          </div>
          <p className="text-3xl font-bold mt-2 text-[#1A1A1D]">
            {20 + matters.length}
          </p>
          <p className="text-xs text-emerald-600 mt-1">+2 added this week</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-2xs">
          <div className="flex items-center justify-between text-zinc-500 text-sm">
            <span>Pending Reviews</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-3xl font-bold mt-2 text-[#1A1A1D]">
            {matters.filter((m) => m.status === 'In Review').length}
          </p>
          <p className="text-xs text-zinc-500 mt-1">Awaiting partner sign-off</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-2xs">
          <div className="flex items-center justify-between text-zinc-500 text-sm">
            <span>Upcoming Deadlines</span>
            <Scale className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-3xl font-bold mt-2 text-[#1A1A1D]">3</p>
          <p className="text-xs text-zinc-500 mt-1">Next filing due Nov 24</p>
        </div>
      </div>

      {/* Recent Legal Matters Table / Mobile Cards */}
      <div className="bg-white rounded-xl border border-zinc-200 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#1A1A1D]">
              Recent Legal Matters
            </h2>
            <p className="text-xs text-zinc-500">
              Track filings, contract reviews, and assigned tasks
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {['All', 'In Review', 'Drafted', 'Filed'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  statusFilter === status
                    ? 'bg-[#1A1A1D] text-white'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wider text-zinc-500">
                <th className="py-3.5 px-5 font-medium">Matter ID</th>
                <th className="py-3.5 px-5 font-medium">Matter Name</th>
                <th className="py-3.5 px-5 font-medium">Practice Area</th>
                <th className="py-3.5 px-5 font-medium">Status</th>
                <th className="py-3.5 px-5 font-medium">Due Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 text-sm">
              {filteredMatters.map((matter) => (
                <tr key={matter.id} className="hover:bg-zinc-50 transition-colors">
                  <td className="py-4 px-5 font-mono text-xs text-zinc-500">
                    {matter.id}
                  </td>
                  <td className="py-4 px-5 font-medium text-[#1A1A1D]">
                    {matter.title}
                  </td>
                  <td className="py-4 px-5 text-zinc-600">{matter.category}</td>
                  <td className="py-4 px-5">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadge(
                        matter.status
                      )}`}
                    >
                      {matter.status}
                    </span>
                  </td>
                  <td className="py-4 px-5 text-zinc-600">{matter.dueDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards View */}
        <div className="sm:hidden divide-y divide-zinc-200">
          {filteredMatters.map((matter) => (
            <div key={matter.id} className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-zinc-500">
                  {matter.id}
                </span>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadge(
                    matter.status
                  )}`}
                >
                  {matter.status}
                </span>
              </div>
              <p className="font-medium text-sm text-[#1A1A1D]">{matter.title}</p>
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>{matter.category}</span>
                <span>Due {matter.dueDate}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
