import { ArrowRight, BarChart3, FileUp, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-100 text-slate-950">
      <section className="relative overflow-hidden bg-[url('https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1800&q=80')] bg-cover bg-center">
        <div className="absolute inset-0 bg-slate-950/65" />
        <div className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-center px-6 py-20 text-white">
          <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-teal-200">AI-powered career documents</p>
          <h1 className="max-w-3xl text-5xl font-bold leading-tight md:text-7xl">ResumeIQ</h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-100">
            Analyze resumes against real job descriptions, uncover missing keywords, generate ATS reports, and create tailored cover letters from one focused workspace.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="btn-primary">
              Start Project Demo <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-secondary border-white/50 bg-white/10 text-white hover:bg-white/20">
              Login
            </Link>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-6 py-10 md:grid-cols-3">
        {[
          ["Upload", "PDF/DOCX parsing with extracted contact, skills, education, projects, and experience.", FileUp],
          ["Score", "Weighted ATS score using skills, keywords, experience, and education signals.", BarChart3],
          ["Improve", "AI-style recommendations, downloadable reports, and tailored cover letters.", ShieldCheck]
        ].map(([title, text, Icon]) => (
          <div key={title} className="surface rounded-lg p-5">
            <Icon className="text-ocean" />
            <h2 className="mt-4 text-lg font-bold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
