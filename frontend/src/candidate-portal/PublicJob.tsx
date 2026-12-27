import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Heart,
  IndianRupee,
  MapPin,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import SiteShell from '../components/layout/SiteShell';
import { jobService } from '../services/jobService';
import toast from 'react-hot-toast';

const fallbackJob = {
  id: '1',
  slug: 'business-development-associate',
  title: 'Business Development Associate (BDA)',
  company: 'Adyapan Edutech Pvt. Ltd.',
  location: 'Hyderabad, India (On-Site)',
  type: 'Full Time',
  experienceLevel: '0–2 Years',
  department: 'Sales & Student Advisory',
  salaryMin: 400000,
  salaryMax: 800000,
  salary: '₹4.0 – 8.0 LPA',
  description: `Adyapan Edutech is rapidly expanding India's leading student upskilling and career development ecosystem. We are looking for ambitious, high-energy individuals to join our advisory team.

In this role, you will have direct ownership of student interactions, high-impact counseling sessions, and revenue growth. You will collaborate closely with founders and senior leaders with fast-track 6-month evaluation cycles for accelerated leadership promotions.`,
  responsibilities: [
    'Engage with prospective students and working professionals to understand their career goals and consult them on relevant certification programs.',
    'Build and nurture qualified candidate pipelines through structured consultations, webinars, and inbound lead outreach.',
    'Conduct 1-on-1 counseling calls to explain course value propositions, learning roadmaps, and career placement support.',
    'Achieve and exceed weekly and monthly enrollment targets with uncapped performance incentives.',
    'Maintain accurate CRM updates, follow-ups, and student feedback loops.',
  ],
  requirements: [
    'Excellent verbal and written English communication skills with strong consultative persuasion.',
    'High energy, self-motivated, and target-driven mindset with genuine interest in the EdTech sector.',
    'Bachelor’s degree in any discipline (B.Tech, BBA, B.Com, B.Sc, MBA, etc.).',
    'Open to freshers, recent graduates, or candidates with 0–2 years of experience in sales, admissions, or customer advisory.',
    'Comfortable working in a fast-paced, high-growth startup environment.',
  ],
  benefits: [
    'Competitive base salary + Uncapped weekly and monthly cash incentives.',
    'Fast-track 6-month performance evaluation and leadership promotion track.',
    'Direct 1-on-1 mentorship from experienced founders and industry experts.',
    'Energetic, toxic-free work culture with Friday games, cricket matches, and win celebrations.',
    'Comprehensive healthcare, team outings, and skill development allowances.',
  ],
};

const parseToList = (val: any): string[] => {
  if (Array.isArray(val)) return val.filter(Boolean);
  if (typeof val === 'string') {
    return val
      .split('\n')
      .map((s) => s.replace(/^[-*•\d.]\s*/, '').trim())
      .filter((s) => s.length > 0);
  }
  return [];
};

const formatSalary = (min?: number | null, max?: number | null, raw?: string) => {
  if (raw && typeof raw === 'string' && raw.trim()) return raw;
  if (min && max) {
    const minLPA = (min / 100000).toFixed(1);
    const maxLPA = (max / 100000).toFixed(1);
    return `₹${minLPA} – ${maxLPA} LPA`;
  }
  if (min) return `₹${(min / 100000).toFixed(1)} LPA+`;
  return 'Competitive + Uncapped Incentives';
};

export const PublicJob: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<any>(fallbackJob);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      setLoading(true);
      try {
        const res = await jobService.getAllJobs();
        const apiJobs = Array.isArray(res) ? res : res?.jobs || res?.data || [];
        const found = apiJobs.find(
          (j: any) =>
            (j.slug && j.slug.toLowerCase() === (slug || '').toLowerCase()) ||
            (j.id && j.id.toString() === (slug || '').toString()) ||
            (j.title && j.title.toLowerCase().includes((slug || '').toLowerCase()))
        );

        if (found) {
          const respList = parseToList(found.responsibilities);
          const reqList = parseToList(found.requirements);

          setJob({
            ...found,
            id: found.id || found._id || '1',
            slug: found.slug || found.id || slug,
            title: found.title || 'Career Opportunity',
            company: found.company || 'Adyapan Edutech Pvt. Ltd.',
            department: found.department || 'Growth & Operations',
            location: found.location || 'Hyderabad, India',
            type: found.type === 'FULL_TIME' ? 'Full Time' : found.type || 'Full Time',
            experienceLevel: found.experienceLevel || found.experience || '0–2 Years',
            salary: formatSalary(found.salaryMin, found.salaryMax, found.salary),
            description: found.description || fallbackJob.description,
            responsibilities: respList.length > 0 ? respList : fallbackJob.responsibilities,
            requirements: reqList.length > 0 ? reqList : fallbackJob.requirements,
            benefits: fallbackJob.benefits,
          });
        }
      } catch (e) {
        console.error('Error fetching job details:', e);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchJob();
    }
  }, [slug]);

  // Check saved state in localStorage
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('adyapan_saved_jobs') || '[]');
      setIsSaved(saved.includes(job.id || slug));
    } catch { }
  }, [job.id, slug]);

  const toggleSaveJob = () => {
    try {
      const saved = JSON.parse(localStorage.getItem('adyapan_saved_jobs') || '[]');
      const id = job.id || slug;
      let next: string[];
      if (saved.includes(id)) {
        next = saved.filter((x: string) => x !== id);
        setIsSaved(false);
        toast('Job removed from saved list', { icon: '🔖' });
      } else {
        next = [...saved, id];
        setIsSaved(true);
        toast.success('Job saved successfully!');
      }
      localStorage.setItem('adyapan_saved_jobs', JSON.stringify(next));
    } catch { }
  };

  const generateJobShareText = () => {
    const publicUrl = window.location.href;
    const cleanSalary = job?.salary ? String(job.salary).replace(/^₹\s*/, '₹') : 'Best in Industry';
    const cleanLocation = job?.location || 'Hyderabad (On-site)';
    const cleanExp = job?.experienceLevel || '0-2 Years';
    const cleanDept = job?.department || 'Sales & Growth';
    const cleanType = job?.type || 'Full Time';

    let text = `🚀 WE ARE HIRING AT ADYAPAN EDUTECH PVT. LTD.! 🎓\n\n`;
    text += `📌 Position: ${job?.title || 'Job Opening'}\n`;
    text += `🏢 Company: ${job?.company || 'Adyapan Edutech Pvt. Ltd.'}\n`;
    text += `📂 Department: ${cleanDept}\n`;
    text += `💼 Job Type: ${cleanType}\n`;
    text += `📍 Location: ${cleanLocation}\n`;
    text += `🎯 Experience Required: ${cleanExp}\n`;
    text += `💰 Compensation: ${cleanSalary}\n\n`;

    if (job?.description) {
      const shortDesc = job.description.replace(/\s+/g, ' ').trim();
      text += `📖 Role Overview:\n${shortDesc.slice(0, 260)}${shortDesc.length > 260 ? '...' : ''}\n\n`;
    }

    if (Array.isArray(job?.responsibilities) && job.responsibilities.length > 0) {
      text += `🔑 Key Responsibilities:\n`;
      job.responsibilities.slice(0, 4).forEach((r: string) => {
        text += `• ${r}\n`;
      });
      text += `\n`;
    }

    if (Array.isArray(job?.requirements) && job.requirements.length > 0) {
      text += `🎓 Key Requirements:\n`;
      job.requirements.slice(0, 3).forEach((req: string) => {
        text += `• ${req}\n`;
      });
      text += `\n`;
    }

    text += `⚡ DIRECT APPLICATION LINK:\n`;
    text += `👉 Apply Here: ${publicUrl}\n\n`;
    text += `#Hiring #JobOpening #AdyapanEdutech #Careers #Jobs #SalesJobs #EdTechJobs`;

    return text;
  };

  const copyShareLink = () => {
    const text = generateJobShareText();
    navigator.clipboard.writeText(text);
    toast.success('Complete Job Description & Direct Application Link copied!');
  };

  const shareLinkedIn = () => {
    const text = generateJobShareText();

    // Auto copy formatted text to clipboard so it's always ready to paste
    try {
      navigator.clipboard.writeText(text);
      toast.success('Complete Job Post copied! Opening LinkedIn...');
    } catch {
      toast.success('Opening LinkedIn...');
    }

    const linkedInUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`;
    window.open(linkedInUrl, '_blank');
  };

  const shareWhatsApp = () => {
    const text = generateJobShareText();
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const shareTwitter = () => {
    const publicUrl = window.location.href;
    const tweet = `🚀 We are hiring for ${job.title} at Adyapan Edutech!\n\n📍 ${job.location || 'Hyderabad / On-site'} | 💰 ${job.salary || 'Competitive'}\n\n👉 Apply directly here: ${publicUrl}\n\n#Hiring #JobOpening #AdyapanEdutech`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(tweet)}`, '_blank');
  };

  const jobIdCode = String(job.id || '').slice(-8).toUpperCase();

  const copyJobId = () => {
    navigator.clipboard.writeText(jobIdCode);
    setCopiedId(true);
    toast.success(`Job ID ${jobIdCode} copied!`);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const applyUrl = `/careers/${job.slug || job.id || slug}/apply`;

  return (
    <SiteShell>
      <main className="bg-white dark:bg-[#0f0f0f] text-stone-900 dark:text-stone-100 min-h-screen">
        {/* ── CLEAN MNC TOP HEADER BAND ── */}
        <header className="border-b border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-[#141414]">
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            {/* Breadcrumb & Job ID */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-7 text-xs sm:text-sm">
              <Link
                to="/open-positions"
                className="inline-flex items-center gap-1.5 font-medium text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white transition-colors"
              >
                <ArrowLeft size={15} />
                <span>All Open Positions</span>
              </Link>

              <button
                type="button"
                onClick={copyJobId}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white transition-colors cursor-pointer"
                title="Copy Job ID"
              >
                <span>Job ID: {jobIdCode}</span>
                {copiedId ? <Check size={13} className="text-emerald-600" /> : <Copy size={12} />}
              </button>
            </div>

            {loading ? (
              <div className="space-y-4 animate-pulse max-w-2xl">
                <div className="h-3.5 w-40 bg-stone-200 dark:bg-stone-800 rounded" />
                <div className="h-10 w-3/4 bg-stone-200 dark:bg-stone-800 rounded" />
                <div className="h-4 w-2/3 bg-stone-200 dark:bg-stone-800 rounded" />
              </div>
            ) : (
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-3.5 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <span className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                      {job.department || 'Careers'} · {job.type}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      <ShieldCheck size={14} />
                      <span>Verified Opening</span>
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-stone-950 dark:text-white leading-[1.15]">
                    {job.title}
                  </h1>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm text-stone-600 dark:text-stone-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 size={15} className="text-stone-400 dark:text-stone-500" />
                      <span>{job.company}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={15} className="text-stone-400 dark:text-stone-500" />
                      <span>{job.location}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase size={15} className="text-stone-400 dark:text-stone-500" />
                      <span>{job.experienceLevel}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-stone-900 dark:text-stone-200">
                      <IndianRupee size={14} className="text-stone-500 dark:text-stone-400" />
                      <span>{job.salary ? String(job.salary).replace(/^₹\s*/, '') : 'Competitive'}</span>
                    </span>
                  </div>
                </div>

                {/* Header Actions */}
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={toggleSaveJob}
                    className={`p-2.5 rounded-lg border transition-colors cursor-pointer ${isSaved
                        ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900'
                        : 'bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-300 dark:border-stone-700'
                      }`}
                    title={isSaved ? 'Saved' : 'Save job'}
                    aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
                  >
                    <Heart size={17} className={isSaved ? 'fill-rose-600 text-rose-600' : ''} />
                  </button>

                  <button
                    type="button"
                    onClick={copyShareLink}
                    className="p-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 transition-colors cursor-pointer"
                    title="Copy job link"
                    aria-label="Copy job link"
                  >
                    <Share2 size={17} />
                  </button>

                  <Link
                    to={applyUrl}
                    className="px-6 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-stone-950 font-semibold text-sm transition-colors inline-flex items-center gap-2"
                  >
                    <span>Apply now</span>
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* ── SINGLE CLEAN 2-COLUMN EDITORIAL LAYOUT (NO NESTED BOXES) ── */}
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">

            {/* LEFT COLUMN: JOB DESCRIPTION CONTENT (8 Cols) */}
            <article className="lg:col-span-8 space-y-10">
              {/* About the Role */}
              <section className="space-y-3">
                <h2 className="text-lg font-semibold tracking-tight text-stone-950 dark:text-white">
                  About the Role
                </h2>
                <div className="text-[15px] leading-7 text-stone-700 dark:text-stone-300 whitespace-pre-line max-w-[70ch]">
                  {job.description}
                </div>
              </section>

              {/* Key Responsibilities */}
              <section className="pt-8 border-t border-stone-200 dark:border-stone-800 space-y-4">
                <h2 className="text-lg font-semibold tracking-tight text-stone-950 dark:text-white">
                  Key Responsibilities
                </h2>
                <ul className="space-y-2.5 list-disc pl-5 text-[15px] leading-7 text-stone-700 dark:text-stone-300 marker:text-amber-500 max-w-[70ch]">
                  {job.responsibilities.map((resp: string, idx: number) => (
                    <li key={idx}>{resp}</li>
                  ))}
                </ul>
              </section>

              {/* Qualifications & Requirements */}
              <section className="pt-8 border-t border-stone-200 dark:border-stone-800 space-y-4">
                <h2 className="text-lg font-semibold tracking-tight text-stone-950 dark:text-white">
                  Qualifications &amp; Requirements
                </h2>
                <ul className="space-y-2.5 list-disc pl-5 text-[15px] leading-7 text-stone-700 dark:text-stone-300 marker:text-amber-500 max-w-[70ch]">
                  {job.requirements.map((req: string, idx: number) => (
                    <li key={idx}>{req}</li>
                  ))}
                </ul>
              </section>

              {/* What We Offer */}
              <section className="pt-8 border-t border-stone-200 dark:border-stone-800 space-y-4">
                <h2 className="text-lg font-semibold tracking-tight text-stone-950 dark:text-white">
                  What We Offer
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm leading-6 text-stone-700 dark:text-stone-300">
                  {job.benefits.map((b: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Minimal Bottom Apply Strip */}
              <section className="pt-8 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <p className="text-base font-semibold text-stone-950 dark:text-white">
                    Interested in this role?
                  </p>
                  <p className="text-sm text-stone-500 dark:text-stone-400">
                    Submit your application in under 2 minutes.
                  </p>
                </div>
                <Link
                  to={applyUrl}
                  className="px-6 py-2.5 rounded-lg bg-stone-900 dark:bg-amber-500 hover:bg-stone-800 dark:hover:bg-amber-400 text-white dark:text-stone-950 font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 shrink-0"
                >
                  <span>Apply now</span>
                  <ArrowRight size={15} />
                </Link>
              </section>
            </article>

            {/* RIGHT COLUMN: SINGLE STICKY DETAILS RAIL (4 Cols) */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 pt-8 border-t border-stone-200 dark:border-stone-800 lg:pt-0 lg:border-t-0 lg:border-l lg:pl-10 space-y-6">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400 mb-3">
                  Job Details
                </h3>

                <dl className="divide-y divide-stone-200 dark:divide-stone-800 text-sm">
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-stone-500 dark:text-stone-400">Job ID</dt>
                    <dd>
                      <button
                        type="button"
                        onClick={copyJobId}
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-stone-900 dark:text-stone-100 hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
                        title="Click to copy Job ID"
                      >
                        <span>{jobIdCode}</span>
                        {copiedId ? <Check size={13} className="text-emerald-600" /> : <Copy size={12} className="text-stone-400" />}
                      </button>
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-stone-500 dark:text-stone-400">Department</dt>
                    <dd className="font-medium text-stone-900 dark:text-stone-100 text-right">
                      {job.department || 'EdTech'}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-stone-500 dark:text-stone-400">Employment Type</dt>
                    <dd className="font-medium text-stone-900 dark:text-stone-100 text-right">
                      {job.type}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-stone-500 dark:text-stone-400">Location</dt>
                    <dd className="font-medium text-stone-900 dark:text-stone-100 text-right">
                      {job.location}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-stone-500 dark:text-stone-400">Experience</dt>
                    <dd className="font-medium text-stone-900 dark:text-stone-100 text-right">
                      {job.experienceLevel}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-stone-500 dark:text-stone-400">Compensation</dt>
                    <dd className="font-medium text-emerald-700 dark:text-emerald-400 text-right">
                      {job.salary}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="space-y-2.5">
                <Link
                  to={applyUrl}
                  className="w-full py-3 px-5 rounded-lg bg-amber-500 hover:bg-amber-600 text-stone-950 font-semibold text-sm transition-colors flex items-center justify-center gap-2"
                >
                  <span>Apply for this job</span>
                  <ArrowRight size={15} />
                </Link>
                <p className="text-xs text-stone-500 dark:text-stone-400 text-center">
                  Typical HR review time: within 48 hours
                </p>
              </div>

              {/* Quiet Share Links */}
              <div className="pt-5 border-t border-stone-200 dark:border-stone-800 space-y-2.5">
                <span className="text-xs font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400 block">
                  Share
                </span>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium">
                  <button
                    type="button"
                    onClick={shareLinkedIn}
                    className="text-stone-600 dark:text-stone-400 hover:text-[#0077b5] dark:hover:text-[#38a3e0] transition-colors cursor-pointer"
                  >
                    LinkedIn
                  </button>
                  <button
                    type="button"
                    onClick={shareWhatsApp}
                    className="text-stone-600 dark:text-stone-400 hover:text-[#25D366] transition-colors cursor-pointer"
                  >
                    WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={shareTwitter}
                    className="text-stone-600 dark:text-stone-400 hover:text-stone-950 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    X / Twitter
                  </button>
                  <button
                    type="button"
                    onClick={copyShareLink}
                    className="text-stone-600 dark:text-stone-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors cursor-pointer"
                  >
                    Copy link
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </SiteShell>
  );
};

export default PublicJob;
