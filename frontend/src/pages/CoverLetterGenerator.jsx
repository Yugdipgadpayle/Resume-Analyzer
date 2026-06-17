import { Copy } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { coverLetterService, jdService, resumeService } from "../services/appService";
import { getApiErrorMessage } from "../utils/apiError";

export default function CoverLetterGenerator() {
  const [resumes, setResumes] = useState([]);
  const [jds, setJds] = useState([]);
  const [selected, setSelected] = useState({ resume_id: "", jd_id: "" });
  const [letter, setLetter] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    resumeService.list().then(({ data }) => setResumes(data));
    jdService.list().then(({ data }) => setJds(data));
  }, []);

  async function generate() {
    if (!selected.resume_id || !selected.jd_id) return toast.error("Select resume and job description");
    setLoading(true);
    try {
      const { data } = await coverLetterService.generate({
        resume_id: Number(selected.resume_id),
        jd_id: Number(selected.jd_id)
      });
      setLetter(data.content);
      toast.success("Cover letter generated");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Generation failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <div className="surface rounded-lg p-5">
        <h1 className="text-2xl font-bold">Cover Letter</h1>
        <p className="mt-1 text-sm text-slate-500">Generate a tailored letter from your parsed resume and selected JD.</p>
        <div className="mt-5 space-y-3">
          <select className="input" value={selected.resume_id} onChange={(e) => setSelected({ ...selected, resume_id: e.target.value })}>
            <option value="">Select resume</option>
            {resumes.map((resume) => <option key={resume.id} value={resume.id}>{resume.original_filename}</option>)}
          </select>
          <select className="input" value={selected.jd_id} onChange={(e) => setSelected({ ...selected, jd_id: e.target.value })}>
            <option value="">Select JD</option>
            {jds.map((jd) => <option key={jd.id} value={jd.id}>{jd.title}</option>)}
          </select>
          <button className="btn-primary w-full" onClick={generate} disabled={loading}>{loading ? "Generating..." : "Generate Letter"}</button>
        </div>
      </div>
      <div className="surface rounded-lg p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Editable Draft</h2>
          <button className="btn-secondary" onClick={() => navigator.clipboard.writeText(letter)}>
            <Copy size={16} /> Copy
          </button>
        </div>
        <textarea className="input mt-4 min-h-[460px] leading-7" value={letter} onChange={(e) => setLetter(e.target.value)} placeholder="Generated cover letter will appear here." />
      </div>
    </div>
  );
}
