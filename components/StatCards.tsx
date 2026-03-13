interface Stats {
  total:         number;
  critical:      number;
  high:          number;
  sourcesActive: number;
  last24h:       number;
  lastScanTime:  string | null;
}

function Card({ label, value, accent }: { label: string; value: string | number; accent?: string }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      <div className={`text-2xl font-bold font-mono ${accent ?? "text-green-400"}`}>{value}</div>
      <div className="text-gray-500 text-xs mt-1 uppercase tracking-wider">{label}</div>
    </div>
  );
}

export function StatCards({ stats }: { stats: Stats }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <Card label="Total CVEs"        value={stats.total} />
      <Card label="Critical"          value={stats.critical} accent="text-red-400" />
      <Card label="CVEs in 24h"       value={stats.last24h} accent="text-yellow-400" />
      <Card label="Sources Active"    value={`${stats.sourcesActive} / 5`} accent="text-blue-400" />
    </div>
  );
}
