import React from 'react';
import {Link} from 'react-router-dom';

const cityCoverage = ['Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi', 'Khulna', 'Barishal'];

const trustMetrics = [
  {label: 'Avg. Queue Reduction', value: '62%'},
  {label: 'Bangladesh Coverage', value: '64 Districts'},
  {label: 'Monthly Consultations', value: '12,000+'},
];

const carePrograms = [
  {
    title: 'Urban Family Care',
    description:
      'Fast tele-consult access for busy families in Dhaka and Chattogram, with evening slots and refill reminders.',
    icon: 'family_restroom',
  },
  {
    title: 'District Health Access',
    description:
      'Remote support for upazila and district patients with referral guidance to nearby hospitals when needed.',
    icon: 'location_city',
  },
  {
    title: 'NCD Monitoring',
    description:
      'Diabetes, blood pressure, and heart-risk follow-up workflows adapted for common Bangladesh care patterns.',
    icon: 'monitor_heart',
  },
];

const Landing = () => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background px-4 py-5 text-on-background sm:px-6 lg:px-10">
      <div className="pointer-events-none absolute inset-0 -z-30 auth-grid-overlay"></div>
      <div
        className="pointer-events-none absolute inset-0 -z-20"
        style={{
          background:
            'radial-gradient(circle at 12% 8%, rgba(20,97,164,0.18), transparent 30%), radial-gradient(circle at 84% 74%, rgba(0,107,95,0.17), transparent 42%), linear-gradient(125deg, #f3f8ff 0%, #ffffff 48%, #edf8f3 100%)',
        }}
      ></div>
      <div className="auth-float-slow pointer-events-none absolute -left-16 top-8 h-64 w-64 rounded-full bg-primary-container/35 blur-3xl"></div>
      <div className="auth-float-fast pointer-events-none absolute right-[3%] top-[20%] h-72 w-72 rounded-full bg-secondary-container/35 blur-3xl"></div>
      <div className="auth-float-slow pointer-events-none absolute bottom-[-14%] left-[24%] h-96 w-96 rounded-full bg-surface-container-highest/95 blur-3xl"></div>

      <div className="auth-reveal mx-auto flex w-full max-w-[1280px] flex-col gap-6">
        <header className="rounded-[26px] border border-white/65 bg-white/74 px-4 py-4 shadow-[0_30px_75px_-36px_rgba(0,61,109,0.45)] backdrop-blur-xl sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-on-primary shadow-[0_10px_22px_-10px_rgba(0,73,129,0.8)]">
                <span className="material-symbols-outlined">health_and_safety</span>
              </div>
              <div>
                <p className="font-headline text-2xl font-extrabold leading-tight text-primary">TeleHealth Bangladesh</p>
                <p className="font-label text-[11px] uppercase tracking-[0.18em] text-on-surface-variant">Nationwide Digital Care</p>
              </div>
            </div>

            <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-3">
              <Link
                to="/login"
                className="flex-1 rounded-xl border border-outline-variant/45 px-4 py-2.5 text-center text-sm font-bold text-on-surface transition-colors hover:bg-surface-container-low sm:flex-none"
              >
                Sign In
              </Link>
              <Link
                to="/login?mode=signup"
                className="flex-1 rounded-xl bg-gradient-to-r from-primary to-secondary px-4 py-2.5 text-center text-sm font-bold text-white shadow-[0_16px_30px_-18px_rgba(0,73,129,0.82)] transition hover:brightness-105 sm:flex-none"
              >
                Create Account
              </Link>
            </div>
          </div>
        </header>

        <main className="grid grid-cols-1 gap-6 lg:grid-cols-[1.08fr_0.92fr]">
          <section className="rounded-[30px] border border-white/65 bg-white/76 p-6 shadow-[0_36px_80px_-40px_rgba(0,61,109,0.5)] backdrop-blur-xl sm:p-8">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-secondary/30 bg-secondary-container/30 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-secondary">
              <span className="material-symbols-outlined text-[16px]">public</span>
              Built for Bangladesh Healthcare Reality
            </div>

            <h1 className="font-headline text-[2.55rem] font-black leading-[1.03] text-on-surface sm:text-[3.35rem] lg:text-[4rem]">
              Care access for
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"> every district</span>
              , not just big cities.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-on-surface-variant sm:text-lg">
              TeleHealth Bangladesh helps patients consult verified doctors faster, while clinics reduce queue pressure.
              From Dhaka traffic days to rural follow-ups, one secure platform keeps everyone aligned.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/login?mode=signup"
                className="group relative flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-primary to-secondary px-5 py-3 text-sm font-bold text-white shadow-[0_22px_36px_-24px_rgba(0,73,129,0.9)] transition hover:brightness-105 sm:text-base"
              >
                <span className="absolute inset-0 -translate-x-full bg-[linear-gradient(110deg,transparent_22%,rgba(255,255,255,0.35)_45%,transparent_68%)] transition-transform duration-700 group-hover:translate-x-full"></span>
                <span className="material-symbols-outlined relative text-[18px]">person_add</span>
                <span className="relative">Register as Patient</span>
              </Link>
              <Link
                to="/login"
                className="flex items-center justify-center gap-2 rounded-xl border border-outline-variant/45 bg-surface-container-lowest/85 px-5 py-3 text-sm font-bold text-on-surface transition-colors hover:bg-surface-container-low sm:text-base"
              >
                <span className="material-symbols-outlined text-[18px]">stethoscope</span>
                Doctor and Admin Login
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {trustMetrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-outline-variant/35 bg-white/85 px-4 py-4 shadow-[0_14px_30px_-24px_rgba(0,73,129,0.5)]"
                >
                  <p className="font-headline text-2xl font-extrabold text-primary">{metric.value}</p>
                  <p className="mt-1 font-label text-[11px] uppercase tracking-wider text-on-surface-variant">{metric.label}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[30px] border border-white/65 bg-white/78 p-5 shadow-[0_36px_80px_-42px_rgba(0,61,109,0.52)] backdrop-blur-xl sm:p-7">
            <div className="mb-5 flex flex-wrap gap-2">
              {cityCoverage.map((city) => (
                <span
                  key={city}
                  className="rounded-full border border-primary/15 bg-primary-container/20 px-3 py-1.5 text-xs font-bold text-primary"
                >
                  {city}
                </span>
              ))}
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-low/88 p-4">
                <p className="mb-1 font-label text-[11px] uppercase tracking-wider text-on-surface-variant">Today Slot Example</p>
                <p className="font-headline text-lg font-bold text-on-surface">Dr. Nusrat Jahan - Cardiology</p>
                <p className="text-sm text-on-surface-variant">7:30 PM - Online Follow-up (Bangla/English)</p>
              </div>

              <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-low/88 p-4">
                <p className="mb-1 font-label text-[11px] uppercase tracking-wider text-on-surface-variant">Payment Options</p>
                <p className="text-sm text-on-surface">bKash, Nagad, card, and hospital billing desk integration ready.</p>
              </div>

              <div className="rounded-2xl border border-secondary/30 bg-secondary-container/25 p-4">
                <p className="mb-1 font-label text-[11px] uppercase tracking-wider text-secondary">Field Support</p>
                <p className="text-sm text-on-surface">District clinics can onboard with low-bandwidth mode for unstable network zones.</p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-outline-variant/30 bg-white/80 p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary">
                <span className="material-symbols-outlined text-[16px]">verified_user</span>
                Platform Trust Layer
              </div>
              <p className="text-sm text-on-surface-variant">
                Secure login, role-based controls, and complete appointment visibility for patient, doctor, and admin teams.
              </p>
            </div>
          </section>
        </main>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.02fr_0.98fr]">
          <div className="rounded-[28px] border border-white/65 bg-white/76 p-6 shadow-[0_34px_78px_-42px_rgba(0,61,109,0.45)] backdrop-blur-xl sm:p-8">
            <h2 className="font-headline text-2xl font-black text-on-surface sm:text-3xl">Programs Designed for Local Needs</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-on-surface-variant sm:text-base">
              Operational blocks that match Bangladesh patient journeys and clinic workflows.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4">
              {carePrograms.map((program) => (
                <article
                  key={program.title}
                  className="rounded-2xl border border-outline-variant/30 bg-surface-container-lowest/90 p-5 transition-colors hover:border-primary/35"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary-container/25 text-primary">
                    <span className="material-symbols-outlined">{program.icon}</span>
                  </div>
                  <h3 className="mb-2 font-headline text-lg font-bold text-on-surface">{program.title}</h3>
                  <p className="text-sm leading-relaxed text-on-surface-variant">{program.description}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-primary to-secondary p-6 text-white shadow-[0_32px_74px_-40px_rgba(0,73,129,0.9)] sm:p-8">
            <div className="absolute right-[-70px] top-[-80px] h-72 w-72 rounded-full bg-white/15 blur-3xl"></div>
            <div className="absolute bottom-[-80px] left-[-60px] h-72 w-72 rounded-full bg-white/15 blur-3xl"></div>

            <div className="relative z-10">
              <h2 className="font-headline text-2xl font-black sm:text-3xl">Ready to Launch Better Digital Care?</h2>
              <p className="mt-2 max-w-lg text-white/85">
                Start with patient onboarding today, then add doctor and admin roles from your dashboard in minutes.
              </p>

              <div className="mt-7 rounded-2xl border border-white/30 bg-white/12 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.17em] text-white/80">Clinical Operations Ready</p>
                <p className="mt-1 text-sm text-white/88">Role-based permissions, appointment coordination, and local billing support in one connected stack.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Landing;
