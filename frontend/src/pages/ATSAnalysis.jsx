import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import ScoreGauge from "../components/ScoreGauge";
import { jdService, resumeService } from "../services/appService";
import { getApiErrorMessage } from "../utils/apiError";

export default function ATSAnalysis() {
  const [resumes, setResumes] = useState([]);
  const [jds, setJds] = useState([]);
  const [selected, setSelected] = useState({ resume_id: "", jd_id: "" });
  const [jdForm, setJdForm] = useState({ title: "", description: "" });
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = () => {
    resumeService.list().then(({ data }) => setResumes(data));
    jdService.list().then(({ data }) => setJds(data));
  };
  useEffect(() => { load(); }, []);

  async function createJd(event) {
    event.preventDefault();
    try {
      await jdService.create(jdForm);
      toast.success("Job description saved");
      setJdForm({ title: "", description: "" });
      load();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save job description"));
    }
  }

  async function analyze() {
    if (!selected.resume_id || !selected.jd_id) return toast.error("Select a resume and job description");
    setLoading(true);
    try {
      const { data } = await resumeService.analyze({
        resume_id: Number(selected.resume_id),
        jd_id: Number(selected.jd_id)
      });
      setReport(data);
      toast.success("ATS analysis complete");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Analysis failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">ATS Analysis</h1>
        <p className="text-sm text-slate-500">Compare a parsed resume with a target job description.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={createJd} className="surface rounded-lg p-5">
          <h2 className="font-semibold">Create Job Description</h2>
          <div className="mt-4 space-y-3">
            <input className="input" placeholder="Role title" value={jdForm.title} onChange={(e) => setJdForm({ ...jdForm, title: e.target.value })} required />
            <textarea className="input min-h-48" placeholder="Paste job description" value={jdForm.description} onChange={(e) => setJdForm({ ...jdForm, description: e.target.value })} required />
          </div>
          <button className="btn-primary mt-4">Save JD</button>
        </form>
        <div className="surface rounded-lg p-5">
          <h2 className="font-semibold">Run Analysis</h2>
          <div className="mt-4 space-y-3">
            <select className="input" value={selected.resume_id} onChange={(e) => setSelected({ ...selected, resume_id: e.target.value })}>
              <option value="">Select resume</option>
              {resumes.map((resume) => <option key={resume.id} value={resume.id}>{resume.original_filename}</option>)}
            </select>
            <select className="input" value={selected.jd_id} onChange={(e) => setSelected({ ...selected, jd_id: e.target.value })}>
              <option value="">Select job description</option>
              {jds.map((jd) => <option key={jd.id} value={jd.id}>{jd.title}</option>)}
            </select>
          </div>
          <button className="btn-primary mt-4 w-full" onClick={analyze} disabled={loading}>{loading ? "Analyzing..." : "Calculate ATS Score"}</button>
        </div>
      </div>
      {report && (
        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <div className="surface rounded-lg p-5">
            <ScoreGauge score={report.ats_score} />
          </div>
          <div className="surface rounded-lg p-5">
            <h2 className="font-semibold">Match Breakdown</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                ["Skills", report.skills_score],
                ["Keywords", report.keyword_score],
                ["Experience", report.experience_score],
                ["Education", report.education_score]
              ].map(([label, value]) => (
                <div key={label} className="rounded-md border border-slate-200 p-3 dark:border-slate-800">
                  <p className="text-sm text-slate-500">{label}</p>
                  <p className="text-2xl font-bold">{value}</p>
                </div>
              ))}
            </div>
            <h3 className="mt-5 font-semibold">Missing Keywords</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {report.missing_keywords.map((keyword) => <span key={keyword} className="rounded-md bg-orange-50 px-2 py-1 text-xs text-orange-700">{keyword}</span>)}
            </div>
            <h3 className="mt-5 font-semibold">AI Recommendations</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{report.recommendations}</p>
          </div>
        </div>
      )}
    </div>
  );
}
