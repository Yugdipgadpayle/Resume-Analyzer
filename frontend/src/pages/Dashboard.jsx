import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import ScoreGauge from "../components/ScoreGauge";
import StatCard from "../components/StatCard";
import { dashboardService } from "../services/appService";

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    dashboardService.stats().then(({ data }) => setStats(data));
  }, []);

  if (!stats) return <div className="surface rounded-lg p-6">Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-slate-500">Track resume quality, score movement, and matched skill signals.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Total Analyses" value={stats.total_analyses} accent="border-ocean" />
        <StatCard label="Uploaded Resumes" value={stats.total_resumes} accent="border-coral" />
        <StatCard label="Average ATS Score" value={stats.average_ats_score} accent="border-amber" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <div className="surface rounded-lg p-5">
          <ScoreGauge score={stats.average_ats_score} />
        </div>
        <div className="surface rounded-lg p-5">
          <h2 className="font-semibold">Score Trend</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer>
              <LineChart data={stats.score_trend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#0F766E" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="surface rounded-lg p-5">
          <h2 className="font-semibold">Matched Skill Trends</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer>
              <BarChart data={stats.skill_trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="skill" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#E76F51" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="surface rounded-lg p-5">
          <h2 className="font-semibold">Recent Reports</h2>
          <div className="mt-4 space-y-3">
            {stats.recent_reports.length === 0 && <p className="text-sm text-slate-500">No analyses yet.</p>}
            {stats.recent_reports.map((report) => (
              <div key={report.id} className="flex items-center justify-between rounded-md border border-slate-200 p-3 dark:border-slate-800">
                <span className="text-sm">Report #{report.id}</span>
                <span className="rounded-md bg-teal-50 px-2 py-1 text-sm font-semibold text-ocean">{report.ats_score}/100</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
