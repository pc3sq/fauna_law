import React, { useState } from 'react';
import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import {
  Home as HomeIcon,
  Info,
  CheckSquare,
  Plus,
  Menu,
  X,
  Bell,
  ChevronDown
} from 'lucide-react';
import HomePage from './pages/Home.jsx';
import AboutPage from './pages/About.jsx';
import StartMatterPage from './pages/StartMatter.jsx';

export const FaunaAntlerIcon = ({ className = "w-10 h-10" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="165 75 870 400"
    className={className}
    fill="currentColor"
  >
    <path d="M 565,455 C 555,442 532,422 490,410 C 435,394 375,395 320,408 C 270,420 230,395 205,342 C 198,325 204,316 212,326 C 238,365 276,392 325,380 C 312,366 296,342 282,316 C 265,288 235,270 212,245 C 198,232 182,232 178,226 C 174,220 185,216 205,216 C 202,180 205,142 218,118 C 224,108 232,114 228,128 C 220,165 225,215 262,250 C 270,256 274,248 273,234 C 272,182 288,128 324,90 C 332,82 340,90 332,102 C 306,142 296,178 300,202 C 302,210 308,210 315,200 C 330,175 346,152 364,134 C 372,126 378,134 370,146 C 344,185 322,222 320,262 C 318,312 338,358 380,372 C 394,376 410,376 422,376 C 405,360 392,338 385,314 C 356,282 342,235 358,188 C 362,178 370,182 368,194 C 362,226 370,258 386,278 C 384,230 398,184 426,156 C 434,148 440,156 432,166 C 408,196 400,236 406,274 C 408,282 414,282 420,274 C 435,254 448,232 462,216 C 468,210 474,216 466,226 C 452,248 440,270 426,292 C 416,308 422,332 440,352 C 452,365 466,375 478,382 C 456,348 450,308 472,268 C 478,258 486,264 480,276 C 466,310 474,348 504,378 C 516,390 526,398 534,404 C 520,376 518,342 534,316 C 540,308 548,314 542,326 C 532,354 542,386 570,414 C 582,424 586,430 578,440 Z" />
    <path
      transform="translate(1200, 0) scale(-1, 1)"
      d="M 565,455 C 555,442 532,422 490,410 C 435,394 375,395 320,408 C 270,420 230,395 205,342 C 198,325 204,316 212,326 C 238,365 276,392 325,380 C 312,366 296,342 282,316 C 265,288 235,270 212,245 C 198,232 182,232 178,226 C 174,220 185,216 205,216 C 202,180 205,142 218,118 C 224,108 232,114 228,128 C 220,165 225,215 262,250 C 270,256 274,248 273,234 C 272,182 288,128 324,90 C 332,82 340,90 332,102 C 306,142 296,178 300,202 C 302,210 308,210 315,200 C 330,175 346,152 364,134 C 372,126 378,134 370,146 C 344,185 322,222 320,262 C 318,312 338,358 380,372 C 394,376 410,376 422,376 C 405,360 392,338 385,314 C 356,282 342,235 358,188 C 362,178 370,182 368,194 C 362,226 370,258 386,278 C 384,230 398,184 426,156 C 434,148 440,156 432,166 C 408,196 400,236 406,274 C 408,282 414,282 420,274 C 435,254 448,232 462,216 C 468,210 474,216 466,226 C 452,248 440,270 426,292 C 416,308 422,332 440,352 C 452,365 466,375 478,382 C 456,348 450,308 472,268 C 478,258 486,264 480,276 C 466,310 474,348 504,378 C 516,390 526,398 534,404 C 520,376 518,342 534,316 C 540,308 548,314 542,326 C 532,354 542,386 570,414 C 582,424 586,430 578,440 Z"
    />
  </svg>
);

const INITIAL_MATTERS = [
  {
    id: 'FN-1042',
    title: 'Meridian Holdings Acquisition',
    category: 'Corporate M&A',
    status: 'In Review',
    dueDate: 'Nov 24, 2026',
    priority: 'High'
  },
  {
    id: 'FN-1041',
    title: 'Vanguard IP Licensing Agreement',
    category: 'Intellectual Property',
    status: 'Drafted',
    dueDate: 'Nov 28, 2026',
    priority: 'Medium'
  },
  {
    id: 'FN-1039',
    title: 'Northstar Commercial Lease Renewal',
    category: 'Real Estate',
    status: 'Filed',
    dueDate: 'Dec 02, 2026',
    priority: 'Low'
  },
  {
    id: 'FN-1038',
    title: 'Beacon Tech Compliance Audit',
    category: 'Regulatory',
    status: 'In Review',
    dueDate: 'Dec 05, 2026',
    priority: 'High'
  }
];

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [matters, setMatters] = useState(INITIAL_MATTERS);
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Home', icon: HomeIcon },
    { path: '/about', label: 'About', icon: Info },
    { path: '/start-matter', label: 'Start a Matter', icon: CheckSquare }
  ];

  const handleAddMatter = (newMatter) => {
    setMatters((prev) => [newMatter, ...prev]);
  };

  const currentPageTitle =
    navItems.find((item) => item.path === location.pathname)?.label || 'Home';

  return (
    <div className="min-h-screen bg-zinc-50 text-[#1A1A1D] flex flex-col md:flex-row font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[#1A1A1D] text-white">
        <div className="flex flex-col items-center justify-center py-8 px-6 border-b border-zinc-800">
          <FaunaAntlerIcon className="w-24 h-14 text-white mb-2" />
          <span className="text-xl tracking-[0.28em] font-normal text-white">
            FAUNA
          </span>
          <span className="text-[11px] uppercase tracking-widest text-zinc-400 mt-1">
            Legal Practice Suite
          </span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white text-[#1A1A1D]'
                      : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-zinc-800 text-xs text-zinc-400">
          <p className="font-medium text-zinc-300">Workspace Status</p>
          <p className="mt-1 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            Encrypted &amp; Active
          </p>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-30 bg-[#1A1A1D] text-white px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2.5">
          <FaunaAntlerIcon className="w-9 h-6 text-white" />
          <span className="text-base tracking-[0.25em] font-normal">FAUNA</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Menu"
          className="p-2 rounded-lg text-zinc-200 hover:bg-zinc-800"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Mobile Slide-down Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-[56px] z-20 bg-[#1A1A1D] border-t border-zinc-800 px-4 py-4 space-y-2 shadow-xl">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium ${
                    isActive
                      ? 'bg-white text-[#1A1A1D]'
                      : 'text-zinc-300 hover:bg-zinc-800'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            );
          })}
        </div>
      )}

      {/* Main Content Wrapper */}
      <div className="flex-1 md:pl-64 flex flex-col">
        {/* Desktop Top Utility Bar */}
        <div className="hidden md:flex items-center justify-between bg-white border-b border-zinc-200 px-8 py-4">
          <h1 className="text-xl font-semibold text-[#1A1A1D]">
            {currentPageTitle}
          </h1>

          <div className="flex items-center gap-4">
            <NavLink
              to="/start-matter"
              className="inline-flex items-center gap-2 bg-[#1A1A1D] text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Start a Matter
            </NavLink>
            <button
              aria-label="Notifications"
              className="p-2 text-zinc-500 hover:text-[#1A1A1D] rounded-lg hover:bg-zinc-100 relative"
            >
              <Bell className="w-5 h-5" />
              <span className="w-2 h-2 bg-amber-500 rounded-full absolute top-2 right-2"></span>
            </button>
            <div className="flex items-center gap-2 pl-2 border-l border-zinc-200">
              <div className="w-8 h-8 rounded-full bg-[#1A1A1D] text-white flex items-center justify-center text-xs font-semibold">
                FL
              </div>
              <span className="text-sm font-medium text-zinc-700">FAUNA Legal</span>
              <ChevronDown className="w-4 h-4 text-zinc-400" />
            </div>
          </div>
        </div>

        {/* Dynamic Page Content */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-6xl w-full mx-auto">
          <Routes>
            <Route path="/" element={<HomePage matters={matters} />} />
            <Route path="/about" element={<AboutPage />} />
            <Route
              path="/start-matter"
              element={
                <StartMatterPage
                  mattersCount={matters.length}
                  onAddMatter={handleAddMatter}
                />
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}
