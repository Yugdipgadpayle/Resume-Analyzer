import { UploadCloud } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { resumeService } from "../services/appService";
import { getApiErrorMessage } from "../utils/apiError";

export default function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = () => resumeService.list().then(({ data }) => setResumes(data));
  useEffect(() => { load(); }, []);

  async function upload() {
    if (!file) return toast.error("Choose a resume file first");
    setLoading(true);
    try {
      await resumeService.upload(file);
      toast.success("Resume uploaded and parsed");
      setFile(null);
      load();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Upload failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
      <div className="surface rounded-lg p-5">
        <h1 className="text-2xl font-bold">Resume Upload</h1>
        <p className="mt-1 text-sm text-slate-500">Upload PDF, DOCX, or TXT files for parsing and ATS analysis.</p>
        <label className="mt-6 flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-ocean dark:border-slate-700 dark:bg-slate-900">
          <UploadCloud className="text-ocean" size={38} />
          <span className="mt-3 font-semibold">{file ? file.name : "Drop resume here or browse"}</span>
          <span className="mt-1 text-sm text-slate-500">Max 8MB</span>
          <input className="hidden" type="file" accept=".pdf,.docx,.txt" onChange={(e) => setFile(e.target.files?.[0])} />
        </label>
        <button className="btn-primary mt-4 w-full" onClick={upload} disabled={loading}>{loading ? "Parsing..." : "Upload Resume"}</button>
      </div>

      <div className="surface rounded-lg p-5">
        <h2 className="font-semibold">Parsed Resumes</h2>
        <div className="mt-4 space-y-4">
          {resumes.map((resume) => (
            <div key={resume.id} className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold">{resume.original_filename}</p>
                  <p className="text-sm text-slate-500">{resume.extracted_data?.name || "Unknown candidate"}</p>
                </div>
                <span className="rounded-md bg-slate-100 px-2 py-1 text-xs dark:bg-slate-900">ID {resume.id}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(resume.extracted_data?.skills || []).slice(0, 10).map((skill) => (
                  <span key={skill} className="rounded-md bg-teal-50 px-2 py-1 text-xs font-medium text-ocean dark:bg-teal-950">{skill}</span>
                ))}
              </div>
            </div>
          ))}
          {resumes.length === 0 && <p className="text-sm text-slate-500">Uploaded resumes will appear here.</p>}
        </div>
      </div>
    </div>
  );
}
