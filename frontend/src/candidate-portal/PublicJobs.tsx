import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  LayoutGrid,
  List,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import SiteShell from '../components/layout/SiteShell';
import { jobService } from '../services/jobService';
import toast from 'react-hot-toast';

const fallbackJobs = [
  {
    id: 'fallback-1',
    slug: 'inside-sales-executive-telecaller',
    title: 'Inside Sales Executive / Telecaller',
    company: 'Adyapan Edutech Pvt. Ltd.',
    department: 'Inside Sales',
    location: 'Hyderabad / On-site',
    type: 'Full Time',
    rawType: 'FULL_TIME',
    experience: '0–2 Years',
    rawExperience: '0-2 Years',
    salary: '₹2.5 – 4 LPA',
    salaryNumeric: 400000,
    createdAt: new Date(),
    postedTime: 'Recently posted',
    skills: ['Direct Sales', 'Client Advisory', 'Lead Gen', 'CRM'],
  },
  {
    id: 'fallback-2',
    slug: 'business-development-associate-edtech-sales',
    title: 'Business Development Associate (EdTech Sales)',
    company: 'Adyapan Edutech Pvt. Ltd.',
    department: 'Sales & Growth',
    location: 'Hyderabad',
    type: 'Full Time',
    rawType: 'FULL_TIME',
    experience: '1–3 Years',
    rawExperience: '1-3 Years',
    salary: '₹3.5 – 6 LPA',
    salaryNumeric: 600000,
    createdAt: new Date(),
    postedTime: 'Recently posted',
    skills: ['Counseling', 'EdTech Sales', 'Negotiation', 'CRM'],
  },
];

const hiringSteps = [
  {
    step: '01',
    title: 'Apply',
    desc: 'Submit your resume and profile details in under 2 minutes.',
  },
  {
    step: '02',
    title: 'Review',
    desc: 'Our hiring team screens applications within 48 business hours.',
  },
  {
    step: '03',
    title: 'Interview',
    desc: 'Structured conversations focused on role skills and team fit.',
  },
  {
    step: '04',
    title: 'Offer',
    desc: 'Transparent compensation breakdown and fast-track onboarding.',
  },
];

const EXPERIENCE_OPTIONS = ['Fresher', '0-1 Years', '1-3 Years', '3-5 Years', '5+ Years'];
const TYPE_OPTIONS = ['Full Time', 'Part Time', 'Internship', 'Remote'];

const formatSalaryPackage = (
  min?: number | string | null,
  max?: number | string | null,
  rawSalary?: string
): string => {
  if (min != null && max != null && !isNaN(Number(min)) && !isNaN(Number(max)) && Number(min) > 0) {
    const numMin = Number(min);
    const numMax = Number(max);
    const minLPA = numMin >= 10000 ? (numMin / 100000).toFixed(1).replace(/\.0$/, '') : String(numMin);
    const maxLPA = numMax >= 10000 ? (numMax / 100000).toFixed(1).replace(/\.0$/, '') : String(numMax);
    return `₹${minLPA} – ${maxLPA} LPA`;
  }
  if (min != null && !isNaN(Number(min)) && Number(min) > 0) {
    const numMin = Number(min);
    const minLPA = numMin >= 10000 ? (numMin / 100000).toFixed(1).replace(/\.0$/, '') : String(numMin);
    return `₹${minLPA} LPA+`;
  }
  if (rawSalary && typeof rawSalary === 'string' && rawSalary.trim()) {
    return rawSalary.startsWith('₹') ? rawSalary : `₹${rawSalary}`;
  }
  return 'Competitive';
};

const normalizeJobType = (val?: string): string => {
  if (!val) return 'Full Time';
  const u = val.toUpperCase().trim();
  if (u === 'FULL_TIME' || u === 'FULL TIME') return 'Full Time';
  if (u === 'PART_TIME' || u === 'PART TIME') return 'Part Time';
  if (u === 'INTERNSHIP') return 'Internship';
  if (u === 'CONTRACT') return 'Contract';
  if (u === 'REMOTE') return 'Remote';
  return val.replace(/_/g, ' ');
};

const normalizeExperience = (val?: string): string => {
  if (!val) return '0–2 Years';
  const u = val.toUpperCase().trim();
  if (u === 'ENTRY' || u === 'FRESHER') return 'Fresher';
  if (u === 'MID') return '1–3 Years';
  if (u === 'SENIOR' || u === 'LEAD') return '5+ Years';
  return val.replace(/-/g, '–');
};

const formatJobId = (id: string) => String(id || '').slice(-8).toUpperCase();

const inferSkills = (j: any): string[] => {
  if (Array.isArray(j.skills) && j.skills.length > 0) return j.skills.slice(0, 4);
  if (typeof j.skills === 'string' && j.skills.trim()) {
    return j.skills.split(',').map((s: string) => s.trim()).filter(Boolean).slice(0, 4);
  }
  if (j.requirements) {
    const reqStr = String(j.requirements);
    const tokens = reqStr.includes(',') ? reqStr.split(',') : reqStr.split('\n');
    const parsed = tokens
      .map((s: string) => s.replace(/^[-*•\d.]\s*/, '').trim())
      .filter((s: string) => s.length > 0 && s.length <= 24)
      .slice(0, 4);
    if (parsed.length > 0) return parsed;
  }
  const t = (j.title || '').toLowerCase();
  if (t.includes('developer') || t.includes('frontend') || t.includes('react') || t.includes('stack')) {
    return ['React', 'Node.js', 'TypeScript', 'Web Dev'];
  }
  if (t.includes('sales') || t.includes('bda') || t.includes('telecaller') || t.includes('counselor')) {
    return ['Direct Sales', 'Client Advisory', 'Lead Gen', 'CRM'];
  }
  if (t.includes('cyber') || t.includes('security') || t.includes('analyst')) {
    return ['Threat Analysis', 'Network Security', 'SIEM', 'Compliance'];
  }
  if (t.includes('ai') || t.includes('ml') || t.includes('data')) {
    return ['Python', 'Machine Learning', 'NLP', 'Data Science'];
  }
  return [j.department || 'EdTech', 'Growth'].filter(Boolean);
};

export const PublicJobs: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [locationFilter, setLocationFilter] = useState('');
  const [experienceDropdown, setExperienceDropdown] = useState('');
  const [typeDropdown, setTypeDropdown] = useState('');
  const [activeTab, setActiveTab] = useState<'ALL' | 'SAVED'>('ALL');
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [experienceFilter, setExperienceFilter] = useState<string[]>([]);
  const [typeFilter, setTypeFilter] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'relevant' | 'newest' | 'salary'>('relevant');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [currentPage, setCurrentPage] = useState(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [savedJobs, setSavedJobs] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('adyapan_saved_jobs') || '[]');
    } catch {
      return [];
    }
  });

  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const jobsPerPage = 8;

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const res = await jobService.getAllJobs();
        const apiJobs = Array.isArray(res) ? res : res?.jobs || res?.data || [];
        if (apiJobs.length > 0) {
          const mapped = apiJobs.map((j: any, i: number) => ({
            id: String(j.id || j._id || `job-${i}`),
            slug: String(j.slug || j.id || j._id || `job-${i}`),
            title: String(j.title || 'Career Opportunity'),
            company: String(j.company || 'Adyapan Edutech Pvt. Ltd.'),
            department: String(j.department || 'General'),
            location: String(j.location || 'Hyderabad').replace(/_/g, ' '),
            type: normalizeJobType(j.type || j.jobType),
            rawType: String(j.type || j.jobType || ''),
            experience: normalizeExperience(j.experienceLevel || j.experience),
            rawExperience: String(j.experienceLevel || j.experience || ''),
            salary: formatSalaryPackage(j.salaryMin, j.salaryMax, j.salary),
            salaryNumeric: Number(j.salaryMax || j.salaryMin || 0),
            createdAt: j.createdAt ? new Date(j.createdAt) : new Date(),
            postedTime: j.createdAt
              ? new Date(j.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })
              : 'Recently posted',
            skills: inferSkills(j),
          }));
          setJobs(mapped);
        } else {
          setJobs([]);
        }
      } catch (e) {
        console.error('Error fetching jobs:', e);
        setJobs(fallbackJobs);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const departments = useMemo(() => {
    const map = new Map<string, number>();
    jobs.forEach((j) => {
      if (j.department) map.set(j.department, (map.get(j.department) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [jobs]);

  const locations = useMemo(() => {
    const map = new Map<string, number>();
    jobs.forEach((j) => {
      if (j.location) map.set(j.location, (map.get(j.location) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [jobs]);

  const toggleSave = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    let next: string[];
    if (savedJobs.includes(id)) {
      next = savedJobs.filter((x) => x !== id);
      toast('Removed from saved positions');
    } else {
      next = [...savedJobs, id];
      toast.success('Position saved');
    }
    setSavedJobs(next);
    localStorage.setItem('adyapan_saved_jobs', JSON.stringify(next));
  };

  const toggleInList = (
    val: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setter((prev) => (prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]));
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setQuery('');
    setLocationFilter('');
    setExperienceDropdown('');
    setTypeDropdown('');
    setActiveTab('ALL');
    setSelectedDepartments([]);
    setSelectedLocations([]);
    setExperienceFilter([]);
    setTypeFilter([]);
    setCurrentPage(1);
  };

  const activeFilterCount =
    selectedDepartments.length +
    selectedLocations.length +
    experienceFilter.length +
    typeFilter.length +
    (query ? 1 : 0) +
    (locationFilter ? 1 : 0) +
    (experienceDropdown ? 1 : 0) +
    (typeDropdown ? 1 : 0) +
    (activeTab === 'SAVED' ? 1 : 0);

  const matchExp = (filterVal: string, jobExp: string, rawExp: string): boolean => {
    const f = filterVal.toLowerCase().replace(/–/g, '-').trim();
    const str = `${jobExp} ${rawExp}`.toLowerCase().replace(/–/g, '-');
    if (f === 'fresher') return str.includes('fresh') || str.includes('entry') || str.includes('0-1') || str.includes('0-2');
    if (f === '0-1 years') return str.includes('0-1') || str.includes('0-2') || str.includes('fresh') || str.includes('entry');
    if (f === '1-3 years') return str.includes('1-3') || str.includes('0-2') || str.includes('mid') || str.includes('1-2') || str.includes('2-3');
    if (f === '3-5 years') return str.includes('3-5') || str.includes('3+') || str.includes('mid') || str.includes('senior') || str.includes('3-4');
    if (f === '5+ years') return str.includes('5+') || str.includes('5-') || str.includes('senior') || str.includes('lead');
    return str.includes(f);
  };

  const matchType = (filterVal: string, jobType: string, rawType: string, jobLoc: string): boolean => {
    const f = filterVal.toLowerCase().trim();
    const str = `${jobType} ${rawType} ${jobLoc}`.toLowerCase();
    if (f === 'remote') return str.includes('remote');
    if (f === 'full time') return str.includes('full');
    if (f === 'part time') return str.includes('part');
    if (f === 'internship') return str.includes('intern');
    return str.includes(f);
  };

  const filteredJobs = useMemo(() => {
    const result = jobs.filter((j) => {
      if (activeTab === 'SAVED' && !savedJobs.includes(j.id) && !savedJobs.includes(j.slug)) {
        return false;
      }

      const term = `${j.title} ${j.department} ${j.company} ${j.location} ${(j.skills || []).join(' ')} ${formatJobId(j.id)}`.toLowerCase();
      const q = query.toLowerCase().trim();
      if (q && !term.includes(q)) return false;

      if (locationFilter) {
        const locLower = j.location.toLowerCase();
        const fLower = locationFilter.toLowerCase().trim();
        if (!locLower.includes(fLower)) return false;
      }

      if (selectedDepartments.length > 0 && !selectedDepartments.includes(j.department)) {
        return false;
      }

      if (selectedLocations.length > 0 && !selectedLocations.includes(j.location)) {
        return false;
      }

      if (experienceDropdown && !matchExp(experienceDropdown, j.experience, j.rawExperience)) {
        return false;
      }

      if (typeDropdown && !matchType(typeDropdown, j.type, j.rawType, j.location)) {
        return false;
      }

      if (experienceFilter.length > 0 && !experienceFilter.some((e) => matchExp(e, j.experience, j.rawExperience))) {
        return false;
      }

      if (typeFilter.length > 0 && !typeFilter.some((t) => matchType(t, j.type, j.rawType, j.location))) {
        return false;
      }

      return true;
    });

    if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === 'salary') {
      result.sort((a, b) => (b.salaryNumeric || 0) - (a.salaryNumeric || 0));
    }

    return result;
  }, [
    jobs,
    activeTab,
    savedJobs,
    query,
    locationFilter,
    selectedDepartments,
    selectedLocations,
    experienceDropdown,
    typeDropdown,
    experienceFilter,
    typeFilter,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / jobsPerPage));
  const paginatedJobs = filteredJobs.slice((currentPage - 1) * jobsPerPage, currentPage * jobsPerPage);

  return (
    <SiteShell>
      <main className="bg-white dark:bg-[#0f0f0f] text-stone-900 dark:text-stone-100 min-h-screen">

        {/* ══════════════════════════════════════════════════════════
            1. EDITORIAL MNC HERO + UNIFIED SEARCH BAR
           ══════════════════════════════════════════════════════════ */}
        <header className="border-b border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-[#141414]">
          <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="space-y-3.5 max-w-2xl">
                <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest">
                  <span className="text-amber-600 dark:text-amber-400">Careers at Adyapan</span>
                  <span className="text-stone-300 dark:text-stone-700">·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 normal-case tracking-normal font-medium">
                    <ShieldCheck size={14} />
                    Verified Direct Hiring
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-stone-950 dark:text-white leading-[1.1]">
                  Find your next role at Adyapan.
                </h1>

                <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400 leading-relaxed max-w-xl">
                  Explore live openings across sales, engineering, operations, and growth. Transparent hiring and fast HR review.
                </p>
              </div>

              {/* Clean Key Metrics Strip */}
              <div className="grid grid-cols-3 gap-x-8 gap-y-4 lg:pb-1 shrink-0">
                <div>
                  <p className="text-2xl font-semibold tracking-tight text-stone-950 dark:text-white tabular-nums">
                    {loading ? '—' : jobs.length}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400">Open Roles</p>
                </div>
                <div>
                  <p className="text-2xl font-semibold tracking-tight text-stone-950 dark:text-white">
                    48h
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400">Review Time</p>
                </div>
                <div>
                  <p className="text-2xl font-semibold tracking-tight text-stone-950 dark:text-white">
                    Direct
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400">HR Screening</p>
                </div>
              </div>
            </div>

            {/* Unified Command-Bar Search */}
            <div className="bg-white dark:bg-[#0f0f0f] border border-stone-300 dark:border-stone-700 rounded-xl p-1.5 flex flex-col md:flex-row md:items-center divide-y md:divide-y-0 md:divide-x divide-stone-200 dark:divide-stone-800 shadow-xs focus-within:border-stone-900 dark:focus-within:border-amber-500 transition-colors">
              {/* Keyword input */}
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 flex-1 min-w-0">
                <Search size={16} className="text-stone-400 shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search by title, skill, department, or Job ID..."
                  className="w-full min-w-0 bg-transparent text-sm text-stone-900 dark:text-white placeholder:text-stone-400 outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setCurrentPage(1);
                    }}
                    className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer shrink-0"
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* Location select */}
              <div className="flex items-center gap-2 px-3.5 py-2.5 md:w-44 shrink-0">
                <MapPin size={15} className="text-stone-400 shrink-0" />
                <select
                  value={locationFilter}
                  onChange={(e) => {
                    setLocationFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full bg-transparent text-sm text-stone-800 dark:text-stone-200 outline-none cursor-pointer"
                >
                  <option value="" className="bg-white dark:bg-stone-900">All locations</option>
                  {locations.map((loc) => (
                    <option key={loc.name} value={loc.name} className="bg-white dark:bg-stone-900">
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Experience select */}
              <div className="flex items-center gap-2 px-3.5 py-2.5 md:w-40 shrink-0">
                <Briefcase size={15} className="text-stone-400 shrink-0" />
                <select
                  value={experienceDropdown}
                  onChange={(e) => {
                    setExperienceDropdown(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full bg-transparent text-sm text-stone-800 dark:text-stone-200 outline-none cursor-pointer"
                >
                  <option value="" className="bg-white dark:bg-stone-900">Experience</option>
                  {EXPERIENCE_OPTIONS.map((exp) => (
                    <option key={exp} value={exp} className="bg-white dark:bg-stone-900">
                      {exp.replace('-', '–')}
                    </option>
                  ))}
                </select>
              </div>

              {/* Employment type select */}
              <div className="flex items-center gap-2 px-3.5 py-2.5 md:w-36 shrink-0">
                <Clock3 size={15} className="text-stone-400 shrink-0" />
                <select
                  value={typeDropdown}
                  onChange={(e) => {
                    setTypeDropdown(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full bg-transparent text-sm text-stone-800 dark:text-stone-200 outline-none cursor-pointer"
                >
                  <option value="" className="bg-white dark:bg-stone-900">Job type</option>
                  {TYPE_OPTIONS.map((t) => (
                    <option key={t} value={t} className="bg-white dark:bg-stone-900">
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* Action button */}
              <div className="pt-2 md:pt-0 md:pl-2 border-t-0 shrink-0">
                <button
                  type="button"
                  onClick={() => setCurrentPage(1)}
                  className="w-full md:w-auto px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-stone-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  Search jobs
                </button>
              </div>
            </div>

            {/* Quick Tabs + Department Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('ALL');
                  setSelectedDepartments([]);
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full border transition-colors cursor-pointer ${activeTab === 'ALL' && selectedDepartments.length === 0
                    ? 'bg-stone-900 dark:bg-white text-white dark:text-stone-950 border-stone-900 dark:border-white'
                    : 'bg-white dark:bg-transparent text-stone-600 dark:text-stone-400 border-stone-300 dark:border-stone-700 hover:border-stone-500 dark:hover:border-stone-500'
                  }`}
              >
                All positions ({jobs.length})
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab(activeTab === 'SAVED' ? 'ALL' : 'SAVED');
                  setCurrentPage(1);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border transition-colors cursor-pointer ${activeTab === 'SAVED'
                    ? 'bg-stone-900 dark:bg-white text-white dark:text-stone-950 border-stone-900 dark:border-white'
                    : 'bg-white dark:bg-transparent text-stone-600 dark:text-stone-400 border-stone-300 dark:border-stone-700 hover:border-stone-500 dark:hover:border-stone-500'
                  }`}
              >
                <Bookmark size={12} className={activeTab === 'SAVED' ? 'fill-current' : ''} />
                <span>Saved ({savedJobs.length})</span>
              </button>

              {departments.map((dept) => {
                const isSelected = selectedDepartments.includes(dept.name);
                return (
                  <button
                    key={dept.name}
                    type="button"
                    onClick={() => {
                      setActiveTab('ALL');
                      toggleInList(dept.name, setSelectedDepartments);
                    }}
                    className={`px-3.5 py-1.5 rounded-full border transition-colors cursor-pointer ${isSelected
                        ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500'
                        : 'bg-white dark:bg-transparent text-stone-600 dark:text-stone-400 border-stone-300 dark:border-stone-700 hover:border-stone-500 dark:hover:border-stone-500'
                      }`}
                  >
                    {dept.name} ({dept.count})
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* ══════════════════════════════════════════════════════════
            2. ARCHITECTURAL 2-COLUMN DIRECTORY
           ══════════════════════════════════════════════════════════ */}
        <section className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">

            {/* LEFT FILTER RAIL (Hairline Divider, No Heavy Card Boxes) */}
            <aside className="lg:col-span-3 lg:sticky lg:top-24 lg:border-r lg:border-stone-200 dark:lg:border-stone-800 lg:pr-8">
              {/* Mobile Filter Toggle */}
              <button
                type="button"
                onClick={() => setShowMobileFilters((v) => !v)}
                className="lg:hidden w-full mb-4 py-2.5 px-4 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 flex items-center justify-between text-xs font-semibold text-stone-800 dark:text-stone-200 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <SlidersHorizontal size={14} />
                  <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
                </span>
                <span className="text-stone-500">{showMobileFilters ? 'Hide' : 'Show'}</span>
              </button>

              <div className={`space-y-7 ${showMobileFilters ? 'block mb-8' : 'hidden lg:block'}`}>
                <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
                  <span className="text-xs font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400">
                    Filter by
                  </span>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      Reset all
                    </button>
                  )}
                </div>

                {/* Department Filter */}
                {departments.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-semibold text-stone-900 dark:text-stone-100">Department</h4>
                    <div className="space-y-2 text-sm">
                      {departments.map((dept) => (
                        <label
                          key={dept.name}
                          className="flex items-center justify-between gap-2 cursor-pointer text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white select-none"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <input
                              type="checkbox"
                              checked={selectedDepartments.includes(dept.name)}
                              onChange={() => toggleInList(dept.name, setSelectedDepartments)}
                              className="w-4 h-4 rounded border-stone-300 dark:border-stone-600 accent-amber-500 cursor-pointer shrink-0"
                            />
                            <span className="truncate">{dept.name}</span>
                          </span>
                          <span className="text-xs tabular-nums text-stone-400">{dept.count}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Location Filter */}
                {locations.length > 0 && (
                  <div className="pt-5 border-t border-stone-200 dark:border-stone-800 space-y-2.5">
                    <h4 className="text-xs font-semibold text-stone-900 dark:text-stone-100">Location</h4>
                    <div className="space-y-2 text-sm">
                      {locations.map((loc) => (
                        <label
                          key={loc.name}
                          className="flex items-center justify-between gap-2 cursor-pointer text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white select-none"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <input
                              type="checkbox"
                              checked={selectedLocations.includes(loc.name)}
                              onChange={() => toggleInList(loc.name, setSelectedLocations)}
                              className="w-4 h-4 rounded border-stone-300 dark:border-stone-600 accent-amber-500 cursor-pointer shrink-0"
                            />
                            <span className="truncate">{loc.name}</span>
                          </span>
                          <span className="text-xs tabular-nums text-stone-400">{loc.count}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Experience Filter */}
                <div className="pt-5 border-t border-stone-200 dark:border-stone-800 space-y-2.5">
                  <h4 className="text-xs font-semibold text-stone-900 dark:text-stone-100">Experience</h4>
                  <div className="space-y-2 text-sm">
                    {EXPERIENCE_OPTIONS.map((exp) => {
                      const count = jobs.filter((j) => matchExp(exp, j.experience, j.rawExperience)).length;
                      return (
                        <label
                          key={exp}
                          className="flex items-center justify-between gap-2 cursor-pointer text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white select-none"
                        >
                          <span className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={experienceFilter.includes(exp)}
                              onChange={() => toggleInList(exp, setExperienceFilter)}
                              className="w-4 h-4 rounded border-stone-300 dark:border-stone-600 accent-amber-500 cursor-pointer shrink-0"
                            />
                            <span>{exp.replace('-', '–')}</span>
                          </span>
                          <span className="text-xs tabular-nums text-stone-400">{count}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Employment Type Filter */}
                <div className="pt-5 border-t border-stone-200 dark:border-stone-800 space-y-2.5">
                  <h4 className="text-xs font-semibold text-stone-900 dark:text-stone-100">Employment Type</h4>
                  <div className="space-y-2 text-sm">
                    {TYPE_OPTIONS.map((type) => {
                      const count = jobs.filter((j) => matchType(type, j.type, j.rawType, j.location)).length;
                      return (
                        <label
                          key={type}
                          className="flex items-center justify-between gap-2 cursor-pointer text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white select-none"
                        >
                          <span className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={typeFilter.includes(type)}
                              onChange={() => toggleInList(type, setTypeFilter)}
                              className="w-4 h-4 rounded border-stone-300 dark:border-stone-600 accent-amber-500 cursor-pointer shrink-0"
                            />
                            <span>{type}</span>
                          </span>
                          <span className="text-xs tabular-nums text-stone-400">{count}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Quiet Helpful Links */}
                <div className="pt-5 border-t border-stone-200 dark:border-stone-800 space-y-2.5 text-xs">
                  <p className="font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400">
                    Explore
                  </p>
                  <Link
                    to="/life-at-adyapan"
                    className="flex items-center justify-between text-stone-700 dark:text-stone-300 hover:text-amber-600 dark:hover:text-amber-400 font-medium transition-colors"
                  >
                    <span>Life at Adyapan</span>
                    <ArrowRight size={13} />
                  </Link>
                  <Link
                    to="/contact"
                    className="flex items-center justify-between text-stone-700 dark:text-stone-300 hover:text-amber-600 dark:hover:text-amber-400 font-medium transition-colors"
                  >
                    <span>Contact Hiring Team</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </aside>

            {/* RIGHT JOBS DIRECTORY */}
            <div className="lg:col-span-9 min-w-0">
              {/* Toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-200 dark:border-stone-800">
                <div>
                  <h2 className="text-lg font-semibold text-stone-950 dark:text-white">
                    {loading
                      ? 'Loading positions...'
                      : `${filteredJobs.length} ${filteredJobs.length === 1 ? 'Open Position' : 'Open Positions'}`}
                    {activeTab === 'SAVED' && !loading ? ' (Saved)' : ''}
                  </h2>
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                    Live roles synced directly from Adyapan’s hiring portal
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-stone-500 dark:text-stone-400">Sort:</span>
                    <select
                      value={sortBy}
                      onChange={(e: any) => setSortBy(e.target.value)}
                      className="bg-transparent border border-stone-300 dark:border-stone-700 rounded-lg px-2.5 py-1.5 font-medium text-stone-900 dark:text-stone-100 outline-none cursor-pointer"
                    >
                      <option value="relevant" className="bg-white dark:bg-stone-900">Most relevant</option>
                      <option value="newest" className="bg-white dark:bg-stone-900">Newest first</option>
                      <option value="salary" className="bg-white dark:bg-stone-900">Highest compensation</option>
                    </select>
                  </div>

                  <div className="hidden sm:flex items-center border border-stone-300 dark:border-stone-700 rounded-lg p-0.5">
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer ${viewMode === 'list'
                          ? 'bg-stone-900 dark:bg-white text-white dark:text-stone-950'
                          : 'text-stone-500 hover:text-stone-900 dark:hover:text-white'
                        }`}
                      title="List view"
                      aria-label="List view"
                    >
                      <List size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer ${viewMode === 'grid'
                          ? 'bg-stone-900 dark:bg-white text-white dark:text-stone-950'
                          : 'text-stone-500 hover:text-stone-900 dark:hover:text-white'
                        }`}
                      title="Grid view"
                      aria-label="Grid view"
                    >
                      <LayoutGrid size={15} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Loading Skeleton */}
              {loading ? (
                <div className="divide-y divide-stone-200 dark:divide-stone-800">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="py-7 animate-pulse flex flex-col sm:flex-row justify-between gap-4">
                      <div className="space-y-3 flex-1">
                        <div className="h-3 w-36 bg-stone-200 dark:bg-stone-800 rounded" />
                        <div className="h-5 w-2/3 bg-stone-200 dark:bg-stone-800 rounded" />
                        <div className="h-3.5 w-1/2 bg-stone-200 dark:bg-stone-800 rounded" />
                      </div>
                      <div className="space-y-2.5 sm:items-end flex flex-col">
                        <div className="h-5 w-28 bg-stone-200 dark:bg-stone-800 rounded" />
                        <div className="h-9 w-28 bg-stone-200 dark:bg-stone-800 rounded-lg" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : paginatedJobs.length === 0 ? (
                /* Clean Empty State */
                <div className="py-20 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full border border-stone-200 dark:border-stone-800 flex items-center justify-center mx-auto text-stone-400">
                    <Search size={20} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-stone-950 dark:text-white">
                      {activeTab === 'SAVED' ? 'No saved positions yet' : 'No matching positions found'}
                    </h3>
                    <p className="text-sm text-stone-500 dark:text-stone-400 max-w-sm mx-auto">
                      {activeTab === 'SAVED'
                        ? 'Bookmark roles you are interested in to compare and apply later.'
                        : 'Try adjusting your search keywords or clearing your active filters.'}
                    </p>
                  </div>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="px-5 py-2 rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-sm font-medium text-stone-900 dark:text-white transition-colors cursor-pointer"
                    >
                      Reset filters
                    </button>
                  )}
                </div>
              ) : viewMode === 'list' ? (
                /* LIST VIEW — TRUE MNC DIVIDE-Y ROWS */
                <div className="divide-y divide-stone-200 dark:divide-stone-800 border-b border-stone-200 dark:border-stone-800">
                  {paginatedJobs.map((job) => {
                    const isSaved = savedJobs.includes(job.id) || savedJobs.includes(job.slug);
                    const jobUrl = `/careers/${job.slug || job.id}`;

                    return (
                      <article
                        key={job.id || job.slug}
                        className="group py-6 sm:py-7 px-2 -mx-2 rounded-xl hover:bg-stone-50/80 dark:hover:bg-white/[0.03] transition-colors"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                          <div className="space-y-2 min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                              <span className="font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                                {job.department}
                              </span>
                              <span className="text-stone-300 dark:text-stone-700">·</span>
                              <span className="font-mono text-stone-500 dark:text-stone-400">
                                ID: {formatJobId(job.id)}
                              </span>
                            </div>

                            <h3 className="text-lg font-semibold tracking-tight text-stone-950 dark:text-white">
                              <Link
                                to={jobUrl}
                                className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                              >
                                {job.title}
                              </Link>
                            </h3>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-stone-600 dark:text-stone-400">
                              <span className="inline-flex items-center gap-1.5">
                                <Building2 size={14} className="text-stone-400" />
                                <span>{job.company}</span>
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin size={14} className="text-stone-400" />
                                <span>{job.location}</span>
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Clock3 size={14} className="text-stone-400" />
                                <span>{job.type}</span>
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Briefcase size={14} className="text-stone-400" />
                                <span>{job.experience}</span>
                              </span>
                            </div>

                            {job.skills && job.skills.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {job.skills.slice(0, 4).map((skill: string) => (
                                  <span
                                    key={skill}
                                    className="px-2 py-0.5 rounded bg-stone-100 dark:bg-stone-800/80 text-stone-600 dark:text-stone-300 text-[11px] font-medium"
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-stone-200 dark:border-stone-800">
                            <div className="sm:text-right">
                              <p className="text-base font-semibold text-stone-950 dark:text-white tabular-nums">
                                {job.salary}
                              </p>
                              <p className="text-xs text-stone-500 dark:text-stone-400">
                                {job.postedTime}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={(e) => toggleSave(job.id, e)}
                                className={`p-2 rounded-lg border transition-colors cursor-pointer ${isSaved
                                    ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                    : 'border-stone-300 dark:border-stone-700 text-stone-500 hover:text-stone-900 dark:hover:text-white hover:border-stone-400'
                                  }`}
                                title={isSaved ? 'Saved' : 'Save position'}
                                aria-label={isSaved ? 'Remove bookmark' : 'Save position'}
                              >
                                <Bookmark size={15} className={isSaved ? 'fill-current' : ''} />
                              </button>

                              <Link
                                to={jobUrl}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-stone-900 dark:bg-amber-500 hover:bg-stone-800 dark:hover:bg-amber-400 text-white dark:text-stone-950 text-xs font-semibold transition-colors whitespace-nowrap"
                              >
                                <span>View role</span>
                                <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                /* GRID VIEW — CRISP HAIRLINE CARDS */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-6">
                  {paginatedJobs.map((job) => {
                    const isSaved = savedJobs.includes(job.id) || savedJobs.includes(job.slug);
                    const jobUrl = `/careers/${job.slug || job.id}`;

                    return (
                      <article
                        key={job.id || job.slug}
                        className="group p-6 rounded-xl border border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600 bg-white dark:bg-[#141414] flex flex-col justify-between gap-5 transition-colors"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1 min-w-0">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
                                {job.department}
                              </span>
                              <span className="font-mono text-[11px] text-stone-400 block">
                                ID: {formatJobId(job.id)}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => toggleSave(job.id, e)}
                              className={`p-1.5 rounded-md border transition-colors cursor-pointer shrink-0 ${isSaved
                                  ? 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                  : 'border-stone-200 dark:border-stone-700 text-stone-400 hover:text-stone-900 dark:hover:text-white'
                                }`}
                              aria-label={isSaved ? 'Remove bookmark' : 'Save position'}
                            >
                              <Bookmark size={14} className={isSaved ? 'fill-current' : ''} />
                            </button>
                          </div>

                          <h3 className="text-lg font-semibold tracking-tight text-stone-950 dark:text-white leading-snug">
                            <Link
                              to={jobUrl}
                              className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                            >
                              {job.title}
                            </Link>
                          </h3>

                          <div className="space-y-1.5 text-xs text-stone-600 dark:text-stone-400">
                            <p className="flex items-center gap-1.5">
                              <MapPin size={13} className="text-stone-400" />
                              <span>{job.location}</span>
                            </p>
                            <p className="flex items-center gap-1.5">
                              <Briefcase size={13} className="text-stone-400" />
                              <span>{job.type} · {job.experience}</span>
                            </p>
                          </div>

                          {job.skills && job.skills.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {job.skills.slice(0, 3).map((skill: string) => (
                                <span
                                  key={skill}
                                  className="px-2 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 text-[11px] font-medium"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-stone-950 dark:text-white tabular-nums">
                              {job.salary}
                            </p>
                            <p className="text-[11px] text-stone-500 dark:text-stone-400">{job.postedTime}</p>
                          </div>
                          <Link
                            to={jobUrl}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-stone-900 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300 transition-colors"
                          >
                            <span>View role</span>
                            <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Minimal Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-8 text-xs">
                  <span className="text-stone-500 dark:text-stone-400">
                    Page {currentPage} of {totalPages}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                    >
                      <ChevronLeft size={14} />
                      <span>Prev</span>
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-8 h-8 rounded-lg font-medium transition-colors cursor-pointer ${currentPage === pageNum
                            ? 'bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950'
                            : 'border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                          }`}
                      >
                        {pageNum}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ══════════════════════════════════════════════════════════
            3. HIRING PROCESS BAND (CLEAN 4-STEP MNC STRIP)
           ══════════════════════════════════════════════════════════ */}
        <section className="border-t border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-[#141414]">
          <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                  Our Hiring Process
                </p>
                <h2 className="text-2xl font-semibold tracking-tight text-stone-950 dark:text-white">
                  Transparent, structured, and fast.
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 size={14} />
                Equal Opportunity Employer
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-stone-200 dark:border-stone-800 pt-8">
              {hiringSteps.map((item) => (
                <div key={item.step} className="space-y-2">
                  <span className="font-mono text-xs font-semibold text-amber-600 dark:text-amber-400">
                    {item.step}
                  </span>
                  <h3 className="text-base font-semibold text-stone-950 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Quiet Bottom Contact Strip */}
            <div className="pt-8 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-base font-semibold text-stone-950 dark:text-white">
                  Don’t see a role that matches your background?
                </p>
                <p className="text-sm text-stone-500 dark:text-stone-400">
                  Reach out to our hiring team directly — we are always glad to meet great talent.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/life-at-adyapan"
                  className="px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-sm font-medium text-stone-800 dark:text-stone-200 transition-colors"
                >
                  Life at Adyapan
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-stone-900 dark:bg-amber-500 hover:bg-stone-800 dark:hover:bg-amber-400 text-white dark:text-stone-950 text-sm font-semibold transition-colors"
                >
                  <span>Contact hiring team</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </section>

      </main>
    </SiteShell>
  );
};

export default PublicJobs;
