import React from 'react';
import { doLogin } from '../config/keycloak';
import {
  FiHexagon, FiArrowRight, FiZap, FiBriefcase, FiUsers,
  FiFileText, FiSearch, FiShield, FiGithub, FiLinkedin
} from 'react-icons/fi';

/* ─── FEATURES DATA ─────────────────────────── */
const features = [
  {
    icon: <FiZap />, color: 'from-blue-500 to-cyan-400',
    title: 'Global Project Feed',
    desc: 'Discover cutting-edge collaborative projects from students and professionals worldwide. Like, comment, and collaborate in real‑time.'
  },
  {
    icon: <FiBriefcase />, color: 'from-indigo-500 to-blue-400',
    title: 'Smart Job Portal',
    desc: 'Browse curated job offers matched by our AI engine. Apply directly and track every application from a single dashboard.'
  },
  {
    icon: <FiUsers />, color: 'from-violet-500 to-purple-400',
    title: 'Collaborative Workspaces',
    desc: 'Launch Premium project workspaces, invite team members, assign roles, and manage milestones — all in one place.'
  },
  {
    icon: <FiFileText />, color: 'from-emerald-500 to-green-400',
    title: 'AI Document Engine',
    desc: 'Upload your CV and let the platform extract, vectorize, and semantically index your skills for intelligent matching.'
  },
  {
    icon: <FiSearch />, color: 'from-orange-500 to-amber-400',
    title: 'Semantic AI Search',
    desc: 'Powered by pgvector and LangChain. Find people, projects, and opportunities using meaning — not just keywords.'
  },
  {
    icon: <FiShield />, color: 'from-rose-500 to-pink-400',
    title: 'Secure by Design',
    desc: 'Enterprise-grade auth via Keycloak OIDC with PKCE. Your tokens are always validated and your data never leaks.'
  },
];

/* ─── STATS DATA ─────────────────────────────── */
const stats = [
  { value: '49', label: 'API Endpoints' },
  { value: '6', label: 'Core Modules' },
  { value: '100%', label: 'Keycloak OIDC' },
  { value: 'pgvector', label: 'Semantic Engine' },
];

/* ─── COMPONENT ──────────────────────────────── */
export default function LandingPage() {
  return (
    <div className="w-full overflow-hidden">

      {/* ══════════════════════════════════════════
          HERO SECTION
      ══════════════════════════════════════════ */}
      <section className="relative min-h-[90vh] flex items-center justify-center bg-slate-950 overflow-hidden px-6">

        {/* Animated grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.04)_1px,transparent_1px),linear-gradient(to_right,rgba(59,130,246,0.04)_1px,transparent_1px)] bg-[size:60px_60px]" />

        {/* Glow orbs */}
        <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-blue-600 rounded-full filter blur-[120px] opacity-20 animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-violet-600 rounded-full filter blur-[120px] opacity-15 animate-pulse delay-1000" />

        {/* Hero content */}
        <div className="relative z-10 max-w-5xl text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-sm font-semibold px-4 py-2 rounded-full mb-8 backdrop-blur-sm">
            <FiZap size={14} className="animate-pulse" />
            Powered by Semantic AI + Keycloak OIDC
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 text-white leading-[1.05]">
            Connect. Build.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400">
              Grow.
            </span>
          </h1>

          {/* Sub-headline */}
          <p className="text-xl md:text-2xl text-slate-400 max-w-3xl mx-auto leading-relaxed mb-10">
            The ultimate platform merging <strong className="text-white">career development</strong>,{' '}
            <strong className="text-white">collaborative projects</strong>, and{' '}
            <strong className="text-white">AI-powered matching</strong> into one ecosystem.
          </p>

          {/* CTA Buttons */}
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <button
              onClick={() => doLogin()}
              className="group flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-lg font-bold rounded-2xl shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-1 transition-all duration-300"
            >
              Get Started Free
              <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
            </button>
            <a
              href="#features"
              className="flex items-center gap-2 px-8 py-4 bg-white/5 border border-white/10 text-white text-lg font-semibold rounded-2xl hover:bg-white/10 transition-all duration-300 backdrop-blur-sm"
            >
              Explore Features
            </a>
          </div>

          {/* Trust badges */}
          <div className="flex items-center justify-center gap-6 mt-14 text-slate-500 text-sm flex-wrap">
            {['React 19', 'Node.js + Express', 'PostgreSQL + pgvector', 'Keycloak OIDC', 'Redis'].map((tech) => (
              <span key={tech} className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block" />
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-600 animate-bounce">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          STATS BAR
      ══════════════════════════════════════════ */}
      <section className="bg-white border-y border-slate-100 py-10 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col items-center text-center">
              <span className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-1">{s.value}</span>
              <span className="text-sm text-slate-500 font-medium">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FEATURES SECTION
      ══════════════════════════════════════════ */}
      <section id="features" className="py-24 px-6 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest mb-3">Platform Capabilities</p>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">
              Everything in one place
            </h2>
            <p className="text-slate-500 text-xl max-w-2xl mx-auto leading-relaxed">
              Chebka replaces five fragmented tools with a single intelligent ecosystem designed for the modern professional.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-lg hover:border-slate-300 hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center text-white text-xl shadow-md mb-5 group-hover:scale-110 transition-transform`}>
                  {f.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          HOW IT WORKS SECTION
      ══════════════════════════════════════════ */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-indigo-600 font-semibold text-sm uppercase tracking-widest mb-3">Simple Onboarding</p>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">
              Get started in minutes
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Create Your Account', desc: 'Sign up through our secure Keycloak-powered portal. Your identity is verified and synchronized instantly.' },
              { step: '02', title: 'Build Your Portfolio', desc: 'Add skills, education, experiences, and upload your CV. Our AI engine indexes everything for smart matching.' },
              { step: '03', title: 'Discover Opportunities', desc: 'Browse the feed, apply to jobs, or join collaborative projects. Upgrade to Premium to launch your own workspace.' },
            ].map((item) => (
              <div key={item.step} className="relative">
                <div className="text-7xl font-black text-slate-100 select-none leading-none mb-4">{item.step}</div>
                <h3 className="text-xl font-bold text-slate-900 mb-2 -mt-4">{item.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          CTA SECTION
      ══════════════════════════════════════════ */}
      <section className="py-24 px-6 bg-slate-950 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.05)_1px,transparent_1px),linear-gradient(to_right,rgba(59,130,246,0.05)_1px,transparent_1px)] bg-[size:60px_60px]" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-5">
            Ready to join the ecosystem?
          </h2>
          <p className="text-slate-400 text-xl leading-relaxed mb-10">
            Join students, professionals, and recruiters building the future of collaborative career development.
          </p>
          <button
            onClick={() => doLogin()}
            className="group inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xl font-bold rounded-2xl shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-1 transition-all duration-300"
          >
            Join Chebka — It's Free
            <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════ */}
      <footer className="bg-slate-950 border-t border-white/5 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white">
              <FiHexagon size={18} />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">CHEBKA</span>
          </div>
          <p className="text-slate-600 text-sm text-center">
            © {new Date().getFullYear()} Chebka PFE Platform. Built with React + Node.js + Keycloak + pgvector.
          </p>
          <div className="flex items-center gap-3 text-slate-600">
            <a href="#" className="hover:text-white transition"><FiGithub size={18} /></a>
            <a href="#" className="hover:text-white transition"><FiLinkedin size={18} /></a>
          </div>
        </div>
      </footer>

    </div>
  );
}
