import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

// ── Animation helpers ─────────────────────────────────────────────────────────

// fadeUp: motion props for a fade-in + slide-up animation triggered when the
// element scrolls into view. Uses whileInView so no manual ref is needed —
// this works correctly in React 19 + Framer Motion.
const fadeUp = (delay = 0) => ({
  initial:    { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport:   { once: true, margin: '-60px' },
  transition: { duration: 0.55, delay, ease: [0.25, 0.1, 0.25, 1] },
});

// ── Data ──────────────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: '💬',
    title: 'Mentor Chat',
    desc: 'Have real conversations with an AI that understands your stack, your goals, and your gaps. No generic answers.',
    gradient: 'from-indigo-500/20 to-violet-500/20',
    border:   'hover:border-indigo-500/50',
    glow:     'group-hover:shadow-indigo-500/20',
    tag:      'Most Popular',
  },
  {
    icon: '🗺️',
    title: 'Roadmap Generator',
    desc: 'Paste your skills and target role. Get a phase-by-phase learning path with projects, timelines, and resources.',
    gradient: 'from-violet-500/20 to-cyan-500/20',
    border:   'hover:border-violet-500/50',
    glow:     'group-hover:shadow-violet-500/20',
    tag:      'AI Powered',
  },
  {
    icon: '🎤',
    title: 'Interview Coach',
    desc: 'Practice technical and behavioural questions with an AI interviewer that gives honest, detailed feedback.',
    gradient: 'from-cyan-500/20 to-indigo-500/20',
    border:   'hover:border-cyan-500/50',
    glow:     'group-hover:shadow-cyan-500/20',
    tag:      'Coming Soon',
  },
  {
    icon: '⚙️',
    title: 'Project Generator',
    desc: 'Stuck on what to build? Get curated project ideas matched to your experience level and target role.',
    gradient: 'from-fuchsia-500/20 to-violet-500/20',
    border:   'hover:border-fuchsia-500/50',
    glow:     'group-hover:shadow-fuchsia-500/20',
    tag:      'Coming Soon',
  },
];

const STATS = [
  { value: '50K+',  label: 'Learners Mentored',    icon: '👥' },
  { value: '200K+', label: 'Roadmaps Generated',   icon: '🗺️' },
  { value: '98%',   label: 'Satisfaction Rate',    icon: '⭐' },
  { value: '4.9',   label: 'Average Rating',       icon: '🏆' },
];

const TESTIMONIALS = [
  {
    name:   'Sarah Chen',
    role:   'Frontend Engineer @ Stripe',
    avatar: 'SC',
    color:  'from-indigo-500 to-violet-500',
    quote:  'AI Mentor gave me a concrete roadmap from self-taught developer to landing a role at Stripe in 8 months. The chat actually remembers context and pushes back when I take shortcuts.',
  },
  {
    name:   'Marcus Williams',
    role:   'ML Engineer @ Hugging Face',
    avatar: 'MW',
    color:  'from-violet-500 to-cyan-500',
    quote:  'I tried Coursera, YouTube, and bootcamps. Nothing matched having an AI that adapts to where I actually am. The roadmap it built was more realistic than anything I found elsewhere.',
  },
  {
    name:   'Priya Nair',
    role:   'Backend Dev @ Shopify',
    avatar: 'PN',
    color:  'from-cyan-500 to-indigo-500',
    quote:  'The interview coach feature alone is worth it. I practiced system design for three weeks before my Shopify interview. Passed it on the first try.',
  },
];

// ── Sub-components ────────────────────────────────────────────────────────────

function FeatureCard({ feature, index }) {
  const props = fadeUp(index * 0.1);
  return (
    <motion.div {...props}
      className={`group relative rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-sm p-6 cursor-default
        transition-all duration-300 ${feature.border}
        hover:shadow-xl ${feature.glow} hover:-translate-y-1`}
    >
      {/* Gradient background that intensifies on hover */}
      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

      {/* Tag */}
      <span className="relative z-10 inline-block text-xs font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-3 py-0.5 mb-4">
        {feature.tag}
      </span>

      {/* Icon */}
      <div className="relative z-10 text-3xl mb-4">{feature.icon}</div>

      {/* Text */}
      <h3 className="relative z-10 text-white font-semibold text-lg mb-2">{feature.title}</h3>
      <p  className="relative z-10 text-slate-400 text-sm leading-relaxed">{feature.desc}</p>

      {/* Arrow that slides in on hover */}
      <div className="relative z-10 mt-4 flex items-center gap-1 text-indigo-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-0 group-hover:translate-x-1">
        Learn more <span>→</span>
      </div>
    </motion.div>
  );
}

function StatCard({ stat, index }) {
  const props = fadeUp(index * 0.1);
  return (
    <motion.div {...props}
      className="text-center p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-indigo-500/30 transition-colors duration-300"
    >
      <div className="text-3xl mb-2">{stat.icon}</div>
      <div className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400 mb-1">
        {stat.value}
      </div>
      <p className="text-slate-400 text-sm">{stat.label}</p>
    </motion.div>
  );
}

function TestimonialCard({ t, index }) {
  const props = fadeUp(index * 0.12);
  return (
    <motion.div {...props}
      className="group rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-sm p-6 hover:border-white/20 hover:-translate-y-1 transition-all duration-300"
    >
      {/* Stars */}
      <div className="flex gap-0.5 mb-4">
        {Array(5).fill(0).map((_, i) => (
          <span key={i} className="text-amber-400 text-sm">★</span>
        ))}
      </div>

      {/* Quote */}
      <p className="text-slate-300 text-sm leading-relaxed mb-6">"{t.quote}"</p>

      {/* Author */}
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${t.color} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
          {t.avatar}
        </div>
        <div>
          <p className="text-white text-sm font-semibold">{t.name}</p>
          <p className="text-slate-500 text-xs">{t.role}</p>
        </div>
      </div>
    </motion.div>
  );
}

// ── Section label chip (reused across sections) ───────────────────────────────
function SectionLabel({ children }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-1.5 mb-4">
      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
      {children}
    </span>
  );
}

// ── Home page ─────────────────────────────────────────────────────────────────

function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">

      {/* ── Ambient background blobs (purely decorative) ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-80 h-80 bg-violet-600/15 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-cyan-600/10 rounded-full blur-3xl" />
      </div>

      {/* ════════════════════════════════════════════════
          1. HERO
      ════════════════════════════════════════════════ */}
      <section className="relative pt-20 md:pt-36 pb-16 md:pb-24 px-4 md:px-6">
        <div className="max-w-5xl mx-auto text-center">

          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 bg-white/5 border border-white/10 rounded-full px-4 py-2 mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            Now in Beta — Free access for early users
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight mb-4"
          >
            The AI that actually{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400">
              mentors you
            </span>
          </motion.h1>

          {/* Sub-headline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-8"
          >
            Personalised roadmaps, mentor chat, and interview prep — built for developers who want to level up faster.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Link
              to="/signup"
              className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold text-base shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 transition-all duration-200"
            >
              Start for free
              <span className="group-hover:translate-x-1 transition-transform duration-200">→</span>
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border border-white/15 text-slate-300 hover:text-white hover:border-white/30 hover:bg-white/5 font-medium text-base transition-all duration-200"
            >
              Sign in
            </Link>
          </motion.div>

          {/* Social proof strip */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-12 flex flex-wrap justify-center items-center gap-6 text-slate-500 text-xs"
          >
            {['No credit card required', '·', 'Free roadmap generation', '·', '50K+ learners'].map((t, i) => (
              <span key={i} className={t === '·' ? 'hidden sm:inline' : ''}>{t}</span>
            ))}
          </motion.div>
        </div>

        {/* Hero visual — glowing terminal-style card */}
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.98 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="max-w-full sm:max-w-2xl mx-auto mt-10"
          >
          <div className="relative rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur-xl shadow-2xl shadow-black/50 overflow-hidden">
            {/* Window chrome */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10 bg-slate-900/50">
              <span className="w-3 h-3 rounded-full bg-red-500/80" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80" />
              <span className="w-3 h-3 rounded-full bg-green-500/80" />
              <span className="ml-4 text-slate-500 text-xs font-mono">AI Mentor — Roadmap Generator</span>
            </div>
            {/* Content */}
            <div className="p-5 font-mono text-xs space-y-2">
              <p className="text-slate-500">{'>'} Generating roadmap for <span className="text-indigo-400">Full Stack Developer</span></p>
              <p className="text-slate-500">{'>'} Experience: <span className="text-violet-400">Intermediate</span> · Skills: <span className="text-cyan-400">React, Node.js</span></p>
              <div className="border-t border-white/5 pt-2 space-y-2">
                {[
                  { phase: 'Phase 1', text: 'TypeScript fundamentals + advanced React patterns', color: 'text-indigo-400' },
                  { phase: 'Phase 2', text: 'System design, databases, REST & GraphQL APIs',     color: 'text-violet-400' },
                  { phase: 'Phase 3', text: 'DevOps basics: Docker, CI/CD, cloud deployment',    color: 'text-cyan-400'   },
                  { phase: 'Phase 4', text: 'Build: Full-stack SaaS project for portfolio',      color: 'text-fuchsia-400'},
                ].map(({ phase, text, color }) => (
                  <div key={phase} className="flex gap-3">
                    <span className={`${color} font-semibold shrink-0`}>{phase}:</span>
                    <span className="text-slate-300">{text}</span>
                  </div>
                ))}
              </div>
              <p className="text-green-400 pt-1">✓ Roadmap saved</p>
            </div>
            {/* Bottom glow */}
            <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
          </div>
        </motion.div>
      </section>

      {/* ════════════════════════════════════════════════
          2. FEATURES
      ════════════════════════════════════════════════ */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">

          <div className="text-center mb-14">
            <motion.div {...fadeUp(0)}>
              <SectionLabel>Everything you need</SectionLabel>
            </motion.div>
            <motion.h2 {...fadeUp(0.1)} className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
              Built for how developers{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">actually learn</span>
            </motion.h2>
            <motion.p {...fadeUp(0.2)} className="text-slate-400 text-lg max-w-xl mx-auto">
              Not courses. Not tutorials. A system that adapts to you, holds you accountable, and builds your career.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((f, i) => <FeatureCard key={f.title} feature={f} index={i} />)}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════
          3. STATISTICS
      ════════════════════════════════════════════════ */}
        {/* Statistics section removed per request */}

      {/* ════════════════════════════════════════════════
          4. TESTIMONIALS
      ════════════════════════════════════════════════ */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">

          <div className="text-center mb-14">
            <motion.div {...fadeUp(0)}>
              <SectionLabel>What people are saying</SectionLabel>
            </motion.div>
            <motion.h2 {...fadeUp(0.1)} className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
              Real results, real developers
            </motion.h2>
            <motion.p {...fadeUp(0.2)} className="text-slate-400 text-lg max-w-xl mx-auto">
              Thousands of engineers used AI Mentor to land their first role or level up to their dream company.
            </motion.p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t, i) => <TestimonialCard key={t.name} t={t} index={i} />)}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════
          5. CTA BANNER
      ════════════════════════════════════════════════ */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            {...fadeUp(0)}
            className="relative rounded-3xl overflow-hidden border border-white/10 bg-gradient-to-br from-indigo-600/20 via-violet-600/20 to-cyan-600/10 p-12 text-center"
          >
            {/* Background glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 to-violet-600/10" />
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-violet-600/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl" />

            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
                Ready to accelerate{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">
                  your career?
                </span>
              </h2>
              <p className="text-slate-300 text-lg max-w-lg mx-auto mb-8">
                Join 50,000+ developers who stopped guessing what to learn and started building with purpose.
              </p>
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-base shadow-2xl shadow-indigo-500/40 hover:shadow-indigo-500/60 hover:-translate-y-0.5 transition-all duration-200"
              >
                Get started for free
                <span>→</span>
              </Link>
              <p className="text-slate-500 text-sm mt-4">No credit card · Cancel anytime</p>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
}

export default Home;
