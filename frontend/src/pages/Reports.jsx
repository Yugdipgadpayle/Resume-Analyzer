import { Download } from "lucide-react";
import { useEffect, useState } from "react";

import { atsService } from "../services/appService";

export default function Reports() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    atsService.reports().then(({ data }) => setReports(data));
  }, []);

  async function download(reportId) {
    const { data } = await atsService.download(reportId);
    const url = window.URL.createObjectURL(new Blob([data], { type: "application/pdf" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `ats-report-${reportId}.pdf`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Resume Reports</h1>
        <p className="text-sm text-slate-500">View previous ATS reports and download PDF summaries.</p>
      </div>
      <div className="surface overflow-hidden rounded-lg">
        <div className="grid grid-cols-5 gap-4 border-b border-slate-200 px-4 py-3 text-sm font-semibold dark:border-slate-800">
          <span>ID</span><span>ATS</span><span>Skills</span><span>Keywords</span><span>Download</span>
        </div>
        {reports.map((report) => (
          <div key={report.id} className="grid grid-cols-5 gap-4 border-b border-slate-100 px-4 py-3 text-sm last:border-b-0 dark:border-slate-900">
            <span>#{report.id}</span>
            <span className="font-semibold">{report.ats_score}</span>
            <span>{report.skills_score}</span>
            <span>{report.keyword_score}</span>
            <button className="inline-flex items-center gap-2 text-ocean" onClick={() => download(report.id)}>
              <Download size={15} /> PDF
            </button>
          </div>
        ))}
        {reports.length === 0 && <p className="p-5 text-sm text-slate-500">No reports generated yet.</p>}
      </div>
    </div>
  );
}
