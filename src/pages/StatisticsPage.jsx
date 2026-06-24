import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { StatsAPI } from '../services/api';
import PageHeader from '../components/PageHeader';
import Spinner from '../components/Spinner';

const COLORS = ['#0b6b3a', '#1f5fd1', '#d11f1f', '#ef6aa3', '#f2c200', '#7a4a23', '#0e8c4c'];

function Chart({ title, data, suffix }) {
  if (!data?.length) return null;
  return (
    <div className="card">
      <h3 className="mb-3 font-bold text-felt-dark">{title}</h3>
      {data.every((d) => d.value === 0) ? (
        <p className="py-8 text-center text-sm text-gray-400">No data yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height={Math.max(140, data.length * 38)}>
          <BarChart data={data} layout="vertical" margin={{ left: 10, right: 30 }}>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => `${v}${suffix || ''}`} cursor={{ fill: '#f3f4f6' }} />
            <Bar dataKey="value" radius={[0, 6, 6, 0]}>
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default function StatisticsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    StatsAPI.analytics().then(setData).catch(() => setData({}));
  }, []);

  if (!data) return <Spinner />;

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Player and team performance insights." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Chart title="Top Scorers" data={data.topScorers} />
        <Chart title="Highest Breaks" data={data.highestBreaks} />
        <Chart title="Most Centuries" data={data.mostCenturies} />
        <Chart title="Win Rates" data={data.winRates} suffix="%" />
        <Chart title="Team Rankings (Wins)" data={data.teamRankings} />
        <Chart title="Team Scores" data={data.teamScores} />
      </div>
    </div>
  );
}
