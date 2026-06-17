export default function StatCard({ label, value, accent = "border-ocean" }) {
  return (
    <div className={`surface rounded-lg border-l-4 ${accent} p-5`}>
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-bold text-slate-950 dark:text-white">{value}</p>
    </div>
  );
}
