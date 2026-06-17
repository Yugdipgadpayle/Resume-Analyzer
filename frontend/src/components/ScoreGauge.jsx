import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";

export default function ScoreGauge({ score = 0 }) {
  const value = Math.max(0, Math.min(100, Number(score) || 0));
  const color = value >= 75 ? "#0F766E" : value >= 50 ? "#F4A261" : "#E76F51";
  return (
    <div className="relative h-52 w-full">
      <ResponsiveContainer>
        <PieChart>
          <Pie data={[{ value }, { value: 100 - value }]} startAngle={210} endAngle={-30} innerRadius="70%" outerRadius="92%" dataKey="value">
            <Cell fill={color} />
            <Cell fill="#E5E7EB" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-6">
        <span className="text-4xl font-bold text-slate-900 dark:text-white">{Math.round(value)}</span>
        <span className="text-sm text-slate-500">ATS Score</span>
      </div>
    </div>
  );
}
